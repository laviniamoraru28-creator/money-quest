import assert from "node:assert/strict";
import { knowledgeBase, getMentorTopics, getMentorAnswer, inferAgeBandFromId } from "../src/lib/mentor/knowledge-base";

async function main() {
  // Every entry: unique id, a real-looking source, en+ro title and summary
  // present (this pilot's two locales), reviewedAt null (not yet signed
  // off by the educational coordinator - see docs/ai-mentor-knowledge-base.md).
  const ids = new Set<string>();
  for (const entry of knowledgeBase) {
    assert.ok(!ids.has(entry.id), `duplicate id: ${entry.id}`);
    ids.add(entry.id);
    assert.ok(entry.sources.length > 0, `${entry.id}: needs at least one source`);
    for (const source of entry.sources) {
      assert.ok(/^https:\/\//.test(source.url), `${entry.id}: source url must be https`);
      assert.ok(source.title.trim().length > 0, `${entry.id}: source needs a title`);
    }
    assert.equal(entry.reviewedAt, null, `${entry.id}: must stay unreviewed until the educational coordinator signs off`);
    for (const locale of ["en", "ro"] as const) {
      assert.ok(entry.title[locale]?.trim().length, `${entry.id}: missing ${locale} title`);
      assert.ok(entry.summary[locale]?.trim().length, `${entry.id}: missing ${locale} summary`);
      // No HTML/script injection surface, matches the rest of this app's content discipline.
      assert.ok(!/[<>]/.test(entry.title[locale]!), `${entry.id}: title must not contain markup`);
      assert.ok(!/[<>]/.test(entry.summary[locale]!), `${entry.id}: summary must not contain markup`);
    }
  }
  assert.equal(knowledgeBase.length, 8, "pilot is deliberately small - 2 entries per domain, see docs/ai-mentor-knowledge-base.md for the phasing rationale");

  // Every domain maps to exactly one quest, and every quest has at least one topic.
  const domainsByQuest: Record<string, Set<string>> = {};
  for (const entry of knowledgeBase) {
    (domainsByQuest[entry.quest] ??= new Set()).add(entry.domain);
  }
  for (const quest of ["money", "entrepreneur", "leadership", "ai"] as const) {
    assert.ok(domainsByQuest[quest]?.size, `no pilot topic for quest: ${quest}`);
  }

  // getMentorTopics: scoped to quest + band, locale-gated, no placeholder leaks.
  const moneyBuilder = getMentorTopics("money", "builder", "en");
  assert.equal(moneyBuilder.length, 1);
  assert.equal(moneyBuilder[0]!.id, "finance-why-prices-rise");
  assert.equal(moneyBuilder[0]!.title, "Why do prices go up over time?");

  const moneyExplorer = getMentorTopics("money", "explorer", "en");
  assert.equal(moneyExplorer.length, 1);
  assert.equal(moneyExplorer[0]!.id, "finance-what-banks-do");

  // A band with no pilot entry for this quest: empty, not an error, not another band's entries.
  assert.deepEqual(getMentorTopics("money", "strategist", "en"), []);

  // ageBand=null (an id the caller couldn't match to any band): fail CLOSED,
  // not open - no topics at all, never another band's content. This is a
  // deliberate safety choice (per the educational coordinator's review,
  // issue #79 comment 7558246915): a younger child must never see an
  // older band's entry just because age inference failed.
  assert.deepEqual(getMentorTopics("money", null, "en"), []);
  assert.deepEqual(getMentorTopics("ai", null, "en"), []);

  // A locale outside this pilot's two: no topics, never an untranslated placeholder.
  assert.deepEqual(getMentorTopics("money", "builder", "es"), []);

  // Topics never leak across quests.
  for (const topic of getMentorTopics("entrepreneur", "explorer", "en").concat(getMentorTopics("entrepreneur", "builder", "en"))) {
    assert.ok(!topic.id.startsWith("finance-") && !topic.id.startsWith("leadership-") && !topic.id.startsWith("ai-literacy-"));
  }

  // reviewedOnly: every pilot entry is currently reviewedAt:null, so this
  // must return nothing - this is the exact gate production activation
  // must use, and it must work even though nothing has actually shipped yet.
  assert.deepEqual(getMentorTopics("money", "builder", "en", { reviewedOnly: true }), []);
  assert.deepEqual(getMentorTopics("ai", "strategist", "en", { reviewedOnly: true }), []);

  // getMentorAnswer: real text + sources for a real id+locale, null for anything else.
  const inflation = getMentorAnswer("finance-why-prices-rise", "en");
  assert.ok(inflation?.summary.includes("Inflation"));
  assert.ok(inflation!.sources.length > 0);
  assert.ok(inflation!.sources[0]!.url.startsWith("https://www.bankofengland.co.uk/"));
  assert.ok(getMentorAnswer("finance-why-prices-rise", "ro")!.summary.includes("Inflația"));
  assert.equal(getMentorAnswer("finance-why-prices-rise", "es"), null);
  assert.equal(getMentorAnswer("not-a-real-topic", "en"), null);

  // getMentorAnswer's own reviewedOnly gate (defense in depth: a caller
  // that somehow has an unreviewed id, not from getMentorTopics' own
  // output, still can't retrieve its answer).
  assert.equal(getMentorAnswer("finance-why-prices-rise", "en", { reviewedOnly: true }), null);

  // inferAgeBandFromId: matches a hyphen-delimited band segment anywhere in the id,
  // covers both Money Quest's {band}-{topicId}-l1 convention and Agency's {quest}-{band}-{name}.
  assert.equal(inferAgeBandFromId("explorer-money_basics-l1"), "explorer");
  assert.equal(inferAgeBandFromId("builder-saving-l1"), "builder");
  assert.equal(inferAgeBandFromId("ai-builder-book-report"), "builder");
  assert.equal(inferAgeBandFromId("ai-explorer-helper-robot"), "explorer");
  assert.equal(inferAgeBandFromId("ai-strategist-business-plan"), "strategist");
  assert.equal(inferAgeBandFromId("money-explorer-week-one"), "explorer");
  assert.equal(inferAgeBandFromId("not-a-real-id"), null);
  assert.equal(inferAgeBandFromId(""), null);

  console.log(`PASS: ${knowledgeBase.length} pilot knowledge-base entries across ${Object.keys(domainsByQuest).length} quests, all unreviewed/sourced/en+ro-complete, retrieval correctly scoped by quest/band/locale with no cross-quest leaks, no untranslated-locale placeholders, fail-closed on unknown age band, a working reviewedOnly production gate, and id-based age-band inference verified for both Money Quest and Agency id conventions.`);
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
