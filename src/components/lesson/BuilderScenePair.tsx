"use client";

import { BuilderOpening } from "./BuilderOpening";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { Button } from "@/components/ui/Button";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { REGIONAL_LOCALES, type Locale } from "@/i18n/config";

interface ScenePairProps {
  quest: "entrepreneur" | "ai";
  stageId: string;
  title: string;
  lines: [string, string];
  icons: readonly [string, string];
}

export function BuilderScenePair({children, ...props}: ScenePairProps & {children: ReactNode}) {
  return <BuilderOpening stageId={props.stageId} title={props.title}
    renderStory={finish => <Panels {...props} finish={finish}/>}>{children}</BuilderOpening>;
}

function Panels({quest, stageId, title, lines, icons, finish}: ScenePairProps & {finish: () => void}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [panel, setPanel] = useState(0);
  const Heading = quest === "ai" ? "h2" : "h1";
  const line = panel === 0 ? lines[0] : lines[1];
  return <>
    <Heading data-opening-title className="scroll-mt-24 font-display text-lg sm:text-xl font-bold [overflow-wrap:anywhere]">{title}</Heading>
      <section data-builder-comic={stageId} data-scene={panel + 1} aria-label={title}
        className="mt-sm overflow-hidden rounded-2xl border border-gold bg-ink">
        <div className="relative h-32 overflow-hidden sm:h-56">
          <Image src={`/cinematic/quests/${quest}/intro.webp`} alt="" fill priority
            sizes="(max-width: 700px) 100vw, 700px" className="object-cover"
            style={{objectPosition: panel ? "70% center" : "30% center"}} />
          <div className="absolute bottom-0 left-2"><AdventureAvatar size={96}/></div>
          <span key={panel} aria-hidden="true" className="scene absolute bottom-3 right-3 rounded-2xl bg-white p-2 text-[2rem] leading-none shadow-floating sm:p-3 sm:text-[2.5rem]">
            {icons[panel]}
          </span>
        </div>
        <div className="bg-cream p-xs sm:p-sm text-ink [overflow-wrap:anywhere]">
          <div aria-live="polite" aria-atomic="true">
            <span className="sr-only">{panel + 1} / 2</span>
            <p key={panel} className="scene rounded-xl bg-white p-xs sm:p-sm text-base leading-relaxed" data-panel-line>{line}</p>
          </div>
          <div className="my-xs flex flex-wrap items-center justify-between gap-xs">
            <span aria-hidden="true" className="font-bold">{panel + 1} / 2</span>
            <ReadAloudButton text={line} uiLocale={REGIONAL_LOCALES[locale]}/>
          </div>
          <div className="flex flex-wrap gap-xs">
            <Button variant="secondary" className="!min-h-[3.25rem] min-w-0 flex-auto" disabled={panel === 0}
              onClick={() => setPanel(0)}>{t("common.back")}</Button>
            <Button variant="quest-primary" className="!min-h-[3.25rem] min-w-0 flex-auto" data-panel-next
              onClick={() => panel === 0 ? setPanel(1) : finish()}>{t("entrepreneurQuest.continueButton")}</Button>
          </div>
        </div>
        <style jsx>{`
          @media (prefers-reduced-motion: no-preference) {
            :global(html:not([data-reduced-motion="true"])) .scene { animation: arrive 300ms ease-out; }
          }
          @keyframes arrive { from { transform: translateY(10px); opacity: .4; } }
        `}</style>
      </section>
  </>;
}
