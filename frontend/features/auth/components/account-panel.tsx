"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, UserCircle2 } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { BRAND } from "@frontend/lib/config/brand";
import type { AuthSessionSummary } from "@backend/domain/types";
import { LOCALE_META } from "@frontend/i18n/config";
import { useI18n } from "@frontend/i18n/provider";
import { signOutAction, updateProfileAction } from "@backend/features/auth/actions";
import { SupabaseNotConfiguredNotice } from "@frontend/features/auth/components/auth-notice";

export function AccountPanel({ session }: { session: AuthSessionSummary }) {
  const router = useRouter();
  const { locale, dict, setLocale } = useI18n();
  const [isSaving, startSaving] = useTransition();
  const [isSigningOut, startSignOut] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!session.configured) {
    return (
      <Card className="mx-auto w-full max-w-xl space-y-5">
        <div className="flex items-center gap-3">
          <UserCircle2 className="h-9 w-9 text-primary" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {dict.auth.accountTitle}
            </h1>
            <p className="text-sm text-muted">{dict.auth.accountSubtitle}</p>
          </div>
        </div>
        <SupabaseNotConfiguredNotice />
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className={buttonClasses({ variant: "secondary" })}>
            {dict.auth.goToSignIn}
          </Link>
          <Link href="/signup" className={buttonClasses({ variant: "primary" })}>
            {dict.auth.goToSignUp}
          </Link>
          <Link
            href="/dashboard"
            className={buttonClasses({ variant: "secondary" })}
          >
            {dict.dashboard.openButton}
          </Link>
          <Link
            href="/dashboard/listings"
            className={buttonClasses({ variant: "secondary" })}
          >
            {dict.sell.manageListings}
          </Link>
          <Link
            href="/dashboard/settings"
            className={buttonClasses({ variant: "secondary" })}
          >
            Security settings
          </Link>
        </div>
      </Card>
    );
  }

  if (!session.userId) {
    return (
      <Card className="mx-auto w-full max-w-xl space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <UserCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {dict.auth.signedOutTitle}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {dict.auth.signedOutBody}
          </p>
        </div>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/login" className={buttonClasses({ variant: "primary", size: "lg" })}>
            {dict.auth.goToSignIn}
          </Link>
          <Link href="/signup" className={buttonClasses({ variant: "secondary", size: "lg" })}>
            {dict.auth.goToSignUp}
          </Link>
        </div>
      </Card>
    );
  }

  const profile = session.profile;

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);

    startSaving(async () => {
      const result = await updateProfileAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }
      setLocale(result.data.preferredLocale);
      setSuccessMessage(dict.auth.profileSaved);
      router.refresh();
    });
  }

  function handleSignOut() {
    startSignOut(async () => {
      await signOutAction();
      router.push("/");
      router.refresh();
    });
  }

  return (
    <Card className="mx-auto w-full max-w-xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {dict.auth.accountTitle}
          </h1>
          <p className="mt-1 text-sm text-muted">{session.email}</p>
        </div>
        <Badge variant={session.emailConfirmed ? "primary" : "accent"}>
          {session.emailConfirmed
            ? dict.auth.emailConfirmed
            : dict.auth.emailUnconfirmed}
        </Badge>
      </div>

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

      <form onSubmit={handleSave} className="space-y-4" noValidate>
        <Input
          id="profile-name"
          name="displayName"
          type="text"
          defaultValue={profile?.displayName ?? ""}
          required
          label={dict.auth.displayName}
          error={fieldErrors.displayName}
          disabled={isSaving}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-locale"
            className="text-sm font-medium text-foreground sm:text-base"
          >
            {dict.auth.preferredLanguage}
          </label>
          <select
            id="profile-locale"
            name="preferredLocale"
            defaultValue={profile?.preferredLocale ?? locale}
            disabled={isSaving}
            className="min-h-[46px] w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-base text-foreground"
          >
            {BRAND.supportedLocales.map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].nativeLabel}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground sm:text-base">
            {dict.auth.rolesLabel}
          </legend>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-2">
            <input
              type="checkbox"
              name="isFarmer"
              defaultChecked={profile?.isFarmer ?? true}
              className="h-5 w-5 accent-primary"
              disabled={isSaving}
            />
            <span className="text-sm text-foreground sm:text-base">
              {dict.auth.roleFarmer}
            </span>
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-2">
            <input
              type="checkbox"
              name="isBuyer"
              defaultChecked={profile?.isBuyer ?? true}
              className="h-5 w-5 accent-primary"
              disabled={isSaving}
            />
            <span className="text-sm text-foreground sm:text-base">
              {dict.auth.roleBuyer}
            </span>
          </label>
          {fieldErrors.isFarmer ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {fieldErrors.isFarmer}
            </p>
          ) : null}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="profile-state"
            name="state"
            type="text"
            defaultValue={profile?.state ?? ""}
            label={dict.auth.state}
            error={fieldErrors.state}
            disabled={isSaving}
          />
          <Input
            id="profile-district"
            name="district"
            type="text"
            defaultValue={profile?.district ?? ""}
            label={dict.auth.district}
            error={fieldErrors.district}
            disabled={isSaving}
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
          <Button type="submit" size="lg" disabled={isSaving || isSigningOut}>
            {isSaving ? dict.auth.savingProfile : dict.auth.saveProfile}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleSignOut}
            disabled={isSaving || isSigningOut}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isSigningOut ? dict.auth.signingOut : dict.auth.signOutButton}
          </Button>
        </div>
      </form>
    </Card>
  );
}
