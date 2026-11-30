# Money Quest Education: shared technical contracts

**Status:** Draft v1 — 30 November 2026. Companion to `docs/MASTER-DEVELOPMENT-PLAN.md` and `docs/IMPLEMENTATION-TRACKER.md`.
**Audience:** ChatGPT Work (UI/cinematic/activity implementation) and Claude (infrastructure). This document defines the stable interfaces Work can build against without touching the files that define them. Changing a contract here is an infrastructure change — route it through Claude, not through a UI PR.

Every contract below is graded **EXISTING** (already built, reuse as-is), **EXISTING, NEEDS EXTENSION** (keep the shape, add fields under a migration), or **NOT YET BUILT** (design proposed here, not yet implemented — do not depend on it until it ships).

---

## 1. Age-specific educational pathways

**EXISTING.** One global `ageBand: "explorer" | "builder" | "strategist" | null` in `src/lib/local-progress/use-local-progress.ts`'s `useLocalProgress()` hook (`state.ageBand`), backed by `src/types/database.types.ts`'s `AgeBand` type. Read it with `const { state } = useLocalProgress()`, switch it with `setAgeBand(band)`. It is:
- **Global across all 4 Quests** — one value, not per-Quest.
- **Live-reactive** — every `setAgeBand()` dispatches a `moneyquest-progress` `CustomEvent`; every mounted `useLocalProgress()` instance re-renders immediately, no reload needed.
- **Persisted** in `localStorage` under `moneyquest_local_progress_v1`.

**Contract for Work**: never read or write age-band state any other way (no new context, no per-Quest copy). To gate a whole route/section to one band, use `src/components/BandGate.tsx` (`<BandGate requiredBand="strategist">`) — it already handles the loading state and the friendly "this part is for older explorers" message. Do not build a second gating component.

## 2. Activity definitions and learning objectives

**EXISTING**, two parallel but consistent patterns depending on content shape:
- **Money Quest's own pattern** (the one to copy for any new Quest-level content schema): a structural TS registry (`LessonStructure` in `src/content/curriculum/localized-types.ts` — `id`, `worldId`, `topicId`, `ageBand`, `xpReward`, `coinRewardMinorUnits`, `orderIndex`) plus translatable prose in `messages/<locale>.json` under `curriculum.<lessonId>` (`LocalizedLessonText` — title, learningObjective, story, vocabulary, quiz, feedback, etc., read via `t.raw("curriculum." + lessonId)`). This is the **only** content schema in the codebase with zero age-differentiation gaps (confirmed in `docs/audits/age-differentiation-audit-2026-11-28.md`) — any new per-band content area (e.g. EQ's planned Builder/Strategist split) should adopt this same id-keyed-by-band pattern rather than inventing a new one.
- **EQ/LQ's own pattern**: a flat content array (`EQ_STAGES`, `LQ_MISSIONS` in `src/content/{entrepreneur-quest,leadership-quest}/structures.ts`) with page-level branching on `ageBand`/`isExplorer` inside the route component, rather than a per-band content key. This is why EQ/LQ's Builder/Strategist gap exists architecturally, not just as a content-authoring gap — fixing it properly means moving toward pattern 1's shape (a `bandVariant` lookup keyed `[stageId][ageBand]`), exactly as `docs/eq-lq-age-band-redesign.md` §2 already proposed.

**Contract for Work**: new content for any Quest should define structure in a static TS registry and prose in `messages/*.json`, matching pattern 1. Do not put learner-facing prose directly in a `.tsx` file — it breaks the translation pipeline's own tooling (`validate-translations.ts`).

## 3. Interactive activity types

**EXISTING, mature, and the right thing to build on.** `src/game-engine/types.ts` defines 8 reusable mechanics — `sort`, `compare`, `allocate`, `match`, `numeric`, `spot`, `multiple-choice`, `mission` — each with a typed `*Round` shape, all sharing a `GameRoundBase` (`id`, `prompt`, `explanation` — **required**, enforcing "explain why, never shame" structurally — `hint`). A `GameConfig` holds `variants: GameVariant[]`, each tagged `{ ageBand, difficulty, rounds, xpReward, coinRewardMinorUnits, passingScoreFraction, estimatedMinutes }`; `getVariant(config, band, difficulty)` resolves the right one, **falling back to the same band's "standard" difficulty, never to a different band** (a cross-band fallback is explicitly treated as a content bug in the engine's own code comment).

Both EQ (`MissionMechanic`, `MatchMechanic`, `SpotMechanic`, `AllocateMechanic`, `SortMechanic` wrappers) and LQ (direct mechanic imports in `missions/[missionId]/page.tsx`) already render through these same 8 mechanics — this is real, confirmed shared infrastructure, not aspirational.

