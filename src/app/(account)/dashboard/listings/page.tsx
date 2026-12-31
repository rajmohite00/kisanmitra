import { getMyListings } from "@backend/features/marketplace/repository";
import { MyListingsPanel } from "@frontend/features/sell/components/my-listings-panel";

export default async function DashboardListingsPage() {
  const result = await getMyListings();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MyListingsPanel
        configured={result.configured}
        authenticated={result.authenticated}
        offers={result.offers}
        loadFailed={result.loadFailed}
        items={result.items}
      />
    </div>
  );
}
