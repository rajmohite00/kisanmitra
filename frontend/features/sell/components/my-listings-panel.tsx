"use client";

import { ManageContact } from "@frontend/features/marketplace/components/contact";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import type { ReceivedOffer } from "@backend/features/marketplace/repository";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/states";
import { Input } from "@frontend/components/ui/input";
import { useI18n } from "@frontend/i18n/provider";
import { localizePlace, localizeState } from "@frontend/i18n/localize-geo";
import {
  deleteListingAction,
  updateListingDetailsAction,
  updateListingImageAction,
  updateListingStatusAction,
} from "@backend/features/marketplace/actions";
import { uploadListingPhoto } from "@frontend/lib/supabase/upload-listing-photo";
import { respondToOfferAction } from "@backend/features/offers/actions";
import {
  formatInr,
  getLocalizedCropName,
  priceFromPerKg,
  quantityFromKg,
  type ListingStatus,
  type PublicListing,
  type QuantityUnit,
} from "@backend/domain/marketplace";
import { getAllowedNextStatuses } from "@backend/validation/listing";

const EDIT_COPY = {
  en: {
    edit: "Edit",
    save: "Save changes",
    saving: "Saving…",
    cancel: "Cancel",
    delete: "Delete",
    confirmDelete: "Delete permanently?",
    yesDelete: "Yes, delete",
    saved: "Listing updated.",
    deleted: "Listing deleted.",
    acceptOffer: "Accept",
    declineOffer: "Decline",
    offerPending: "Pending",
    offerAccepted: "Accepted",
    offerDeclined: "Declined",
    offerUpdated: "Offer status updated.",
    addPhoto: "Add photo",
    changePhoto: "Change photo",
    removePhoto: "Remove photo",
    photoSaved: "Photo updated.",
    photoRemoved: "Photo removed.",
    uploadingPhoto: "Uploading…",
  },
  hi: {
    edit: "बदलें",
    save: "बदलाव सेव करें",
    saving: "सेव हो रहा है…",
    cancel: "रद्द करें",
    delete: "हटाएँ",
    confirmDelete: "पूरी तरह हटाएँ?",
    yesDelete: "हाँ, हटाएँ",
    saved: "लिस्टिंग अपडेट हो गई।",
    deleted: "लिस्टिंग हटा दी गई।",
    acceptOffer: "स्वीकार करें",
    declineOffer: "अस्वीकार करें",
    offerPending: "प्रतीक्षित",
    offerAccepted: "स्वीकार किया",
    offerDeclined: "अस्वीकार किया",
    offerUpdated: "प्रस्ताव की स्थिति अपडेट हो गई।",
    addPhoto: "फोटो जोड़ें",
    changePhoto: "फोटो बदलें",
    removePhoto: "फोटो हटाएँ",
    photoSaved: "फोटो अपडेट हो गया।",
    photoRemoved: "फोटो हटा दिया गया।",
    uploadingPhoto: "अपलोड हो रहा है…",
  },
  mr: {
    edit: "संपादित करा",
    save: "बदल जतन करा",
    saving: "जतन होत आहे…",
    cancel: "रद्द करा",
    delete: "काढून टाका",
    confirmDelete: "कायमचे काढून टाकायचे का?",
    yesDelete: "हो, काढा",
    saved: "नोंद अद्ययावत झाली.",
    deleted: "नोंद काढून टाकली.",
    acceptOffer: "स्वीकारा",
    declineOffer: "नाकारा",
    offerPending: "प्रलंबित",
    offerAccepted: "स्वीकारले",
    offerDeclined: "नाकारले",
    offerUpdated: "प्रस्तावाची स्थिती अद्ययावत झाली.",
    addPhoto: "फोटो जोडा",
    changePhoto: "फोटो बदला",
    removePhoto: "फोटो काढा",
    photoSaved: "फोटो अद्ययावत झाला.",
    photoRemoved: "फोटो काढून टाकला.",
    uploadingPhoto: "अपलोड होत आहे…",
  },
} as const;

