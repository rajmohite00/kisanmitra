"use client";

import { AlertTriangle, MapPin, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Card } from "@frontend/components/ui/card";
import { useI18n } from "@frontend/i18n/provider";
import { formatInr, priceFromPerKg, quantityFromKg } from "@backend/domain/marketplace";
import { calculateGroupProgress, type SellingGroup } from "@backend/domain/groups";

export function GroupsView({ groups }: { groups: SellingGroup[] }) {
  const { locale, dict } = useI18n();
  const hasDemo = groups.some((g) => g.isDemo);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.groups.title}
        </h1>
        <p className="mt-1.5 text-base text-muted">{dict.groups.subtitle}</p>
      </div>

      {hasDemo ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.groups.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.groups.demoBannerBody}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        {groups.map((group) => {
          const progress = calculateGroupProgress(group);
          const cropName = group.cropNames[locale] ?? group.cropNames.en;
          const statusLabel =
            group.status === "ready"
              ? dict.groups.statusReady
              : group.status === "listed"
                ? dict.groups.statusListed
                : group.status === "closed"
                  ? dict.groups.statusClosed
                  : dict.groups.statusOpen;

          return (
            <Card key={group.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {group.isDemo ? (
                    <Badge variant="accent">{dict.market.demoBadge}</Badge>
                  ) : null}
                  <Badge variant={group.status === "ready" ? "primary" : "info"}>
                    {statusLabel}
                  </Badge>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
                  <Users className="h-4 w-4 text-primary" aria-hidden="true" />
                  {progress.memberCount} {dict.groups.membersLabel}
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-foreground">{group.title}</h2>
                <p className="mt-0.5 text-sm text-muted">
                  {cropName} •{" "}
                  {formatInr(priceFromPerKg(group.targetPricePerKg, "quintal"), locale)}/
                  {dict.market.unitQuintal}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                  {group.district}, {group.state}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-foreground">
                    {dict.groups.pooledLabel}:{" "}
                    {quantityFromKg(progress.totalPledgedKg, "quintal")}{" "}
                    {dict.market.unitQuintal}
                  </span>
                  <span className="font-semibold text-primary">
                    {progress.progressPct}%
                  </span>
                </div>
                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-border"
                  role="progressbar"
                  aria-valuenow={progress.progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progress.progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>
                    {dict.groups.targetLabel}:{" "}
                    {quantityFromKg(group.targetQuantityKg, "quintal")}{" "}
                    {dict.market.unitQuintal}
                  </span>
                  <span>
                    {dict.groups.remainingLabel}:{" "}
                    {quantityFromKg(progress.remainingKg, "quintal")}{" "}
                    {dict.market.unitQuintal}
                  </span>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {dict.groups.viewMembers}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {group.members.map((m) => (
                    <li
                      key={m.memberId}
                      className="flex items-center justify-between text-foreground"
                    >
                      <span>{m.farmerName}</span>
                      <span className="font-medium text-muted">
                        {quantityFromKg(m.pledgedKg, "quintal")} {dict.market.unitQuintal}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          );
        })}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{dict.groups.safetyNote}</span>
      </p>
    </div>
  );
}