**Contract for Work**: before proposing a new interaction type for Explorer's "practical visual activities" redesign (brief Phase 1, Explorer section) or any new Quest content, check whether one of the 8 existing mechanics fits (most will — `sort`/`match`/`spot` in particular map naturally onto "tap/drag visual objects"). A genuinely new mechanic (e.g. the brief's implied "customisable persistent business" needs something `numeric`/`allocate` don't cover — see §7) goes through Claude as an engine change, not a one-off component.

## 4. Branching decisions and consequences

**EXISTING, two implementations, both legitimate for different scales:**
- **`mission` mechanic** (§3) — single-step: one situation, 2-4 choices, each with its own `consequence` text, no "correct" answer. Right for a short in-lesson decision point.
- **Agency engine** (`src/lib/agency/engine.ts`) — multi-step: a `MissionDefinition` is a graph of `DecisionNode`s, each choice carrying `immediate`/`delayed` resource effects and a `nextNodeId`; `resourceFloors` + `recoveryNodeId` model "meaningful failure" (a resource-floor breach redirects to a recovery node, never a dead end or a silent failure). Pure and deterministic — no randomness, no I/O. Already used for the 12 confirmed-working Agency missions (4 Quests × 3 bands, one file each under `src/lib/agency/missions/`).

**Contract for Work**: a single decision point → the `mission` mechanic. A multi-step branching scenario with persistent resources across steps (the brief's "five persistent businesses," "collaborative projects") → the Agency engine, which already supports named resource pools, delayed effects, and non-punitive recovery. Do not build a third branching system.

## 5. Educational feedback

**EXISTING.** `FeedbackCopy` (`{ correct, incorrect }`) is required on every `GameConfig`; the `incorrect` field is explicitly documented as "must redirect, never shame," enforced by a banned/required-phrase list in the game-engine's own doc (`docs/game-engine.md`). The Agency engine's `outcomeTag` on each `Consequence` is a machine-readable hook for feedback-copy lookup — "never a judgment of the child, only of the strategy," per the engine's own code comment.

**Contract for Work**: never write a bare "Incorrect!" or "Wrong!" string. Every piece of new feedback copy needs a paired `explanation` (always) and should be checked against `docs/game-engine.md`'s banned-phrase list before merging.

## 6. Progression and completion requirements

**EXISTING**, and more complete than its own filename suggests. `src/lib/certificates/eligibility.ts` (`isCertificateEligible`, `requiredCertificateActivities`) covers single-Quest completion; `src/lib/certificates/three-quest-eligibility.ts` — misleadingly named, kept for backward compatibility with already-earned certificates — defines **`isFourQuestCertificateReady()`**, which is what's actually wired into every real UI call site (`AdventureHud.tsx`, `AcademyCertificateReward.tsx`, `academy-certificate/page.tsx`): Money Quest completion + EQ pitch + all 18 EQ stages + all 12 LQ missions + 5 AI-Quest lessons for the band, all within the same age band. **The logic is correct and already four-Quest-aware; only the file/route/component names still say "three"/"academy," a naming-cleanup item (see `PRODUCT-DECISIONS.md`), not a functional gap.**

**Contract for Work**: always gate new completion-dependent UI on `isFourQuestCertificateReady()`, never re-derive eligibility logic in a component. If a new Quest-level completion requirement is added (e.g. for a redesigned EQ with 5 businesses), extend this function, don't fork it.

## 7. Persistent businesses and collaborative projects

**NOT YET BUILT — the one genuinely new piece of core infrastructure this plan requires.** Foundation work done so far (30 Nov 2026) strengthens what Work can assume is stable, without yet building the schema itself:

- **Current state**: `EntrepreneurQuestState.business` (`src/lib/entrepreneur-quest/state.ts`) is still a **singleton** object — one business per child, no array, no persistence-of-multiple concept. The brief's "five persistent, customisable virtual businesses" still needs a real schema change: `businesses: Business[]` (max 5), each with its own id, name, category, and simulation state, switchable via a business-picker UI. **This schema change has deliberately not been made yet** — it is out of scope until the owner confirms the business model (how many slots, whether categories are fixed or freeform) in `PRODUCT-DECISIONS.md`.
- **Canonical `Quest` type**: the `"money" | "entrepreneur" | "leadership" | "ai"` union now lives in one place, `src/types/database.types.ts`'s `Quest` export (re-exported from `src/lib/agency/engine.ts` for backward compatibility), rather than being defined separately in the Agency engine. Any per-business or per-project schema (§7) should key off this same `Quest` type for its "which Quest does this belong to" field, rather than inventing a new string-literal union.
- **Proposed contract** (Claude will design and implement; Work should not build against this until it ships and this section is updated to EXISTING): a new `src/lib/entrepreneur-quest/businesses.ts` exposing `createBusiness()`, `listBusinesses(state)`, `switchActiveBusiness(state, businessId)`, each business keyed and persisted the same way `band-scoped-storage.ts` (see "Versioning and migration strategy" below) already keys progress by band — i.e. reuse that exact pattern one level deeper (per-business within per-band), not a new storage mechanism. The wallet's own `WalletTransaction`/`recordTransaction` pattern (§8) — a bounded log plus permanent running totals, validated defensively on read — is the template for any per-business transaction history this ends up needing too.
- **"Collaborative projects"** (LQ) is a separate, larger NOT_STARTED item: no multiplayer/real-time infrastructure exists anywhere in the codebase today (confirmed: no websocket, no shared-session code). This is out of scope for a "shared technical contract" until the owner and Work agree on what "collaborative" means for a local-first, privacy-first, no-child-account product — flagged as a product decision needed (`PRODUCT-DECISIONS.md`), not started as infrastructure.

## 8. Reward transactions and achievement events

**EXISTING — the transaction-history and animation-event gaps flagged in the previous draft are now closed (30 Nov 2026):**
- **DONE**: idempotent reward collection. `applyActivityCompletion()` (`src/lib/local-progress/state.ts`) checks `wasFirstCompletion = !state.completedActivityIds.includes(activityId)` before awarding anything — replaying a completed activity is a guaranteed no-op, including on the transaction log (a replay logs zero new transactions, verified in `scripts/test-local-progress-state.ts`).
- **DONE**: persistence independent of animation. The coin/XP state write happens first; `moneyquest-coin-award` (`{amount, currency}`) and `moneyquest-star-award` (`{amount}`, driven by XP gained) `CustomEvent`s are dispatched afterward for any animation listener — the write never depends on an animation running.
- **DONE**: wallet transaction history. `LocalProgressState.transactions: WalletTransaction[]` (`src/lib/local-progress/state.ts`) is a most-recent-first array capped at `MAX_TRANSACTION_HISTORY` (50), each entry `{ id, kind: "earn" | "spend", amountMinorUnits, descriptionKey, timestamp }` — `descriptionKey` is an i18n key (e.g. `"wallet.tx.activityReward"`, `"wallet.tx.savingsContribution"`, `"wallet.tx.savingsWithdrawal"`), never a pre-built string, matching the rest of the codebase's translation convention. Two new permanent, never-shrinking totals — `walletEarnedTotalMinorUnits`, `walletSpentTotalMinorUnits` — exist alongside the bounded log for a parent-facing "how much has my child earned in total" view that doesn't depend on the log's 50-entry window. Written by the same pure functions (`recordTransaction()`) that already update `walletBalanceMinorUnits`, through the existing `applyActivityCompletion()` / `contributeToGoal()` / `withdrawFromGoal()` call paths — not a second wallet, not a parallel ledger. Defensively validated on read in `use-local-progress.ts`'s `readFromStorage()` exactly like every other field (see "Versioning and migration strategy" below).
- **DONE, by decision rather than new code**: no separate "star" or "trophy" currency was introduced. Stars reuse the existing XP value (`moneyquest-star-award`'s `amount` is `xpAwarded`); badges and trophies are treated as the same data concept — one event, `moneyquest-badge-award` (`{badgeId}`), dispatched from `awardBadge()` only on a genuinely new award (detected by reference inequality, since a repeat award is a no-op that returns the same state object). Inventing a second, parallel "trophy" system was considered and rejected as exactly the kind of competing-wallet duplication this document warns against elsewhere.
- **Investing remains deliberately un-integrated with the wallet.** Investing Lab (`src/app/[locale]/play/investing-lab/page.tsx`) is a separate sandbox simulation that never reads or writes `walletBalanceMinorUnits`, `completeActivity`, `xpTotal`, or any reward field (confirmed by direct code read — zero references). This is the correct, existing design, not a gap: a child's real wallet balance should never be put genuinely at risk by a simulated investment. "Support investing" is satisfied by preserving this separation, not by merging the two.

**Contract for Work**: listen for `moneyquest-coin-award`, `moneyquest-star-award`, and `moneyquest-badge-award` — all three exist today, all three follow the identical `{detail: {...}}` shape described above. There is no `moneyquest-trophy-award` and none is planned; badges and trophies share the badge event. Read the transaction log and totals via `useLocalProgress().state.transactions` / `.walletEarnedTotalMinorUnits` / `.walletSpentTotalMinorUnits` — never derive a transaction history from the coin-award events, which are fire-and-forget for animation only and are not replayed on load.

## 9. Resume-state and last-activity tracking

**EXISTING (30 Nov 2026).** `LocalProgressState.lastActivity: { quest: Quest; activityId: string; timestamp: string } | null` (`src/lib/local-progress/state.ts`) is written from every one of the 4 launch Quests:
- **Money Quest and AI Quest** set it through the existing shared `completeActivity()` call every page already uses, via a new optional 5th argument: `completeActivity(activityId, wasCorrect, xpReward, coinRewardMinorUnits, { quest: "money" | "ai", ... })`. It updates on every visit — including an incorrect answer or a replay of an already-completed activity — because "where was this child last" is independent of reward-gating.
- **Entrepreneur Quest and Leadership Quest** have their own, separate completion state (`use-entrepreneur-quest.ts`, `use-leadership-quest.ts`) that never routed through `completeActivity()`. Their hooks now call a new standalone hook action, `recordLastActivity(quest, activityId)` (from `useLocalProgress()`), alongside their own existing completion calls (`completeStage`, `completeChallenge`, `completeRunActivity`, `completeProblem`, `completeAiLabActivity` for EQ; `completeMission`, `completeLabScenario` for LQ) — so one shared field still spans all 4 Quests without EQ/LQ's independent state modules needing any restructuring.
- **Real-Life Quests is deliberately excluded.** It is a separate, 5th product area, not one of the "4 Quests" the brief's resume-state requirement names, so its own `completeActivity()` calls do not set `lastActivity`.

**Contract for Work**: the "Welcome Back" screen reads `useLocalProgress().state.lastActivity` plus the existing `state.ageBand` and `state.earnedBadgeIds` — no new state hook needed. `lastActivity.quest` is the canonical `Quest` type from `src/types/database.types.ts` (§7), so a switch/lookup keyed on it needs no separate mapping. Only the single most-recent activity across all Quests is kept (not one per Quest) — a child who plays Money Quest then Leadership Quest resumes into Leadership Quest, by design, matching "what should this child see first when they come back" rather than "remember everything."

## 10. Localisation and accessibility

**EXISTING, mature, reuse exactly:**
- **Localisation**: `next-intl`, 9 locales (`src/i18n/config.ts`'s `FULLY_TRANSLATED_LOCALES`), `REGIONAL_LOCALES` mapping each to a BCP-47 tag for speech. New structured content follows the `curriculum.<id>` namespacing convention (§2); new flat strings go through the normal `t()` key convention. **Every new string must pass `validate-translations.ts` at 100% coverage before merge** — this is already enforced in CI, not optional.
- **Accessibility baseline**: `useAccessibilityPrefs()` (image size, reduced motion, high contrast, text size, focus mode), the `isExplorer`-driven larger-text/read-aloud treatment threaded through the game-engine mechanics, and `touch-min` sizing tokens for tap targets. `ReadAloudButton.tsx`'s pattern — **render nothing when `speechSynthesis` is unsupported, never a disabled/greyed-out button** — is the house style; the one place that violates this (`PageReadAloud.tsx`, the header speaker button) is a known, tracked defect (see `IMPLEMENTATION-TRACKER.md`), not a pattern to copy.

**Contract for Work**: never hardcode a currency symbol (use the existing `formatCurrency` + `currencyCode` convention) or a user-facing string outside `messages/*.json`. Any new disabled/unsupported-state UI should hide, not grey out, following `ReadAloudButton.tsx`, not `PageReadAloud.tsx`.

---

## Versioning and migration strategy

Every `LocalProgressState` change that adds a field follows the existing pattern already proven in `readFromStorage()` (`use-local-progress.ts`): merge onto `createDefaultState()`'s shape, validate/clamp every field defensively (type, range, enum membership), never trust raw `localStorage` content. A field that doesn't exist yet in an older saved blob gets its default — **no existing child loses progress on an upgrade**, because nothing is ever subtracted from the stored shape, only defensively added to.

For a structural change big enough to need real migration logic (e.g. §7's singleton-to-array business model), follow `band-scoped-storage.ts`'s existing migration pattern exactly: a pure (`localStorage`-free) `readXScopedSlice`/`toXScopedPayload` pair, unit-testable without a browser, that recognizes the old shape, attributes it correctly to the new shape (never silently discarding it), and writes the migrated form back. This is the same pattern that already fixed a real production bug (issue #86, Nov 2026) where flat shared state caused completion to leak across age bands — reuse it, don't re-derive it.

---

## Open items pending this document's own follow-up

- §8 (wallet transaction history + star/badge events) and §9 (resume-state tracking) shipped 30 Nov 2026 and are now EXISTING — see `IMPLEMENTATION-TRACKER.md`'s WAL/PER rows for evidence and acceptance criteria.
- §7's business-array schema (and LQ's "collaborative projects") remains **proposed, not yet implemented**, pending the product decisions noted there — `IMPLEMENTATION-TRACKER.md` tracks it as a discrete requirement ID.
- Family Cloud Sync (brief Phase 4) is deliberately **not** included as a contract here — it doesn't exist yet in any form (the privacy-first redesign removed all server-side sync infrastructure), and per the brief itself, needs its own privacy/cost assessment before any schema work starts.
