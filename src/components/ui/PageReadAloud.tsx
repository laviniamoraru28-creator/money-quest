"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {Link} from "@/i18n/navigation";
import {GlobalSettings} from "./GlobalSettings";
import {LanguageSwitcher} from "./LanguageSwitcher";
import {NavMenu} from "./NavMenu";

import {ActionIcon} from "./ActionIcon";


import { useReadAloud } from "@/lib/accessibility/use-read-aloud";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import type {SiteControlsCopy} from "@/content/site-controls-copy";

/** Read rendered learning content only, never form values or hidden page content. */
export function visibleLearningText(root: HTMLElement): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const parent = node.parentElement;
    if (parent && !parent.closest('script, style, nav, input, textarea, select, [hidden], [aria-hidden="true"], [data-read-aloud-ignore], .sr-only')) {
      const style = window.getComputedStyle(parent);
      if (parent.getClientRects().length && style.visibility !== "hidden" && style.display !== "none") {
        const text = node.textContent?.trim(); if (text) parts.push(text);
      }
    }
    node = walker.nextNode();
  }
  return parts.join(". ").replace(/\s+/g, " ");
}

export function PageReadAloud({locale,copy}:{locale:Locale;copy:SiteControlsCopy}) {
  const pathname = usePathname();
  const language=locale;
  const { isSupported, isSpeaking, speak, stop } = useReadAloud(REGIONAL_LOCALES[language]);
  const [message, setMessage] = useState<"pageChanged"|"noText"|null>(null);
  // Mirrors OfflineDownload.tsx's checked/supported pattern: isSupported starts
  // false until a client-side effect confirms real browser support, so without
  // this flag the unsupported note below would flash on every page load before
  // hydration, even in browsers that do support speech.
  const [checked, setChecked] = useState(false);
  useEffect(() => { setChecked(true); }, []);
  useEffect(() => { stop(); setMessage(null); }, [pathname, stop]);
  useEffect(() => {
    if (!isSpeaking) return;
    const main = document.querySelector("main"); if (!main) return;
    const observer = new MutationObserver(() => { stop(); setMessage("pageChanged"); });
    observer.observe(main, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [isSpeaking, stop]);
  const listen = () => {
    if (isSpeaking) { stop(); setMessage(null); return; }
    const main = document.querySelector("main");
    const text = main ? visibleLearningText(main) : "";
    if (!text) { setMessage("noText"); return; }
    setMessage(null); speak(text);
  };
  return <aside aria-label={copy.region} data-read-aloud-ignore className="sticky top-0 z-40 border-b border-white/20 bg-[#14263e]/95 px-2 py-2 text-white shadow-sm sm:px-5">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-1 sm:gap-3">
      <Link href="/" className="min-w-0 flex-1 truncate px-1 font-display text-sm font-bold tracking-tight text-white min-[375px]:text-base sm:text-xl" aria-label="Money Quest"><span className="min-[375px]:hidden">MQ</span><span className="hidden min-[375px]:inline">Money Quest</span></Link>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <LanguageSwitcher compact/>
        <div className="rounded-lg bg-white"><GlobalSettings locale={language} copy={copy} compact/></div>
        {isSupported && <button type="button" onClick={listen} aria-label={isSpeaking?copy.stop:copy.listen} title={isSpeaking?copy.stop:copy.listen} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-white text-teal-text"><ActionIcon name="sound"/><span className="sr-only">{isSpeaking?copy.stop:copy.listen}</span></button>}
        <NavMenu/>
      </div>
    </div>
    {message ? <p role="status" className="mx-auto max-w-6xl pt-1 text-xs text-white">{copy[message]}</p>
      : checked && !isSupported ? <p role="status" className="mx-auto max-w-6xl pt-1 text-xs text-white/70">{copy.readAloudUnsupported}</p>
      : null}
  </aside>;
}
