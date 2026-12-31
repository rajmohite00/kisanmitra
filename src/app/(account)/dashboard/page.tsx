import { DashboardHub } from "@frontend/features/dashboard/components/dashboard-hub";
import { getPendingOffersCount } from "@backend/features/marketplace/repository";

export default async function DashboardPage() {
  const pendingOffersCount = await getPendingOffersCount();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <DashboardHub pendingOffersCount={pendingOffersCount} />
    </div>
  );
}
