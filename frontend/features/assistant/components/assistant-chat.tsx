"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  ExternalLink,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  Volume2,
} from "lucide-react";
import { BrandLeafIcon } from "@frontend/components/layout/brand-logo";
import { Badge } from "@frontend/components/ui/badge";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import { cn } from "@frontend/lib/utils/cn";
import type { AssistantReply } from "@backend/providers/ai-chat";

interface ChatEntry {
  id: string;
  question: string;
  reply: AssistantReply;
}

const CHAT_COPY = {
  en: {
    welcomeTitle: "How can I help your farm today?",
    welcomeSub: "Ask in English, Hindi, or Marathi — type or tap the mic.",
    newChat: "New chat",
    doctorShort: "Crop Doctor",
    thinkingLabel: "Thinking…",
    you: "You",
  },
  hi: {
    welcomeTitle: "आज आपकी खेती में क्या मदद करूँ?",
    welcomeSub: "हिंदी, मराठी या अंग्रेज़ी में पूछें — लिखें या माइक दबाएँ।",
    newChat: "नई चैट",
    doctorShort: "क्रॉप डॉक्टर",
    thinkingLabel: "सोच रहे हैं…",
    you: "आप",
  },
  mr: {
    welcomeTitle: "आज तुमच्या शेतीसाठी काय मदत करू?",
    welcomeSub: "मराठी, हिंदी किंवा इंग्रजीमध्ये विचारा — टाईप करा किंवा माईक दाबा.",
    newChat: "नवीन चॅट",
    doctorShort: "क्रॉप डॉक्टर",
    thinkingLabel: "उत्तर शोधत आहे…",
    you: "तुम्ही",
  },
} as const;

const CHAT_STORAGE_KEY = "kisanmitra_assistant_chat_v1";
const MAX_SAVED_MESSAGES = 20;

