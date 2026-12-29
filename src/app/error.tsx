"use client";

import { ErrorState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useI18n();

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16">
      <ErrorState
        title={dict.common.errorTitle}
        description={dict.common.errorDescription}
        retryLabel={dict.common.retry}
        onRetry={reset}
      />
    </div>
  );
}
