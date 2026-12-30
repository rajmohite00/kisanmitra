import { getCoreCropCatalog } from "@backend/features/marketplace/repository";
import { getPublicBuyerRequests } from "@backend/features/offers/repository";
import { MarketTabs } from "@frontend/features/marketplace/components/market-tabs";
import { DemandBoard } from "@frontend/features/offers/components/demand-board";

export default async function MarketDemandPage({
  searchParams,
}: {
  searchParams: Promise<{ crop?: string }>;
}) {
  const { crop } = await searchParams;
  const result = await getPublicBuyerRequests();
  const crops = getCoreCropCatalog();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MarketTabs />
      <DemandBoard
        key={crop}
        initialFilter={crops.some((c) => c.slug === crop) ? crop : undefined}
        items={result.items}
        source={result.source}
        configured={result.configured}
        authenticated={result.authenticated}
        crops={crops}
      />
    </div>
  );
}
