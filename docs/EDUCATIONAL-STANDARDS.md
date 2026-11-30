# Money Quest Education: educational standards

Five formal, checkable standards every piece of new or changed educational content must meet (brief requirement AGT-03). Each standard states what it means concretely, how to check it today, and what's still missing to make the check automatic rather than manual. This document is the integration point AGT-03 asked for — before this document, each standard existed only informally or scattered across other docs; this is the first place all five live together with a real check attached.

## 1. Age differentiation

**What it means**: a child in a different age band sees a genuinely different interaction, complexity, or scope — not just different numbers, wording, or a title, for the *same* mechanic at the *same* difficulty.

**How to check today**: `docs/audits/age-differentiation-audit-2026-11-28.md` (PR #157) is the full worked example of what "genuine" vs. "superficial" differentiation looks like in this codebase, with a concrete 6-category classification scheme (GENUINELY_AGE_SPECIFIC / SHARED_BUT_APPROPRIATE / SUPERFICIALLY_DIFFERENTIATED / IDENTICAL_INSUFFICIENT / MISSING / IMPLEMENTED_BUT_MISWIRED). Use that same scheme for any new content before claiming it's age-differentiated.

**Still missing**: an automated test asserting Builder content ≠ Strategist content for new activities (today's `*-age-bands.spec.ts` files only assert Explorer differs from the rest — see `IMPLEMENTATION-TRACKER.md` QA-01). Add this assertion pattern to every new age-banded content area as it ships.

## 2. Real-world and future-ready relevance

**What it means**: the topic list in `MASTER-DEVELOPMENT-PLAN.md`'s MOD-01 (cash, digital payments, subscriptions, inflation, fraud, cyberbullying, AI hallucinations, deepfakes, privacy, recommendation algorithms, automation, changing careers, and the rest) is genuinely taught somewhere, age-appropriately, never using real financial transactions or personal data.

**How to check today**: `grep` the topic keyword across `src/content/` — a real check, already used in this audit (see `IMPLEMENTATION-TRACKER.md`'s MOD-01 row for the current coverage gap: 10 of ~20 named topics are completely absent). Separately, confirm no Stripe/payment code exists inside `src/lib/local-progress` or any child-facing wallet path — real money only ever flows through `src/app/api/shop/**` for parent purchases of physical/digital products.

**Still missing**: no single manifest maps each MOD-01 topic to the lesson/mission/activity that teaches it. Building that mapping (even a simple table in this doc, topic → content ID) would turn this from a one-off grep into a maintainable checklist — recommended as the next step once new MOD-01 content starts landing.

## 3. Accessibility

**What it means**: every activity works with reduced motion, high contrast, larger text, focus mode, and screen-reader/read-aloud support; a disabled or unsupported feature hides rather than shows a confusing disabled control (see the header-speaker-button finding in `docs/audits/age-differentiation-audit-2026-11-28.md` §8 for the one place this is currently violated).

**How to check today**: the existing automated axe suite (`wcag2a`/`wcag2aa`/`wcag21aa`, ~1,300 Playwright tests including mobile viewports) already runs in CI on every PR — this is real, not aspirational. `useAccessibilityPrefs()` is the one hook every new component should read for reduced-motion/contrast/text-size/focus-mode state; never build a second preferences store.

**Still missing**: nothing structural — the baseline is solid. The only open item is applying the existing `isExplorer`-driven accessibility treatment to the content areas `EXP-01`/`BLD-01` still haven't reached (see tracker).

## 4. Educational feedback

**What it means**: every answer (right or wrong) gets an explanation, never a bare judgment; "incorrect" feedback redirects, never shames.

**How to check today**: `FeedbackCopy`'s `correct`/`incorrect` fields are a **required** part of every `GameConfig` (`src/game-engine/types.ts`) — the type system itself enforces this exists; `docs/game-engine.md` holds the banned/required-phrase list to check new copy against. The Agency engine's `outcomeTag` (`src/lib/agency/engine.ts`) exists specifically so a consequence can carry feedback without ever storing a judgment label like "irresponsible" in the engine itself.

**Still missing**: the banned-phrase list in `docs/game-engine.md` is manually checked, not automatically linted. A simple CI grep against the banned-phrase list for any new string added under a `feedback`/`consequence`/`explanation` key would close this gap cheaply — proposed as a small, independent follow-up, not blocking current work.

## 5. Localisation

**What it means**: every new string ships in all 9 languages at build time, not as a follow-up; structured content (lessons, not flat UI strings) follows the existing `curriculum.<id>` namespacing convention so translators get a consistent, structured value to translate, not scattered keys.

**How to check today**: `validate-translations.ts` already runs in CI and requires 100% coverage across the 9 `FULLY_TRANSLATED_LOCALES` before merge — this is a real, enforced gate, not a suggestion. `multilingual_curriculum_coverage.py` additionally checks the structured-content path specifically.

**Still missing**: nothing structural for existing content. Any NEW content schema (e.g. EQ's planned per-band `bandVariant` lookup, per `docs/eq-lq-age-band-redesign.md` §2 and `TECHNICAL-CONTRACTS.md` §2) should route its translatable prose through the same `messages/*.json` + `t.raw()` pattern from day one, not invent a parallel translation path.

---

## How these five interact with the agent fleet

Per `AGT-02`/`AGT-03`, the existing Specialist Agents already check real things against real source (confirmed this pass by reading `scripts/specialist_agents.py` directly — not a stub). Education Guardians and Journey Improvement Agents already surface accessibility and age-appropriateness review candidates. What was missing before this document is a single place naming all five standards together with a concrete check for each — agent findings that cite "age differentiation" or "accessibility" should now reference this document by name, so a finding and a standard are traceable to the same definition rather than each agent inventing its own notion of what "age-appropriate" means.
