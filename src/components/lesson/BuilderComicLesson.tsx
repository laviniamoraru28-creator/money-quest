"use client";

import Image from "next/image";
import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { useAccessibilityPrefs } from "@/lib/accessibility/use-accessibility-preferences";

const BUILDER_COMIC_TOPICS = [
  "money_basics",
  "needs_wants",
  "saving",
  "currencies",
  "scams",
  "giving",
  "digital_money",
  "investing_basics",
  "junior_isa",
  "long_term_thinking",
] as const;

export type BuilderComicTopic = (typeof BUILDER_COMIC_TOPICS)[number];

export function hasBuilderComic(topicId: string): topicId is BuilderComicTopic {
  return (BUILDER_COMIC_TOPICS as readonly string[]).includes(topicId);
}

interface BuilderComicLessonProps {
  topicId: BuilderComicTopic;
  title: string;
  sceneTexts: [string, string, string, string];
  uiLocale: string;
  backLabel: string;
  continueLabel: string;
}

/**
 * Presents the owner-supplied Builder artwork as four separate scenes.
 * Localized dialogue remains live text, so the same artwork works in all
 * launch locales and stays readable by assistive technology. Reduced Motion
 * replaces scene transitions with a static four-panel layout.
 */
export function BuilderComicLesson({
  topicId,
  title,
  sceneTexts,
  uiLocale,
  backLabel,
  continueLabel,
}: BuilderComicLessonProps) {
  const { reducedMotion } = useAccessibilityPrefs();
  const [sceneIndex, setSceneIndex] = useState(0);

  const frame = (index: number, expanded = false) => {
    const sceneText = sceneTexts[index] ?? "";
    return (
    <figure
      key={index}
      data-builder-comic-scene={index + 1}
      className={[
        "overflow-hidden rounded-2xl border border-gold/30 bg-white shadow-floating",
        expanded ? "" : "builder-comic-scene",
      ].join(" ")}
    >
      <div
        className="relative aspect-[4/3] w-full bg-fog"
        data-learning-decoration="essential"
      >
        <Image
          unoptimized
          fill
          src={`/images/builder/money/${topicId}-0${index + 1}.webp`}
          alt=""
          sizes={expanded ? "(min-width: 768px) 340px, 100vw" : "(min-width: 768px) 640px, 100vw"}
          className="object-contain"
          priority={index === 0}
        />
      </div>
      <figcaption className="border-t border-gold/20 bg-cream p-sm">
        <div className="flex items-start justify-between gap-sm">
          <p className="text-base font-medium leading-relaxed text-ink">
            {sceneText}
          </p>
          <ReadAloudButton text={sceneText} uiLocale={uiLocale} />
        </div>
      </figcaption>
    </figure>
    );
  };

  return (
    <section
      data-builder-comic-lesson={topicId}
      aria-label={title}
      className="flex flex-col gap-sm"
    >
      {reducedMotion ? (
        <div className="grid gap-sm md:grid-cols-2">
          {sceneTexts.map((_, index) => frame(index, true))}
        </div>
      ) : (
        <>
          <p className="text-center text-sm font-bold text-teal-text" aria-live="polite">
            {sceneIndex + 1} / {sceneTexts.length}
          </p>
          {frame(sceneIndex)}
          <div className="grid grid-cols-2 gap-sm">
            <button
              type="button"
              onClick={() => setSceneIndex((current) => Math.max(0, current - 1))}
              disabled={sceneIndex === 0}
              className="min-h-touch-min-child rounded-full border-2 border-teal bg-white px-sm py-2xs font-bold text-teal-text disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true">← </span>{backLabel}
            </button>
            <button
              type="button"
              onClick={() => setSceneIndex((current) => Math.min(sceneTexts.length - 1, current + 1))}
              disabled={sceneIndex === sceneTexts.length - 1}
              className="min-h-touch-min-child rounded-full bg-teal px-sm py-2xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {continueLabel}<span aria-hidden="true"> →</span>
            </button>
          </div>
        </>
      )}
      <style jsx>{`
        .builder-comic-scene {
          animation: builder-comic-enter 420ms ease-out;
        }
        @keyframes builder-comic-enter {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .builder-comic-scene {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
