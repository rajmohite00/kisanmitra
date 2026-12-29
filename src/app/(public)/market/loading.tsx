import { LoadingSkeleton } from "@frontend/components/ui/states";
import { getServerI18n } from "@frontend/i18n/server";

export default async function MarketLoading() {
  const { dict } = await getServerI18n();
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <LoadingSkeleton label={dict.common.loading} lines={2} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LoadingSkeleton label={dict.common.loading} lines={4} />
        <LoadingSkeleton label={dict.common.loading} lines={4} />
        <LoadingSkeleton label={dict.common.loading} lines={4} />
      </div>
    </div>
  );
}
