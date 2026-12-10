import type { AgeBand } from "@/types/database.types";
import type { Locale } from "@/i18n/config";

/**
 * Cross-quest educational mentor knowledge base - per owner authorization,
 * issue #79 comment 7550760002 (2026-12-09): "expanding the existing AI
 * Lesson Assistant into a cross-quest educational mentor, beyond current
 * lesson content... Extend existing #185/#187 infrastructure, no
 * competing assistant or new agent."
 *
 * Simple local retrieval only - no paid vector service, no model
 * training, no network call of any kind. Every entry is an ORIGINAL
 * summary (never copied verbatim from its source) written for a specific
 * age band, with a real source a human can check. `reviewedAt: null`
 * means the educational coordinator has not yet signed off on accuracy
 * and age-suitability for that entry - see docs/ai-mentor-knowledge-base.md
 * for the review status of every entry currently in this file and for
 * why the live-API generation pipeline is not yet wired to this data.
 *
 * Sources and wording corrected per the educational coordinator's source
 * review (issue #79 comment 7558246915, relayed by Dot) - that review is
 * content/accuracy feedback only, not age-suitability or public-release
 * approval; see docs/ai-mentor-knowledge-base.md for the full history.
 */
export type MentorDomain = "finance" | "entrepreneurship" | "leadership" | "ai-literacy";
export type MentorQuest = "money" | "entrepreneur" | "leadership" | "ai";

export type KnowledgeSource = { title: string; url: string };

export type KnowledgeEntry = {
  id: string;
  domain: MentorDomain;
  quest: MentorQuest;
  ageBand: AgeBand;
  version: number;
  sources: KnowledgeSource[];
  jurisdiction?: string;
  /** ISO date the educational coordinator verified accuracy/age-suitability, or null if still pending. */
  reviewedAt: string | null;
  title: Partial<Record<Locale, string>>;
  summary: Partial<Record<Locale, string>>;
};

