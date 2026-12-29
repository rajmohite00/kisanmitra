"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, LogOut, ShieldCheck } from "lucide-react";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import {
  changePasswordAction,
  signOutAllDevicesAction,
} from "@backend/features/auth/security-actions";
import { SupabaseNotConfiguredNotice } from "@frontend/features/auth/components/auth-notice";

export function SecuritySettingsPanel({
  configured,
  authenticated,
}: {
  configured: boolean;
  authenticated: boolean;
}) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [isGlobalOut, startGlobalOut] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    const form = event.currentTarget;
    const formData = new FormData(form);

    startSaving(async () => {
      const result = await changePasswordAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSuccessMessage(result.data.message);
      form.reset();
    });
  }

  function handleLogoutAll() {
    setErrorMessage(null);
    startGlobalOut(async () => {
      const result = await signOutAllDevicesAction();
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      router.push("/");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/account"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to account
      </Link>

      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-1 h-8 w-8 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Account Security
          </h1>
          <p className="mt-1 text-base text-muted">
            Password rules, active sessions, and free-tier security status.
          </p>
        </div>
      </div>

      {!configured ? <SupabaseNotConfiguredNotice /> : null}

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>Change password</CardTitle>
        </div>
        <CardDescription>
          Minimum 8 characters with uppercase, lowercase, and a number. Passwords are hashed by Supabase Auth (bcrypt + salt) and never stored locally.
        </CardDescription>

        {errorMessage ? (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {errorMessage}
          </p>
        ) : null}
        {successMessage ? (
          <p role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
            {successMessage}
          </p>
        ) : null}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            label="New password"
            disabled={!configured || !authenticated || isSaving}
          />
          <Input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            label="Confirm new password"
            disabled={!configured || !authenticated || isSaving}
          />
          <Button
            type="submit"
            size="md"
            disabled={!configured || !authenticated || isSaving}
          >
            {isSaving ? "Updating..." : "Update password"}
          </Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Logout from all devices</CardTitle>
        <CardDescription>
          Revokes all active Supabase sessions associated with your account globally.
        </CardDescription>
        <Button
          type="button"
          variant="danger"
          size="md"
          disabled={!configured || !authenticated || isGlobalOut}
          onClick={handleLogoutAll}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {isGlobalOut ? "Signing out..." : "Sign out all devices"}
        </Button>
      </Card>

      <Card className="space-y-2 border-info/25 bg-info/5">
        <CardTitle className="text-base">
          MFA (TOTP), Login History & Account Deletion
        </CardTitle>
        <CardDescription className="text-sm">
          Supabase Auth supports optional TOTP authenticator MFA on the free tier once connected. Automated suspicious-login emails and self-service permanent account deletion require server-side admin verification and are not enabled in unconfigured demo mode.
        </CardDescription>
      </Card>
    </div>
  );
}
