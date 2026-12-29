export default function GlobalLoading() {
  return (
    <div
      className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-10"
      aria-busy="true"
      aria-label="Loading page"
    >
      {/* Hero / header skeleton */}
      <div className="grid gap-6 rounded-[18px] border border-border bg-card-cream/60 p-6 sm:grid-cols-12 sm:p-10">
        <div className="space-y-4 sm:col-span-6">
          <div className="km-skeleton h-10 w-3/4 rounded-lg" />
          <div className="km-skeleton h-10 w-1/2 rounded-lg" />
          <div className="km-skeleton h-4 w-5/6 rounded-md" />
          <div className="flex gap-3 pt-2">
            <div className="km-skeleton h-12 w-32 rounded-[10px]" />
            <div className="km-skeleton h-12 w-32 rounded-[10px]" />
          </div>
        </div>
        <div className="km-skeleton h-52 rounded-2xl sm:col-span-6 sm:h-64" />
      </div>

      {/* Weather strip skeleton */}
      <div className="km-skeleton h-16 w-full rounded-[14px]" />

      {/* 3 quick action card skeletons */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="km-skeleton h-24 rounded-[14px]" />
        <div className="km-skeleton h-24 rounded-[14px]" />
        <div className="km-skeleton h-24 rounded-[14px]" />
      </div>

      {/* Crop cards skeleton */}
      <div className="space-y-3">
        <div className="km-skeleton h-7 w-56 rounded-lg" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="km-skeleton h-24 rounded-[14px] sm:h-60" />
          <div className="km-skeleton h-24 rounded-[14px] sm:h-60" />
          <div className="km-skeleton h-24 rounded-[14px] sm:h-60" />
        </div>
      </div>
    </div>
  );
}
