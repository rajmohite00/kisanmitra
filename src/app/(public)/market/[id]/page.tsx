import { getMandiObservations } from "@backend/providers/mandi";
import { notFound } from "next/navigation";
import { getPublicListingById } from "@backend/features/marketplace/repository";
import { ListingDetail } from "@frontend/features/marketplace/components/listing-detail";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getPublicListingById(id);

  if (!listing) {
    notFound();
  }

  const { observations } = await getMandiObservations();
  const rate = observations.filter(row =>
    row.cropSlug === listing.cropSlug && (!row.isDemo || listing.isDemo) &&
    row.state.toLowerCase() === listing.state.toLowerCase() &&
    row.district.toLowerCase() === listing.district.toLowerCase()
  ).sort((a,b) => b.sourceDate.localeCompare(a.sourceDate))[0];
  return <ListingDetail listing={listing} rate={rate} />;
}
