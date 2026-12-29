"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@frontend/components/layout/brand-logo";
import { LanguageSwitcher } from "@frontend/components/layout/language-switcher";
import { VoiceNavButton } from "@frontend/features/voice/components/voice-nav-button";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const { dict } = useI18n();

  const navItems = [
    { href: "/", label: dict.nav.home },
    { href: "/market", label: dict.nav.market },
    { href: "/sell", label: dict.nav.sell },
    { href: "/rates", label: dict.nav.rates },
    { href: "/weather", label: dict.nav.weather },
    { href: "/guide", label: dict.nav.guide },
    { href: "/assistant", label: dict.nav.assistant },
    { href: "/account", label: dict.nav.account },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label={dict.common.primaryNavigation}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors sm:text-base",
                  isActive
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-foreground hover:bg-background",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <VoiceNavButton />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
