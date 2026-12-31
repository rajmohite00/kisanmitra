"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@frontend/lib/supabase/client";
import { useI18n } from "@frontend/i18n/provider";

const COPY = {
  en: {
    button: "Continue with Google",
    loading: "Opening Google…",
    or: "or",
    error: "Google sign-in is not enabled yet. Please use email and password or enable Google in Supabase.",
  },
  hi: {
    button: "Google से जारी रखें",
    loading: "Google खुल रहा है…",
    or: "या",
    error: "Google लॉगिन अभी चालू नहीं है। कृपया ईमेल और पासवर्ड का उपयोग करें।",
  },
  mr: {
    button: "Google ने पुढे जा",
    loading: "Google उघडत आहे…",
    or: "किंवा",
    error: "Google लॉगिन अद्याप सुरू केलेले नाही. कृपया ईमेल व पासवर्ड वापरा.",
  },
} as const;

export function GoogleSignInButton({
  configured,
  nextPath = "/account",
}: {
  configured: boolean;
  nextPath?: string;
}) {
  const { locale } = useI18n();
  const c = COPY[locale];
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(c.error);
      return;
    }

    setLoading(true);
    const safeNext = nextPath.startsWith("/") ? nextPath : "/account";
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (oauthError) {
      setLoading(false);
      setError(oauthError.message || c.error);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={!configured || loading}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-3 rounded-[10px] border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-card-cream disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        {loading ? c.loading : c.button}
      </button>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : null}

      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs font-medium uppercase tracking-wide text-muted">
          {c.or}
        </span>
        <div className="flex-1 border-t border-border" />
      </div>
    </div>
  );
}
