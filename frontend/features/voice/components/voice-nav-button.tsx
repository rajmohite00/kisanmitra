"use client";

import { usePathname } from "next/navigation";
import { Mic } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { cn } from "@frontend/lib/utils/cn";

export function VoiceNavButton({ className }: { className?: string }) {
  const pathname = usePathname();
  const { locale } = useI18n();
  const { openPanel, isListening, chatbotMicActive } = useVoiceContext();

  // Hide the universal mic while the chatbot conversation owns the microphone
  if (chatbotMicActive || pathname.startsWith("/assistant")) {
    return null;
  }

  const label =
    locale === "mr"
      ? "व्हॉइस सहायक"
      : locale === "hi"
        ? "वॉइस सहायक"
        : "Voice Assistant";

  return (
    <button
      type="button"
      onClick={()=>openPanel()}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
        isListening
          ? "border-danger bg-danger text-white"
          : "border-border bg-surface text-primary hover:border-primary/40 hover:bg-primary/5",
        className,
      )}
    >
      <Mic className={cn("h-4 w-4", isListening && "animate-pulse")} aria-hidden="true" />
    </button>
  );
}
