"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { REGIONAL_LOCALES, type Locale } from "@/i18n/config";
import { shuffleArray } from "@/lib/answer-order";
import { useReadAloud } from "@/lib/accessibility/use-read-aloud";
import { choiceIcons, type Answer, type AssistantAction, type AssistantStatus } from "@/lib/lesson-assistant/protocol";
import { getLocalHint, hasAnyLocalHint, type LocalHintAction } from "@/lib/lesson-assistant/local-hints";
import { getMentorTopics, getMentorAnswer, inferAgeBandFromId, type MentorQuest, type KnowledgeSource } from "@/lib/mentor/knowledge-base";
import { UniversalHelp } from "@/components/UniversalHelp";

const endpoint = "/api/lesson-assistant";
const shortcuts = [
  { action: "understand", icon: "💡" },
  { action: "more", icon: "📚" },
  { action: "challenge", icon: "🎯" },
] as const;
const statuses = ["disabled", "daily", "monthly", "unavailable", "scope", "private"];

/**
 * Renders as the AI-assistant section inside the one shared Help
 * panel (`UniversalHelp`) - there is no separate floating assistant
 * button any more, so a page never shows this *and* a competing help
 * control.
 */
export function LessonAssistant({ lessonId, locale, quest, activityTitle }: {
  lessonId: string;
  locale: Locale;
  quest?: "money" | "entrepreneur" | "leadership" | "ai" | null;
  activityTitle?: string;
}) {
  // Readiness lives here, checked once as soon as the lesson page mounts -
  // not re-fetched on every panel toggle, and not gated on the shared
  // Help panel being open. Lifting it out of AssistantPanel (which used
  // to run this same fetch every time it mounted, i.e. every single
  // open) closes a real focus-order race: AssistantPanel's interactive
  // content only exists once `ready` is known, so opening the panel and
  // tabbing into it before that fetch resolved could send focus straight
  // past the panel's (not yet rendered) controls. Checking availability
  // this early gives the fetch the whole rest of the page's load and
  // hydration time to resolve before anyone can open the panel at all,
  // instead of racing it against a keypress the instant it opens.
  // Staleness over a long-open session is still covered separately by
  // ask()'s own pre-flight recheck below.
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState<AssistantStatus | null>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    void fetch(endpoint, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("availability");
        const data = await response.json();
        setReady(data.ready === true);
        if (data.ready !== true) setStatus("disabled");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("unavailable"); })
      .finally(() => { if (!controller.signal.aborted) { active.current = null; setBusy(false); } });
    return () => active.current?.abort();
  }, []);

  return (
    <UniversalHelp locale={locale} quest={quest} activityTitle={activityTitle}>
      <AssistantPresets lessonId={lessonId} locale={locale} quest={quest} ready={ready} busy={busy} status={status}
        setReady={setReady} setBusy={setBusy} setStatus={setStatus} />
    </UniversalHelp>
  );
}

