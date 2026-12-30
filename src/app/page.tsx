import { Suspense } from "react";
import { HomeView } from "@frontend/components/home/home-view";
import { PriceBoard } from "@frontend/components/home/price-board";
import { getPublicListings } from "@backend/features/marketplace/repository";
import { getMandiObservations } from "@backend/providers/mandi";
import { Harvest } from "@frontend/components/home/harvest";
import { getServerI18n } from "@frontend/i18n/server";

export const dynamic = "force-dynamic";

async function Rates() {
  const feed = await getMandiObservations();
  return (
    <PriceBoard
      observations={feed.observations}
      demo={feed.source === "demo"}
    />
  );
}
async function Listings() {
  const result = await getPublicListings({ pageSize: 3, sort: "newest" });
  return <Harvest listings={result.items} source={result.source} />;
}

export default async function HomePage() {
  const { dict } = await getServerI18n();
  const fallback = (
    <div role="status" className="km-skeleton min-h-64 rounded-3xl p-6">
      {dict.common.loading}
    </div>
  );
  const date = new Date().toISOString();
  return (
    <HomeView
      date={date}
      prices={
        <Suspense fallback={fallback}>
          <Rates />
        </Suspense>
      }
    >
      <Suspense fallback={fallback}>
        <Listings />
      </Suspense>
    </HomeView>
  );
}
