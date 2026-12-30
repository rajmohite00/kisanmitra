import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientKeyFromHeaders,
} from "@backend/security/rate-limit";
import {
  buildPreliminaryObservation,
  SYMPTOM_KEYS,
  type SymptomKey,
} from "@backend/features/doctor/symptoms";

const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

const symptomArraySchema = z.array(z.string()).default([]);

const VISION_PROMPT = `You are KisanMitra Crop Doctor, a careful agricultural assistant for Indian farmers.
Look at the provided crop photo and any farmer-selected symptoms.
Return ONLY a valid JSON object (no markdown fences) with these exact keys:
{
  "observedTraits": ["...2 to 4 short factual visual observations..."],
  "possibleCauses": ["...2 to 3 plausible causes, clearly worded as uncertain..."],
  "uncertaintyNote": "One short honest disclaimer that this is preliminary visual guidance, NOT a confirmed diagnosis.",
  "safeNextSteps": ["...2 to 4 safe, practical, non-hazardous next steps including KVK consultation when uncertain..."]
}
STRICT LANGUAGE & SAFETY RULES:
- EVERY single string in the JSON (observedTraits, possibleCauses, uncertaintyNote, safeNextSteps) MUST be written STRICTLY in the requested Language:
  - en -> clear simple English
  - hi -> natural Hindi in Devanagari script (हिंदी) — NEVER answer in English
  - mr -> natural Marathi in Devanagari script (मराठी) — NEVER answer in English
- If the image is NOT a plant/crop or is too blurry, say so honestly inside observedTraits (in the requested language) and ask for a clearer daylight photo.
- NEVER claim a confirmed diagnosis or invent confidence percentages.
- NEVER prescribe hazardous chemical mixtures or specific pesticide dosages.`;

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: getClientKeyFromHeaders(request.headers, "crop-doctor-vision"),
    limit: 10,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many photo checks. Please wait a minute." },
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
    const guideHref = cropSlug === "other" ? "/guide" : `/guide/${cropSlug}`;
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
    const apiKey = process.env.VISION_API_KEY?.trim();
    const model = process.env.VISION_MODEL?.trim() || "gemini-2.5-flash";

    // If no image or no vision key configured, return honest symptom checklist fallback
    if (!(file instanceof File) || !apiKey) {
      return NextResponse.json({
        ok: true,
        result: buildPreliminaryObservation({
          cropSlug,
          symptoms: parsedSymptoms,
          locale,
        }),
      });
    }

    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { ok: false, message: "Only JPG, PNG, or WebP images are allowed." },
        { status: 400 },
      );
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Image size must be between 1 byte and 5 MB." },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const base64Data = Buffer.from(bytes).toString("base64");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const languageName =
        locale === "mr"
          ? "Marathi (मराठी देवनागरी लिपी — फक्त मराठीत उत्तर द्या)"
          : locale === "hi"
            ? "Hindi (हिंदी देवनागरी लिपि — केवल हिंदी में उत्तर दें)"
            : "English";

      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${VISION_PROMPT}\n\nREQUIRED OUTPUT LANGUAGE: ${languageName}\nCrop: ${effectiveCrop}\nSelected symptoms: ${parsedSymptoms.join(", ") || "none"}\nFarmer description: ${problemDescription || "none"}`,
                },
                {
                  inlineData: {
                    mimeType: file.type,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 700,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const fallback = buildPreliminaryObservation({
          cropSlug,
          symptoms: parsedSymptoms,
          locale,
        });
        return NextResponse.json({
          ok: true,
          result: {
            ...fallback,
            uncertaintyNote:
              locale === "hi"
                ? `लाइव विज़न AI सेवा से त्रुटि (HTTP ${res.status}) — नीचे लक्षण-आधारित प्रारंभिक मार्गदर्शन दिया गया है।`
                : locale === "mr"
                  ? `लाईव्ह व्हिजन AI सेवेतून त्रुटी (HTTP ${res.status}) — खाली लक्षणांवर आधारित प्राथमिक मार्गदर्शन दिले आहे.`
                  : `Live vision AI returned HTTP ${res.status} — showing symptom-based preliminary guidance instead.`,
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
            : "Preliminary visual observation only — NOT a confirmed diagnosis.";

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
      { ok: false, message: "Could not analyze image right now. Please try again." },
      { status: 500 },
    );
  }
}
