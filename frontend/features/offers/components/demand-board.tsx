"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { indiaDay } from "@backend/domain/farm";
import { useRouter } from "next/navigation";
import { AlertTriangle, Calendar, MapPin, Plus, User, X } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace, localizeState } from "@frontend/i18n/localize-geo";
import { createBuyerRequestAction } from "@backend/features/offers/actions";
import {
  formatInr,
  priceFromPerKg,
  quantityFromKg,
  type CropCatalogItem,
} from "@backend/domain/marketplace";
import type { BuyerDemandRequest } from "@backend/domain/offers";

export function DemandBoard({
  items,
  initialFilter,
  source,
  configured,
  authenticated,
  crops,
}: {
  items: BuyerDemandRequest[];
  initialFilter?: string;
  source: "demo" | "supabase";
  configured: boolean;
  authenticated: boolean;
  crops: CropCatalogItem[];
}) {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const [filter, setFilter] = useState(initialFilter ?? "");
  const [region, setRegion] = useState("");
  const today = indiaDay(new Date());
  const active = items.filter(
    (req) => req.isDemo || !req.dueDate || req.dueDate >= today,
  );
  const available = active.filter(
    (req) => !filter || (req.cropSlug ?? "other") === filter,
  );
  const districts = [
    ...new Set(available.map((req) => req.district + ", " + req.state)),
  ].sort();
  const results = available.filter(
    (req) => !region || req.district + ", " + req.state === region,
  );
  const labels = {
    en: [
      "All districts",
      "No matching requests. Try another crop or district.",
    ],
    hi: ["सभी ज़िले", "ऐसी माँग नहीं मिली। दूसरी फसल या ज़िला चुनें।"],
    mr: ["सर्व जिल्हे", "मागणी आढळली नाही. दुसरे पीक किंवा जिल्हा निवडा."],
  }[locale];
  const [showForm, setShowForm] = useState(false);
  const [cropSlug, setCropSlug] = useState("onion");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await createBuyerRequestAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSuccessMessage(dict.demand.successTitle);
      setShowForm(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.demand.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.demand.subtitle}</p>
        </div>
        <Button
          variant={showForm ? "secondary" : "primary"}
          size="md"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              {dict.demand.hideForm}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {dict.demand.postButton}
            </>
          )}
        </Button>
      </div>

      {source === "demo" ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/15 p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{dict.demand.demoBannerTitle}</p>
            <p className="mt-0.5 text-foreground/85">
              {dict.demand.demoBannerBody}
            </p>
          </div>
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary"
        >
          {successMessage}
        </div>
      ) : null}

      {showForm ? (
        <Card className="space-y-4">
          <CardTitle>{dict.demand.postButton}</CardTitle>
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger"
            >
              {errorMessage}
            </div>
          ) : null}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="demand-crop"
                  className="text-sm font-medium text-foreground"
                >
                  {dict.demand.cropLabel}
                </label>
                <select
                  id="demand-crop"
                  name="cropSlug"
                  value={cropSlug}
                  onChange={(e) => setCropSlug(e.target.value)}
                  className="min-h-[46px] rounded-xl border border-border bg-surface px-4 py-2 text-base text-foreground"
                >
                  {crops.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.names[locale]}
                    </option>
                  ))}
                  <option value="other">{dict.sell.customCropOption}</option>
                </select>
              </div>
              {cropSlug === "other" ? (
                <Input
                  id="demand-custom-crop"
                  name="customCropName"
                  label={dict.sell.customCropLabel}
                  required
                />
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="demand-qty"
                name="quantity"
                type="number"
                step="0.01"
                min="0.01"
                required
                label={dict.demand.quantityLabel}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="demand-unit"
                  className="text-sm font-medium text-foreground"
                >
                  {dict.sell.unitLabel}
                </label>
                <select
                  id="demand-unit"
                  name="unit"
                  defaultValue="quintal"
                  className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
                >
                  <option value="quintal">{dict.market.unitQuintal}</option>
                  <option value="kg">{dict.market.unitKg}</option>
                </select>
              </div>
              <Input
                id="demand-price"
                name="targetPricePerUnit"
                type="number"
                step="0.01"
                min="0.01"
                label={dict.demand.targetPriceLabel}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="demand-state"
                name="state"
                required
                label={dict.sell.stateLabel}
              />
              <Input
                id="demand-district"
                name="district"
                required
                label={dict.sell.districtLabel}
              />
              <Input
                id="demand-due"
                name="dueDate"
                type="date"
                label={dict.demand.dueDateLabel}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="demand-notes"
                className="text-sm font-medium text-foreground"
              >
                {dict.demand.notesLabel}
              </label>
              <textarea
                id="demand-notes"
                name="notes"
                rows={2}
                maxLength={600}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={!configured || !authenticated || isPending}
            >
              {isPending ? dict.demand.submitting : dict.demand.submitButton}
            </Button>
          </form>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-white p-4">
        <label className="grid min-w-0 grow gap-2 font-semibold">
          {dict.market.cropLabel}
          <select
            id="buyer-crop"
            className="min-h-12 min-w-0 rounded-xl border border-border bg-background p-2"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setRegion("");
            }}
          >
            <option value="">{dict.market.allCrops}</option>
            {crops.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.names[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-0 grow gap-2 font-semibold">
          {dict.sell.districtLabel}
          <select
            id="buyer-district"
            className="min-h-12 min-w-0 rounded-xl border border-border bg-background p-2"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option value="">{labels[0]}</option>
            {districts.map((d) => {
              const [dist, st] = d.split(", ");
              return (
                <option value={d} key={d}>
                  {localizePlace(dist ?? d, locale)}
                  {st ? `, ${localizeState(st, locale)}` : ""}
                </option>
              );
            })}
          </select>
        </label>
        <button
          className="min-h-12 px-3 font-semibold text-primary"
          onClick={() => {
            setFilter("");
            setRegion("");
          }}
        >
          {dict.market.clearFilters}
        </button>
      </div>
      {!results.length && (filter || region) ? (
        <p role="status">{labels[1]}</p>
      ) : !results.length ? (
        <EmptyState
          title={dict.demand.emptyTitle}
          description={dict.demand.emptyBody}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((req) => {
            const unitLabel =
              req.displayUnit === "quintal"
                ? dict.market.unitQuintal
                : dict.market.unitKg;
            const qty = quantityFromKg(req.quantityKg, req.displayUnit);
            const target =
              req.targetPricePerKg !== null
                ? priceFromPerKg(req.targetPricePerKg, req.displayUnit)
                : null;
            const title =
              req.customCropName ?? req.cropNames[locale] ?? req.cropNames.en;

            return (
              <Card
                key={req.id}
                className="flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {req.isDemo ? (
                      <Badge variant="accent">{dict.market.demoBadge}</Badge>
                    ) : null}
                    <Badge variant="info">
                      {qty} {unitLabel}
                    </Badge>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-foreground">
                    {title}
                  </h2>
                  <p className="mt-1 text-base font-semibold text-primary">
                    {target !== null
                      ? `${dict.demand.targetPrice}: ${formatInr(target, locale)}/${unitLabel}`
                      : dict.demand.openToQuotes}
                  </p>
                  {req.notes ? (
                    <CardDescription className="mt-2">
                      {req.notes}
                    </CardDescription>
                  ) : null}
                </div>

                <div className="space-y-1.5 border-t border-border/70 pt-3 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <MapPin
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {localizePlace(req.district, locale)},{" "}
                      {localizeState(req.state, locale)}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>{req.buyerDisplayName}</span>
                  </p>
                  {req.dueDate ? (
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {dict.demand.neededBy}: {req.dueDate}
                      </span>
                    </p>
                  ) : null}
                </div>
                {req.cropSlug && req.cropSlug !== "other" && (
                  <div className="plan-links">
                    <Link
                      href={"/rates?crop=" + encodeURIComponent(req.cropSlug)}
                    >
                      {dict.nav.rates}
                    </Link>
                    <Link
                      href={"/market?crop=" + encodeURIComponent(req.cropSlug)}
                    >
                      {dict.nav.market}
                    </Link>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
