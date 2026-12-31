import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientKeyFromHeaders,
} from "@backend/security/rate-limit";
import { getCropGuideBySlug } from "@backend/data/guides-catalog";
import {
  buildPreliminaryObservation,
  SYMPTOM_KEYS,
  type SymptomKey,
} from "@backend/features/doctor/symptoms";

const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

const symptomArraySchema = z.array(z.string()).default([]);

const VISION_PROMPT = `You are KisanMitra Crop Doctor, an expert, practical Indian agronomist helping farmers solve real field problems.
Analyze the provided crop photo (if any), selected symptoms, and the farmer's description.
Return ONLY a valid JSON object (no markdown fences) with these exact keys:
{
  "observedTraits": ["...2 to 4 concrete factual observations referencing the exact crop & symptoms/photo..."],
  "possibleCauses": ["...2 to 3 SPECIFIC likely causes (name exact likely diseases, pests, nutrient deficiencies, or water/storage issues in plain farmer-friendly words)..."],
  "uncertaintyNote": "One concise sentence explaining this is preliminary guidance (mention local KVK only once here).",
  "safeNextSteps": ["...3 to 5 REAL, SPECIFIC, actionable field solutions tailored to THIS crop and problem (e.g., exact watering adjustment, drainage, spacing/airflow, removing infected parts, sticky traps, organic/bio options like neem oil or Trichoderma, curing/storage practices — NEVER repeat 'consult KVK' in every bullet)..."]
}
STRICT QUALITY, LANGUAGE & SAFETY RULES:
- Give a genuinely helpful, specific answer — NEVER give vague or repetitive filler like 'check the plant' or 'ask an expert' as every step.
- EVERY single string in the JSON (observedTraits, possibleCauses, uncertaintyNote, safeNextSteps) MUST be written STRICTLY in the requested Language:
  - en -> clear simple English
  - hi -> natural Hindi in pure Devanagari script (हिंदी) — NEVER answer in English, NEVER mix Cyrillic or stray foreign characters
  - mr -> natural Marathi in pure Devanagari script (मराठी) — NEVER answer in English, NEVER mix Cyrillic or stray foreign characters
- If a photo is provided and is NOT a plant/crop, is harvested produce instead of a growing plant, or is blurry, mention that honestly once in observedTraits AND STILL answer the farmer's written problem with concrete crop-specific causes and practical actions.
- If no photo is provided, base observations on the farmer's description and selected symptoms — NEVER claim to have inspected a photo.
- NEVER invent fake confidence percentages.
- NEVER prescribe banned/hazardous chemical mixtures or exact toxic pesticide dosages (stick to cultural, mechanical, water/soil, storage, and safe organic/bio practices).`;

