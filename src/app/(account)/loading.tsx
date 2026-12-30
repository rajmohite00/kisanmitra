export default function AccountLoading() {
  return (
    <div
      className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 sm:py-8"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="space-y-2">
        <div className="km-skeleton h-9 w-56 rounded-lg" />
        <div className="km-skeleton h-4 w-72 rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="km-skeleton h-28 rounded-[14px]" />
        <div className="km-skeleton h-28 rounded-[14px]" />
      </div>
      <div className="km-skeleton h-48 rounded-[14px]" />
    </div>
  );
}
