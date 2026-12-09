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
    version: 1,
    reviewedAt: null,
    sources: [{ title: "Bank of England - Knowledgebank: What is inflation?", url: "https://www.bankofengland.co.uk/knowledgebank/what-is-inflation" }],
    title: {
      en: "Why do prices go up over time?",
      ro: "De ce cresc prețurile în timp?",
    },
    summary: {
      en: "Inflation means that, on average, things cost more money than they used to. A toy that cost 10 coins a few years ago might cost 12 coins today, even though it is the same toy. This happens slowly, a little bit each year - one reason saving for a long time means thinking about how much your money will actually buy later, not just how many coins are in the jar.",
      ro: "Inflația înseamnă că, în medie, lucrurile costă mai mulți bani decât costau înainte. O jucărie care costa 10 monede acum câțiva ani ar putea costa azi 12 monede, chiar dacă este aceeași jucărie. Asta se întâmplă încet, puțin în fiecare an - unul dintre motivele pentru care, atunci când economisești pe termen lung, contează cât vei putea cumpăra mai târziu cu banii aceia, nu doar câte monede sunt în borcan.",
    },
  },
  {
    id: "finance-what-banks-do",
    domain: "finance",
    quest: "money",
    ageBand: "explorer",
    version: 1,
    jurisdiction: "UK",
    reviewedAt: null,
    sources: [{ title: "MoneyHelper - savings and bank accounts guidance", url: "https://www.moneyhelper.org.uk" }],
    title: {
      en: "What does a bank do with your money?",
      ro: "Ce face o bancă cu banii tăi?",
    },
    summary: {
      en: "A bank is a safe place to keep money, instead of a piggy bank at home. When money goes into a bank account, the bank keeps it secure, and it can come back out whenever it is needed. In the UK, banks are checked by rules that help protect people's savings.",
      ro: "O bancă este un loc sigur unde poți păstra banii, în loc de o pușculiță acasă. Când banii intră într-un cont bancar, banca îi păstrează în siguranță, iar ei pot ieși oricând este nevoie. În Marea Britanie, băncile sunt verificate prin reguli care ajută la protejarea economiilor oamenilor.",
    },
  },
  {
    id: "entrepreneurship-where-ideas-come-from",
    domain: "entrepreneurship",
    quest: "entrepreneur",
    ageBand: "explorer",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "OECD - entrepreneurship education programmes", url: "https://www.oecd.org" }],
    title: {
      en: "Where do business ideas come from?",
      ro: "De unde vin ideile de afaceri?",
    },
    summary: {
      en: "A business idea often starts with noticing a problem someone has, then thinking of a way to help. If people nearby need their dogs walked but do not have time, a dog-walking idea solves that problem. Good business ideas help real people - they do not just make something new for no reason.",
      ro: "O idee de afacere pornește adesea observând o problemă pe care o are cineva, apoi gândindu-te la un mod de a ajuta. Dacă oamenii din apropiere au nevoie ca cineva să le plimbe câinii, dar nu au timp, o idee de plimbat câini rezolvă acea problemă. Ideile bune de afaceri ajută oameni reali - nu creează doar ceva nou fără motiv.",
    },
  },
  {
    id: "entrepreneurship-what-is-a-budget",
    domain: "entrepreneurship",
    quest: "entrepreneur",
    ageBand: "builder",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "OECD - entrepreneurship education programmes", url: "https://www.oecd.org" }],
    title: {
      en: "What is a budget for a small business?",
      ro: "Ce este un buget pentru o afacere mică?",
    },
    summary: {
      en: "A budget is a simple plan listing how much money is expected to come in (like from selling lemonade) and how much is expected to go out (like buying lemons and cups). Business owners make a budget before they start, so they know roughly whether an idea can earn more than it costs to run.",
      ro: "Un buget este un plan simplu care arată cât se așteaptă să intre bani (de exemplu, din vânzarea de limonadă) și cât se așteaptă să iasă (de exemplu, cumpărarea de lămâi și pahare). Cei care pornesc o afacere fac un buget înainte să înceapă, ca să știe aproximativ dacă o idee poate aduce mai mulți bani decât costă să o pui în practică.",
    },
  },
  {
    id: "leadership-good-teammate",
    domain: "leadership",
    quest: "leadership",
    ageBand: "explorer",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "OECD Future of Education and Skills 2030 - Learning Compass", url: "https://www.oecd.org" }],
    title: {
      en: "What makes someone a good teammate?",
      ro: "Ce te face un coechipier bun?",
    },
    summary: {
      en: "A good teammate listens to other people's ideas, does a fair share of the work, and says sorry after a mistake. Teams work best when everyone feels like their ideas matter - including quieter teammates, or ones whose strengths look different from the rest of the team.",
      ro: "Un coechipier bun ascultă ideile celorlalți, își face partea lui dreaptă de treabă și își cere scuze după o greșeală. Echipele funcționează cel mai bine atunci când fiecare simte că ideile lui contează - inclusiv coechipierii mai tăcuți sau cei ale căror puncte forte sunt diferite de restul echipei.",
    },
  },
  {
    id: "leadership-handling-disagreement",
    domain: "leadership",
    quest: "leadership",
    ageBand: "builder",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "UNICEF - parenting and children's emotional-skills guidance", url: "https://www.unicef.org/parenting" }],
    title: {
      en: "How can you handle a disagreement calmly?",
      ro: "Cum poți gestiona calm un dezacord?",
    },
    summary: {
      en: "When you disagree with someone, it helps to say how you feel using calm words, listen to their side without interrupting, and look for a solution that works for both of you. A few slow breaths before responding can make it easier to think clearly instead of reacting right away.",
      ro: "Când nu ești de acord cu cineva, ajută să spui ce simți folosind cuvinte calme, să asculți punctul lui de vedere fără să-l întrerupi și să cauți o soluție bună pentru amândoi. Câteva respirații rare înainte să răspunzi te pot ajuta să gândești limpede, în loc să reacționezi imediat.",
    },
  },
  {
    id: "ai-literacy-what-is-ai",
    domain: "ai-literacy",
    quest: "ai",
    ageBand: "builder",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "UNESCO - AI and education guidance", url: "https://www.unesco.org" }],
    title: {
      en: "What is Artificial Intelligence (AI)?",
      ro: "Ce este Inteligența Artificială (AI)?",
    },
    summary: {
      en: "Artificial Intelligence, or AI, is technology that learns patterns from lots of examples, then uses them to make predictions or create things - like recognising a photo of a cat, or suggesting the next word in a sentence. AI does not understand things the way people do. It is very good at spotting patterns, but it can also make mistakes or repeat things that are not true, so it is worth thinking carefully about what it produces.",
      ro: "Inteligența Artificială, sau AI, este o tehnologie care învață tipare din multe exemple, apoi le folosește pentru a face predicții sau a crea lucruri - cum ar fi recunoașterea unei poze cu o pisică sau sugerarea următorului cuvânt dintr-o propoziție. AI nu înțelege lucrurile așa cum o fac oamenii. Este foarte bun la observarea tiparelor, dar poate și greși sau repeta lucruri care nu sunt adevărate, așa că merită să gândești atent la ce produce.",
    },
  },
  {
    id: "ai-literacy-spotting-unreliable-info",
    domain: "ai-literacy",
    quest: "ai",
    ageBand: "strategist",
    version: 1,
    reviewedAt: null,
    sources: [{ title: "UNESCO - Media and Information Literacy", url: "https://www.unesco.org" }],
    title: {
      en: "How can you tell if something online might not be true?",
      ro: "Cum poți spune dacă ceva văzut online ar putea fi fals?",
    },
    summary: {
      en: "Before trusting something read or seen online, it helps to check who wrote it and why, see whether other trustworthy sources say the same thing, and notice if it is designed to trigger a strong emotion like anger or fear - a common sign of misinformation. Images and videos can also be edited or generated by AI, so a surprising claim is worth double-checking before believing or sharing it.",
      ro: "Înainte să ai încredere în ceva citit sau văzut online, ajută să verifici cine a scris și de ce, să vezi dacă și alte surse de încredere spun același lucru și să observi dacă este făcut să provoace o emoție puternică, precum furia sau frica - un semn obișnuit de dezinformare. Imaginile și videoclipurile pot fi și ele editate sau generate de AI, așa că o afirmație surprinzătoare merită verificată înainte să o crezi sau să o distribui.",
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
 * Topics available for the "Learn more" preset: scoped to one quest, and
 * to one age band when known (an unknown band shows every band's
 * entries for that quest, rather than hiding the feature entirely).
 * Returns only entries that have a title in the requested locale -
 * never an untranslated placeholder, same contract as getLocalHint.
 */
export function getMentorTopics(quest: MentorQuest, ageBand: AgeBand | null, locale: Locale): MentorTopic[] {
  return knowledgeBase
    .filter((entry) => entry.quest === quest && (ageBand === null || entry.ageBand === ageBand) && entry.title[locale])
    .map((entry) => ({ id: entry.id, title: entry.title[locale]! }));
}

/** The original summary text for one topic, or null if it doesn't exist or has no text in this locale. */
export function getMentorSummary(id: string, locale: Locale): string | null {
  return knowledgeBase.find((entry) => entry.id === id)?.summary[locale] ?? null;
}
