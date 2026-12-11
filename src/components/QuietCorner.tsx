"use client";
import type {Locale} from "@/i18n/config";
import {quietCopy} from "@/content/quiet-corner";
import QuietVideos from "@/components/QuietVideos";
import Link from "next/link";
import {useTranslations} from "next-intl";

export default function QuietCorner({locale, returnTo}:{locale:Locale; returnTo?:string}) {
  const t = quietCopy[locale];
  // "returnTo" is already a full, locale-prefixed app path (built by
  // UniversalHelp from the real browser path) - a plain next/link, not
  // the i18n-wrapped one, so the locale isn't prefixed onto it twice.
  const tHelp = useTranslations("universalHelp");
  return <div className="min-h-screen bg-fog text-ink">
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-5 py-8">
      {returnTo && (
        <Link href={returnTo} className="mb-sm inline-flex min-h-touch-min items-center gap-2xs rounded-sm border border-teal px-sm text-base text-teal-text underline-offset-2 hover:underline">
          <span aria-hidden="true">←</span>{tHelp("backToActivity")}
        </Link>
      )}
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t.title}</h1>
      <QuietVideos locale={locale}/>
    </main>
  </div>;
}
