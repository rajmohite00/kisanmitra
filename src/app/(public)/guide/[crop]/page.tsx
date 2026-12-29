import { notFound } from "next/navigation";
import { getCropGuideBySlug } from "@backend/data/guides-catalog";
import { GuideDetailView } from "@frontend/features/guide/components/guide-detail-view";

export default async function CropGuideDetailPage({
  params,
}: {
  params: Promise<{ crop: string }>;
}) {
  const { crop } = await params;
  const guide = getCropGuideBySlug(crop);
  if (!guide) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <GuideDetailView guide={guide} />
    </div>
  );
}
