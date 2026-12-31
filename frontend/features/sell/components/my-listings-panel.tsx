"use client";

import { ManageContact } from "@frontend/features/marketplace/components/contact";
import type { ReceivedOffer } from "@backend/features/marketplace/repository";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Plus } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { updateListingStatusAction } from "@backend/features/marketplace/actions";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  quantityFromKg,
  type ListingStatus,
  type PublicListing,
} from "@backend/domain/marketplace";
import { getAllowedNextStatuses } from "@backend/validation/listing";

export function MyListingsPanel({
  configured,
  authenticated,
  items, offers = [], loadFailed,
}: {
  offers?: ReceivedOffer[];
  loadFailed?: boolean;
  configured: boolean;
  authenticated: boolean;
  items: PublicListing[];
}) {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function statusLabel(status: ListingStatus): string {
    switch (status) {
      case "active":
        return dict.market.statusActive;
      case "sold":
        return dict.market.statusSold;
      case "paused":
        return dict.market.statusPaused;
      case "archived":
        return dict.market.statusArchived;
      default:
        return dict.market.statusDraft;
    }
  }

  function actionLabel(next: ListingStatus): string {
    switch (next) {
      case "paused":
        return dict.myListings.pauseAction;
      case "active":
        return dict.myListings.reactivateAction;
      case "sold":
        return dict.myListings.markSoldAction;
      default:
        return dict.myListings.archiveAction;
    }
  }

  function handleTransition(id: string, nextStatus: ListingStatus) {
    setErrorMessage(null);
    setUpdatingId(id);
    startTransition(async () => {
      const result = await updateListingStatusAction(id, nextStatus);
      setUpdatingId(null);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {dict.myListings.title}
          </h1>
          <p className="mt-1 text-base text-muted">{dict.myListings.subtitle}</p>
        </div>
        <Link href="/sell" className={buttonClasses({ variant: "primary", size: "md" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {dict.myListings.newListing}
        </Link>
      </div>

      {!configured ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{dict.sell.notConfiguredTitle}</p>
            <p className="mt-0.5 text-foreground/85">{dict.sell.notConfiguredBody}</p>
          </div>
        </div>
      ) : !authenticated ? (
        <EmptyState
          title={dict.auth.signedOutTitle}
          description={dict.auth.signedOutBody}
          action={
            <Link href="/login" className={buttonClasses({ variant: "primary" })}>
              {dict.auth.goToSignIn}
            </Link>
          }
        />
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      {configured && authenticated && items.length === 0 ? (
        <EmptyState
          title={dict.myListings.emptyTitle}
          description={dict.myListings.emptyBody}
          action={
            <Link href="/sell" className={buttonClasses({ variant: "primary" })}>
              {dict.myListings.newListing}
            </Link>
          }
        />
      ) : null}

      {loadFailed && <p role="alert">{dict.contact.failed}</p>}
      <div className="space-y-4">
        {items.map((item) => {
          const unitLabel =
            item.displayUnit === "quintal"
              ? dict.market.unitQuintal
              : dict.market.unitKg;
          const displayQty = quantityFromKg(item.quantityKg, item.displayUnit);
          const displayPrice = priceFromPerKg(item.pricePerKg, item.displayUnit);
          const nextStatuses = getAllowedNextStatuses(item.status);
          const received = offers.filter(o => o.listing_id === item.id);
          const rowBusy = isPending && updatingId === item.id;

          return (
            <Card key={item.id} className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-foreground">
                      {getLocalizedCropName(item, locale)}
                    </h2>
                    <Badge
                      variant={
                        item.status === "active"
                          ? "primary"
                          : item.status === "sold"
                            ? "info"
                            : "neutral"
                      }
                    >
                      {statusLabel(item.status)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {displayQty} {unitLabel} • {formatInr(displayPrice, locale)}/
                    {unitLabel} • {item.district}, {item.state}
                  </p>
                </div>

                {item.status === "active" ? (
                  <Link
                    href={`/market/${item.id}`}
                    className={buttonClasses({ variant: "secondary", size: "md" })}
                  >
                    {dict.myListings.viewAction}
                  </Link>
                ) : null}
              </div>

              <ManageContact id={item.id} shared={Boolean(item.contactConsent)} />
              <details className="rounded-xl bg-background p-3">
                <summary className="cursor-pointer font-semibold">{dict.contact.inbox} ({received.length})</summary>
                {received.map(o => (
                  <article key={o.id} className="mt-3 break-words border-t border-border pt-3 text-sm">
                    <p className="font-semibold">{o.quantity_kg} {dict.market.unitKg} · {formatInr(Number(o.offered_price_per_kg),locale)}/{dict.market.unitKg}</p>
                    <p>{o.pickup_option === "buyer_pickup" ? dict.offers.pickupBuyer : o.pickup_option === "farm_gate" ? dict.offers.pickupFarm : dict.offers.pickupNegotiable} · {new Date(o.created_at).toLocaleString(locale+"-IN",{timeZone:"Asia/Kolkata"})}</p>
                    {o.message && <p className="mt-1 whitespace-pre-wrap">{o.message}</p>}
                  </article>
                ))}
              </details>
              {nextStatuses.length > 0 ? (
                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                  {nextStatuses.map((next) => (
                    <Button
                      key={next}
                      variant={next === "active" ? "primary" : "secondary"}
                      size="md"
                      disabled={rowBusy}
                      onClick={() => handleTransition(item.id, next)}
                    >
                      {rowBusy ? dict.myListings.updating : actionLabel(next)}
                    </Button>
                  ))}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
