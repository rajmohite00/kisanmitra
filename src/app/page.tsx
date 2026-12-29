import { HomeView } from "@frontend/components/home/home-view";
import { getPublicListings } from "@backend/features/marketplace/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const result = await getPublicListings({ pageSize: 4, sort: "newest" });
  return <HomeView listings={result.items} source={result.source} />;
}