export function MyListingsPanel({
  configured,
  authenticated,
  items,
  offers = [],
  loadFailed,
}: {
  offers?: ReceivedOffer[];
  loadFailed?: boolean;
  configured: boolean;
  authenticated: boolean;
  items: PublicListing[];
}) {
  const router = useRouter();
  const { locale, dict } = useI18n();
  const ec = EDIT_COPY[locale];
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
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
    setSuccessMessage(null);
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

  function handleSaveEdit(
    id: string,
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setUpdatingId(id);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateListingDetailsAction(id, formData);
      setUpdatingId(null);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setEditingId(null);
      setSuccessMessage(ec.saved);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setUpdatingId(id);
    startTransition(async () => {
      const result = await deleteListingAction(id);
      setUpdatingId(null);
      setConfirmDeleteId(null);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSuccessMessage(ec.deleted);
      router.refresh();
    });
  }

  function handleOfferDecision(
    offerId: string,
    decision: "accepted" | "declined",
  ) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setUpdatingId(offerId);
    startTransition(async () => {
      const result = await respondToOfferAction(offerId, decision);
      setUpdatingId(null);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSuccessMessage(ec.offerUpdated);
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

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-primary/30 bg-weather-bg px-4 py-3 text-sm font-medium text-primary"
        >
          {successMessage}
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
          const received = offers.filter((o) => o.listing_id === item.id);
          const rowBusy = isPending && updatingId === item.id;
          const isEditing = editingId === item.id;
          const isConfirmingDelete = confirmDeleteId === item.id;

          function handlePhotoUpload(
    id: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setUpdatingId(id);
    startTransition(async () => {
      const uploaded = await uploadListingPhoto(id, file).catch(() => ({
        ok: false as const,
        message: "Could not upload photo right now.",
      }));
      if (!uploaded.ok) {
        setUpdatingId(null);
        setErrorMessage(uploaded.message);
        return;
      }
      const saved = await updateListingImageAction(id, uploaded.publicUrl);
      setUpdatingId(null);
      if (!saved.ok) {
        setErrorMessage(saved.message);
        return;
      }
      setSuccessMessage(ec.photoSaved);
      router.refresh();
    });
  }

  function handlePhotoRemove(id: string) {
    setErrorMessage(null);
    setSuccessMessage(null);
    setUpdatingId(id);
    startTransition(async () => {
      const saved = await updateListingImageAction(id, null);
      setUpdatingId(null);
      if (!saved.ok) {
        setErrorMessage(saved.message);
        return;
      }
      setSuccessMessage(ec.photoRemoved);
      router.refresh();
    });
  }

  return (
            <Card key={item.id} className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <CropVisual
                    cropSlug={item.cropSlug}
                    cropName={item.customCropName ?? item.cropNames.en}
                    category={item.cropCategory}
                    imageUrl={item.imageUrl}
                    className="size-14 shrink-0 rounded-xl border border-border"
                  />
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
                      {unitLabel} • {localizePlace(item.district, locale)},{" "}
                      {localizeState(item.state, locale)}
                    </p>
                  </div>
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

              {isEditing ? (
                <form
                  onSubmit={(e) => handleSaveEdit(item.id, e)}
                  className="space-y-3 rounded-xl border border-primary/25 bg-card-cream/60 p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Input
                      id={`edit-qty-${item.id}`}
                      name="quantity"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      defaultValue={displayQty}
                      label={dict.sell.quantityLabel}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`edit-unit-${item.id}`}
                        className="text-sm font-medium text-foreground"
                      >
                        {dict.sell.unitLabel}
                      </label>
                      <select
                        id={`edit-unit-${item.id}`}
                        name="unit"
                        defaultValue={item.displayUnit as QuantityUnit}
                        className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
                      >
                        <option value="kg">{dict.market.unitKg}</option>
                        <option value="quintal">{dict.market.unitQuintal}</option>
                      </select>
                    </div>
                    <Input
                      id={`edit-price-${item.id}`}
                      name="pricePerUnit"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      defaultValue={displayPrice}
                      label={`${dict.sell.priceLabel} ${unitLabel}`}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Input
                      id={`edit-variety-${item.id}`}
                      name="variety"
                      defaultValue={item.variety ?? ""}
                      label={dict.sell.varietyLabel}
                    />
                    <Input
                      id={`edit-district-${item.id}`}
                      name="district"
                      required
                      defaultValue={item.district}
                      label={dict.sell.districtLabel}
                    />
                    <Input
                      id={`edit-state-${item.id}`}
                      name="state"
                      required
                      defaultValue={item.state}
                      label={dict.sell.stateLabel}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`edit-desc-${item.id}`}
                      className="text-sm font-medium text-foreground"
                    >
                      {dict.sell.descriptionLabel}
                    </label>
                    <textarea
                      id={`edit-desc-${item.id}`}
                      name="description"
                      rows={2}
                      maxLength={800}
                      defaultValue={item.description ?? ""}
                      className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="md" disabled={rowBusy}>
                      {rowBusy ? ec.saving : ec.save}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={() => setEditingId(null)}
                    >
                      {ec.cancel}
                    </Button>
                  </div>
                </form>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor={`photo-upload-${item.id}`}
                  className={buttonClasses({
                    variant: "secondary",
                    size: "md",
                    className: "cursor-pointer",
                  })}
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  {rowBusy
                    ? ec.uploadingPhoto
                    : item.imageUrl
                      ? ec.changePhoto
                      : ec.addPhoto}
                </label>
                <input
                  id={`photo-upload-${item.id}`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={rowBusy}
                  onChange={(e) => handlePhotoUpload(item.id, e)}
                  className="sr-only"
                />
                {item.imageUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    disabled={rowBusy}
                    onClick={() => handlePhotoRemove(item.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {ec.removePhoto}
                  </Button>
                ) : null}
              </div>

              <ManageContact id={item.id} shared={Boolean(item.contactConsent)} />
              <details className="rounded-xl bg-background p-3">
                <summary className="cursor-pointer font-semibold">
                  {dict.contact.inbox} ({received.length})
                </summary>
                {received.map((o) => {
                  const offerStatus = o.status || "pending";
                  const offerBusy = isPending && updatingId === o.id;
                  return (
                    <article
                      key={o.id}
                      className="mt-3 break-words border-t border-border pt-3 text-sm space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">
                          {o.quantity_kg} {dict.market.unitKg} ·{" "}
                          {formatInr(Number(o.offered_price_per_kg), locale)}/
                          {dict.market.unitKg}
                        </p>
                        <Badge
                          variant={
                            offerStatus === "accepted"
                              ? "primary"
                              : offerStatus === "declined"
                                ? "neutral"
                                : "accent"
                          }
                        >
                          {offerStatus === "accepted"
                            ? ec.offerAccepted
                            : offerStatus === "declined"
                              ? ec.offerDeclined
                              : ec.offerPending}
                        </Badge>
                      </div>
                      <p className="text-muted">
                        {o.pickup_option === "buyer_pickup"
                          ? dict.offers.pickupBuyer
                          : o.pickup_option === "farm_gate"
                            ? dict.offers.pickupFarm
                            : dict.offers.pickupNegotiable}{" "}
                        ·{" "}
                        {new Date(o.created_at).toLocaleString(locale + "-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                      </p>
                      {o.message && (
                        <p className="whitespace-pre-wrap">{o.message}</p>
                      )}
                      {offerStatus === "pending" ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button
                            size="md"
                            variant="primary"
                            disabled={offerBusy}
                            onClick={() => handleOfferDecision(o.id, "accepted")}
                          >
                            {ec.acceptOffer}
                          </Button>
                          <Button
                            size="md"
                            variant="secondary"
                            disabled={offerBusy}
                            onClick={() => handleOfferDecision(o.id, "declined")}
                          >
                            {ec.declineOffer}
                          </Button>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </details>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="md"
                    disabled={rowBusy}
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setEditingId(isEditing ? null : item.id);
                    }}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    {ec.edit}
                  </Button>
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

                {isConfirmingDelete ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-danger">
                      {ec.confirmDelete}
                    </span>
                    <Button
                      variant="danger"
                      size="md"
                      disabled={rowBusy}
                      onClick={() => handleDelete(item.id)}
                    >
                      {ec.yesDelete}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      {ec.cancel}
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="md"
                    disabled={rowBusy}
                    className="text-danger hover:bg-danger/10"
                    onClick={() => {
                      setEditingId(null);
                      setConfirmDeleteId(item.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {ec.delete}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
