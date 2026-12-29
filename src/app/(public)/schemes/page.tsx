import { GOVERNMENT_SCHEMES } from "@backend/data/schemes-catalog";
import { SchemesView } from "@frontend/features/schemes/components/schemes-view";

export default function SchemesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <SchemesView schemes={GOVERNMENT_SCHEMES} />
    </div>
  );
}