export const knowledgeBase: KnowledgeEntry[] = [
  {
    id: "finance-why-prices-rise",
    domain: "finance",
    quest: "money",
    ageBand: "builder",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "Bank of England - What is inflation?", url: "https://www.bankofengland.co.uk/explainers/what-is-inflation" }],
    title: {
      en: "Why do prices go up over time?",
      ro: "De ce cresc prețurile în timp?",
    },
    summary: {
      en: "Inflation means that, on average, things cost more money than they used to. Economists measure this by tracking the price of a whole basket of many different things people buy. A single toy that cost 10 coins a while ago might cost 12 coins today - not because prices always rise at the same steady pace (sometimes faster, sometimes slower), but because the coins buy a little less than they used to. That's why saving for a long time means thinking about how much your money will actually buy later, not just how many coins are in the jar.",
      ro: "Inflația înseamnă că, în medie, lucrurile costă mai mulți bani decât costau înainte. Economiștii măsoară asta urmărind prețul unui coș cu multe lucruri diferite pe care oamenii le cumpără. O singură jucărie care costa 10 monede cândva ar putea costa azi 12 monede - nu pentru că prețurile cresc mereu în același ritm (uneori mai repede, alteori mai încet), ci pentru că monedele cumpără puțin mai puțin decât înainte. De aceea, atunci când economisești pe termen lung, contează cât vei putea cumpăra mai târziu cu banii aceia, nu doar câte monede sunt în borcan.",
    },
  },
  {
    id: "finance-what-banks-do",
    domain: "finance",
    quest: "money",
    ageBand: "explorer",
    version: 2,
    jurisdiction: "UK",
    reviewedAt: null,
    sources: [{ title: "MoneyHelper - Cash savings at a glance", url: "https://www.moneyhelper.org.uk/en/savings/how-to-save/cash-savings-at-a-glance" }],
    title: {
      en: "What does a bank do with your money?",
      ro: "Ce face o bancă cu banii tăi?",
    },
    summary: {
      en: "A bank is a safe place to keep money, instead of a piggy bank at home. Some accounts let you take your money out any time; others ask you to wait a little first. In the UK, there are special rules that protect money kept in a bank, up to a certain amount, if something ever goes wrong with the bank itself.",
      ro: "O bancă este un loc sigur unde poți păstra banii, în loc de o pușculiță acasă. Unele conturi îți permit să scoți banii oricând; altele îți cer să aștepți puțin mai întâi. În Marea Britanie există reguli speciale care protejează banii păstrați într-o bancă, până la o anumită sumă, dacă se întâmplă ceva cu banca însăși.",
    },
  },
  {
    id: "entrepreneurship-where-ideas-come-from",
    domain: "entrepreneurship",
    quest: "entrepreneur",
    ageBand: "explorer",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "OpenLearn (The Open University) - Starting a business", url: "https://www.open.edu/openlearn/mod/oucontent/view.php?id=109138&section=_unit2.3" }],
    title: {
      en: "Where do business ideas come from?",
      ro: "De unde vin ideile de afaceri?",
    },
    summary: {
      en: "One way business ideas start is by noticing a need someone has that isn't being met. In a made-up story, imagine people nearby need their dogs walked but don't have time - a dog-walking idea could help. Good business ideas solve a real problem for real people; drawing or acting out the idea first can help you see if it would actually work.",
      ro: "Un mod în care pornesc ideile de afaceri este observând o nevoie pe care cineva o are și care nu este încă rezolvată. Într-o poveste imaginară, oamenii din apropiere au nevoie ca cineva să le plimbe câinii, dar nu au timp - o idee de plimbat câini ar putea ajuta. Ideile bune de afaceri rezolvă o problemă reală pentru oameni reali; să desenezi sau să joci ideea mai întâi te poate ajuta să vezi dacă ar funcționa cu adevărat.",
    },
  },
  {
    id: "entrepreneurship-what-is-a-budget",
    domain: "entrepreneurship",
    quest: "entrepreneur",
    ageBand: "builder",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "OpenLearn (The Open University) - Cost and revenue forecasting", url: "https://www.open.edu/openlearn/mod/oucontent/view.php?id=80701&section=3.1" }],
    title: {
      en: "What is a budget for a small business?",
      ro: "Ce este un buget pentru o afacere mică?",
    },
    summary: {
      en: "A budget is a simple plan that estimates how much money might come in (like from selling lemonade) and how much is expected to go out (like buying lemons and cups). This is a forecast, not a guarantee - if fewer cups sell than hoped, there's less money coming in than planned. Business owners make a budget before they start, so they have a rough idea of whether an idea could earn more than it costs to run.",
      ro: "Un buget este un plan simplu care estimează cât de mulți bani ar putea intra (de exemplu, din vânzarea de limonadă) și cât se așteaptă să iasă (de exemplu, cumpărarea de lămâi și pahare). Aceasta este o estimare, nu o garanție - dacă se vând mai puține pahare decât se spera, intră mai puțini bani decât s-a planificat. Cei care pornesc o afacere fac un buget înainte să înceapă, ca să aibă o idee aproximativă dacă o idee ar putea aduce mai mulți bani decât costă să o pui în practică.",
    },
  },
  {
    id: "leadership-good-teammate",
    domain: "leadership",
    quest: "leadership",
    ageBand: "explorer",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "UNICEF - Creating positive and inclusive ways of working", url: "https://www.unicef.org/adolescentkit/reports/tool-creating-positive-and-inclusive-ways-working" }],
    title: {
      en: "What makes someone a good teammate?",
      ro: "Ce te face un coechipier bun?",
    },
    summary: {
      en: "A good teammate listens to other people's ideas, does a fair share of the work, and says sorry after a mistake. Teams work best when everyone's ideas matter - whether someone shares an idea in words, with a picture, or by pointing and showing.",
      ro: "Un coechipier bun ascultă ideile celorlalți, își face partea lui dreaptă de treabă și își cere scuze după o greșeală. Echipele funcționează cel mai bine atunci când ideile tuturor contează - indiferent dacă cineva își împărtășește ideea prin cuvinte, printr-un desen sau arătând cu degetul.",
    },
  },
  {
    id: "leadership-handling-disagreement",
    domain: "leadership",
    quest: "leadership",
    ageBand: "builder",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "UNICEF - Keeping circles safe and strong", url: "https://www.unicef.org/adolescentkit/reports/tool-keeping-circles-safe-and-strong" }],
    title: {
      en: "How can you handle a disagreement calmly?",
      ro: "Cum poți gestiona calm un dezacord?",
    },
    summary: {
      en: "For an everyday disagreement, it helps to say how you feel using calm words, listen to the other side without interrupting, and look for a solution that works for both of you. A few slow breaths before responding can make it easier to think clearly. If something feels like real harm, threats, or bullying rather than an ordinary disagreement, that's not something to handle alone - telling a trusted adult is the right next step.",
      ro: "Pentru un dezacord obișnuit, ajută să spui ce simți folosind cuvinte calme, să asculți cealaltă parte fără să o întrerupi și să cauți o soluție bună pentru amândoi. Câteva respirații rare înainte să răspunzi te pot ajuta să gândești limpede. Dacă ceva pare a fi o amenințare, o rănire reală sau hărțuire, nu doar un dezacord obișnuit, asta nu e ceva de rezolvat singur - să spui unui adult de încredere este pasul potrivit.",
    },
  },
  {
    id: "ai-literacy-what-is-ai",
    domain: "ai-literacy",
    quest: "ai",
    ageBand: "builder",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "UNESCO - AI competency framework for students", url: "https://www.unesco.org/en/articles/ai-competency-framework-students" }],
    title: {
      en: "What is Artificial Intelligence (AI)?",
      ro: "Ce este Inteligența Artificială (AI)?",
    },
    summary: {
      en: "Artificial Intelligence, or AI, is technology that can do tasks that normally need human thinking. Many AI systems learn patterns from lots of examples, then use them to make predictions or create things - like recognising a photo of a cat, or suggesting the next word in a sentence. AI doesn't understand things the way people do, and it can make mistakes or repeat things that are not true, so what it produces is always worth checking rather than trusting right away.",
      ro: "Inteligența Artificială, sau AI, este o tehnologie care poate face sarcini care de obicei au nevoie de gândire umană. Multe sisteme AI învață tipare din multe exemple, apoi le folosesc pentru a face predicții sau a crea lucruri - cum ar fi recunoașterea unei poze cu o pisică sau sugerarea următorului cuvânt dintr-o propoziție. AI nu înțelege lucrurile așa cum o fac oamenii și poate greși sau repeta lucruri care nu sunt adevărate, așa că ce produce merită mereu verificat, nu crezut imediat.",
    },
  },
  {
    id: "ai-literacy-spotting-unreliable-info",
    domain: "ai-literacy",
    quest: "ai",
    ageBand: "strategist",
    version: 2,
    reviewedAt: null,
    sources: [{ title: "UNESCO - Media and Information Literacy", url: "https://www.unesco.org/en/media-information-literacy" }],
    title: {
      en: "How can you tell if something online might not be true?",
      ro: "Cum poți spune dacă ceva văzut online ar putea fi fals?",
    },
    summary: {
      en: "Before trusting something read or seen online, it helps to check who wrote it and why, and see whether other trustworthy sources say the same thing. Feeling a strong emotion like anger or fear while reading something isn't proof it's false, but it's a good cue to pause and check rather than share right away. Images and videos can also be edited or generated by AI, so a surprising claim is worth double-checking before believing or sharing it.",
      ro: "Înainte să ai încredere în ceva citit sau văzut online, ajută să verifici cine a scris și de ce, și să vezi dacă și alte surse de încredere spun același lucru. Să simți o emoție puternică, precum furia sau frica, citind ceva nu dovedește că este fals, dar este un semnal bun să te oprești și să verifici, nu să distribui imediat. Imaginile și videoclipurile pot fi și ele editate sau generate de AI, așa că o afirmație surprinzătoare merită verificată înainte să o crezi sau să o distribui.",
    },
  },
];

