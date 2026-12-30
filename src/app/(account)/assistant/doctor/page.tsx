import { getCropGuideBySlug } from "@backend/data/guides-catalog";
import { CropDoctorView } from "@frontend/features/doctor/components/crop-doctor-view";

export default async function CropDoctorPage({
  searchParams,
}: {
  searchParams: Promise<{ crop?: string }>;
}) {
  const crop = getCropGuideBySlug((await searchParams).crop ?? "")?.slug;
  const visionConfigured = Boolean(
    process.env.VISION_API_KEY?.trim() && process.env.VISION_MODEL?.trim(),
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <CropDoctorView
        key={crop}
        initialCrop={crop}
        visionConfigured={visionConfigured}
      />
    </div>
  );
}
