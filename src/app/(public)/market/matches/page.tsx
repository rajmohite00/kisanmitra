import { getPublicListings } from "@backend/features/marketplace/repository";
import { getPublicBuyerRequests } from "@backend/features/offers/repository";
import { findSmartBuyerMatches } from "@backend/domain/matching";
import { MarketTabs } from "@frontend/features/marketplace/components/market-tabs";
import { BuyerMatchesView } from "@frontend/features/offers/components/buyer-matches-view";

export default async function MarketMatchesPage() {
  const [listingsResult, demandResult] = await Promise.all([
    getPublicListings({ pageSize: 24 }),
    getPublicBuyerRequests(),
  ]);

  const matches = findSmartBuyerMatches(listingsResult.items, demandResult.items);
  const isDemo =
    listingsResult.source === "demo" || demandResult.source === "demo";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MarketTabs />
      <BuyerMatchesView matches={matches} isDemo={isDemo} />
    </div>
  );
}
