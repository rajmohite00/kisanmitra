import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientKeyFromHeaders,
} from "@backend/security/rate-limit";
import { parseVoiceListingDraft } from "@frontend/features/voice/voice-listing";

const bodySchema = z.object({
  text: z.string().trim().min(1).max(600),
  locale: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

const parsedOutputSchema = z.object({
  cropSlug: z
    .enum(["onion", "wheat", "soybean", "tomato", "cotton", "sugarcane", "rice", "other"])
    .nullish(),
  customCropName: z.string().max(60).nullish(),
  variety: z.string().max(60).nullish(),
  grade: z.enum(["a", "b", "standard"]).nullish(),
  quantity: z.number().positive().max(1_000_000).nullish(),
  unit: z.enum(["kg", "quintal"]).nullish(),
  pricePerUnit: z.number().positive().max(10_000_000).nullish(),
  state: z.string().max(60).nullish(),
  district: z.string().max(60).nullish(),
  description: z.string().max(300).nullish(),
});

const PARSE_PROMPT = `Extract structured crop listing fields from a farmer's natural sentence in English, Hindi, Marathi, Hinglish, or Roman Marathi.
Respond ONLY with a valid JSON object (no markdown, no explanation). Omit any field that is not clearly mentioned.
Allowed keys:
- cropSlug: one of "onion", "wheat", "soybean", "tomato", "cotton", "sugarcane", "rice", "other"
  (kanda/pyaz/कांदा/प्याज -> "onion", gehu/gahu/गहू/गेहूं -> "wheat", soya/सोयाबीन -> "soybean", tamatar/टमाटर/टोमॅटो -> "tomato", kapus/kapas/कापूस/कपास -> "cotton", oos/ganna/ऊस/गन्ना -> "sugarcane", bhat/dhan/chawal/तांदूळ/धान/चावल -> "rice", anything else -> "other")
- customCropName: string (only if cropSlug is "other")
- variety: string
- grade: "a", "b", or "standard"
- quantity: positive number
- unit: "kg" or "quintal" (kilo/किलो -> "kg", quintal/qtl/क्विंटल -> "quintal")
- pricePerUnit: positive number (ONLY if a price/rate/rs/रुपये is mentioned)
- state: string (e.g. "Maharashtra" if Nashik/Pune/Nagpur/Kolhapur mentioned)
- district: string
- description: short clean summary`;

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: getClientKeyFromHeaders(request.headers, "parse-listing"),
    limit: 25,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many requests. Please try again shortly." },
      { status: 429 },
    );
  }

  try {
    const raw: unknown = await request.json();
    const parsedBody = bodySchema.safeParse(raw);
    if (!parsedBody.success) {
      return NextResponse.json(
        { ok: false, message: "Please say or type your crop details." },
        { status: 400 },
      );
    }

    const text = parsedBody.data.text;
    const locale = parsedBody.data.locale;
    const regexFallback = parseVoiceListingDraft(text);

    const apiKey = process.env.AI_API_KEY?.trim();
    const baseUrl =
      process.env.AI_BASE_URL?.trim().replace(/\/+$/, "") ||
      "https://api.groq.com/openai/v1";
    const model = process.env.AI_MODEL?.trim() || "qwen/qwen3.8-27b";

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        source: "regex",
        draft: regexFallback,
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_tokens: 250,
          messages: [
            {
              role: "system",
              content: `${PARSE_PROMPT}\n- Write "description" ONLY in language code "${locale}" (mr = Marathi, hi = Hindi, en = English).`,
            },
            { role: "user", content: text },
          ],
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        return NextResponse.json({
          ok: true,
          source: "regex",
          draft: regexFallback,
        });
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = json.choices?.[0]?.message?.content?.trim() ?? "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json({
          ok: true,
          source: "regex",
          draft: regexFallback,
        });
      }

      const parsedJson = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
      const validated = parsedOutputSchema.safeParse(parsedJson);
      const cleanedDraft = { ...regexFallback } as Record<string, unknown>;
      if (validated.success) {
        for (const [k, v] of Object.entries(validated.data)) {
          if (v !== null && v !== undefined && v !== "") {
            cleanedDraft[k] = v;
          }
        }
      }

      return NextResponse.json({
        ok: true,
        source: "ai",
        draft: cleanedDraft,
      });
    } catch {
      return NextResponse.json({
        ok: true,
        source: "regex",
        draft: regexFallback,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON request." },
      { status: 400 },
    );
  }
}
