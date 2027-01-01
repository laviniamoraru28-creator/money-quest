import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/site-url";
import { ARTICLE_STRUCTURES } from "@/content/articles";
import { ACTIVE_LOCALES } from "@/i18n/config";
import {libraryPeople} from "@/content/people";
import {publicOriginalBooks as originalBooks, publicShortReads as libraryBooks} from "@/content/library-publication";
import { museumRooms } from "@/content/discovery";
import { checkoutPaused } from "@/lib/commerce/checkout-pause";

/**
 * Covers every genuinely public, indexable page — the landing page,
 * the /learn hub, every /learn article, and the static /privacy and
 * /contact pages — each with one entry per locale and a full set of
 * hreflang `languages` alternates pointing at every other locale's
 * version of the same page. No authenticated route appears here at
 * all, matching robots.ts's disallow list — there's no reason to list
 * a URL in a sitemap that robots.txt then tells crawlers not to fetch.
 *
 * Uses ARTICLE_STRUCTURES directly (structural data: slug +
 * updatedDate) rather than the localized Article — a sitemap entry is
 * the same URL regardless of which locale's content happens to be
 * loaded, so there's no reason to load any locale's article text just
 * to build it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  // /feedback is deliberately excluded: it's a rating-and-comment form
  // with no unique indexable content (see feedback/layout.tsx's own
  // noindex), not an oversight — listing a noindexed URL in the
  // sitemap would just send Google a contradictory signal.
  //
  // /parents/shop(/terms) are excluded for the same reason while
  // checkoutPaused() holds (the owner's free-only period): the shop
  // page itself calls notFound() in that state, so sitemapping it
  // would tell search engines a 404 is a real, important page.
  const staticPaths = ["/quiet-corner", "/parents/resources", ...(checkoutPaused() ? [] : ["/parents/shop", "/parents/shop/terms"]), "/reviews", "/brain-lab", "/mind-lab", "/future-skills", "/inclusive-learning", "", "/learn", "/privacy", "/contact", "/parent-info"];
  const articlePaths = ARTICLE_STRUCTURES.map((a) => `/learn/${a.slug}`);
  const allPaths = [...staticPaths, ...articlePaths];

  const entries: MetadataRoute.Sitemap = [];
  const discoveryPaths = ["/museum", ...museumRooms.map((room) => `/museum/${room.slug}`), "/library", ...[...libraryBooks,...originalBooks,...libraryPeople].map((book) => `/library/${book.slug}`)];
  for (const path of discoveryPaths) {
   for (const locale of ACTIVE_LOCALES) {
    entries.push({url: `${siteUrl}/${locale}${path}`, changeFrequency: "monthly", priority: 0.7, alternates:{languages:Object.fromEntries([...ACTIVE_LOCALES.map(language=>[language,`${siteUrl}/${language}${path}`]),["x-default",`${siteUrl}/en${path}`]])}});
   }
  }

  for (const path of allPaths) {
    for (const locale of ACTIVE_LOCALES) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: getLastModifiedForPath(path),
        changeFrequency: path.startsWith("/learn/") ? "monthly" : "weekly",
        priority: path === "" ? 1.0 : path === "/learn" ? 0.9 : path.startsWith("/learn/") ? 0.8 : 0.5,
        alternates: {
          languages: Object.fromEntries([...ACTIVE_LOCALES.map((l) => [l, `${siteUrl}/${l}${path}`]), ["x-default", `${siteUrl}/en${path}`]]),
        },
      });
    }
  }

  return entries;
}

function getLastModifiedForPath(path: string): string | undefined {
  if (path.startsWith("/learn/")) {
    const slug = path.replace("/learn/", "");
    const article = ARTICLE_STRUCTURES.find((a) => a.slug === slug);
    if (article) return article.updatedDate;
  }
  // Do not invent a modification date for static pages. Search engines
  // should only receive lastModified when it reflects a real content update.
  return undefined;
}
