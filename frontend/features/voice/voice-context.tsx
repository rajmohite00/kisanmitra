"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Mic,
  MicOff,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import {
  parseVoiceNavCommand,
  type VoiceNavMatch,
} from "@frontend/features/voice/voice-nav";
import { cn } from "@frontend/lib/utils/cn";

export interface VoiceContextValue {
  question: string;
  clearQuestion: () => void;
  isPanelOpen: boolean;
  openPanel: (listen?:boolean) => void;
  closePanel: () => void;
  chatbotMicActive: boolean;
  setChatbotMicActive: (active: boolean) => void;
  isListening: boolean;
  sttSupported: boolean;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function useVoiceContext(): VoiceContextValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoiceContext must be used inside VoiceProvider");
  }
  return ctx;
}

const PANEL_COPY = {
  en: {
    title: "Voice Assistant",
    subtitle: "Speak naturally or type in English, Hindi, or Marathi.",
    listening: "Listening… speak now",
    processing: "Finding matching action…",
    idleHint: "Try: “Show onion market”, “Mandi rates”, “Weather”, or “Sell crop”.",
    placeholder: "Edit transcript or type your request…",
    startMic: "Start speaking",
    stopMic: "Stop listening",
    cancel: "Cancel",
    submit: "Go",
    confirmOpen: "Open page",
    openAction: "Open",
    noMatch:
      "Ask the farming assistant about this question.",
    askAi: "Ask AI Assistant instead",
    unsupported:
      "Microphone input is not supported in this browser. Type your request below.",
  },
  hi: {
    title: "वॉइस सहायक",
    subtitle: "हिंदी, मराठी या अंग्रेज़ी में बोलें या लिखें।",
    listening: "सुन रहे हैं… अभी बोलें",
    processing: "सही पेज खोज रहे हैं…",
    idleHint: "उदाहरण: “मंडी भाव”, “बाज़ार”, “मौसम”, या “फसल बेचें”।",
    placeholder: "बोला गया टेक्स्ट सुधारें या लिखें…",
    startMic: "बोलना शुरू करें",
    stopMic: "सुनना रोकें",
    cancel: "रद्द करें",
    submit: "आगे बढ़ें",
    confirmOpen: "पेज खोलें",
    openAction: "खोलें",
    noMatch:
      "सटीक पेज नहीं मिला। नीचे से AI सहायक से सीधे पूछ सकते हैं।",
    askAi: "AI सहायक से पूछें",
    unsupported:
      "इस ब्राउज़र में माइक उपलब्ध नहीं है। आप नीचे टाइप कर सकते हैं।",
  },
  mr: {
    title: "व्हॉइस सहायक",
    subtitle: "मराठी, हिंदी किंवा इंग्रजीमध्ये बोला किंवा टाईप करा.",
    listening: "ऐकत आहे… आता बोला",
    processing: "योग्य पान शोधत आहे…",
    idleHint: "उदा.: “बाजारभाव”, “बाजार”, “हवामान”, किंवा “पीक विका”.",
    placeholder: "ओळखलेला मजकूर बदला किंवा टाईप करा…",
    startMic: "बोलणे सुरू करा",
    stopMic: "ऐकणे थांबवा",
    cancel: "रद्द करा",
    submit: "जा",
    confirmOpen: "पान उघडा",
    openAction: "उघडा",
    noMatch:
      "थेट पान सापडले नाही. खालील AI सहायकाकडे विचारू शकता.",
    askAi: "AI सहायकाला विचारा",
    unsupported:
      "या ब्राउझरमध्ये माईक उपलब्ध नाही. तुम्ही खाली टाईप करू शकता.",
  },
} as const;

