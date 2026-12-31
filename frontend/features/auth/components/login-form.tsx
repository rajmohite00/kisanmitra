"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { signInAction } from "@backend/features/auth/actions";
import { SupabaseNotConfiguredNotice } from "@frontend/features/auth/components/auth-notice";
import { GoogleSignInButton } from "@frontend/features/auth/components/google-signin-button";
import { useI18n } from "@frontend/i18n/provider";

export function LoginForm({ configured, fromSell, listing }: { configured: boolean; fromSell: boolean; listing?: string }) {
  const router = useRouter();
  const { dict } = useI18n();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await signInAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }
      router.replace(listing ? `/market/${listing}` : fromSell ? "/sell" : "/account");
      router.refresh();
    });
  }

  return (
    <Card className="mx-auto w-full max-w-md space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {dict.auth.loginTitle}
        </h1>
        <p className="mt-1.5 text-sm text-muted sm:text-base">
          {dict.auth.loginSubtitle}
        </p>
      </div>

      {!configured ? <SupabaseNotConfiguredNotice /> : null}

      <GoogleSignInButton
        configured={configured}
        nextPath={listing ? `/market/${listing}` : fromSell ? "/sell" : "/account"}
      />

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          label={dict.auth.email}
          error={fieldErrors.email}
          disabled={!configured || isPending}
        />

        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          label={dict.auth.password}
          error={fieldErrors.password}
          disabled={!configured || isPending}
        />

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!configured || isPending}
        >
          {isPending ? dict.auth.signingIn : dict.auth.signInButton}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        {dict.auth.noAccountPrompt}{" "}
        <Link
          href={fromSell ? "/signup?from=sell" : "/signup"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {dict.auth.goToSignUp}
        </Link>
      </p>
    </Card>
  );
}
