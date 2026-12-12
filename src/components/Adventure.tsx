"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { cinematicCopy } from "@/content/cinematic-copy";
import { type Locale } from "@/i18n/config";
import { type AgeBand } from "@/types/database.types";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { AdventureAvatar, avatarKey, readAvatar } from "./AdventureAvatar";
import { CinematicScene } from "./CinematicScene";

import { milestones, questBadges, type QuestKey } from "@/content/quest-milestones";
import { isCertificateEligible } from "@/lib/certificates/eligibility";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { useLeadershipQuest } from "@/lib/leadership-quest/use-leadership-quest";

import { cinematicQuests as worlds } from "@/content/cinematic-quests";

// Returning-visitor fast path (owner-approved simplification, issue #79):
// a visitor who has already picked an avatar has already seen this
// ceremony before, so a normal entry (arriving with ?band= from "Choose
// your level" on the homepage) skips straight to the quest map instead of
// repeating avatar pick + enter-world video on every visit. The explicit
// "watch the adventure intro again" link (GlobalSettings, no band) always
// shows the full ceremony - that's the preserved optional replay.
const enteredKey = "moneyquest_adventure_entered_v1";
function hasEnteredBefore() {
  try {
    return localStorage.getItem(enteredKey) === "1";
  } catch {
    return false;
  }
}
function markEntered() {
  try {
    localStorage.setItem(enteredKey, "1");
  } catch {
    /* Fast path just won't persist next time - the full ceremony still works. */
  }
}
// Per-quest: once a visitor has reached a quest's own intro screen, later
// visits skip straight to the quest itself instead of its intro video
// again. Still reachable via the no-band replay link, which always shows
// every intro from the top.
const seenIntrosKey = "moneyquest_adventure_seen_intros_v1";
function readSeenIntros(): QuestKey[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(seenIntrosKey) ?? "[]");
    return Array.isArray(raw) ? raw.filter((item): item is QuestKey => typeof item === "string") : [];
  } catch {
    return [];
  }
}
function markIntroSeen(key: QuestKey) {
  try {
    const seen = readSeenIntros();
    if (!seen.includes(key)) localStorage.setItem(seenIntrosKey, JSON.stringify([...seen, key]));
  } catch {
    /* Optional replay just won't know this one was seen before - harmless. */
  }
}

const action =
  "inline-flex min-h-12 items-center justify-center rounded-xl border border-[#c9953d] bg-[#14263e] px-5 py-3 font-bold text-white";
