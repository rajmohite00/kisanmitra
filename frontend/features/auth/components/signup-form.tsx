"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { BRAND } from "@frontend/lib/config/brand";
import { LOCALE_META } from "@frontend/i18n/config";
import { useI18n } from "@frontend/i18n/provider";
import { signUpAction } from "@backend/features/auth/actions";
import { SupabaseNotConfiguredNotice } from "@frontend/features/auth/components/auth-notice";
import { GoogleSignInButton } from "@frontend/features/auth/components/google-signin-button";

export function SignupForm({ configured, fromSell }: { configured: boolean; fromSell: boolean }) {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await signUpAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      if (result.data.emailConfirmationRequired) {
        setSuccessMessage(dict.auth.checkEmailConfirm);
        return;
      }

      router.replace(fromSell ? "/sell" : "/account");
      router.refresh();
    });
  }

  return (
    <Card className="mx-auto w-full max-w-md space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {dict.auth.signupTitle}
        </h1>
        <p className="mt-1.5 text-sm text-muted sm:text-base">
          {dict.auth.signupSubtitle}
        </p>
      </div>

      {!configured ? <SupabaseNotConfiguredNotice /> : null}

      <GoogleSignInButton
        configured={configured}
        nextPath={fromSell ? "/sell" : "/account"}
      />

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary"
        >
          {successMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="signup-name"
          name="displayName"
          type="text"
          autoComplete="name"
          required
          label={dict.auth.displayName}
          error={fieldErrors.displayName}
          disabled={!configured || isPending}
        />

        <Input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          label={dict.auth.email}
          error={fieldErrors.email}
          disabled={!configured || isPending}
        />

        <Input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          label={dict.auth.password}
          helperText={dict.auth.passwordHelp}
          error={fieldErrors.password}
          disabled={!configured || isPending}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="signup-locale"
            className="text-sm font-medium text-foreground sm:text-base"
          >
            {dict.auth.preferredLanguage}
          </label>
          <select
            id="signup-locale"
            name="preferredLocale"
            defaultValue={locale}
            disabled={!configured || isPending}
            className="min-h-[46px] w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
          >
            {BRAND.supportedLocales.map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].nativeLabel}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!configured || isPending}
        >
          {isPending ? dict.auth.signingUp : dict.auth.signUpButton}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        {dict.auth.haveAccountPrompt}{" "}
        <Link
          href={fromSell ? "/login?from=sell" : "/login"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {dict.auth.goToSignIn}
        </Link>
      </p>
    </Card>
  );
}
