"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  Leaf,
  ListChecks,
  Landmark,
  LogIn,
  Menu,
  PlayCircle,
  Settings,
  UserCircle2,
  Wallet,
  X,
} from "lucide-react";
import { BrandLogo } from "@frontend/components/layout/brand-logo";
import { LanguageSwitcher } from "@frontend/components/layout/language-switcher";
import { VoiceNavButton } from "@frontend/features/voice/components/voice-nav-button";
import { useI18n } from "@frontend/i18n/provider";
import { createSupabaseBrowserClient } from "@frontend/lib/supabase/client";
import { cn } from "@frontend/lib/utils/cn";

const LABELS = {
  learn: { en: "Learn", hi: "सीखें", mr: "शिका" },
  rates: { en: "Mandi Rates", hi: "मंडी भाव", mr: "बाजारभाव" },
  assistant: { en: "Assistant", hi: "सहायक", mr: "सहायक" },
  sellCrop: { en: "Sell crop", hi: "फसल बेचें", mr: "पीक विका" },
  guides: { en: "Farming Guides", hi: "खेती मार्गदर्शिका", mr: "शेती मार्गदर्शक" },
  videos: { en: "Learning Videos", hi: "वीडियो शिक्षा", mr: "शिकण्याचे व्हिडिओ" },
  schemes: { en: "Government Schemes", hi: "सरकारी योजनाएँ", mr: "सरकारी योजना" },
  dashboard: { en: "My Dashboard", hi: "मेरा डैशबोर्ड", mr: "माझा डॅशबोर्ड" },
  myListings: { en: "My Listings", hi: "मेरी फसलें", mr: "माझी पिके" },
  demand: { en: "Buyer Requests", hi: "खरीदार माँग", mr: "खरेदीदार मागणी" },
  expenses: { en: "Expenses", hi: "खर्च और आय", mr: "उत्पन्न व खर्च" },
  settings: { en: "Settings", hi: "सेटिंग्स", mr: "सेटिंग्ज" },
  account: { en: "Account", hi: "खाता", mr: "खाते" },
  login: { en: "Login", hi: "लॉगिन", mr: "लॉगिन" },
  signup: { en: "Create account", hi: "खाता बनाएँ", mr: "खाते तयार करा" },
  menu: { en: "Open menu", hi: "मेनू खोलें", mr: "मेनू उघडा" },
  closeMenu: { en: "Close menu", hi: "मेनू बंद करें", mr: "मेनू बंद करा" },
} as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, dict } = useI18n();
  const [learnOpen, setLearnOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);
  const learnRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setIsSignedIn(false);
      return;
    }
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setIsSignedIn(Boolean(data.user));
    });
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setIsSignedIn(Boolean(session?.user));
      },
    );
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const isLearnActive =
    pathname.startsWith("/guide") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/schemes");

  useEffect(() => {
    setLearnOpen(false);
    setAccountOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (learnRef.current && !learnRef.current.contains(e.target as Node)) {
        setLearnOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLearnOpen(false);
        setAccountOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const learnItems = [
    { href: "/guide", label: LABELS.guides[locale], icon: BookOpen },
    { href: "/videos", label: LABELS.videos[locale], icon: PlayCircle },
    { href: "/schemes", label: LABELS.schemes[locale], icon: Landmark },
  ];

  const accountItems = [
    { href: "/dashboard", label: LABELS.dashboard[locale], icon: LayoutDashboard },
    { href: "/dashboard/listings", label: LABELS.myListings[locale], icon: ListChecks },
    { href: "/market/demand", label: LABELS.demand[locale], icon: Leaf },
    { href: "/dashboard/expenses", label: LABELS.expenses[locale], icon: Wallet },
    { href: "/dashboard/settings", label: LABELS.settings[locale], icon: Settings },
    { href: "/account", label: LABELS.account[locale], icon: UserCircle2 },
  ];

  const navLinkClass = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center whitespace-nowrap rounded-lg px-3.5 text-[15px] font-medium transition-colors",
      active
        ? "font-semibold text-primary"
        : "text-foreground/90 hover:bg-card-cream hover:text-heading",
    );

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <BrandLogo />

        {/* Desktop Center Navigation */}
        <nav
          aria-label={dict.common.primaryNavigation}
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/market"
            aria-current={pathname.startsWith("/market") ? "page" : undefined}
            className={navLinkClass(pathname.startsWith("/market"))}
          >
            {dict.nav.market}
          </Link>

          <Link
            href="/rates"
            aria-current={pathname.startsWith("/rates") ? "page" : undefined}
            className={navLinkClass(pathname.startsWith("/rates"))}
          >
            {LABELS.rates[locale]}
          </Link>

          <div className="relative" ref={learnRef}>
            <button
              type="button"
              onClick={() => setLearnOpen((prev) => !prev)}
              aria-expanded={learnOpen}
              aria-haspopup="menu"
              className={cn(navLinkClass(isLearnActive), "cursor-pointer gap-1")}
            >
              {LABELS.learn[locale]}
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted transition-transform",
                  learnOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {learnOpen ? (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
              >
                {learnItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      className={cn(
                        "flex min-h-[42px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        pathname.startsWith(item.href)
                          ? "bg-weather-bg font-semibold text-primary"
                          : "text-foreground hover:bg-card-cream",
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
            className={navLinkClass(pathname.startsWith("/assistant"))}
          >
            {LABELS.assistant[locale]}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <VoiceNavButton />
          <LanguageSwitcher />

          {/* Desktop Harvest Amber Sell CTA */}
          <Link
            href="/sell"
            className="hidden min-h-[42px] items-center gap-2 whitespace-nowrap rounded-[10px] bg-accent px-4 py-2 text-sm font-semibold text-heading shadow-[0_1px_2px_rgba(20,83,45,0.08)] transition-colors hover:brightness-95 md:inline-flex"
          >
            <Leaf className="h-4 w-4 text-primary-dark" aria-hidden="true" />
            {LABELS.sellCrop[locale]}
          </Link>

          {/* Desktop Account / Login Controls */}
          {isSignedIn === false ? (
            <Link
              href="/login"
              className="hidden min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-primary/30 bg-surface px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-weather-bg md:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {LABELS.login[locale]}
            </Link>
          ) : (
            <div className="relative hidden md:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-label={LABELS.account[locale]}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  pathname.startsWith("/account") || pathname.startsWith("/dashboard")
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-heading hover:bg-card-cream",
                )}
              >
                <UserCircle2 className="h-5 w-5" aria-hidden="true" />
              </button>

              {accountOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
                >
                  {accountItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-card-cream"
                      >
                        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}

          {/* Mobile Hamburger Menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? LABELS.closeMenu[locale] : LABELS.menu[locale]}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-heading hover:bg-card-cream md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Slim Mobile Login Bar — shown only when signed out */}
      {isSignedIn === false &&
      !pathname.startsWith("/login") &&
      !pathname.startsWith("/signup") &&
      !mobileMenuOpen ? (
        <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-weather-bg/85 px-4 py-1.5 text-xs md:hidden">
          <span className="truncate font-medium text-heading">
            {locale === "mr"
              ? "पीक विकण्यासाठी व खाते वापरण्यासाठी"
              : locale === "hi"
                ? "फसल बेचने और ऑर्डर देखने के लिए"
                : "Sign in to sell crops & manage orders"}
          </span>
          <Link
            href="/login"
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary-button px-2.5 py-1 font-semibold text-white"
          >
            <LogIn className="h-3 w-3" aria-hidden="true" />
            {LABELS.login[locale]}
          </Link>
        </div>
      ) : null}

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-border bg-surface px-4 py-3 shadow-lg md:hidden">
          {isSignedIn === false ? (
            <div className="mb-3 grid grid-cols-2 gap-2 border-b border-border pb-3">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] bg-primary-button px-3 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {LABELS.login[locale]}
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border bg-card-cream px-3 text-sm font-semibold text-heading"
              >
                {LABELS.signup[locale]}
              </Link>
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-1">
            {accountItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-card-cream"
                >
                  <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            <div className="my-1 border-t border-border" />
            {learnItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-card-cream"
                >
                  <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </header>
  );
}
