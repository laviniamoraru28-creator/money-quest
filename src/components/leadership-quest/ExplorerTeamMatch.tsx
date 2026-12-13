"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {MatchRound} from "@/game-engine/types";
import {useAnswerOrder} from "@/lib/answer-order";
import {explorerSpeechLang} from "@/lib/explorer/speech-lang";

// The first mission teaches the team symbols. The second uses them to
// assign real jobs for the display, with the same teammates in new places.
const jobs: Record<string, string> = {
  "come-up-with-ideas": "💡",
  "fix-something-broken": "🔧",
  "talk-to-a-visitor": "🎤",
  "keep-track-of-the-plan": "📋",
  "design-the-poster": "🎨",
  "build-the-display": "🧱",
  "explain-it-to-visitors": "💬",
  "make-the-plan": "📅",
  "come-up-with-the-idea": "💡",
  "build-the-thing": "🧱",
  "present-it-to-people": "🎤",
  "keep-everyone-on-track": "📋",
};
const teammates: Record<string, string> = {
  nadia: "👧🏽💡", oren: "👦🏻🔧", priya: "👧🏾🎤", theo: "👦🏽📋",
};
const tile = "min-h-[4rem] min-w-0 rounded-xl border-2 bg-white px-1 py-2 text-center text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal scroll-my-32";

export function ExplorerTeamMatch({pairs, resolved, complete}: {
  pairs: (MatchRound["pairs"][number] & {characterId:string})[];
  resolved: boolean;
  complete: () => void;
}) {
  const t = useTranslations();
  const tasks = useAnswerOrder(pairs);
  const people = useAnswerOrder(pairs);
  const [assigned, setAssigned] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [miss, setMiss] = useState("");
  const done = (id:string) => resolved || assigned.includes(id);
  const current = pairs.find(pair => pair.id === selected);
  const last = pairs.find(pair => pair.id === assigned.at(-1));
  const message = miss ? t("game.notAMatch") : current ? current.left
    : last ? [last.left, last.right, t("game.matched")].join(". ") : "";
  const narration = [message, ...tasks.filter(pair => !done(pair.id)).map(pair => pair.left),
    ...people.filter(pair => !done(pair.id)).map(pair => pair.right)].filter(Boolean).join(". ");

  function assign(id:string) {
    if (!selected || done(id)) return;
    if (selected !== id) {
      setMiss(id);
      return;
    }
    setMiss("");
    setSelected("");
    setAssigned([...assigned, id]);
    if (assigned.length + 1 === pairs.length) complete();
  }

  return <section data-team-match className="space-y-2">
    <div className="flex flex-wrap items-center justify-center gap-2">
      <div role="status" aria-live="polite">
        <span aria-hidden="true" className="text-2xl">
          {resolved ? "🤝 ✓" : current ? jobs[current.id] + (miss ? " ↻" : " → 👥") : last ? "🙂 ✓" : "👆 → 👥"}
        </span>
        <span className="sr-only">{message || (resolved ? t("game.matched") : t("game.matchThese"))}</span>
      </div>
      <ReadAloudButton text={narration || t("game.matched")} uiLocale={explorerSpeechLang()}/>
    </div>
    <div className="grid grid-cols-[2fr_3fr] gap-2">
      <div role="group" aria-label={t("game.matchThese")} className="grid grid-rows-4 gap-2">
        {tasks.map(pair => <button type="button" key={pair.id} data-task={pair.id}
          aria-label={pair.left} aria-pressed={selected === pair.id} disabled={done(pair.id)}
          className={tile+" border-teal/40 aria-pressed:border-teal aria-pressed:bg-gold disabled:bg-teal/10"}
          onClick={()=>{setSelected(pair.id);setMiss("");}}>
          <span aria-hidden="true">{jobs[pair.id]}{done(pair.id) ? " ✓" : selected === pair.id ? " →" : ""}</span>
        </button>)}
      </div>
      <div role="group" aria-label={t("game.withThese")} className="grid grid-rows-4 gap-2">
        {people.map(pair => <button type="button" key={pair.id} data-teammate={pair.characterId}
          aria-label={pair.right} disabled={done(pair.id) || !current}
          className={tile+" border-teal/40 enabled:border-teal enabled:bg-cream"}
          onClick={()=>assign(pair.id)}>
          <span aria-hidden="true">{teammates[pair.characterId]}</span>
          {done(pair.id) && <span aria-hidden="true" className="block text-xl">✓ {jobs[pair.id]}</span>}
          {miss === pair.id && <span aria-hidden="true" className="block text-xl">↻</span>}
        </button>)}
      </div>
    </div>
  </section>;
}