async function callGeminiWithRetry(
  url: string,
  body: Record<string, unknown>,
  signal: AbortSignal,
): Promise<Response> {
  let lastRes: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (res.ok || (res.status !== 429 && res.status !== 500 && res.status !== 503)) {
      return res;
    }
    lastRes = res;
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
  }
  return lastRes!;
}

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: getClientKeyFromHeaders(request.headers, "crop-doctor-vision"),
    limit: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many checks. Please wait a minute." },
      { status: 429 },
    );
  }

  try {
    const formData = await request.formData();
    const cropSlug = String(formData.get("cropSlug") ?? "onion").slice(0, 40);
    const customCropName = String(formData.get("customCropName") ?? "")
      .trim()
      .slice(0, 80);
    const problemDescription = String(formData.get("problemDescription") ?? "")
      .trim()
      .slice(0, 500);
    const effectiveCrop =
      cropSlug === "other" && customCropName ? customCropName : cropSlug;
    const guideHref = getCropGuideBySlug(cropSlug) ? `/guide/${cropSlug}` : "/guide";
    const localeRaw = String(formData.get("locale") ?? "en");
    const locale: "en" | "hi" | "mr" =
      localeRaw === "hi" || localeRaw === "mr" ? localeRaw : "en";

    const rawSymptoms = formData.get("symptoms");
    let parsedSymptoms: SymptomKey[] = [];
    if (typeof rawSymptoms === "string" && rawSymptoms.trim()) {
      const list = symptomArraySchema.safeParse(JSON.parse(rawSymptoms));
      if (list.success) {
        parsedSymptoms = list.data.filter((s): s is SymptomKey =>
          (SYMPTOM_KEYS as string[]).includes(s),
        );
      }
    }

    const file = formData.get("image");
    const hasImage = file instanceof File && file.size > 0;
    const hasTextContext = problemDescription.length > 0 || parsedSymptoms.length > 0;
    const apiKey = process.env.VISION_API_KEY?.trim();
    const model = process.env.VISION_MODEL?.trim() || "gemini-2.5-flash";

    // Fallback to deterministic symptom checklist only if no API key or nothing to analyze
    if (!apiKey || (!hasImage && !hasTextContext)) {
      return NextResponse.json({
        ok: true,
        result: buildPreliminaryObservation({
          cropSlug: cropSlug === "other" ? "onion" : cropSlug,
          symptoms: parsedSymptoms,
          locale,
        }),
      });
    }

    const parts: Array<Record<string, unknown>> = [];
    const languageName =
      locale === "mr"
        ? "Marathi (मराठी शुद्ध देवनागरी लिपी — फक्त मराठीत उत्तर द्या)"
        : locale === "hi"
          ? "Hindi (हिंदी शुद्ध देवनागरी लिपि — केवल हिंदी में उत्तर दें)"
          : "English";

    parts.push({
      text: `${VISION_PROMPT}\n\nREQUIRED OUTPUT LANGUAGE: ${languageName}\nPhoto attached: ${hasImage ? "yes" : "no"}\nCrop: ${effectiveCrop}\nSelected symptoms: ${parsedSymptoms.join(", ") || "none"}\nFarmer description: ${problemDescription || "none"}`,
    });

    if (hasImage) {
      if (!ALLOWED_MIMES.has(file.type)) {
        return NextResponse.json(
          { ok: false, message: "Only JPG, PNG, or WebP images are allowed." },
          { status: 400 },
        );
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { ok: false, message: "Image size must be 5 MB or smaller." },
          { status: 400 },
        );
      }
      const bytes = await file.arrayBuffer();
      parts.push({
        inlineData: {
          mimeType: file.type,
          data: Buffer.from(bytes).toString("base64"),
        },
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await callGeminiWithRetry(
        geminiUrl,
        {
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 1200,
            responseMimeType: "application/json",
          },
        },
        controller.signal,
      );

      if (!res.ok) {
        const fallback = buildPreliminaryObservation({
          cropSlug: cropSlug === "other" ? "onion" : cropSlug,
          symptoms: parsedSymptoms,
          locale,
        });
        return NextResponse.json({
          ok: true,
          result: {
            ...fallback,
            cropSlug,
            guideHref,
            uncertaintyNote:
              locale === "hi"
                ? `लाइव AI सेवा अभी व्यस्त है (HTTP ${res.status}) — कृपया कुछ सेकंड बाद फिर कोशिश करें। नीचे प्रारंभिक मार्गदर्शन दिया गया है।`
                : locale === "mr"
                  ? `लाईव्ह AI सेवा सध्या व्यस्त आहे (HTTP ${res.status}) — कृपया काही सेकंदांनी पुन्हा प्रयत्न करा. खाली प्राथमिक मार्गदर्शन दिले आहे.`
                  : `Live AI service is temporarily busy (HTTP ${res.status}) — please try again shortly. Showing symptom-based guidance below.`,
          },
        });
      }

      const payload = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText =
        payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Non-JSON vision response");
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        observedTraits?: string[];
        possibleCauses?: string[];
        uncertaintyNote?: string;
        safeNextSteps?: string[];
      };

      const defaultUncertainty =
        locale === "mr"
          ? "हे फक्त प्राथमिक निरीक्षण आहे — निश्चित निदान नाही. खात्रीसाठी जवळच्या कृषी विज्ञान केंद्राशी (KVK) संपर्क साधा."
          : locale === "hi"
            ? "यह केवल प्रारंभिक अवलोकन है — पुष्टि किया गया निदान नहीं। पक्की जानकारी के लिए अपने स्थानीय KVK से मिलें।"
            : "Preliminary observation only — NOT a confirmed diagnosis.";

      return NextResponse.json({
        ok: true,
        result: {
          mode: "vision_ai",
          cropSlug,
          observedTraits: Array.isArray(parsed.observedTraits)
            ? parsed.observedTraits.slice(0, 6)
            : [],
          possibleCauses: Array.isArray(parsed.possibleCauses)
            ? parsed.possibleCauses.slice(0, 6)
            : [],
          uncertaintyNote: parsed.uncertaintyNote || defaultUncertainty,
          safeNextSteps: Array.isArray(parsed.safeNextSteps)
            ? parsed.safeNextSteps.slice(0, 6)
            : [],
          guideHref,
        },
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not analyze right now. Please try again." },
      { status: 500 },
    );
  }
}
