import { LoadingSkeleton } from "@frontend/components/ui/states";
import { getServerI18n } from "@frontend/i18n/server";

export default async function Loading() {
  const { dict } = await getServerI18n();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <LoadingSkeleton label={dict.common.loading} lines={4} />
    </div>
  );
}
