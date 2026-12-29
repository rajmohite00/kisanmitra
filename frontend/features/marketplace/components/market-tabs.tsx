"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

export function MarketTabs() {
  const pathname = usePathname();
  const { dict } = useI18n();
  const isDemand = pathname.startsWith("/market/demand");
  const isMatches = pathname.startsWith("/market/matches");
  const isGroups = pathname.startsWith("/market/groups");
  const isProduce = !isDemand && !isMatches && !isGroups;

  return (
    <div
      role="tablist"
      aria-label={dict.market.title}
      className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-surface p-1.5 sm:inline-flex sm:flex-wrap"
    >
      <Link
        href="/market"
        role="tab"
        aria-selected={isProduce}
        className={cn(
          "inline-flex min-h-[42px] items-center justify-center rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-4 sm:text-sm",
          isProduce ? "bg-primary text-white" : "text-muted hover:text-foreground",
        )}
      >
        {dict.demand.tabProduce}
      </Link>
      <Link
        href="/market/demand"
        role="tab"
        aria-selected={isDemand}
        className={cn(
          "inline-flex min-h-[42px] items-center justify-center rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-4 sm:text-sm",
          isDemand ? "bg-primary text-white" : "text-muted hover:text-foreground",
        )}
      >
        {dict.demand.tabDemand}
      </Link>
      <Link
        href="/market/matches"
        role="tab"
        aria-selected={isMatches}
        className={cn(
          "inline-flex min-h-[42px] items-center justify-center rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-4 sm:text-sm",
          isMatches ? "bg-primary text-white" : "text-muted hover:text-foreground",
        )}
      >
        {dict.matching.tabMatches}
      </Link>
      <Link
        href="/market/groups"
        role="tab"
        aria-selected={isGroups}
        className={cn(
          "inline-flex min-h-[42px] items-center justify-center rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-4 sm:text-sm",
          isGroups ? "bg-primary text-white" : "text-muted hover:text-foreground",
        )}
      >
        {dict.groups.tabGroups}
      </Link>
    </div>
  );
}
