"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SupportedLocale } from "@frontend/lib/config/brand";
import { getSpeechLang } from "@frontend/features/voice/voice-config";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function scoreVoiceQuality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let score = 0;
  // Prefer crisp natural/neural Indian voices (Edge/Chrome ship these free!)
  if (n.includes("natural") || n.includes("neural")) score += 50;
  if (n.includes("aarohi") || n.includes("swara") || n.includes("neerja")) score += 40;
  if (n.includes("google")) score += 30;
  if (n.includes("madhur") || n.includes("manohar") || n.includes("prabhat")) score += 25;
  if (n.includes("microsoft")) score += 15;
  return score;
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: SupportedLocale,
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const preferences: string[] =
    locale === "mr"
      ? ["mr-in", "mr", "hi-in", "hi", "en-in"]
      : locale === "hi"
        ? ["hi-in", "hi", "mr-in", "en-in"]
        : ["en-in", "en-gb", "en-us", "en"];

  for (const pref of preferences) {
    const matches = voices
      .filter((v) => v.lang.toLowerCase().startsWith(pref))
      .sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));
    if (matches[0]) return matches[0];
  }

  return voices[0] ?? null;
}

export function useSpeechVoice(locale: SupportedLocale) {
  const [sttSupported, setSttSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef<string>("");

  useEffect(() => {
    setSttSupported(getRecognitionCtor() !== null);
    setTtsSupported(
      typeof window !== "undefined" && "speechSynthesis" in window,
    );
  }, []);

  // Cancel active speech when locale changes or unmounts
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [locale]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (
      onTranscript: (text: string) => void,
      options?: { onFinal?: (text: string) => void; langOverride?: string },
    ) => {
      setVoiceError(null);
      finalTranscriptRef.current = "";
      const Ctor = getRecognitionCtor();
      if (!Ctor) {
        setVoiceError("Voice input is not supported in this browser.");
        return;
      }

      recognitionRef.current?.abort();
      const recognition = new Ctor();
      recognition.lang = options?.langOverride ?? getSpeechLang(locale);
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result?.[0]?.transcript ?? "";
          if (result?.isFinal) {
            finalText += `${text} `;
          } else {
            interimText += `${text} `;
          }
        }

        const combined = `${finalText}${interimText}`.replace(/\s+/g, " ").trim();
        if (finalText.trim()) {
          finalTranscriptRef.current = finalText.replace(/\s+/g, " ").trim();
        }
        if (combined) {
          onTranscript(combined);
          finalTranscriptRef.current = combined;
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed") {
          setVoiceError("Microphone permission denied. Please allow mic access or type.");
        } else if (event.error === "no-speech") {
          setVoiceError("No speech detected. Please speak clearly near the microphone.");
        } else if (event.error !== "aborted") {
          setVoiceError("Could not capture speech. Please try again or type.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        const captured = finalTranscriptRef.current.trim();
        if (captured && options?.onFinal) {
          options.onFinal(captured);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        setIsListening(true);
      } catch {
        setVoiceError("Could not start microphone.");
        setIsListening(false);
      }
    },
    [locale],
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();

      const cleaned = text
        .replace(/[*_`#•]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const voices = synth.getVoices();
      const chosen = pickBestVoice(voices, locale);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      } else {
        utterance.lang = getSpeechLang(locale);
      }
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      synth.speak(utterance);
    },
    [locale],
  );

  return {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
