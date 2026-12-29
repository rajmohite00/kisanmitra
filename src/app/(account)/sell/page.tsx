import { getAuthSessionSummary } from "@backend/features/auth/repository";
import { getCoreCropCatalog } from "@backend/features/marketplace/repository";
import { SellCropWizard } from "@frontend/features/sell/components/sell-crop-wizard";

export default async function SellPage() {
  const session = await getAuthSessionSummary();
  const crops = getCoreCropCatalog();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <SellCropWizard
        crops={crops}
        configured={session.configured}
        authenticated={Boolean(session.userId)}
      />
    </div>
  );
}
