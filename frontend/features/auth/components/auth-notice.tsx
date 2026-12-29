"use client";

import { AlertTriangle } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";

export function SupabaseNotConfiguredNotice() {
  const { dict } = useI18n();

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
    >
      <AlertTriangle
        className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
        aria-hidden="true"
      />
      <div>
        <p className="font-semibold">{dict.auth.notConfiguredTitle}</p>
        <p className="mt-1 text-foreground/85">{dict.auth.notConfiguredBody}</p>
      </div>
    </div>
  );
}
