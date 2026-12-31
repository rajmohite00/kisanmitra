import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle } from "lucide-react";
import { buttonClasses } from "@frontend/components/ui/button";
import { EmptyState, LoadingSkeleton } from "@frontend/components/ui/states";
import { localizeState } from "@frontend/i18n/localize-geo";
import { getServerI18n } from "@frontend/i18n/server";
import { ListingCard } from "@frontend/features/marketplace/components/listing-card";
import { MarketFilters } from "@frontend/features/marketplace/components/market-filters";
import { MarketPagination } from "@frontend/features/marketplace/components/market-pagination";
import { MarketTabs } from "@frontend/features/marketplace/components/market-tabs";
import {
  getCoreCropCatalog,
  getPublicListings,
} from "@backend/features/marketplace/repository";
import type {
  CropCategory,
  ListingGrade,
  MarketplaceSort,
} from "@backend/domain/marketplace";

const VALID_CATEGORIES = new Set<CropCategory>([
  "grains",
  "pulses",
  "vegetables",
  "fruits",
  "oilseeds",
  "fibre",
  "other",
]);
const VALID_GRADES = new Set<ListingGrade>(["a", "b", "standard"]);
const VALID_SORTS = new Set<MarketplaceSort>([
  "newest",
  "price_asc",
  "price_desc",
  "quantity_desc",
]);

function readParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { dict, locale } = await getServerI18n();

  const rawCategory = readParam(params.category);
  const rawGrade = readParam(params.grade);
  const rawSort = readParam(params.sort);
  const rawPage = Number(readParam(params.page) ?? "1");

  const result = await getPublicListings({
    minKg: Number(readParam(params.minKg)),
    q: readParam(params.q),
    category:
      rawCategory && VALID_CATEGORIES.has(rawCategory as CropCategory)
        ? (rawCategory as CropCategory)
        : undefined,
    crop: readParam(params.crop),
    state: readParam(params.state),
    grade:
      rawGrade && VALID_GRADES.has(rawGrade as ListingGrade)
        ? (rawGrade as ListingGrade)
        : undefined,
    sort:
      rawSort && VALID_SORTS.has(rawSort as MarketplaceSort)
        ? (rawSort as MarketplaceSort)
        : "newest",
    page: Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1,
    pageSize: 6,
  });

  const crops = getCoreCropCatalog();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MarketTabs />
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.market.title}
        </h1>
        <p className="mt-2 text-base text-muted">{dict.market.subtitle}</p>
      </div>

      {result.source === "demo" ? (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{dict.market.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.market.demoBannerBody}</p>
          </div>
        </div>
      ) : null}

      <div className="mb-5 grid items-start gap-3 sm:grid-cols-2">
        <details className="rounded-2xl border border-border bg-surface p-4">
          <summary className="cursor-pointer font-semibold text-primary">{dict.contact.browse}</summary>
          {result.regions?.map(({state,crops: slugs}) => (
            <div key={state} className="mt-3 flex flex-wrap items-center gap-2">
              <Link className="font-semibold underline" href={{pathname:"/market",query:{state}}}>{localizeState(state,locale)}</Link>
              {crops.filter(c=>slugs.includes(c.slug)).map(c=>(
                <Link key={c.slug} className="rounded-full bg-weather-bg px-3 py-2 text-sm text-primary" href={{pathname:"/market",query:{state,crop:c.slug}}}>{c.names[locale]}</Link>
              ))}
            </div>
          ))}
        </details>
        <details className="rounded-2xl border border-border bg-surface p-4">
          <summary className="cursor-pointer font-semibold text-primary">{dict.contact.guide}</summary>
          <p className="my-3 text-sm">{dict.contact.buyer}</p>
          <Link className="font-semibold text-primary underline" href="/market/demand">{dict.demand.tabDemand}</Link>
          <p className="my-3 text-sm">{dict.contact.seller}</p>
          <Link className="font-semibold text-primary underline" href="/sell">{dict.sell.title}</Link>
          <Link className="ml-4 font-semibold text-primary underline" href="/dashboard/listings">{dict.myListings.title}</Link>
        </details>
      </div>
      <Suspense fallback={<LoadingSkeleton label={dict.common.loading} lines={2} />}>
        <MarketFilters key={JSON.stringify(params)} crops={crops} availableStates={result.availableStates} />
      </Suspense>

      <div className="mt-6 mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-muted">
          {result.total} {dict.market.resultsCount}
        </p>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          title={dict.market.emptyTitle}
          description={dict.market.emptyBody}
          action={
            <Link href="/market" className={buttonClasses({ variant: "secondary" })}>
              {dict.market.clearFilters}
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          <Suspense fallback={null}>
            <MarketPagination page={result.page} totalPages={result.totalPages} />
          </Suspense>
        </>
      )}
    </div>
  );
}
