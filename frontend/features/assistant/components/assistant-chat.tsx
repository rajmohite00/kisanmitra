"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  ExternalLink,
  MessageSquareText,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Square,
  Volume2,
} from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import { useVoiceContext } from "@frontend/features/voice/voice-context";
import type { AssistantReply } from "@backend/providers/ai-chat";

interface ChatEntry {
  id: string;
  question: string;
  reply: AssistantReply;
}

export function AssistantChat({ configured }: { configured: boolean }) {
  const { locale, dict } = useI18n();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [transcriptNotice, setTranscriptNotice] = useState(false);
  const voice = useSpeechVoice(locale);
  const { setChatbotMicActive } = useVoiceContext();

  useEffect(() => {
    setChatbotMicActive(voice.isListening);
    return () => setChatbotMicActive(false);
  }, [voice.isListening, setChatbotMicActive]);

  const starters = [
    dict.assistant.starter1,
    dict.assistant.starter2,
    dict.assistant.starter3,
    dict.assistant.starter4,
  ];

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, locale }),
      });
      const json = (await res.json()) as
        | AssistantReply
        | { ok: false; message: string };

      if (!res.ok || !json.ok) {
        setErrorMessage(json.ok ? dict.common.errorTitle : json.message);
        return;
      }

      setEntries((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question: trimmed,
          reply: json,
        },
        ...prev,
      ]);
      setInput("");
    } catch {
      setErrorMessage(dict.common.errorDescription);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void askQuestion(input);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <MessageSquareText className="h-8 w-8 text-primary" aria-hidden="true" />
            {dict.assistant.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.assistant.subtitle}</p>
        </div>
        <Link
          href="/assistant/doctor"
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          {dict.doctor.openButton}
        </Link>
      </div>

      {!configured ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.assistant.notConfiguredTitle}</p>
            <p className="mt-0.5 text-foreground/85">
              {dict.assistant.notConfiguredBody}
            </p>
          </div>
        </div>
      ) : null}

      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {starters.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void askQuestion(prompt)}
              disabled={loading}
              className="min-h-[40px] rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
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
            placeholder={dict.assistant.placeholder}
            maxLength={600}
            className="min-h-[48px] flex-1 rounded-xl border border-border bg-background px-4 text-base text-foreground placeholder:text-muted/80"
          />
          {voice.sttSupported ? (
            <Button
              type="button"
              variant={voice.isListening ? "danger" : "secondary"}
              size="lg"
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
            >
              {voice.isListening ? (
                <>
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                  {dict.voice.micStop}
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  {dict.voice.micStart}
                </>
              )}
            </Button>
          ) : null}
          <Button type="submit" size="lg" disabled={loading || input.trim().length < 2}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {loading ? dict.assistant.thinking : dict.assistant.askButton}
          </Button>
        </form>

        {voice.isListening ? (
          <p role="status" className="text-sm font-medium text-primary">
            {dict.voice.listening}
          </p>
        ) : null}
        {transcriptNotice ? (
          <p className="text-xs text-muted">{dict.voice.reviewTranscript}</p>
        ) : null}
        {voice.voiceError ? (
          <p role="alert" className="text-sm text-danger">
            {voice.voiceError}
          </p>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {errorMessage}
          </p>
        ) : null}
      </Card>

      <div className="space-y-4">
        {entries.map((entry) => (
          <Card key={entry.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <p className="font-semibold text-foreground">{entry.question}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant={entry.reply.mode === "live_ai" ? "primary" : "accent"}>
                  {entry.reply.mode === "live_ai"
                    ? dict.assistant.modeLive
                    : dict.assistant.modeFallback}
                </Badge>
                <Badge variant="info">
                  {dict.assistant.routeLabel}: {entry.reply.rag.route}
                </Badge>
              </div>
            </div>

            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground sm:text-base">
              {entry.reply.answer}
            </p>

            {voice.ttsSupported ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() =>
                    voice.isSpeaking
                      ? voice.stopSpeaking()
                      : voice.speak(entry.reply.answer)
                  }
                >
                  {voice.isSpeaking ? (
                    <>
                      <Square className="h-4 w-4" aria-hidden="true" />
                      {dict.voice.stopAudio}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      {dict.voice.listenAnswer}
                    </>
                  )}
                </Button>
              </div>
            ) : null}

            {entry.reply.rag.citations.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {dict.assistant.sourcesHeading}
                </p>
                <div className="flex flex-wrap gap-2">
                  {entry.reply.rag.citations.map((c) => (
                    <Link
                      key={c.id}
                      href={c.href}
                      className="inline-flex min-h-[38px] items-center rounded-xl border border-primary/25 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10"
                    >
                      {c.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {entry.reply.rag.suggestedVideoSearch ? (
              <a
                href={entry.reply.rag.suggestedVideoSearch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-info underline-offset-4 hover:underline"
              >
                {dict.assistant.relatedVideo}: {entry.reply.rag.suggestedVideoSearch.title}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </Card>
        ))}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{dict.assistant.safetyNote}</span>
      </p>
    </div>
  );
}
