"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Home,
  MessageCircle,
  Store,
} from "lucide-react";
import { BrandLeafIcon } from "@frontend/components/layout/brand-logo";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

const SHORT_LABELS = {
  learn: { en: "Learn", hi: "सीखें", mr: "शिका" },
  sell: { en: "Sell", hi: "बेचें", mr: "विका" },
  assistant: { en: "Assistant", hi: "सहायक", mr: "सहायक" },
} as const;

export function MobileNav() {
  const pathname = usePathname();
  const { locale, dict } = useI18n();

  const isActive = (match: (p: string) => boolean) => match(pathname);

  const tabClass = (active: boolean) =>
    cn(
      "flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors",
      active ? "font-semibold text-primary" : "text-muted",
    );

  return (
    <nav
      aria-label={dict.common.mobileNavigation}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/98 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(20,53,31,0.06)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={tabClass(pathname === "/")}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="truncate leading-tight">{dict.nav.home}</span>
        </Link>

        <Link
          href="/market"
          aria-current={pathname.startsWith("/market") ? "page" : undefined}
          className={tabClass(pathname.startsWith("/market"))}
        >
          <Store className="h-5 w-5" aria-hidden="true" />
          <span className="truncate leading-tight">{dict.nav.market}</span>
        </Link>

        {/* Center Prominent Circular Green Sell Button */}
        <Link
          href="/sell"
          aria-current={pathname.startsWith("/sell") ? "page" : undefined}
          className="flex flex-col items-center justify-end pb-2"
        >
          <span
            className={cn(
              "-mt-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-surface bg-primary text-white shadow-md transition-transform active:scale-95",
              isActive((p) => p.startsWith("/sell")) && "bg-primary-dark",
            )}
          >
            <BrandLeafIcon className="h-5 w-6 text-white" />
          </span>
          <span className="mt-0.5 text-[11px] font-semibold leading-tight text-heading">
            {SHORT_LABELS.sell[locale]}
          </span>
        </Link>

        <Link
          href="/guide"
          aria-current={
            pathname.startsWith("/guide") ||
            pathname.startsWith("/videos") ||
            pathname.startsWith("/schemes")
              ? "page"
              : undefined
          }
          className={tabClass(
            pathname.startsWith("/guide") ||
              pathname.startsWith("/videos") ||
              pathname.startsWith("/schemes"),
          )}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <span className="truncate leading-tight">{SHORT_LABELS.learn[locale]}</span>
        </Link>

        <Link
          href="/assistant"
          aria-current={pathname.startsWith("/assistant") ? "page" : undefined}
          className={tabClass(pathname.startsWith("/assistant"))}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="truncate leading-tight">
            {SHORT_LABELS.assistant[locale]}
          </span>
        </Link>
      </div>
    </nav>
  );
}
