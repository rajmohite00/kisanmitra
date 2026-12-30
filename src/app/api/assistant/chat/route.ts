import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { generateFarmingAssistantReply } from "@backend/providers/ai-chat";
import {
  checkRateLimit,
  getClientKeyFromHeaders,
} from "@backend/security/rate-limit";

const chatSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Please enter a question.")
    .max(600, "Question is too long (max 600 characters)."),
  previousQuestions: z.array(z.string().trim().min(2).max(600)).max(3).optional(),
  locale: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: getClientKeyFromHeaders(request.headers, "assistant-chat"),
    limit: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message: "Too many requests. Please wait a moment and try again.",
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid question.",
        },
        { status: 400 },
      );
    }

    const reply = await generateFarmingAssistantReply(parsed.data);
    return NextResponse.json(reply, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, code: "BAD_REQUEST", message: "Invalid JSON request body." },
      { status: 400 },
    );
  }
}
