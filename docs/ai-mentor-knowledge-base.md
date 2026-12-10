# AI Mentor Knowledge Base

Per owner comment 7550760002 on issue #79 (2026-12-09): approved expansion
of the existing AI Lesson Assistant into a cross-quest educational mentor,
extending the existing #185 (server-owned preset-only infrastructure) and
#187 (local, zero-network hint fallback) mechanisms — not a new or
competing assistant.

## 0. Revision log

**2026-12-09, round 2** — addressed the educational coordinator's source
review (issue #79 comment 7558246915, relayed by Dot) on PR #192:

- Corrected all 8 entries' source URLs — several in the first draft were
  plausible-sounding but wrong paths on the right domain (e.g. the
  Bank of England inflation explainer is at `/explainers/what-is-inflation`,
  not `/knowledgebank/...`), confirming the original "not independently
  verified" caveat was warranted.
- Reworded several entries to remove overclaiming (inflation's pace isn't
  steady; not every AI system works the same way; bank withdrawal terms
  vary by account) and to add a genuine safety nuance the first draft was
  missing: the disagreement-handling entry now distinguishes an ordinary
  disagreement from real harm/bullying, pointing to a trusted adult for
  the latter rather than offering calming techniques as if they apply to
  both.
- Fixed two code-level safety gaps the review also raised:
  `getMentorTopics()` now fails **closed** (returns nothing) rather than
  open (every band's entries) when the caller can't determine an age band
  for an id — a defensive case that doesn't occur for any current real
  lesson/mission id, but matters if a future one doesn't encode a band.
  Added a `reviewedOnly` option so production activation has an actual
  gate to flip once entries are signed off, rather than relying on nobody
  calling this code path yet.
- Added source display in the UI (`LessonAssistant.tsx`): the mentor
  panel now shows a "Source: <link>" line under each summary, so a parent
  or the coordinator can click straight through to verify it.

This review is explicitly **content/accuracy feedback only** — not age
or content approval, not public-release authorization, and not a review
of live AI activation (per the reviewer's own stated scope boundary).

## 1. Inventory: existing curriculum coverage before this change

| Domain (owner's four) | Existing Quest | Existing topic/mission coverage |
|---|---|---|
| Finance/economics | Money Quest (`src/content/curriculum/structures.ts`) | 10 topics × 3 age bands, 30 lessons: `money_basics`, `needs_wants`, `saving`, `currencies`, `scams`, `long_term_thinking`, `giving`, `digital_money`, `investing_basics`, `junior_isa`. Deepest, most mature content in the app — the reference implementation per the 2026-11-28 age-differentiation audit. |
| Entrepreneurship | Entrepreneur Quest (`src/content/entrepreneur-quest/structures.ts`) | 18-stage Build path plus Run/Rescue & Grow (Strategist-gated) and a Simulator. Builder/Strategist differentiation on the core path is a known, separately-tracked gap (P1.1, large, content-authoring, out of this change's scope). |
| Leadership/emotional skills | Leadership Quest (`src/content/leadership-quest/structures.ts`) | 12 core missions (match, spot, allocate, sort, mission-choice, investigate-skip mechanics) plus 5 "Uh-oh" events and 8 Lab scenarios. Same known Builder/Strategist gap (P1.2). |
| AI/digital literacy | AI Quest (`src/content/ai-quest/lessons.json`) | 5 Challenge missions; Builder/Strategist currently differ mostly by two numeric constants (P1.3, small–medium gap) — the 3 Agency mission forks (`ai-explorer-helper-robot.ts` etc.) are a stronger, already-reviewed template for genuine differentiation. |

**Gap this change addresses**: none of the above is *discoverable beyond its
own lesson*. The AI Lesson Assistant's four actions (`understand`, `more`,
`challenge`, `question` — the last permanently disabled, see
`src/lib/lesson-assistant/eligibility.ts`) are scoped to the single
`lessonId` the child is currently on (`src/lib/lesson-assistant/protocol.ts`).
A child curious about a *related* topic outside the current lesson, or an
AI/digital-literacy question asked from inside Money Quest, has no path —
the only other on-ramp is to literally navigate to a different Quest.

**What this change adds**: a small, versioned, locally-hosted knowledge
base of short, original-summary entries across the four domains, retrieved
by simple local lookup (topic id + age band + locale), surfaced as a new
"Learn more" preset inside the existing Help panel. No paid retrieval
service, no model training, no network call, no change to the live-API
pipeline's activation state (`MQ_AI_ENABLED` stays whatever it already is;
free-text stays disabled per `freeTextQuestionsAllowed`).

## 2. Scope of this first phase

Per the owner's own phasing instruction ("minimal useful curated topic
coverage and tests first; expand incrementally"), this phase ships:

- The knowledge-base schema and a pure, zero-network local retrieval
  function (`src/lib/mentor/knowledge-base.ts`).
- A small pilot content set: **2 entries per domain (8 total)**, English
  and Romanian only (matching the #187 precedent for a first pilot),
  each an **original summary** (never copied verbatim) citing one
  authoritative source, with `reviewedAt: null` — **pending the
  educational coordinator's sign-off**, exactly like the #187 local-hint
  pilot was before Muse/the coordinator reviewed it.
- A new, allowlisted `"explore"` preset inside the existing Help panel
  (`UniversalHelp` → `LessonAssistant`), listing only topics that exist
  for the visitor's current quest, age band and locale — never a free-text
  box, never a topic the server doesn't already know about.
- Unit tests (schema shape, retrieval correctness per age band/locale,
  zero entries leak across unapproved/unreviewed state) and an e2e check
  that opening "Learn more" makes no additional network request.

**Explicitly out of scope for this phase** (left for the educational
coordinator's review and a later phase, per the owner's own instruction
not to delay core release or add cost):

- Wiring retrieved entries into the live-API generation prompt
  (`src/lib/lesson-assistant/service.ts`'s `actionInstructions`) — that
  pipeline has no reachable live provider in this environment to verify
  against, and the owner's instruction is explicit that combining
  retrieval with model output must stay "within verified domain/safety
  boundaries," which needs the coordinator's sign-off on the retrieval
  content itself first.
- Expanding beyond 2 entries/domain or beyond en/ro.
- Any public activation. `reviewedAt: null` entries are retrievable in
  this build only because nothing in production reaches this code yet
  (same posture as #187); the review field exists specifically so a
  future "reviewed only" filter has something to filter on.
