"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, PlusCircle, Store, UserCircle2 } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

export function MobileNav() {
  const pathname = usePathname();
  const { dict } = useI18n();

  const navItems = [
    { href: "/", label: dict.nav.home, icon: Home },
    { href: "/market", label: dict.nav.market, icon: Store },
    { href: "/sell", label: dict.nav.sell, icon: PlusCircle },
    { href: "/about", label: dict.nav.about, icon: Info },
    { href: "/account", label: dict.nav.account, icon: UserCircle2 },
  ];

  return (
    <nav
      aria-label={dict.common.mobileNavigation}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors",
                isActive ? "font-semibold text-primary" : "text-muted",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
