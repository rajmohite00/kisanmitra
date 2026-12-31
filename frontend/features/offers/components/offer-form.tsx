"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@frontend/components/ui/button";
import { Card, CardDescription, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { useI18n } from "@frontend/i18n/provider";
import { submitOfferAction } from "@backend/features/offers/actions";
import type { QuantityUnit } from "@backend/domain/marketplace";

export function OfferForm({
  listingId,
  defaultUnit,
  isDemo,
}: {
  listingId: string;
  defaultUnit: QuantityUnit;
  isDemo: boolean;
}) {
  const { dict } = useI18n();
  const [unit, setUnit] = useState<QuantityUnit>(defaultUnit);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const unitLabel =
    unit === "quintal" ? dict.market.unitQuintal : dict.market.unitKg;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);
    formData.set("listingId", listingId);
    formData.set("unit", unit);

    startTransition(async () => {
      const result = await submitOfferAction(formData);
      if (!result.ok) {
        setErrorMessage(result.code === "UNAUTHENTICATED" ? dict.contact.login : dict.contact.failed);
        return;
      }
      setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <Card className="border-primary/30 bg-primary/5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <CardTitle className="text-base">{dict.offers.successTitle}</CardTitle>
            <CardDescription className="mt-1">{dict.offers.successBody}</CardDescription>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div>
        <CardTitle className="text-lg">{dict.offers.title}</CardTitle>
        <CardDescription className="mt-1">{dict.offers.subtitle}</CardDescription>
      </div>

      {isDemo ? (
        <p className="rounded-xl border border-accent/40 bg-accent/15 px-3.5 py-2.5 text-sm text-foreground">
          {dict.offers.demoWarning}
        </p>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              id="offer-quantity"
              name="quantity"
              type="number"
              step="0.01"
              min="0.01"
              required
              label={dict.offers.quantityLabel}
              disabled={isDemo || isPending}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="offer-unit" className="text-sm font-medium text-foreground">
              {dict.sell.unitLabel}
            </label>
            <select
              id="offer-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as QuantityUnit)}
              disabled={isDemo || isPending}
              className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
            >
              <option value="quintal">{dict.market.unitQuintal}</option>
              <option value="kg">{dict.market.unitKg}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            id="offer-price"
            name="pricePerUnit"
            type="number"
            step="0.01"
            min="0.01"
            required
            label={`${dict.offers.priceLabel} ${unitLabel} (INR)`}
            disabled={isDemo || isPending}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="offer-pickup" className="text-sm font-medium text-foreground">
              {dict.offers.pickupLabel}
            </label>
            <select
              id="offer-pickup"
              name="pickupOption"
              defaultValue="buyer_pickup"
              disabled={isDemo || isPending}
              className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
            >
              <option value="buyer_pickup">{dict.offers.pickupBuyer}</option>
              <option value="farm_gate">{dict.offers.pickupFarm}</option>
              <option value="negotiable">{dict.offers.pickupNegotiable}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="offer-message" className="text-sm font-medium text-foreground">
            {dict.offers.messageLabel}
          </label>
          <textarea
            id="offer-message"
            name="message"
            rows={2}
            maxLength={500}
            disabled={isDemo || isPending}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
          />
        </div>

        <Button type="submit" size="lg" disabled={isDemo || isPending}>
          <Send className="h-4 w-4" aria-hidden="true" />
          {isPending ? dict.offers.submitting : dict.offers.submitButton}
        </Button>
      </form>
    </Card>
  );
}
