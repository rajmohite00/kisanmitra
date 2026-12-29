import { CropDoctorView } from "@frontend/features/doctor/components/crop-doctor-view";

export default function CropDoctorPage() {
  const visionConfigured = Boolean(
    process.env.VISION_API_KEY?.trim() && process.env.VISION_MODEL?.trim(),
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <CropDoctorView visionConfigured={visionConfigured} />
    </div>
  );
}
