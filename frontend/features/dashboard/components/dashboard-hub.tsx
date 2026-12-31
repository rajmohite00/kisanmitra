"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ClipboardList,
  Package,
  UserCircle2,
  Users,
  Wallet,
} from "lucide-react";
import { CardDescription, CardTitle } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";

export function DashboardHub({
  pendingOffersCount = 0,
}: {
  pendingOffersCount?: number;
}) {
  const { dict, locale } = useI18n();
  const pendingLabel =
    locale === "mr"
      ? `${pendingOffersCount} नवीन प्रस्ताव`
      : locale === "hi"
        ? `${pendingOffersCount} नए प्रस्ताव`
        : `${pendingOffersCount} pending`;

  const items = [
    {
      href: "/dashboard/listings",
      icon: Package,
      title: dict.dashboard.cardListings,
      desc: dict.dashboard.cardListingsDesc,
    },
    {
      href: "/dashboard/expenses",
      icon: Wallet,
      title: dict.dashboard.cardExpenses,
      desc: dict.dashboard.cardExpensesDesc,
    },
    {
      href: "/dashboard/health-history",
      icon: ClipboardList,
      title: dict.dashboard.cardHealth,
      desc: dict.dashboard.cardHealthDesc,
    },
    {
      href: "/rates/calculator",
      icon: Calculator,
      title: dict.dashboard.cardCalculator,
      desc: dict.dashboard.cardCalculatorDesc,
    },
    {
      href: "/market/groups",
      icon: Users,
      title: dict.dashboard.cardGroups,
      desc: dict.dashboard.cardGroupsDesc,
    },
    {
      href: "/account",
      icon: UserCircle2,
      title: dict.dashboard.cardAccount,
      desc: dict.dashboard.cardAccountDesc,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.dashboard.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.dashboard.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  {item.href === "/dashboard/listings" && pendingOffersCount > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-harvest px-2.5 py-1 text-xs font-bold text-heading">
                      {pendingLabel}
                    </span>
                  ) : null}
                </div>
                <CardTitle className="mt-4 group-hover:text-primary">
                  {item.title}
                </CardTitle>
                <CardDescription className="mt-1.5">{item.desc}</CardDescription>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