export function AssistantChat({ configured }: { configured: boolean }) {
  const { locale, dict } = useI18n();
  const copy = CHAT_COPY[locale];
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q")?.trim() ?? "";

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [transcriptNotice, setTranscriptNotice] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const autoAskedRef = useRef(false);

  const voice = useSpeechVoice(locale);
  const { setChatbotMicActive, question, clearQuestion } = useVoiceContext();

  // Restore saved chat history safely from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setEntries(parsed.slice(-MAX_SAVED_MESSAGES) as ChatEntry[]);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist recent conversation messages so refresh never loses context
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (entries.length === 0) {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          CHAT_STORAGE_KEY,
          JSON.stringify(entries.slice(-MAX_SAVED_MESSAGES)),
        );
      }
    } catch {
      // ignore storage quota errors
    }
  }, [entries, hydrated]);

  useEffect(() => {
    setChatbotMicActive(voice.isListening);
    return () => setChatbotMicActive(false);
  }, [voice.isListening, setChatbotMicActive]);

  useEffect(() => {
    if (entries.length || loading) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [entries.length, loading]);

  const askQuestion = useCallback(
    async (questionText: string) => {
      const trimmed = questionText.trim();
      if (trimmed.length < 2 || loading) return;

      setLoading(true);
      setPendingQuestion(trimmed);
      setErrorMessage(null);
      setInput("");
      setTranscriptNotice(false);

      try {
        const res = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed, locale, previousQuestions: entries.slice(-3).map(e => e.question) }),
        });
        const json = (await res.json()) as
          | AssistantReply
          | { ok: false; message: string };

        if (!res.ok || !json.ok) {
          setInput(value => value || trimmed);
          setErrorMessage(json.ok ? dict.common.errorTitle : json.message);
          return;
        }

        // Chronological order: newest message at the bottom like a real chat app
        setEntries((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            question: trimmed,
            reply: json,
          },
        ]);
      } catch {
        setInput(value => value || trimmed);
        setErrorMessage(dict.common.errorDescription);
      } finally {
        setLoading(false);
        setPendingQuestion(null);
      }
    },
    [dict.common.errorDescription, dict.common.errorTitle, entries, loading, locale],
  );

  // Keep spoken questions out of URLs, browser history and access logs.
  useEffect(() => {
    if (question && !loading && !autoAskedRef.current) {
      autoAskedRef.current = true;
      clearQuestion();
      void askQuestion(question);
    }
  }, [question, clearQuestion, loading, askQuestion]);

  // Preserve existing deep links.
  useEffect(() => {
    if (initialQuery && !autoAskedRef.current) {
      autoAskedRef.current = true;
      void askQuestion(initialQuery);
    }
  }, [initialQuery, askQuestion]);

  const starters = [
    dict.assistant.starter1,
    dict.assistant.starter2,
    dict.assistant.starter3,
    dict.assistant.starter4,
  ];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void askQuestion(input);
  }

  function handleReset() {
    voice.stopSpeaking();
    voice.stopListening();
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore storage error
    }
    setEntries([]);
    setInput("");
    setErrorMessage(null);
    setTranscriptNotice(false);
  }

  return (
    <div className="flex h-[calc(100dvh-160px)] min-h-[540px] flex-col overflow-hidden rounded-[18px] border border-border bg-surface shadow-[0_2px_10px_rgba(20,53,31,0.05)] md:h-[calc(100dvh-124px)]">
      {/* Compact Top Chat Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card-cream/70 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-xs">
            <BrandLeafIcon className="h-5 w-5 text-white" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-serif text-base font-bold text-heading sm:text-xl">
              <span className="sm:hidden">KisanMitra AI</span>
              <span className="hidden sm:inline">{dict.assistant.title}</span>
            </h1>
            <p className="truncate text-[11px] text-muted sm:text-xs">
              {configured ? dict.assistant.modeLive : dict.assistant.modeFallback}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {entries.length > 0 ? (
            <button
              type="button"
              aria-label={copy.newChat} disabled={loading} onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-background sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{copy.newChat}</span>
            </button>
          ) : null}

          <Link
            href="/assistant/doctor"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-primary/25 bg-weather-bg px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white sm:text-sm"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.doctorShort}</span>
          </Link>
        </div>
      </div>

      {/* Scrollable Conversation Area */}
      <div className="flex-1 overflow-y-auto [overflow-wrap:anywhere] bg-background/60 px-4 py-5 sm:px-6">
        {!configured ? (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-accent/50 bg-accent/15 p-3 text-xs text-heading sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">{dict.assistant.notConfiguredTitle}</p>
              <p className="mt-0.5 text-muted">{dict.assistant.notConfiguredBody}</p>
            </div>
          </div>
        ) : null}

        {entries.length === 0 && !loading ? (
          <div className="mx-auto flex min-h-full max-w-lg flex-col items-center justify-center py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-weather-bg text-primary">
              <BrandLeafIcon className="h-7 w-8 text-primary" />
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-heading">
              {copy.welcomeTitle}
            </h2>
            <p className="mt-1.5 text-sm text-muted">{copy.welcomeSub}</p>

            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {starters.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void askQuestion(prompt)}
                  className="min-h-[46px] rounded-xl border border-border bg-surface px-4 py-3 text-left text-sm font-medium text-heading shadow-[0_1px_2px_rgba(20,53,31,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card-cream"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-3">
                {/* User Message Bubble (Right) */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary-button px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-xs sm:max-w-[75%]">
                    {entry.question}
                  </div>
                </div>

                {/* Assistant Message Bubble (Left) */}
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-weather-bg text-primary"
                    aria-hidden="true"
                  >
                    <BrandLeafIcon className="h-4 w-4 text-primary" />
                  </span>

                  <div className="max-w-[88%] space-y-3 rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3 shadow-[0_1px_3px_rgba(20,53,31,0.04)] sm:max-w-[78%]">
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-foreground">
                      {entry.reply.answer}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {voice.ttsSupported ? (
                        <button
                          type="button"
                          onClick={() =>
                            voice.isSpeaking
                              ? voice.stopSpeaking()
                              : voice.speak(entry.reply.answer)
                          }
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-card-cream px-3 text-xs font-semibold text-heading transition-colors hover:border-primary/40 hover:bg-weather-bg"
                        >
                          {voice.isSpeaking ? (
                            <>
                              <Square className="h-3 w-3" aria-hidden="true" />
                              {dict.voice.stopAudio}
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                              {dict.voice.listenAnswer}
                            </>
                          )}
                        </button>
                      ) : null}

                      <Badge
                        variant={
                          entry.reply.mode === "live_ai" ? "primary" : "accent"
                        }
                      >
                        {entry.reply.mode === "live_ai"
                          ? dict.assistant.modeLive
                          : dict.assistant.modeFallback}
                      </Badge>
                    </div>

                    {entry.reply.rag.citations.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
                        {entry.reply.rag.citations.map((c) => (
                          <Link
                            key={c.id}
                            href={c.href}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-primary/20 bg-weather-bg px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                          >
                            {c.title}
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {entry.reply.rag.suggestedVideoSearch ? (
                      <a
                        href={entry.reply.rag.suggestedVideoSearch.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-info underline-offset-4 hover:underline"
                      >
                        {dict.assistant.relatedVideo}:{" "}
                        {entry.reply.rag.suggestedVideoSearch.title}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}

            {/* Pending User Bubble + Animated Thinking Bubble */}
            {loading && pendingQuestion ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary-button px-4 py-2.5 text-[15px] text-white sm:max-w-[75%]">
                    {pendingQuestion}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-weather-bg text-primary"
                    aria-hidden="true"
                  >
                    <BrandLeafIcon className="h-4 w-4 text-primary" />
                  </span>
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3 text-sm text-muted"
                  >
                    <span className="flex gap-1">
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse" />
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse [animation-delay:150ms]" />
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse [animation-delay:300ms]" />
                    </span>
                    {copy.thinkingLabel}
                  </div>
                </div>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Bottom Sticky Composer */}
      <div className="border-t border-border bg-surface px-3 py-3 sm:px-5">
        {voice.isListening ? (
          <p
            role="status"
            className="mb-2 flex items-center gap-2 text-xs font-semibold text-danger"
          >
            <span className="h-2 w-2 rounded-full bg-danger animate-pulse" />
            {dict.voice.listening}
          </p>
        ) : null}

        {transcriptNotice ? (
          <p className="mb-2 text-xs text-muted">{dict.voice.reviewTranscript}</p>
        ) : null}

        {voice.voiceError ? (
          <p role="alert" className="mb-2 text-xs text-danger">
            {voice.voiceError}
          </p>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="mb-2 text-xs font-medium text-danger">
            {errorMessage}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="flex w-full min-w-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/assistant/doctor"
            aria-label={dict.doctor.openButton}
            title={dict.doctor.openButton}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card-cream text-heading transition-colors hover:border-primary/40 hover:bg-weather-bg sm:h-11 sm:w-11"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
          </Link>

          <label htmlFor="assistant-input" className="sr-only">
            {dict.assistant.placeholder}
          </label>
          <input
            id="assistant-input"
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setTranscriptNotice(false);
            }}
            placeholder={
              locale === "mr"
                ? "प्रश्न विचारा…"
                : locale === "hi"
                  ? "प्रश्न पूछें…"
                  : "Ask a farming question…"
            }
            maxLength={600}
            className="min-h-[40px] min-w-0 flex-1 rounded-full border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted/80 focus:border-primary focus:outline-none sm:min-h-[44px] sm:px-4 sm:text-[15px]"
          />

          {voice.sttSupported ? (
            <button
              type="button"
              onClick={() => {
                if (voice.isListening) {
                  voice.stopListening();
                } else {
                  setTranscriptNotice(false);
                  voice.startListening((text) => {
                    setInput(text);
                    setTranscriptNotice(true);
                  });
                }
              }}
              aria-label={
                voice.isListening ? dict.voice.micStop : dict.voice.micStart
              }
              title={voice.isListening ? dict.voice.micStop : dict.voice.micStart}
              className={cn(
                "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer sm:h-11 sm:w-11",
                voice.isListening
                  ? "border-danger bg-danger text-white"
                  : "border-border bg-card-cream text-primary hover:border-primary/40 hover:bg-weather-bg",
              )}
            >
              {voice.isListening ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : null}

          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            aria-label={dict.assistant.askButton}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-button text-white transition-colors hover:bg-primary disabled:opacity-45 cursor-pointer sm:h-11 sm:w-11"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{dict.assistant.safetyNote}</span>
        </p>
      </div>
    </div>
  );
}
