"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Home,
  MessageSquareText,
  PlusCircle,
  Store,
} from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

const SHORT_LABELS = {
  learn: { en: "Learn", hi: "सीखें", mr: "शिका" },
  sell: { en: "Sell", hi: "बेचें", mr: "विका" },
} as const;

export function MobileNav() {
  const pathname = usePathname();
  const { locale, dict } = useI18n();

  const navItems = [
    { href: "/", label: dict.nav.home, icon: Home, match: (p: string) => p === "/" },
    {
      href: "/market",
      label: dict.nav.market,
      icon: Store,
      match: (p: string) => p.startsWith("/market"),
    },
    {
      href: "/sell",
      label: SHORT_LABELS.sell[locale],
      icon: PlusCircle,
      match: (p: string) => p.startsWith("/sell"),
    },
    {
      href: "/guide",
      label: SHORT_LABELS.learn[locale],
      icon: BookOpen,
      match: (p: string) =>
        p.startsWith("/guide") ||
        p.startsWith("/videos") ||
        p.startsWith("/schemes"),
    },
    {
      href: "/assistant",
      label: dict.nav.assistant,
      icon: MessageSquareText,
      match: (p: string) => p.startsWith("/assistant"),
    },
  ];

  return (
    <nav
      aria-label={dict.common.mobileNavigation}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {navItems.map((item) => {
          const isActive = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors",
                isActive ? "font-semibold text-primary" : "text-muted",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
