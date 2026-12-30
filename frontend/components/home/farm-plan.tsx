"use client";
import { Reminder } from "./reminder";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Camera,
  ChartNoAxesCombined,
  Volume2,
  Square,
} from "lucide-react";
import Link from "next/link";
import { useI18n } from "@frontend/i18n/provider";
import { CROP_GUIDES } from "@backend/data/guides-catalog";
import { stagesFor } from "@backend/domain/farm";
import { storageError, usePlan } from "@frontend/features/farm/use-farm";
import { CropVisual } from "@frontend/features/marketplace/components/crop-visual";
import { useSpeechVoice } from "@frontend/features/voice/use-speech-voice";
const words = {
  en: {
    title: "My crops",
    choose: "Pick your crop to start a checklist",
    change: "Change",
    local: "Progress stays on this device.",
    open: "All steps",
    complete: "All tasks done",
    rates: "Prices",
    doctor: "Crop Doctor",
    guide: "All guides",
  },
  hi: {
    title: "मेरी फसलें",
    choose: "खेती के काम देखने के लिए फसल चुनें",
    change: "बदलें",
    local: "काम इसी डिवाइस पर सेव होंगे।",
    open: "सभी काम",
    complete: "सभी काम पूरे",
    rates: "भाव",
    doctor: "फसल की जाँच",
    guide: "सभी गाइड",
  },
  mr: {
    title: "माझी पिके",
    choose: "कामांची यादी पाहण्यासाठी पीक निवडा",
    change: "बदला",
    local: "कामे याच उपकरणावर जतन होतील.",
    open: "सर्व कामे",
    complete: "सर्व कामे झाली",
    rates: "भाव",
    doctor: "पीक तपासणी",
    guide: "सर्व मार्गदर्शक",
  },
};
export function FarmPlan({
  crop,
  choose,
  failed,
}: {
  crop: string;
  choose: (s: string) => void;
  failed: boolean;
}) {
  const { locale, dict } = useI18n();
  const t = words[locale];
  const guide = CROP_GUIDES.find((g) => g.slug === crop);
  const plan = usePlan(crop);
  const voice = useSpeechVoice(locale);
  const stages = guide ? stagesFor(guide, locale) : [];
  const tasks = stages.flatMap((s) => s.tasks);
  const stage = stages.find((s) => s.tasks.some((task) => !plan.done[task.id]));
  const count = tasks.filter((task) => plan.done[task.id]).length;
  return (
    <section className="farm-panel">
      <div className="farm-title">
        <h2>{t.title}</h2>
        {guide ? (
          <button
            className="change-crop"
            onClick={() => {
              voice.stopSpeaking();
              choose("");
            }}
          >
            {t.change}
            <ChevronRight size={16} />
          </button>
        ) : (
          <Link href="/guide">
            {t.guide}
            <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {guide ? (
        <>
          <div className="active-crop">
            <CropVisual
              cropSlug={guide.slug}
              category="other"
              className="size-14 rounded-full"
            />
            <div className="grow">
              <b>{guide.name[locale]}</b> · {count}/{tasks.length}
              <progress
                className="mt-1 block h-2 w-full accent-primary"
                max={tasks.length}
                value={count}
              />
            </div>
            {voice.ttsSupported && (
              <button
                className="read-prices"
                aria-label={dict.voice.listenAnswer}
                onClick={() =>
                  voice.isSpeaking
                    ? voice.stopSpeaking()
                    : voice.speak(
                        stage
                          ? [
                              stage.title,
                              ...stage.tasks
                                .filter((t) => !plan.done[t.id])
                                .map((t) => t.label),
                            ].join(". ")
                          : t.complete,
                      )
                }
              >
                {voice.isSpeaking ? (
                  <Square size={15} />
                ) : (
                  <Volume2 size={19} />
                )}
              </button>
            )}
          </div>
          <h3 className="mt-4 font-bold">{stage?.title ?? t.complete}</h3>
          {stage?.tasks.map((task) => (
            <label className="plan-task" key={task.id}>
              <input
                type="checkbox"
                checked={!!plan.done[task.id]}
                onChange={() => {
                  voice.stopSpeaking();
                  plan.toggle(task.id);
                }}
              />
              {task.label}
            </label>
          ))}
          <Reminder key={guide.slug} guide={guide} />
          <div className="plan-links">
            <Link href={"/guide/" + crop}>
              <Check size={17} />
              {t.open}
            </Link>
            <Link href={"/rates?crop=" + crop}>
              <ChartNoAxesCombined size={17} />
              {t.rates}
            </Link>
            <Link href={"/assistant/doctor?crop=" + crop}>
              <Camera size={17} />
              {t.doctor}
            </Link>
            <Link href={"/market/demand?crop=" + crop}>
              {dict.demand.tabDemand}
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mb-4 text-[15px] text-muted">{t.choose}</p>
          <div className="crop-grid">
            {CROP_GUIDES.map((g) => (
              <button key={g.slug} onClick={() => choose(g.slug)}>
                <CropVisual
                  cropSlug={g.slug}
                  category="other"
                  className="crop-disc"
                />
                {g.name[locale]}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="mt-4 text-[13px] text-muted" role="status">
        {failed || plan.failed ? storageError[locale] : t.local}
      </p>
    </section>
  );
}