function AssistantPresets({ lessonId, locale, quest, ready, busy, status, setReady, setBusy, setStatus }: {
  lessonId: string;
  locale: Locale;
  quest?: MentorQuest | null;
  ready: boolean;
  busy: boolean;
  status: AssistantStatus | null;
  setReady: (value: boolean) => void;
  setBusy: (value: boolean) => void;
  setStatus: (value: AssistantStatus | null) => void;
}) {
  const t = useTranslations("lessonAssistant");
  const privacyId = useId();
  const active = useRef<AbortController | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const { isSupported, isSpeaking, speak, stop } = useReadAloud(REGIONAL_LOCALES[locale], true);
  // When the live API isn't reachable (true for every visitor today,
  // since MQ_AI_ENABLED is false in production) a reviewed, pre-written
  // hint stands in for it where one exists, rather than a dead end -
  // with zero network call of any kind, so no child input, identifier
  // or telemetry of any kind can reach a provider through this path.
  const usingLocalHints = !ready && hasAnyLocalHint(lessonId, locale);
  // Cross-quest "educational mentor" topic discovery (issue #79 comment
  // 7550760002): a small, locally-hosted knowledge base, independent of
  // whether the live API or this lesson's own local hints are available.
  // ageBand is inferred from the id rather than threaded as a new prop,
  // since both Money Quest lesson ids ("explorer-money_basics-l1") and
  // Agency mission ids ("ai-builder-book-report") already encode it.
  const [answerSource, setAnswerSource] = useState<"local" | "mentor" | null>(null);
  const [mentorSources, setMentorSources] = useState<KnowledgeSource[]>([]);
  // reviewedOnly: true - this is the live, public-default UI, so only
  // educational-coordinator-signed-off entries may ever surface here.
  // Unreviewed entries stay exercisable from internal unit tests only.
  const mentorTopics = quest ? getMentorTopics(quest, inferAgeBandFromId(lessonId), locale, { reviewedOnly: true }) : [];
  // Nothing here is sent anywhere whenever the live API is unreachable,
  // whether that's served by a local hint for this lesson or a mentor
  // topic for this quest - the privacy blurb must say so either way.
  const localOnly = usingLocalHints || (!ready && mentorTopics.length > 0);

  function askLocal(action: LocalHintAction) {
    const hint = getLocalHint(lessonId, action, locale);
    if (!hint) return;
    if (isSpeaking) stop();
    setStatus(null);
    setPicked(null);
    setAnswerSource("local");
    setAnswer({ text: hint, challenge: null });
  }

  function askMentor(topicId: string) {
    const mentorAnswer = getMentorAnswer(topicId, locale, { reviewedOnly: true });
    if (!mentorAnswer) return;
    if (isSpeaking) stop();
    setStatus(null);
    setPicked(null);
    setAnswerSource("mentor");
    setMentorSources(mentorAnswer.sources);
    setAnswer({ text: mentorAnswer.summary, challenge: null });
  }

  async function ask(action: AssistantAction) {
    if (!ready || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    if (isSpeaking) stop();
    setBusy(true);
    setStatus(null);
    setAnswer(null);
    setAnswerSource(null);
    setMentorSources([]);
    setPicked(null);
    try {
      // Refresh the daily cookie before a turn if the panel stayed open overnight.
      const session = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
      if (!session.ok || (await session.json()).ready !== true) {
        setReady(false);
        setStatus("disabled");
        return;
      }
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ lessonId, locale, action }),
      });
      const data = await response.json();
      if (response.ok && data.answer) {
        const reply = data.answer as Answer;
        if (reply.challenge) {
          const { choices, correct, explanation } = reply.challenge;
          const ordered = shuffleArray(choices);
          setAnswer({ ...reply, challenge: { choices: ordered, correct: ordered.indexOf(choices[correct]!), explanation } });
        } else {
          setAnswer(reply);
        }
      } else {
        const reason = statuses.includes(data.status) ? data.status as AssistantStatus : "unavailable";
        setStatus(reason);
        if (["daily", "monthly", "disabled"].includes(reason)) setReady(false);
      }
    } catch {
      if (!controller.signal.aborted) setStatus("unavailable");
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const feedback = answer?.challenge && picked !== null
    ? (picked === answer.challenge.correct ? `${t("correct")} ${answer.challenge.explanation}` : t("retry"))
    : "";
  const narration = answer
    ? [answer.text, ...(answer.challenge?.choices.map((choice) => choice.label) ?? []), feedback].join("\n")
    : [t(localOnly ? "localPrivacy" : "privacy"), ...shortcuts.map(({ action }) => t(action)), ...mentorTopics.map(({ title }) => title)].join("\n");

  return (
    <div className="min-w-0 space-y-sm break-words" data-lesson-assistant>
      <p id={privacyId} className="text-sm text-ink/80">{t(localOnly ? "localPrivacy" : "privacy")}</p>
      {isSupported && (ready || usingLocalHints || mentorTopics.length > 0) && (
        <Button type="button" size="large" variant="secondary"
          onClick={() => isSpeaking ? stop() : speak(narration)}>
          <span aria-hidden="true">🔊</span>{isSpeaking ? t("stop") : t("listen")}
        </Button>
      )}
      {(ready || usingLocalHints) && (
        <div className="grid gap-2xs">
          {shortcuts.map(({ action, icon }) => (
            (ready || getLocalHint(lessonId, action, locale)) && (
              <Button key={action} type="button" size="large" variant="secondary" className="justify-start text-left"
                aria-disabled={busy} onClick={() => ready ? void ask(action) : askLocal(action)}>
                <span aria-hidden="true">{icon}</span>{t(action)}
              </Button>
            )
          ))}
        </div>
      )}
      {mentorTopics.length > 0 && (
        <div className="grid gap-2xs">
          <p className="text-sm font-semibold text-ink">{t("exploreHeading")}</p>
          {mentorTopics.map(({ id, title }) => (
            <Button key={id} type="button" size="large" variant="secondary" className="justify-start text-left"
              onClick={() => askMentor(id)}>
              {title}
            </Button>
          ))}
        </div>
      )}
      <p role="status" className={busy || status ? "text-base text-ink" : "sr-only"}>
        {busy ? t("loading") : status ? t(status) : ""}
      </p>
      {answerSource === "local" && answer && (
        <p className="text-xs font-medium uppercase tracking-wide text-ink/60">{t("localHintLabel")}</p>
      )}
      {answerSource === "mentor" && answer && (
        <p className="text-xs font-medium uppercase tracking-wide text-ink/60">{t("mentorSummaryLabel")}</p>
      )}
      <div aria-live="polite" aria-atomic="true">
        {answer && <p className="whitespace-pre-wrap text-base">{answer.text}</p>}
      </div>
      {answerSource === "mentor" && answer && mentorSources.length > 0 && (
        <p className="text-xs text-ink/60">
          {t("mentorSourceLabel")}: {mentorSources.map((source, index) => (
            <span key={source.url}>
              {index > 0 && ", "}
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">{source.title}</a>
            </span>
          ))}
        </p>
      )}
      {answer?.challenge && (
        <div className="grid gap-2xs">
          {answer.challenge.choices.map(({ label, icon }, index) => (
            <Button key={label} type="button" size="large" variant="secondary" className="justify-start text-left"
              aria-pressed={picked === index} onClick={() => { if (isSpeaking) stop(); setPicked(index); }}>
              <span aria-hidden="true" className="text-2xl">{choiceIcons[icon]}</span>{label}
            </Button>
          ))}
          <p role="status">{feedback}</p>
        </div>
      )}
      {(ready || usingLocalHints || mentorTopics.length > 0 || status === "scope" || status === "private") && (
        <Link href="/contact" className="inline-flex min-h-touch-min items-center text-sm text-teal-text underline">
          {t("report")}
        </Link>
      )}
    </div>
  );
}
