import { DEMO_SELLING_GROUPS } from "@backend/data/demo-groups";
import { MarketTabs } from "@frontend/features/marketplace/components/market-tabs";
import { GroupsView } from "@frontend/features/groups/components/groups-view";
import { GroupRevenueCard } from "@frontend/features/groups/components/group-revenue-card";

export default function MarketGroupsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MarketTabs />
      <GroupsView groups={DEMO_SELLING_GROUPS} />
      <GroupRevenueCard groups={DEMO_SELLING_GROUPS} />
    </div>
  );
}
