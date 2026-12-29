import { CROP_GUIDES } from "@backend/data/guides-catalog";
import { GuideIndexView } from "@frontend/features/guide/components/guide-index-view";

export default function GuidePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <GuideIndexView guides={CROP_GUIDES} />
    </div>
  );
}
