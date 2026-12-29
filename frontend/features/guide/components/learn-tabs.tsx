"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Landmark, PlayCircle } from "lucide-react";
import { useI18n } from "@frontend/i18n/provider";
import { cn } from "@frontend/lib/utils/cn";

const TAB_LABELS = {
  guides: { en: "Guides", hi: "मार्गदर्शिका", mr: "मार्गदर्शक" },
  videos: { en: "Videos", hi: "वीडियो", mr: "व्हिडिओ" },
  schemes: { en: "Schemes", hi: "योजनाएँ", mr: "योजना" },
} as const;

export function LearnTabs() {
  const pathname = usePathname();
  const { locale } = useI18n();

  const isVideos = pathname.startsWith("/videos");
  const isSchemes = pathname.startsWith("/schemes");
  const isGuides = !isVideos && !isSchemes;

  const tabs = [
    { href: "/guide", label: TAB_LABELS.guides[locale], icon: BookOpen, active: isGuides },
    { href: "/videos", label: TAB_LABELS.videos[locale], icon: PlayCircle, active: isVideos },
    { href: "/schemes", label: TAB_LABELS.schemes[locale], icon: Landmark, active: isSchemes },
  ];

  return (
    <div
      role="tablist"
      aria-label="Learn sections"
      className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border bg-surface p-1.5 sm:inline-flex"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={tab.active}
            className={cn(
              "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-5 sm:text-sm",
              tab.active
                ? "bg-primary text-white shadow-xs"
                : "text-muted hover:bg-card-cream hover:text-heading",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
