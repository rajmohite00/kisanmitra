"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, X } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import {
  parseVoiceNavCommand,
  type VoiceNavMatch,
} from "@frontend/features/voice/voice-nav";

export function VoiceNavButton() {
  const router = useRouter();
  const { locale } = useI18n();
  const voice = useSpeechVoice(locale);
  const [pendingMatch, setPendingMatch] = useState<VoiceNavMatch | null>(null);
  const [notMatched, setNotMatched] = useState(false);

  if (!voice.sttSupported) {
    return null;
  }

  function handleMicClick() {
    setPendingMatch(null);
    setNotMatched(false);
    if (voice.isListening) {
      voice.stopListening();
      return;
    }

    voice.startListening((transcript) => {
      const match = parseVoiceNavCommand(transcript);
      if (match) {
        setPendingMatch(match);
      } else {
        setNotMatched(true);
      }
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleMicClick}
        aria-label={voice.isListening ? "Stop voice navigation" : "Voice navigation"}
        title="Voice navigation"
        className={`inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border transition-colors ${
          voice.isListening
            ? "border-danger bg-danger text-white"
            : "border-border bg-surface text-primary hover:bg-background"
        }`}
      >
        {voice.isListening ? (
          <MicOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Mic className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {pendingMatch ? (
        <div
          role="dialog"
          aria-label="Confirm voice navigation"
          className="absolute right-0 mt-2 z-50 w-64 rounded-2xl border border-border bg-surface p-3 shadow-lg"
        >
          <p className="text-sm font-medium text-foreground">
            Open <strong>{pendingMatch.label}</strong>?
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const target = pendingMatch.href;
                setPendingMatch(null);
                router.push(target);
              }}
              className="min-h-[38px] flex-1 rounded-xl bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => setPendingMatch(null)}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-border text-muted hover:bg-background"
              aria-label="Cancel"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : notMatched ? (
        <div
          role="status"
          className="absolute right-0 mt-2 z-50 w-56 rounded-xl border border-border bg-surface p-3 text-xs text-muted shadow-lg"
        >
          No matching page found. Try saying &quot;Market&quot;, &quot;Rates&quot;, or &quot;Weather&quot;.
          <button
            type="button"
            onClick={() => setNotMatched(false)}
            className="ml-2 font-semibold text-primary"
          >
            OK
          </button>
        </div>
      ) : null}
    </div>
  );
}
