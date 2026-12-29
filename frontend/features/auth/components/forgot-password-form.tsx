"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { requestPasswordResetAction } from "@backend/features/auth/security-actions";
import { SupabaseNotConfiguredNotice } from "@frontend/features/auth/components/auth-notice";

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await requestPasswordResetAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setMessage(result.data.message);
    });
  }

  return (
    <Card className="mx-auto max-w-md space-y-5">
      <Link
        href="/login"
        className={buttonClasses({ variant: "ghost", className: "-ml-2 w-fit" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to sign in
      </Link>

      <div className="flex items-start gap-3">
        <KeyRound className="mt-1 h-6 w-6 text-primary" aria-hidden="true" />
        <div>
          <CardTitle className="text-2xl">Reset password</CardTitle>
          <CardDescription className="mt-1">
            Enter your email address. To protect privacy, the same message is shown whether or not an account exists.
          </CardDescription>
        </div>
      </div>

      {!configured ? <SupabaseNotConfiguredNotice /> : null}
      {errorMessage ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {errorMessage}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          {message}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="reset-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          label="Email address"
          disabled={!configured || isPending}
        />
        <Button type="submit" size="lg" className="w-full" disabled={!configured || isPending}>
          {isPending ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </Card>
  );
}
