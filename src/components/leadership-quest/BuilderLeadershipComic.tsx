"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { LQCharacterId } from "@/content/leadership-quest/structures";
import type { Locale } from "@/i18n/config";
import { Button } from "@/components/ui/Button";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { skipScene } from "@/content/cinematic-copy";

const CHARACTER_EMOJI: Record<LQCharacterId, string> = {
  nadia: "💡",
  oren: "🔧",
  priya: "🎤",
  theo: "📋",
};

export function BuilderLeadershipComic({
  title,
  lines,
  onComplete,
}: {
  title: string;
  lines: { characterId: LQCharacterId; text: string }[];
  onComplete: () => void;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = lines[sceneIndex]!;
  const characterName = t(`leadershipQuest.characters.${scene.characterId}.name`);
  const isLast = sceneIndex === lines.length - 1;

  return (
    <section
      data-builder-leadership-comic
      data-scene={sceneIndex + 1}
      aria-label={title}
      className="mt-sm overflow-hidden rounded-3xl border-2 border-gold/40 bg-ink shadow-floating"
    >
      <div className="flex justify-end bg-cream p-2xs">
        <button
          type="button"
          data-skip-opening
          onClick={onComplete}
          className="min-h-[2.75rem] rounded-xl border-2 border-teal bg-white px-sm py-2xs text-sm font-bold text-teal-text focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal"
        >
          {skipScene[locale]} <span aria-hidden="true">↷</span>
        </button>
      </div>
      <div className="relative flex min-h-[22rem] flex-col justify-end overflow-hidden pt-24 sm:min-h-[26rem]">
        <Image
          src="/cinematic/quests/leadership/intro.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 700px) 100vw, 700px"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div
          key={sceneIndex}
          data-builder-leadership-scene
          aria-live="polite"
          className="builder-leadership-scene relative flex flex-col gap-sm p-sm text-white sm:p-lg"
        >
          <div className="flex flex-col items-center gap-sm sm:flex-row">
            <span aria-hidden="true" className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-white/80 bg-cream text-5xl shadow-floating">
              {CHARACTER_EMOJI[scene.characterId]}
            </span>
            <div className="min-w-0 rounded-2xl bg-white/95 p-sm text-ink shadow-floating">
              <p className="font-display text-lg font-bold">{characterName}</p>
              <p className="mt-2xs text-base leading-relaxed [overflow-wrap:anywhere]">{scene.text}</p>
            </div>
          </div>
          <div className="flex justify-center">
            <ReadAloudButton text={`${characterName}. ${scene.text}`} uiLocale={locale} />
          </div>
        </div>
      </div>

      <div className="grid gap-sm bg-cream p-sm">
        <p className="text-center text-sm font-medium text-ink/70">
          <span className="sr-only">{`${sceneIndex + 1} / ${lines.length}`}</span>
          {lines.map((_, index) => (
            <span key={index} aria-hidden="true" className={index === sceneIndex ? "text-gold-text" : "text-ink/30"}>●</span>
          ))}
        </p>
        <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
          <Button
            type="button"
            variant="secondary"
            size="large"
            disabled={sceneIndex === 0}
            onClick={() => setSceneIndex((current) => Math.max(0, current - 1))}
          >
            {t("common.back")}
          </Button>
          <Button
            type="button"
            variant="quest-primary"
            size="large"
            onClick={() => isLast ? onComplete() : setSceneIndex((current) => current + 1)}
          >
            {t("leadershipQuest.continueButton")}
          </Button>
        </div>
      </div>

      <style jsx>{`
        .builder-leadership-scene {
          animation: builder-leadership-enter 420ms ease-out;
        }
        @keyframes builder-leadership-enter {
          from { opacity: 0; transform: translateX(1.5rem); }
          to { opacity: 1; transform: translateX(0); }
        }
        :global(html[data-reduced-motion="true"]) .builder-leadership-scene { animation: none; }
        @media (prefers-reduced-motion: reduce) {
          .builder-leadership-scene { animation: none; }
        }
      `}</style>
    </section>
  );
}
