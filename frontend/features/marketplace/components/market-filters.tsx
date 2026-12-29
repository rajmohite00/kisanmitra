"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mic, MicOff, Search, X } from "lucide-react";
import { Button } from "@frontend/components/ui/button";
import { useI18n } from "@frontend/i18n/provider";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
import type { CropCatalogItem } from "@backend/domain/marketplace";

export function MarketFilters({
  crops,
  availableStates,
}: {
  crops: CropCatalogItem[];
  availableStates: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, dict } = useI18n();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [crop, setCrop] = useState(searchParams.get("crop") ?? "");
  const [state, setState] = useState(searchParams.get("state") ?? "");
  const [grade, setGrade] = useState(searchParams.get("grade") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const voice = useSpeechVoice(locale);

  function pushParams(overrides?: Record<string, string>) {
    const values: Record<string, string> = {
      q,
      category,
      crop,
      state,
      grade,
      sort,
      ...overrides,
    };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
      const trimmed = value.trim();
      if (trimmed && !(key === "sort" && trimmed === "newest")) {
        params.set(key, trimmed);
      }
    }
    const qs = params.toString();
    router.push(qs ? `/market?${qs}` : "/market");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushParams();
  }

  function handleClear() {
    setQ("");
    setCategory("");
    setCrop("");
    setState("");
    setGrade("");
    setSort("newest");
    router.push("/market");
  }

  const hasFilters = Boolean(
    q || category || crop || state || grade || (sort && sort !== "newest"),
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="market-search" className="sr-only">
            {dict.market.searchLabel}
          </label>
          <input
            id="market-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={dict.market.searchPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-border bg-background pr-4 pl-11 text-base text-foreground placeholder:text-muted/80"
          />
        </div>

        {voice.sttSupported ? (
          <Button
            type="button"
            variant={voice.isListening ? "danger" : "secondary"}
            size="md"
            aria-label={voice.isListening ? dict.voice.micStop : dict.voice.micStart}
            onClick={() => {
              if (voice.isListening) {
                voice.stopListening();
                return;
              }
              voice.startListening(
                (text) => setQ(text),
                {
                  onFinal: (finalText) => {
                    setQ(finalText);
                    pushParams({ q: finalText });
                  },
                },
              );
            }}
          >
            {voice.isListening ? (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        ) : null}

        <Button type="submit" size="md">
          {dict.market.applyFilters}
        </Button>

        {hasFilters ? (
          <Button type="button" variant="secondary" size="md" onClick={handleClear}>
            <X className="h-4 w-4" aria-hidden="true" />
            {dict.market.clearFilters}
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-category" className="sr-only">
            {dict.market.categoryLabel}
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              pushParams({ category: e.target.value });
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="">{dict.market.allCategories}</option>
            <option value="vegetables">{dict.market.catVegetables}</option>
            <option value="grains">{dict.market.catGrains}</option>
            <option value="oilseeds">{dict.market.catOilseeds}</option>
            <option value="fibre">{dict.market.catFibre}</option>
            <option value="pulses">{dict.market.catPulses}</option>
            <option value="fruits">{dict.market.catFruits}</option>
            <option value="other">{dict.market.catOther}</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-crop" className="sr-only">
            {dict.market.cropLabel}
          </label>
          <select
            id="filter-crop"
            value={crop}
            onChange={(e) => {
              setCrop(e.target.value);
              pushParams({ crop: e.target.value });
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="">{dict.market.allCrops}</option>
            {crops.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.names[locale]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-state" className="sr-only">
            {dict.market.stateLabel}
          </label>
          <select
            id="filter-state"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              pushParams({ state: e.target.value });
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="">{dict.market.allStates}</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-grade" className="sr-only">
            {dict.market.gradeLabel}
          </label>
          <select
            id="filter-grade"
            value={grade}
            onChange={(e) => {
              setGrade(e.target.value);
              pushParams({ grade: e.target.value });
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="">{dict.market.allGrades}</option>
            <option value="a">{dict.market.gradeA}</option>
            <option value="b">{dict.market.gradeB}</option>
            <option value="standard">{dict.market.gradeStandard}</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="sr-only">
            {dict.market.sortLabel}
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              pushParams({ sort: e.target.value });
            }}
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="newest">{dict.market.sortNewest}</option>
            <option value="price_asc">{dict.market.sortPriceAsc}</option>
            <option value="price_desc">{dict.market.sortPriceDesc}</option>
            <option value="quantity_desc">{dict.market.sortQtyDesc}</option>
          </select>
        </div>
      </div>
    </form>
  );
}