/** Money Quest lesson ids and Agency mission ids both encode the band as a hyphen-delimited segment (e.g. "explorer-money_basics-l1", "ai-builder-book-report"). */
export function inferAgeBandFromId(id: string): AgeBand | null {
  const match = /(?:^|-)(explorer|builder|strategist)(?:-|$)/.exec(id);
  return (match?.[1] as AgeBand | undefined) ?? null;
}

export type MentorTopic = { id: string; title: string };

/**
 * Topics available for the "Learn more" preset: scoped to one quest and
 * one age band. An unknown age band (ageBand === null, e.g. a future
 * lesson/mission id that doesn't encode one) returns no topics rather
 * than every band's - fail closed, not open, so a younger child can
 * never see an older band's content through this path. `reviewedOnly`
 * defaults to false (nothing here is public yet); production activation
 * must pass `reviewedOnly: true` so only educational-coordinator-signed-off
 * entries are ever shown to real visitors.
 * Returns only entries that have a title in the requested locale - never
 * an untranslated placeholder, same contract as getLocalHint.
 */
export function getMentorTopics(quest: MentorQuest, ageBand: AgeBand | null, locale: Locale, options?: { reviewedOnly?: boolean }): MentorTopic[] {
  if (ageBand === null) return [];
  return knowledgeBase
    .filter((entry) => entry.quest === quest && entry.ageBand === ageBand && entry.title[locale] &&
      (!options?.reviewedOnly || entry.reviewedAt !== null))
    .map((entry) => ({ id: entry.id, title: entry.title[locale]! }));
}

export type MentorAnswer = { summary: string; sources: KnowledgeSource[] };

/**
 * The original summary text and sources for one topic, or null if it
 * doesn't exist, has no text in this locale, or (with `reviewedOnly: true`)
 * isn't signed off yet - the same gate as `getMentorTopics`, so a caller
 * that somehow has an unreviewed id (not from that function's own output)
 * still can't retrieve its answer.
 */
export function getMentorAnswer(id: string, locale: Locale, options?: { reviewedOnly?: boolean }): MentorAnswer | null {
  const entry = knowledgeBase.find((candidate) => candidate.id === id);
  const summary = entry?.summary[locale];
  if (!entry || !summary) return null;
  if (options?.reviewedOnly && entry.reviewedAt === null) return null;
  return { summary, sources: entry.sources };
}
