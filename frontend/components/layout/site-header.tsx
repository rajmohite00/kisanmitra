"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Plus,BookOpen, BarChart3, CloudSun, Store, MessageCircle,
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

export function SiteHeader({
  isSignedIn,
  pendingOffersCount = 0,
}: {
  isSignedIn: boolean;
  pendingOffersCount?: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, dict } = useI18n();
  const [learnOpen, setLearnOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const learnRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    // Server actions refresh the layout cookie. Also refresh for cross-tab events.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_OUT" || event === "SIGNED_IN") &&
          Boolean(session?.user) !== isSignedIn) router.refresh();
    });
    return () => data.subscription.unsubscribe();
  }, [router, isSignedIn]);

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
      "inline-flex h-10 items-center whitespace-nowrap rounded-full px-2 xl:px-3.5 text-[14px] font-medium transition-colors",
      active
        ? "font-semibold bg-weather-bg text-primary"
        : "text-foreground/90 hover:bg-card-cream hover:text-heading",
    );

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] sm:h-[72px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 xl:px-10">
        <BrandLogo />

        {/* Desktop Center Navigation */}
        <nav
          aria-label={dict.common.primaryNavigation}
          className="hidden items-center gap-0 xl:gap-1 lg:flex"
        >
          <Link className={navLinkClass(pathname==="/")} aria-current={pathname==="/"?"page":undefined} href="/">{dict.nav.home}</Link>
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
                className="km-animate-pop absolute left-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
              >
                {learnItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      role="menuitem"
                      onClick={() => setLearnOpen(false)}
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
          {pathname!=="/"&&<VoiceNavButton className="max-[390px]:hidden lg:max-xl:hidden" />}
          <LanguageSwitcher />

          {/* Desktop Harvest Amber Sell CTA */}
          <Link
            href="/sell"
            className="hidden min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,83,45,0.08)] transition-colors hover:brightness-95 lg:inline-flex"
          >
            <Plus className="h-4 w-4 text-white" aria-hidden="true" />
            {LABELS.sellCrop[locale]}
          </Link>

          {/* Desktop Account / Login Controls */}
          {isSignedIn === false ? (
            <Link
              href="/login"
              className="hidden min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-primary/30 bg-surface px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-weather-bg lg:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {LABELS.login[locale]}
            </Link>
          ) : (
            <div className="relative hidden lg:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-label={LABELS.account[locale]}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={cn(
                  "relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  pathname.startsWith("/account") || pathname.startsWith("/dashboard")
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-heading hover:bg-card-cream",
                )}
              >
                <UserCircle2 className="h-5 w-5" aria-hidden="true" />
                {pendingOffersCount > 0 ? (
                  <span
                    aria-label={`${pendingOffersCount} pending offers`}
                    className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-harvest px-1 text-[11px] font-bold leading-none text-heading shadow-xs"
                  >
                    {pendingOffersCount > 99 ? "99+" : pendingOffersCount}
                  </span>
                ) : null}
              </button>

              {accountOpen ? (
                <div
                  role="menu"
                  className="km-animate-pop absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
                >
                  {accountItems.map((item) => {
                    const Icon = item.icon;
                    const showBadge =
                      item.href === "/dashboard/listings" && pendingOffersCount > 0;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-card-cream"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                          {item.label}
                        </span>
                        {showBadge ? (
                          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-harvest px-1.5 text-[11px] font-bold text-heading">
                            {pendingOffersCount > 99 ? "99+" : pendingOffersCount}
                          </span>
                        ) : null}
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
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-heading hover:bg-card-cream lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
            {pendingOffersCount > 0 && !mobileMenuOpen ? (
              <span
                aria-label={`${pendingOffersCount} pending offers`}
                className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-harvest px-1 text-[10px] font-bold leading-none text-heading"
              >
                {pendingOffersCount > 9 ? "9+" : pendingOffersCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="km-animate-drawer max-h-[75dvh] overflow-y-auto border-t border-border bg-surface px-4 py-3 shadow-lg lg:hidden">
          {isSignedIn === false ? (
            <div className="mb-3 grid grid-cols-2 gap-2 border-b border-border pb-3">
              <Link
                href="/login"
                prefetch={true}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] bg-primary-button px-3 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {LABELS.login[locale]}
              </Link>
              <Link
                href="/signup"
                prefetch={true}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border bg-card-cream px-3 text-sm font-semibold text-heading"
              >
                {LABELS.signup[locale]}
              </Link>
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-1">
            {[
              { href: "/rates", label: LABELS.rates[locale], icon: BarChart3 },
              { href: "/weather", label: dict.nav.weather, icon: CloudSun },
              { href: "/market", label: dict.nav.market, icon: Store },
              { href: "/assistant", label: LABELS.assistant[locale], icon: MessageCircle },
              { href: "/sell", label: LABELS.sellCrop[locale], icon: Leaf },
              ...accountItems,
            ].map((item) => {
              const Icon = item.icon;
              const showBadge =
                item.href === "/dashboard/listings" && pendingOffersCount > 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors active:scale-[0.99] hover:bg-card-cream"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    {item.label}
                  </span>
                  {showBadge ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-harvest px-1.5 text-[11px] font-bold text-heading">
                      {pendingOffersCount > 99 ? "99+" : pendingOffersCount}
                    </span>
                  ) : null}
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
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors active:scale-[0.99] hover:bg-card-cream"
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
