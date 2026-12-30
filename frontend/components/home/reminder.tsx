"use client";
import { useState, useEffect } from "react";
import { CalendarDays } from "lucide-react";
import { indiaDay } from "@backend/domain/farm";
import { type CropGuide } from "@backend/data/guides-catalog";
import { useI18n } from "@frontend/i18n/provider";
import { storageError } from "@frontend/features/farm/use-farm";

const words = {
  en: [
    "Plan a farm task",
    "Save",
    "Remove",
    "Due today",
    "Overdue",
    "Shown here on this device only. No notifications.",
  ],
  hi: [
    "काम की तारीख चुनें",
    "सेव करें",
    "हटाएँ",
    "आज का काम",
    "तारीख निकल गई",
    "सिर्फ़ इसी डिवाइस पर यहाँ दिखेगा। कोई नोटिफिकेशन नहीं आएगा।",
  ],
  mr: [
    "कामाची तारीख ठरवा",
    "जतन करा",
    "काढा",
    "आजचे काम",
    "तारीख उलटली",
    "फक्त या उपकरणावर इथे दिसेल. सूचना येणार नाही.",
  ],
};
export function Reminder({ guide }: { guide: CropGuide }) {
  const { locale } = useI18n();
  const t = words[locale];
  const key = "km-plan-" + guide.slug;
  const [plan, setPlan] = useState<{ stage: string; date: string }>();
  const [error, setError] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    const tick = () => setToday(indiaDay(new Date()));
    tick();
    const timer = setInterval(tick, 60000);
    try {
      const item = JSON.parse(localStorage.getItem(key) ?? "null");
      if (
        typeof item?.date === "string" &&
        guide.stages.some((s) => s.id === item.stage)
      )
        setPlan(item);
    } catch {}
    return () => clearInterval(timer);
  }, [key, guide]);
  function save(value?: typeof plan) {
    setPlan(value);
    try {
      localStorage.setItem(key, JSON.stringify(value ?? null));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="mt-2 text-sm">
      {plan ? (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 p-2">
          <CalendarDays className="shrink-0" size={18} />
          <span>
            {guide.stages.find((s) => s.id === plan.stage)?.title[locale]} ·{" "}
            <b>
              {plan.date === today ? t[3] : plan.date}{" "}
              {plan.date < today ? t[4] : ""}
            </b>
          </span>
          <button
            className="min-h-11 px-2 font-semibold text-primary"
            onClick={() => save()}
          >
            {t[2]}
          </button>
        </div>
      ) : (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-primary">
            <CalendarDays size={18} />
            {t[0]}
          </summary>
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              save({
                stage: String(data.get("stage")),
                date: String(data.get("date")),
              });
            }}
          >
            <select
              className="min-h-11 w-full rounded-xl border border-border p-2"
              name="stage"
              aria-label={t[0]}
            >
              {guide.stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.title[locale]}
                </option>
              ))}
            </select>
            <input
              className="min-h-11 w-full rounded-xl border border-border p-2"
              aria-label={t[0]}
              name="date"
              type="date"
              min={today}
              required
            />
            <small>{t[5]}</small>
            <button className="min-h-11 rounded-xl bg-primary font-bold text-white">
              {t[1]}
            </button>
          </form>
        </details>
      )}
      {error && <p role="alert">{storageError[locale]}</p>}
    </div>
  );
}