export function VoiceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { locale } = useI18n();
  const voice = useSpeechVoice(locale);

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [chatbotMicActive, setChatbotMicActive] = useState(false);
  const [question, setQuestion] = useState("");
  const [transcript, setTranscript] = useState("");
  const [pendingMatch, setPendingMatch] = useState<VoiceNavMatch | null>(null);
  const [noMatch, setNoMatch] = useState(false);

  const copy = PANEL_COPY[locale];

  const closePanel = useCallback(() => {
    voice.stopListening();
    setIsPanelOpen(false);
    setTranscript("");
    setPendingMatch(null);
    setNoMatch(false);
  }, [voice]);

  // Close panel automatically if chatbot activates its microphone
  useEffect(() => {
    if (chatbotMicActive && isPanelOpen) {
      voice.stopListening();
      setIsPanelOpen(false);
    }
  }, [chatbotMicActive, isPanelOpen, voice]);

  // Close on Escape
  useEffect(() => {
    if (!isPanelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePanel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPanelOpen, closePanel]);

  const evaluateText = useCallback((raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setNoMatch(false);
    const match = parseVoiceNavCommand(clean, locale);
    if (match) {
      setPendingMatch(match);
    } else {
      setPendingMatch(null);
      setNoMatch(true);
    }
  },[locale]);

  const {startListening}=voice;
  const start=useCallback(()=>{
    setPendingMatch(null);
    setNoMatch(false);
    startListening(setTranscript,{onFinal: (finalText)=>{
      setTranscript(finalText);
      evaluateText(finalText);
    }});
  },[startListening,evaluateText]);

  const openPanel = useCallback((listen=false)=>{
    if(chatbotMicActive)return;
    setIsPanelOpen(true);
    setPendingMatch(null);
    setNoMatch(false);
    if(listen)start();
  },[chatbotMicActive,start]);

  function handleStartOrStop() {
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    start();
  }

  function handleConfirmNavigate() {
    if (!pendingMatch) return;
    const target = pendingMatch.href;
    closePanel();
    router.push(target);
  }

  function handleAskAssistant() {
    const q = transcript.trim();
    closePanel();
    setQuestion(q);
    router.push("/assistant");
  }

  const value = useMemo<VoiceContextValue>(
    () => ({
      question,
      clearQuestion: () => setQuestion(""),
      isPanelOpen,
      openPanel,
      closePanel,
      chatbotMicActive,
      setChatbotMicActive,
      isListening: voice.isListening,
      sttSupported: voice.sttSupported,
    }),
    [
      question,
      isPanelOpen,
      openPanel,
      closePanel,
      chatbotMicActive,
      voice.isListening,
      voice.sttSupported,
    ],
  );

  return (
    <VoiceContext.Provider value={value}>
      {children}

      {isPanelOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-3 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="universal-voice-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePanel();
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-surface p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors",
                    voice.isListening
                      ? "bg-danger text-white"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {voice.isListening ? (
                    <Mic className="h-5 w-5 animate-pulse" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2
                      id="universal-voice-title"
                      className="text-lg font-bold text-foreground"
                    >
                      {copy.title}
                    </h2>
                    <span className="rounded-full border border-primary/20 bg-weather-bg px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {locale === "mr"
                        ? "मराठी"
                        : locale === "hi"
                          ? "हिन्दी"
                          : "English"}
                    </span>
                  </div>
                  <p className="text-sm text-muted">{copy.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closePanel}
                aria-label={copy.cancel}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-background hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {voice.isListening ? (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-danger animate-pulse" />
                  {copy.listening}
                </div>
              ) : null}

              {voice.voiceError ? (
                <p
                  role="alert"
                  className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger"
                >
                  {voice.voiceError}
                </p>
              ) : null}

              {!voice.sttSupported ? (
                <p className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-muted">
                  {copy.unsupported}
                </p>
              ) : null}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  evaluateText(transcript);
                }}
                className="space-y-3"
              >
                <label htmlFor="universal-voice-input" className="sr-only">
                  {copy.placeholder}
                </label>
                <textarea
                  id="universal-voice-input"
                  maxLength={600}
                  rows={2}
                  value={transcript}
                  onChange={(e) => {
                    setTranscript(e.target.value);
                    setPendingMatch(null);
                    setNoMatch(false);
                  }}
                  placeholder={copy.placeholder}
                  className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted/80 focus:border-primary focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {voice.sttSupported ? (
                    <button
                      type="button"
                      onClick={handleStartOrStop}
                      className={cn(
                        "inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
                        voice.isListening
                          ? "bg-danger text-white hover:brightness-95"
                          : "bg-primary text-white hover:bg-primary-dark",
                      )}
                    >
                      {voice.isListening ? (
                        <>
                          <Square className="h-4 w-4" aria-hidden="true" />
                          {copy.stopMic}
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4" aria-hidden="true" />
                          {copy.startMic}
                        </>
                      )}
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    disabled={!transcript.trim()}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-background disabled:opacity-50"
                  >
                    {copy.submit}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={closePanel}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-foreground"
                  >
                    <MicOff className="mr-1.5 h-4 w-4 sm:hidden" aria-hidden="true" />
                    {copy.cancel}
                  </button>
                </div>
              </form>

              {pendingMatch ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3.5">
                  <p className="text-sm font-medium text-foreground">
                    {copy.confirmOpen}:{" "}
                    <strong className="text-primary">{pendingMatch.label}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleConfirmNavigate}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
                  >
                    {copy.openAction}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              {noMatch || pendingMatch ? (
                <div className="rounded-2xl border border-border bg-background p-3.5 text-sm text-muted">
                  {noMatch && <p>{copy.noMatch}</p>}
                  <button
                    type="button"
                    disabled={transcript.trim().length < 2 || transcript.length > 600}
                    onClick={handleAskAssistant}
                    className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-primary hover:underline"
                  >
                    {copy.askAi}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              <p className="text-xs text-muted">{copy.idleHint}</p>
            </div>
          </div>
        </div>
      ) : null}
    </VoiceContext.Provider>
  );
}
