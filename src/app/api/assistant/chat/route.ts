import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { generateFarmingAssistantReply } from "@backend/providers/ai-chat";

const chatSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Please enter a question.")
    .max(600, "Question is too long (max 600 characters)."),
  locale: z.enum(["en", "hi", "mr"]).default("en"),
});

export async function POST(request: NextRequest) {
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
