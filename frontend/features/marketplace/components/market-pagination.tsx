"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClasses } from "@frontend/components/ui/button";
import { useI18n } from "@frontend/i18n/provider";

export function MarketPagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const searchParams = useSearchParams();
  const { dict } = useI18n();

  if (totalPages <= 1) return null;

  function buildHref(targetPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (targetPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(targetPage));
    }
    const qs = params.toString();
    return qs ? `/market?${qs}` : "/market";
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-3"
    >
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {dict.market.prevPage}
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={buttonClasses({
            variant: "secondary",
            size: "md",
            className: "pointer-events-none opacity-50",
          })}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {dict.market.prevPage}
        </span>
      )}

      <span className="text-sm font-medium text-muted">
        {dict.market.pageLabel} {page} / {totalPages}
      </span>

      {page < totalPages ? (
        <Link
          href={buildHref(page + 1)}
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          {dict.market.nextPage}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={buttonClasses({
            variant: "secondary",
            size: "md",
            className: "pointer-events-none opacity-50",
          })}
        >
          {dict.market.nextPage}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
