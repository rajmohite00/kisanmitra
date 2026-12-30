import { getMandiObservations } from "@backend/providers/mandi";
import { RatesDashboard } from "@frontend/features/rates/components/rates-dashboard";

export default async function RatesPage({
  searchParams,
}: {
  searchParams: Promise<{ crop?: string }>;
}) {
  const { crop } = await searchParams;
  const feed = await getMandiObservations();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <RatesDashboard
        key={crop}
        requestedCrop={crop}
        observations={feed.observations}
        source={feed.source}
      />
    </div>
  );
}
