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
  if (n.includes("aarohi") || n.includes("swara") || n.includes("neerja"))
    score += 40;
  if (n.includes("google")) score += 30;
  if (n.includes("madhur") || n.includes("manohar") || n.includes("prabhat"))
    score += 25;
  if (n.includes("microsoft")) score += 15;
  return score;
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: SupportedLocale,
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  // Important: many Windows/Android devices lack a standalone mr-IN TTS voice
  // but ship a natural Devanagari hi-IN voice (e.g., Google हिन्दी / Microsoft Swara).
  // Falling back mr -> hi prevents the browser from speaking Marathi with an English voice.
  const preferences: string[] =
    locale === "mr"
      ? ["mr-in", "mr", "hi-in", "hi"]
      : locale === "hi"
        ? ["hi-in", "hi", "mr-in", "mr"]
        : ["en-in", "en-gb", "en-us", "en"];

  for (const pref of preferences) {
    const matches = voices
      .filter((v) => v.lang.toLowerCase().startsWith(pref))
      .sort((a, b) => scoreVoiceQuality(b) - scoreVoiceQuality(a));
    if (matches[0]) return matches[0];
  }

  return null;
}

export function useSpeechVoice(locale: SupportedLocale) {
  const [sttSupported, setSttSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef<string>("");
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    setSttSupported(getRecognitionCtor() !== null);
    const hasTts =
      typeof window !== "undefined" && "speechSynthesis" in window;
    setTtsSupported(hasTts);

    if (!hasTts) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) voicesRef.current = list;
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener("voiceschanged", loadVoices);
    };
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
        setVoiceError(
          {
            en: "Voice input is not supported in this browser.",
            hi: "यहाँ माइक उपलब्ध नहीं है। लिखकर पूछें।",
            mr: "इथे माईक उपलब्ध नाही. लिहून विचारा.",
          }[locale],
        );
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

        const combined = `${finalText}${interimText}`
          .replace(/\s+/g, " ")
          .trim();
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
          setVoiceError(
            {
              en: "Microphone permission denied. Please allow mic access or type.",
              hi: "माइक की अनुमति दें या लिखकर पूछें।",
              mr: "माईकला परवानगी द्या किंवा लिहून विचारा.",
            }[locale],
          );
        } else if (event.error === "no-speech") {
          setVoiceError(
            {
              en: "No speech detected. Please speak clearly near the microphone.",
              hi: "आवाज़ नहीं आई। माइक के पास बोलें।",
              mr: "आवाज आला नाही. माईकजवळ बोला.",
            }[locale],
          );
        } else if (event.error !== "aborted") {
          setVoiceError(
            {
              en: "Could not capture speech. Please try again or type.",
              hi: "आवाज़ समझ नहीं आई। फिर बोलें या लिखें।",
              mr: "आवाज समजला नाही. पुन्हा बोला किंवा लिहा.",
            }[locale],
          );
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
        setVoiceError(
          {
            en: "Could not start microphone.",
            hi: "माइक चालू नहीं हुआ। लिखकर पूछें।",
            mr: "माईक सुरू झाला नाही. लिहून विचारा.",
          }[locale],
        );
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
      const liveVoices = synth.getVoices();
      const voices = liveVoices.length > 0 ? liveVoices : voicesRef.current;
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
