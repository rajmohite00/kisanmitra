"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  Landmark,
  PlayCircle,
  UserCircle2,
} from "lucide-react";
import { BrandLogo } from "@frontend/components/layout/brand-logo";
import { LanguageSwitcher } from "@frontend/components/layout/language-switcher";
import { VoiceNavButton } from "@frontend/features/voice/components/voice-nav-button";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

const NAV_LABELS = {
  learn: { en: "Learn", hi: "सीखें", mr: "शिका" },
  rates: { en: "Mandi Rates", hi: "मंडी भाव", mr: "बाजारभाव" },
  assistant: { en: "AI Assistant", hi: "AI सहायक", mr: "AI सहायक" },
} as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, dict } = useI18n();
  const [learnOpen, setLearnOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isLearnActive =
    pathname.startsWith("/guide") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/schemes");

  useEffect(() => {
    setLearnOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!learnOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setLearnOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLearnOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [learnOpen]);

  const learnItems = [
    {
      href: "/guide",
      label: dict.guide.title,
      icon: BookOpen,
    },
    {
      href: "/videos",
      label: dict.videos.openFromGuide,
      icon: PlayCircle,
    },
    {
      href: "/schemes",
      label: dict.guide.schemesLink,
      icon: Landmark,
    },
  ];

  const linkClass = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors whitespace-nowrap",
      active
        ? "bg-primary/10 font-semibold text-primary"
        : "text-foreground/85 hover:bg-background hover:text-foreground",
    );

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label={dict.common.primaryNavigation}
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/market"
            aria-current={pathname.startsWith("/market") ? "page" : undefined}
            className={linkClass(pathname.startsWith("/market"))}
          >
            {dict.nav.market}
          </Link>

          <Link
            href="/rates"
            aria-current={pathname.startsWith("/rates") ? "page" : undefined}
            className={linkClass(pathname.startsWith("/rates"))}
          >
            {NAV_LABELS.rates[locale]}
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLearnOpen((prev) => !prev)}
              aria-expanded={learnOpen}
              aria-haspopup="menu"
              className={cn(linkClass(isLearnActive), "gap-1 cursor-pointer")}
            >
              {NAV_LABELS.learn[locale]}
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  learnOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {learnOpen ? (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-56 rounded-2xl border border-border bg-surface p-2 shadow-xl"
              >
                {learnItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      className={cn(
                        "flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-foreground hover:bg-background",
                      )}
                    >
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>

          <Link
            href="/assistant"
            aria-current={pathname.startsWith("/assistant") ? "page" : undefined}
            className={linkClass(pathname.startsWith("/assistant"))}
          >
            {NAV_LABELS.assistant[locale]}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <VoiceNavButton />
          <LanguageSwitcher />
          <Link
            href="/account"
            aria-label={dict.nav.account}
            title={dict.nav.account}
            aria-current={
              pathname.startsWith("/account") || pathname.startsWith("/dashboard")
                ? "page"
                : undefined
            }
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
              pathname.startsWith("/account") || pathname.startsWith("/dashboard")
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-foreground hover:border-primary/40 hover:bg-background",
            )}
          >
            <UserCircle2 className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
