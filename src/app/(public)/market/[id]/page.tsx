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

  return <ListingDetail listing={listing} />;
}