export function Adventure({ band }: { band?: AgeBand }) {
  const locale = useLocale() as Locale;
  const copy = cinematicCopy[locale],
    t = useTranslations();
  const [choice, setChoice] = useState(0),
    [step, setStep] = useState<"avatar" | "enter" | "map" | "intro">("avatar");
  const [quest, setQuest] = useState(worlds[0]!);
  const [seenIntros, setSeenIntros] = useState<QuestKey[]>([]);
  const { setAgeBand, state, isLoaded } = useLocalProgress();
  const business = useEntrepreneurQuest();
  const leadership = useLeadershipQuest();
  const loaded = isLoaded && business.isLoaded && leadership.isLoaded;
  const completed = {
    money: !!state.ageBand && isCertificateEligible(state.completedActivityIds, state.ageBand),
    entrepreneur: business.state.pitchCompleted,
    leadership: leadership.state.completedMissionIds.includes("final-challenge"),
    ai: state.completedActivityIds.includes(`ai-quest-${state.ageBand}`),
  };
  const nextQuest = worlds.find(world => !completed[world.key])?.key;
  useEffect(() => {
    setChoice(readAvatar());
    setSeenIntros(readSeenIntros());
    if (band) {
      setAgeBand(band);
      if (hasEnteredBefore()) setStep("map");
    }
  }, [band, setAgeBand]);
  useEffect(() => {
    if (step === "map") markEntered();
  }, [step]);
  const title =
    step === "avatar"
      ? copy[0]
      : step === "enter"
        ? copy[1]
        : step === "map"
          ? copy[2]
          : quest.title;
  const clip =
    step === "enter"
      ? "world/enter-world"
      : step === "map"
        ? "world/world-map-vertical"
        : `quests/${quest.key}/intro`;
  return (
    <main
      aria-label={title}
      id="main-content"
      className={step === "enter" ? "mq-entry-screen" : "mx-auto max-w-4xl space-y-5 px-4 py-8 text-center"}
    >
      <h1 aria-live="polite" className={step === "enter" ? "sr-only" : "font-display text-3xl font-bold"}>
        {title}
      </h1>
      {step === "avatar" ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((id) => (
              <button
                key={id}
                type="button"
                aria-label={`Avatar ${id}`}
                aria-pressed={choice === id}
                onClick={() => {
                  setChoice(id);
                  try {
                    localStorage.setItem(avatarKey, String(id));
                  } catch {
                    /* Session choice remains available. */
                  }
                }}
                className="flex min-h-40 flex-col items-center justify-center rounded-2xl border-2 bg-white p-2 aria-pressed:border-[#96681c]"
              >
                <AdventureAvatar id={id} animated={choice === id} />
                <span>
                  {choice === id ? "✓ " : ""}
                  {id}
                </span>
              </button>
            ))}
          </div>
          <button
            disabled={!choice}
            className={action + " disabled:opacity-50"}
            onClick={() => setStep("enter")}
          >
            {copy[1]}
          </button>
        </>
      ) : (
        <>
          {/* allowAutoplay=false: owner-approved simplification (issue #79) -
              level/quest entry video playback must never be mandatory, for a
              first-time visitor either, not only a returning one. The scene
              starts poster-first and stays fully opt-in to play (controls
              stay on); the Enter/World map/Start button beside it is never
              gated on video state either way. */}
          <CinematicScene
            allowAutoplay={false}
            src={`/cinematic/${clip}.mp4`}
            poster={`/cinematic/${clip}.webp`}
            className={step === "enter" ? "mq-entry-media" : "mx-auto h-[min(44vh,420px)] w-full rounded-2xl bg-[#14263e] object-contain"}
          />
          {step === "enter" && (
            <button
              className={action}
              onClick={() => setStep("map")}
            >
              {copy[2]}
            </button>
          )}
          {step === "map" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {worlds.map((world) => {
                const cardContent = (
                  <>
                    <Image
                      unoptimized
                      alt=""
                      width={240}
                      height={100}
                      className="h-24 w-full rounded-lg object-contain"
                      src={`/cinematic/quests/${world.key}/intro.webp`}
                    />
                    {world.title}
                    {loaded && <span id={`map-status-${world.key}`} className="flex items-center gap-2 text-sm">
                      {completed[world.key] && <Image unoptimized alt="" width={36} height={36} src={`/cinematic/rewards/badge-${questBadges[world.key]}.webp`}/>}
                      {completed[world.key] ? milestones[locale][1] : nextQuest === world.key ? milestones[locale][0] : ""}
                    </span>}
                  </>
                );
                // A quest whose intro the visitor has already seen goes
                // straight to the quest - no mandatory re-watch on every
                // return visit. The no-band replay link resets this.
                return seenIntros.includes(world.key) ? (
                  <Link
                    key={world.key}
                    aria-label={world.title}
                    aria-describedby={loaded ? `map-status-${world.key}` : undefined}
                    className={action + " flex-col gap-2"}
                    href={world.href}
                  >
                    {cardContent}
                  </Link>
                ) : (
                  <button
                    key={world.key}
                    aria-label={world.title}
                    aria-describedby={loaded ? `map-status-${world.key}` : undefined}
                    className={action + " flex-col gap-2"}
                    onClick={() => {
                      setQuest(world);
                      setStep("intro");
                      markIntroSeen(world.key);
                      setSeenIntros((seen) => seen.includes(world.key) ? seen : [...seen, world.key]);
                    }}
                  >
                    {cardContent}
                  </button>
                );
              })}
            </div>
          )}
          {step === "intro" && (
            <Link className={action} href={quest.href}>
              {copy[3]}
            </Link>
          )}
          <div>
            <button
              className="min-h-11 underline"
              onClick={() => setStep(step === "intro" ? "map" : "avatar")}
            >
              {t("common.back")}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
