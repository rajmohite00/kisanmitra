"use client";

import { useState, useTransition } from "react";
import { Flag } from "lucide-react";
import { Button } from "@frontend/components/ui/button";
import { useI18n } from "@frontend/i18n/provider";
import { submitReportAction } from "@backend/features/offers/actions";
import type { ReportTargetType } from "@backend/domain/offers";

export function ReportButton({
  targetType,
  targetId,
}: {
  targetType: ReportTargetType;
  targetId: string;
}) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);
    formData.set("targetType", targetType);
    formData.set("targetId", targetId);

    startTransition(async () => {
      const result = await submitReportAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setDone(true);
    });
  }

  if (done) {
    return (
      <p className="text-sm font-medium text-primary">{dict.offers.reportSuccess}</p>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted underline-offset-4 hover:text-danger hover:underline"
      >
        <Flag className="h-4 w-4" aria-hidden="true" />
        {dict.offers.reportButton}
      </button>

      {open ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-border bg-surface p-4"
        >
          <label
            htmlFor={`report-${targetId}`}
            className="block text-sm font-medium text-foreground"
          >
            {dict.offers.reportReasonLabel}
          </label>
          <textarea
            id={`report-${targetId}`}
            name="reason"
            required
            rows={2}
            maxLength={400}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          {errorMessage ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {errorMessage}
            </p>
          ) : null}
          <Button type="submit" variant="secondary" disabled={isPending}>
            {dict.offers.reportSubmit}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
