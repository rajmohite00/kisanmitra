import { HealthHistoryPanel } from "@frontend/features/doctor/components/health-history-panel";
import { getMyHealthLogs } from "@backend/features/doctor/actions";

export default async function HealthHistoryPage() {
  const { authenticated, items } = await getMyHealthLogs();
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <HealthHistoryPanel authenticated={authenticated} initialCloudLogs={items} />
    </div>
  );
}
