# Money Quest Education: Implementation Tracker

**Single source of truth for requirement status.** Every ID is defined in `docs/MASTER-DEVELOPMENT-PLAN.md`. Update this table in place as work lands — do not duplicate requirement text here, only status.

**Status values**: `DONE` (implemented and verified — evidence required), `PARTIAL` (some real progress; "Remaining" column says exactly what's left), `NOT_STARTED`, `CONFLICTING` (two implementations/decisions disagree), `RELEASE-BLOCKING` (a verified, live violation of a mandatory owner rule — must be resolved before the affected release, not just tracked as future work), `WITHDRAWN` (requirement dropped by the owner).
**Baseline this tracker was audited against**: `main` @ `634293eff851cff2178ebe291866ba4162178668`, 30 November 2026. Every row below reflects a real read of the current code or a live check, not an assumption — re-verify before trusting a row that's more than a few weeks old.

## Educational structure

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| STR-01 | DONE | Claude | `src/app/[locale]/{play,entrepreneur-quest,leadership-quest,ai-quest}` all exist and serve content | — |
| STR-02 | DONE | Claude | `src/types/database.types.ts:15` `AgeBand = "explorer" \| "builder" \| "strategist"` | — |
| STR-03 | DONE | Claude | 7 `worldId`s in `src/content/curriculum/structures.ts`; no leakage into other Quests, confirmed by grep | — |
| STR-04 | PARTIAL | Shared | Money Quest 3/3 bands genuine (STG-03); EQ/LQ/AI Quest Builder=Strategist core content identical (see STG-02) | Resolve STG-02 |
| STR-05 | DONE (logic) / naming debt | Claude | `isFourQuestCertificateReady()` (`src/lib/certificates/three-quest-eligibility.ts`) correctly requires all 4 Quests; wired into every real call site (`AdventureHud.tsx:92`, `AcademyCertificateReward.tsx:37`, `academy-certificate/page.tsx:33`). Audited (1 Dec 2026) against the Explorer restructuring in `EXPLORER-MONEY-ACTIVITY-REGISTER.md`/`EXPLORER-BUSINESS-SCENARIOS.md`/`EXPLORER-LEADERSHIP-PROJECTS.md`: confirmed, with a dedicated regression test (`scripts/test-certificate-eligibility-wallet-independence.ts`), that eligibility never reads wallet balance or Explorer business/project state — see `TECHNICAL-CONTRACTS.md` §6 for the full audit and migration strategy for future Explorer activities | Rename file/function/route away from "three"/"academy" (see PRODUCT-DECISIONS.md) |
| STR-06 | NOT_STARTED (as an enforced standard) | Work (content) | No doc or code reference found anywhere (`grep -rn "money is a tool\|not the purpose\|balanced decision"` = 0 hits) | Needs to become a named standard in `EDUCATIONAL-STANDARDS.md` with a real check, not just informal tone |

## Explorer

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| EXP-01 | PARTIAL | Work (content) | Money Quest: DONE, all 10/10 topics have a real interactive component. EQ: 2/18 stages + 1 visual. LQ: 6/12 missions get lighter-touch reduction (still dialogue-based). AI Quest: 2/5 missions get a real fork, still quiz-format not visual-simulation. | Majority of EQ/LQ/AI Quest content still text/typed-input or quiz-format for Explorer |
| EXP-02 | NOT_STARTED | Work (product) | No reference anywhere | Needs Work's/owner's own interpretation of specific interaction principles before any build starts — see PRODUCT-DECISIONS.md |
| EXP-03 | PARTIAL | Work (content) | Only `digital_money` topic is explicitly digital by name; no cash/digital classification field exists in the content schema | Needs a schema field + a real audit of each topic's split, not just a content read |
| EXP-04 | PARTIAL | Claude (schema, DONE) + ChatGPT (scenarios) + Work (content/UI) | Approved product decision: FIVE persistent, customisable Explorer businesses, now aligned to the owner-approved shop identities (Lemonade stand, Bakery/cake shop, Flower shop, Bracelet-making shop, Fruit and vegetable shop — `EXPLORER-BUSINESS-SCENARIOS.md`). `EntrepreneurQuestState.business` (the existing singleton curriculum) is deliberately left untouched; the parallel `src/lib/entrepreneur-quest/businesses.ts` + `use-explorer-businesses.ts` provide the 5 shop categories (with a safe, tested legacy migration from the earlier placeholder keys), one independently-persistent business per category, persistent visual customisation (colorway/decorations/shop configuration/product design), products/inventory/material costs/pricing, sales/revenue/expenses/profit, real wallet integration (spend on materials/reinvestment, earn on sales, atomic on insufficient funds), duplicate-transaction protection on rapid double-tap (`actionId`/`recentActionIds`), zero-wallet-deadlock prevention (`previewMaterialCost`/`previewSaleRevenue` free-practice helpers, `isBusinessStuck` read-only detector), reinvestment, level progression (confirmed never certificate-relevant), resume-state, and defensively-migrated storage. Unit-tested in `scripts/test-entrepreneur-businesses.ts` and `scripts/test-certificate-eligibility-wallet-independence.ts`. See `TECHNICAL-CONTRACTS.md` §7 | Infrastructure DONE. Remaining: ChatGPT's educational business-scenario content per shop/band, and Work's visual experience — neither needs a further schema change |
| EXP-05 | PARTIAL | Claude (schema, DONE) + Work (content) | Roles/emotions/conflict-resolution: DONE (team-conflict, motivation-problem missions) and now backed by reusable, typed infrastructure contracts, not just mission content — `TeammateState` (emotionId/difficultyId/assistanceGiven) per teammate-held role, and `ProjectDecision.kind`/`involvedRoleIds` covering conflict-resolution/recovery/assistance moments generically. Animated avatars: component exists (`AdventureAvatar`'s `animated` prop) but never used in LQ. "Collaborative" (simulated, not real multi-child — no multiplayer infra exists or was added, by design — see `TECHNICAL-CONTRACTS.md` §7): the persistence foundation now supports MULTIPLE independently-preserved projects (`src/lib/leadership-quest/collaborative-projects.ts` + `use-collaborative-projects.ts` — configurable roles with virtual teammates, resources, a bounded decisions/consequences log, progress tracking, resume-state, defensively-migrated storage, with a safe migration from the earlier single-project shape), replacing the earlier one-active-project-at-a-time limitation; starting or switching projects never erases another project's progress. Unit-tested in `scripts/test-leadership-collaborative-projects.ts` | Wire `AdventureAvatar animated` into LQ. Collaborative-project infrastructure DONE; remaining is ChatGPT's scenario content and Work's visual experience (teammate emotion/difficulty rendering included) |
| EXP-06 | PARTIAL | Work (content) | Concept coverage (patterns, instructions, mistake-correction) exists across the 5 Challenge missions, delivered as quiz/MC, not visual simulation | Format gap, not topic gap |
| EXP-07 | DONE (baseline) | Claude | `isExplorer`-driven larger text/read-aloud through game-engine mechanics, `touch-min` tokens, site-wide Read Aloud across 9 languages — confirmed working | Baseline exists; just needs applying to whatever new content EXP-01/04/05/06 add |
| EXP-08 | **RELEASE-BLOCKING — mandatory writing currently blocks Explorer progression** | Claude (flag) + ChatGPT (alternate scenario) + Work (UI) | `OWNER-LEARNING-RULES.md`: "Reading, writing and speaking must never be prerequisites for progress" (Explorer). Verified by direct code read: `src/app/[locale]/entrepreneur-quest/build/page.tsx`'s `ReflectTextStage` renders a required `<input>`/`<textarea>` for 3 of EQ's 18 stages (`find-a-problem`, `create-an-idea`, `name-your-business`) with **no `isExplorer` branch anywhere around it** — its own "Save and continue" button is `disabled={!value.trim()}`, so a 6-8-year-old literally cannot progress past these stages without typing real text. The hub page (`entrepreneur-quest/page.tsx`) links to `/entrepreneur-quest/build` for every band, unconditionally — Explorer children reach this page today in production. This is the single most severe finding of the 1 Dec 2026 educational-rules audit (brief §6) | Needs ChatGPT's alternate, non-text Explorer interaction for these 3 stages (e.g. picture/symbol selection instead of free-text) and Work's implementation of it; Claude's part is this flag plus, once a replacement exists, wiring an `isExplorer` branch the same way every other EQ stage already does (see the `isExplorer={progressState.ageBand === "explorer"}` pattern used elsewhere on the same page) — not something to silently skip or auto-fill, since that would change what stage completion means |
| EXP-09 | **RELEASE-BLOCKING — comics on the wrong age band** | Claude (flag) + Work (content rebuild) | `OWNER-LEARNING-RULES.md`: Explorer "No traditional written lessons, mandatory comics or separate theoretical quizzes"; Builder "All lessons across all four Quests must use animated comics." Verified: `ExplorerComicLesson`/`hasExplorerComic` (`src/content/explorer-comic-topics.ts`) gate ALL 10 Explorer money topics to a comic-strip lesson — directly conflicting with the new Explorer rule — while there is no equivalent comic component wired to Builder at all (`grep` for a Builder-comic component returns nothing), despite the new rule requiring every Builder lesson, across all 4 Quests, to be one. PR #162 has begun correcting this for exactly one topic (`digital_money`, replaced with the practical `CrystalShop` payment simulation instead of its comic) — 9 of 10 Explorer topics still show a comic | Work audits and adapts/rebuilds the existing comic content for Builder (age-appropriate dialogue/narration, per `OWNER-LEARNING-RULES.md`), and replaces the remaining 9 Explorer comic topics with learn-by-doing activities (same direction as PR #162's `digital_money` fix). Not a Claude implementation task — flagged per the brief's "architecture-level audit, not a UI rewrite" scope |
| EXP-10 | PARTIAL (dormant code, not a live violation today) | Work (content decision) | `OWNER-LEARNING-RULES.md`: "Avoid repetitive picture-choice quizzes masquerading as activities." `ExplorerPaymentChoice` (`src/components/explorer/ExplorerPaymentChoice.tsx`), rendered via `MoneyExamples`'s `explorer` prop, is exactly this pattern (a 3-button multiple-choice quiz) — but verified by grepping every call site that `explorer={true}` is never actually passed anywhere in the live app today (`play/world/[worldId]/page.tsx` explicitly excludes Explorer with `ageBand !== "explorer"`; `LessonPlayer.tsx`'s own `<MoneyExamples />` call passes no `explorer` prop at all, defaulting to `false`), so this branch is currently unreachable, not a live violation. Separately noted but not fully traced this pass: where `LessonPlayer.tsx`'s "examples" section IS shown, Explorer children fall through to the exact same plain-text two-button quiz as older bands (no symbols, no Explorer treatment), since `explorer={isExplorer}` isn't threaded through there either | If `MoneyExamples`'s Explorer branch is ever wired up, reconsider it against the anti-repetitive-quiz rule first rather than assuming it's already Explorer-safe; separately, trace whether `LessonPlayer.tsx`'s "examples" section is reachable by Explorer today and thread `explorer={isExplorer}` through if so |

## Builder

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| BLD-01 | NOT_STARTED | Work (content) | No comic-to-interactive-story adaptation pipeline exists; Builder currently gets identical content to Strategist, not an adapted comic | No starting implementation to build from — net-new |

## Strategist

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| STG-01 | PARTIAL | Work (content) | Real, Strategist-exclusive foundation exists: EQ's Run Your Business + Rescue & Grow + AI Business Lab, LQ's 5 Uh-oh events, correctly `BandGate`-gated | Not yet assessed for "realistic simulation" fidelity (e.g. negotiation as a modeled mechanic vs. multiple-choice proxy) |
| STG-02 | NOT_STARTED | Work (content) + Claude (schema) | PR #157's headline finding, still open; no commit since 28 Nov addresses it. Confirmed again this pass: EQ's 18 stages/Simulator/Challenges, LQ's 12 missions, AI Quest's 3 non-Explorer missions are all Builder=Strategist identical (AI Quest: numeric-constants-only difference) | The single largest remediation item in this whole plan — see `docs/audits/age-differentiation-audit-2026-11-28.md` (PR #157) for the full per-activity breakdown and a P0–P3 remediation plan already written |
| STG-03 | DONE | Claude | Re-confirmed: all 10 Money Quest topics remain substantively different per band, live-verified in browser (PR #157) | — |

## Modern educational relevance

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| MOD-01 | PARTIAL | Work (content) | Present as real content: fees, interest, credit, inflation, inclusion. Present superficially: subscriptions (shop copy only), careers (biography mentions only), sustainability (1 mention). **Completely absent**: fraud, cyberbullying, deepfakes, AI hallucinations, recommendation algorithms, automation, online businesses, digital products, responsible marketing, online collaboration. The "never real transactions" constraint holds — Stripe is confined to `src/app/api/shop/**`/`src/lib/commerce/*`, zero references inside `src/lib/local-progress` | 10 of ~20 named topics need real content built from scratch |

## Cinematic experience

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| CIN-01 | PARTIAL | Work | `AdventureAvatar`'s `animated` prop is real and used in 2/6 call sites (celebration, avatar picker); portal videos/four-Quest identities exist per `docs/cinematic-universe-implementation.md` and PR #134 | Avatars aren't persistently animated everywhere; confirm this matches intent rather than treating it as a gap automatically |
| CIN-02 | DONE | Claude | No legacy mascot/host/narrator character found anywhere; `GuidePanel.tsx` is an instructions panel showing the *child's own* avatar, not a separate character — nothing to remove | — |
| CIN-03 | NOT_STARTED | Work | Zero `ageBand`/`isExplorer` reference in `CinematicScene.tsx` or `CinematicWorldHero.tsx` — every band gets an identical cinematic treatment | Net-new |

## Navigation

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| NAV-01 | DONE | Claude | `NavMenu.tsx` is the single hamburger drawer, mounted once in root layout; duplicated in-page top-nav controls already removed (commit `4cc48a7`) | — |
| NAV-02 | NOT_STARTED | Work (UI) | No persistent bottom-nav component exists anywhere in the codebase today (confirmed: no `fixed bottom-0`/`sticky bottom-0`/"BottomNav" match) | See NAV-04/05 — this is net-new UI, not a redesign of an existing bar |
| NAV-03 | DONE | Claude | Single global `state.ageBand`, live-reactive via `moneyquest-progress` event, shared across all routes | — |
| NAV-04 | NOT_STARTED | Work (UI) | No bottom bar exists to have a clipping bug — the brief's wording implies "redesign a broken existing bar," which isn't the current reality | Build it correctly the first time rather than "redesign" |
| NAV-05 | NOT_STARTED | Work (UI) | Same — no bottom nav exists to show these yet | Depends on NAV-02 |
| NAV-06 | PARTIAL | Work (UI) | Homepage footer links "For Parents" + Privacy + Contact; no Teacher Hub link anywhere (none exists — see ADU-02) | Add link once ADU-02 exists |

## Personalisation

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| PER-01 | PARTIAL | Claude (data, DONE) + Work (UI) | `LocalProgressState.lastActivityByBand` now exists, keyed PER age band (fixed after a verification pass caught the first version using one global field — see `TECHNICAL-CONTRACTS.md` §9), read via `getLastActivity(state)`/`useLocalProgress().lastActivity`. Written from all 4 Quests on BOTH completion (Money/AI Quest via `completeActivity()`'s `quest` option, EQ/LQ via `recordLastActivity()`) AND on simply viewing an unfinished activity (every Quest's hub/activity page now calls `recordLastActivity()` on mount). A legacy single-field save migrates safely. Unit-tested in `scripts/test-local-progress-state.ts` (per-band independence) and `scripts/test-local-progress-migration.ts` (legacy-save migration). | Data layer DONE; the "Welcome Back" screen itself is Work's (explicitly out of scope for this pass) |

## Rewards

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| RWD-01 | PARTIAL | Work (UI) | Coin animation exists (`CoinRewardEffect.tsx`, triggered by `moneyquest-coin-award`, respects reduced motion); no "spend" animation moving coins *out* | Spend-direction animation not found |
| RWD-02 | PARTIAL | Work (UI) + Claude (event, DONE) | `moneyquest-star-award` (`{amount}`, driven by XP gained) now dispatches from `completeActivity()` — see `TECHNICAL-CONTRACTS.md` §8. No star animation component exists yet | Event DONE; animation UI is Work's |
| RWD-03 | PARTIAL | Work (UI) + Claude (event, DONE) | `moneyquest-badge-award` (`{badgeId}`) now dispatches from `awardBadge()`, only on a genuinely new award. By decision, no separate trophy event was added — badges and trophies share this one event (see `TECHNICAL-CONTRACTS.md` §8). No badge/trophy animation component exists yet | Event DONE; animation UI is Work's |
| RWD-04 | CONFLICTING | Work (content) | "Personal Best" and "Creative Thinker": **zero hits anywhere in the repo** — don't currently exist despite "preserve" implying they do. "Problem Solver" exists as two *separate* quest-specific badge IDs (`eq-problem-solver`, `lq-problem-solver`), not one unified achievement | Needs a product decision: were Personal Best/Creative Thinker removed at some point, or never built? See PRODUCT-DECISIONS.md |
| RWD-05 | DONE | Claude | No streak/absence-penalty mechanic exists in the current local-only architecture (confirmed: 0 hits for "streak" in `src/lib`/`src/components`); `completeActivity()`'s state write is unconditional, the animation event dispatch is separate and conditional — persistence never depends on animation | `docs/gamification-ethics.md` describes the *old* Supabase architecture — needs a rewrite to describe the current one, see PRODUCT-DECISIONS.md |

## Magical Feedback System

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| FBK-01 | PARTIAL | Work (UI) | No golden-star/celebration-overlay/claim-your-coins component found anywhere — visual system is net-new. `reducedMotion` and `focusMode` both exist and are correctly wired (`useAccessibilityPrefs()`, consumed by `CoinRewardEffect`/`AdventureAvatar`) | Visual system to build; accessibility prefs to reuse, not rebuild |

## Adult ecosystem

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| ADU-01 | PARTIAL | Work (UI) + Claude (data) | Pieces scattered across `parent-info` (FAQ only), `parents/resources` (SEND/recommendations), `parents/shop` (PDF purchases); no dashboard, no portfolio, no backup/restore UI, no single entry point | Consolidate into one Hub; dashboard needs to read `useLocalProgress()` |
| ADU-02 | NOT_STARTED | Work | Confirmed: zero "teacher" route anywhere | Net-new |
| ADU-03 | NOT_STARTED | Work | Confirmed: zero "school" reference anywhere | Net-new, phased per the brief's own wording |
| ADU-04 | N/A pending | — | Neither ADU-02 nor FCS exists yet — nothing to separate | Revisit once either exists |

## Family Cloud Sync

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| FCS-01 – FCS-06 | NOT_STARTED, by explicit prior design | Claude (architecture) | `docs/data-flow-inventory-pre-redesign.md` documents the privacy-first migration that removed ALL server-side sync (Supabase wallet/progress/goals tables) in favour of `localStorage`-only. Zero sync/cloud code remains anywhere in `src/`. | Starts from zero. Needs its own privacy/cost assessment **before** any schema work — see Phase 4 of the Master Plan and PRODUCT-DECISIONS.md. Not started in this pass, per the brief's own explicit "do not activate... before the owner approves" instruction |

## Virtual wallet and reward infrastructure

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| WAL-01 | DONE | Claude | `walletBalanceMinorUnits` field, persists via `localStorage`, survives reload | — |
| WAL-02 | DONE | Claude | `walletEarnedTotalMinorUnits`/`walletSpentTotalMinorUnits` added to `LocalProgressState` (`src/lib/local-progress/state.ts`) — permanent, never-shrink totals, separate from the bounded transaction log. Unit-tested in `scripts/test-local-progress-state.ts` | — |
| WAL-03 | DONE | Claude | `transactions: WalletTransaction[]` added, most-recent-first, capped at `MAX_TRANSACTION_HISTORY` (50). Written by `recordTransaction()` from `applyActivityCompletion()`/`contributeToGoal()`/`withdrawFromGoal()`. Defensively validated on read in `use-local-progress.ts`. See `TECHNICAL-CONTRACTS.md` §8 | — |
| WAL-04 | DONE | Claude | Each transaction gets a unique `id` (`tx-<timestamp>-<random>`) | — |
| WAL-05 | DONE | Claude | `applyActivityCompletion()` checks `wasFirstCompletion` before awarding anything — replaying a completed activity is a guaranteed no-op, verified by reading the function body, and now also logs no duplicate transaction (unit-tested) | — |
| WAL-06 | DONE | Claude | Confirmed by direct code read: `play/investing-lab/page.tsx` has zero references to `walletBalanceMinorUnits`/`completeActivity`/`xpTotal`/`coinReward` — it is a deliberately separate sandbox simulation, same pattern as EQ's business cash (WAL-10). Spending/earning via `contributeToGoal`/`withdrawFromGoal` now also logs transactions (WAL-03) | Confirmed as correct existing design, not a gap — "support investing" is satisfied by preserving this separation |
| WAL-07 | DONE | Claude | `WalletTransaction.descriptionKey` is an i18n key (`"wallet.tx.activityReward"`, `"wallet.tx.savingsContribution"`, `"wallet.tx.savingsWithdrawal"`), never a pre-built string, matching the rest of the codebase's translation convention | — |
| WAL-08 | DONE | Claude | `moneyquest-coin-award` (unchanged), plus new `moneyquest-star-award` (`{amount}`) and `moneyquest-badge-award` (`{badgeId}`) events. By decision, no separate trophy event — badges/trophies share the badge event (see `TECHNICAL-CONTRACTS.md` §8) | — |
| WAL-09 | DONE | Claude | `isFourQuestCertificateReady()` correctly requires all 4 Quests, same band — see STR-05 | — |
| WAL-10 | DONE | Claude | Exactly one reward wallet app-wide; EQ's own `cashMinorUnits`/`revenueMinorUnits` is a clearly separate business-simulation sandbox, never read from or written to the main wallet | — |
| WAL-11 | DONE | Claude | State write happens first, unconditionally; the animation-trigger event is separate and conditional | — |

## Educational agents

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| AGT-01 | DONE (naming variance) | Claude | All 9 named roles exist in `governance/agent-registry.json`'s 39-entry roster by exact or clear functional match; "SEO and Growth" maps to a 4-agent cluster rather than one role; **no agent named exactly "Quality Assurance"** (functionally covered by `quality-improvement.yml`/`website-quality.yml`) | Decide whether a dedicated "Quality Assurance" role name is needed or the functional coverage is sufficient — PRODUCT-DECISIONS.md |
| AGT-02 | DONE | Claude | `scripts/specialist_agents.py` confirmed to run real regex/file-existence checks against actual source, not canned findings | — |
| AGT-03 | PARTIAL | Claude | Age differentiation has a real audit (PR #157); accessibility has `docs/accessibility-audit.md` + axe CI; real-world-relevance/educational-feedback/localisation exist only as scattered informal doc coverage | Needs one integrated standard doc — see `EDUCATIONAL-STANDARDS.md` |
| AGT-04 | DONE | Claude | Zero paid-API calls anywhere in the specialist/agent fleet (confirmed: only 2 scripts make any HTTP call at all, both to `api.github.com`) | — |
| AGT-05 | DONE (policy) | Claude | Standing policy in `docs/agent-coordination.md`, followed in practice throughout this session | — |
| AGT-06 | DONE | Claude | PR #133 merged and untouched since (`merged_at` == `updated_at`) | — |

## AI Lesson Assistant

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| AST-01 | DONE | Claude | One assistant implementation exists; no competing system found | — |
| AST-02 | DONE | Claude | All 8 sub-items confirmed in code: `dailyLimit = 10` (`budget.ts:5`), £5 cap + £4 warning (`docs/lesson-assistant.md`), no transcript storage, fail-closed on Redis unavailability, 9-language context, age-specific guidance, shared Listen infra, PII filtering | — |
| AST-03 | **NOT CONFIRMED** | Owner / ChatGPT Work | No evidence anywhere of actual OpenAI ZDR approval for the specific project/endpoint — the existing docs correctly state this as outstanding, not resolved | This is a hard gate on AST-04 — do not treat as done without real evidence |
| AST-04 | DONE (held correctly) | Claude | Live production check right now: `curl https://moneyquesteducation.com/api/lesson-assistant` → `{"ready":false}` | Stays disabled until AST-03 and the other handover items (`docs/assistant-launch-handover-2026-11-26.md`) resolve |

## Automated quality assurance

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| QA-01 | PARTIAL | Claude | `entrepreneur-quest-age-bands.spec.ts`/`leadership-quest-age-bands.spec.ts` exist but only assert Explorer-vs-the-rest, never Builder≠Strategist (confirmed in PR #157) | Extend once STG-02 ships |
| QA-02 | DONE | Claude | `multilingual_curriculum_coverage.py` + per-locale CI checks | — |
| QA-03 | PARTIAL | Claude | `scripts/test-local-progress-migration.ts` now exists for `use-local-progress.ts`'s own storage shape (3 representative real profiles, incl. a deliberately corrupted one — caught a real migration bug before it shipped). `band-scoped-storage.ts`'s own migration pattern (used by EQ/LQ's separate state) still has no equivalent dedicated fixture test | Worth the same fixture-test treatment for `band-scoped-storage.ts` |
| QA-04 | DONE | Claude | WAL-03's transaction history now exists; `scripts/test-local-progress-state.ts` asserts earn/spend logging, the `MAX_TRANSACTION_HISTORY` cap, and that replaying an already-completed activity logs zero duplicate transactions | — |
| QA-05 | DONE | Claude | `scripts/test-local-progress-state.ts` has an explicit duplicate-completion regression test: a replay of an already-completed activity awards no XP/coins, doesn't duplicate the `completedActivityIds` entry, and (new) logs no duplicate transaction | — |
| QA-06 | DONE | Claude | PER-01's `lastActivityByBand` field now exists; `scripts/test-local-progress-state.ts` asserts it's set correctly (including on an incorrect answer), left untouched when no `quest` is given, that `recordLastActivity()` overwrites correctly for EQ/LQ, AND that switching the active age band never overwrites another band's own resume point. `scripts/test-local-progress-migration.ts` separately proves 3 representative real player profiles (pre-feature, pre-per-band-fix, and corrupted data) all load safely with no progress lost | — |
| QA-07 | DONE | Claude | `isFourQuestCertificateReady()` logic correct and live-wired (STR-05/WAL-09) | — |
| QA-08 | DONE | Claude | `website-quality.yml`'s "Generate and inspect all 27 certificate PDFs" step runs `scripts/test-academy-certificates.ts`, a real generate-and-inspect check | — |
| QA-09 | PARTIAL | Claude | `accessibility-offline.spec.ts` exists; scope not independently re-verified against the full "offline behaviour" requirement in this pass | Re-verify scope |
| QA-10 | N/A | — | No cloud sync exists yet (FCS) | Ships once FCS exists |
| QA-11 | DONE | Claude | Broad existing Playwright suite (~1,300 tests) with axe checks across `wcag2a`/`wcag2aa`/`wcag21aa` | — |
| QA-12 | PARTIAL | Claude | Mobile-viewport Playwright coverage exists broadly; no dedicated bottom-nav test can exist yet since NAV-02 isn't built | Ships with NAV-02 |
| QA-13 | DONE | Claude | Full CI suite runs on every PR; this session's own work (PRs #152–#156) repeatedly caught and fixed real regressions via this suite | — |
| QA-14 | DONE (integrated into PR #162) | Claude | PR #162's own body flagged `e2e/journeys/complete-age-paths.spec.ts` and `e2e/journeys/explorer-mobile-audit.spec.ts` as still targeting the retired `digital_money` picture-choice quiz. Checked out that branch into an isolated worktree and drove the real running `CrystalShop` component with Playwright/Chromium (not just read): fixed both tests' interaction + completion assertions, added 2 new regression tests (insufficient-funds recovery; reward idempotency across reload + a full replay), verified all 4 green against the live component. Posted as a PR #162 coordination comment first, then — once authorized — rebased onto Work's latest commit, re-verified against the live component again, and pushed directly to PR #162's branch (commit `a352688`, 1 Dec 2026); confirmed still an ancestor after Work's own next push | Same pass found unrelated pre-existing drift in the SAME two files from PR #162's own later `money_basics`/`saving` interaction changes — flagged in the PR #162 comment, not fixed (out of this task's `digital_money` scope, and in Work's UI/interaction-design domain) |
| QA-15 | **DONE — resolved on branch `ci/capacity-sharding-20261202`, pending PR review** | Claude | Two independent root causes found (not just "raise the timeout again"): **(1)** the apt-dependency cache for Playwright's `--with-deps` system packages had NEVER once hit, across every run sampled (6+, 100% reproduction) — the one `chown -R /var/cache/apt/archives` ran once, before any `apt-get install`, but apt-get itself recreates `partial/` as root:root on every call, so the save step's `tar` always failed with `Permission denied` and silently no-opped (`##[warning]Cache save failed.`), leaving every run fully exposed to live apt-mirror speed (observed install-step variance: 21s–1236s across 5 runs). Fixed with a second `chown` immediately before the save step. **(2)** the "Chromium journeys" step itself (1298 tests, `--workers=2`) had no real margin: 18.8–22.4 minutes observed against a 26–28 minute budget — exactly what caused PR #175's two real timeouts (0 individual test failures either time, purely out of time). Fixed by splitting it across 3 parallel jobs via Playwright's native `--shard` flag (free GitHub Actions compute on this public repo, no new recurring cost) instead of raising the timeout a third time. **Verified with 3 real `workflow_dispatch` (broad-profile) runs on the new 4-job workflow** (`schedule-gate` → `website` + 3× `chromium-shard` in parallel → `report`): run 1 (46847012108) failed fast — all 3 shards hit `ModuleNotFoundError: No module named 'reportlab'` (the shard job's setup step had omitted a pip install the original single job had) — fixed. Run 2 (46849893562) — all 3 shards + `website` passed, but `report` correctly failed loud (`3/3 expected shard report(s) are missing`) because `actions/upload-artifact`'s least-common-ancestor path-stripping meant the merge step was looking in the wrong place — fixed. **Run 3 (46852360017) — fully green.** Confirmed apt-cache now hits on all 3 shards (`Cache hit for: apt-playwright-deps-...`); "Install Chromium and WebKit" dropped from 17–20 minutes (cold, pre-fix) to **38.6 seconds** (warm, post-fix). Shard test counts: shard 1 — 439 tests, 419 passed/20 skipped (7.8m); shard 2 — 461 tests, 449 passed/12 skipped (6.9m); shard 3 — 414 tests, 394 passed/20 skipped (5.3m); merged total **1262 passed, 0 failed, 52 skipped, 0 flaky** — matches the per-shard sum exactly, confirming no test was dropped or double-counted by the merge. All 14 workflow stages reported `success` (`package` correctly `skipped` — essential-profile-only, this was a broad run). Combined with `safari`/`tablet`: **1573 passed, 0 failed, 62 skipped** overall; the 10 "findings" in the final report are the normal broad-profile Lighthouse/content-audit findings category, unrelated to this CI-capacity fix and present independent of it. Per-shard margin now ~2.6–3.8x (vs the ~1.2x the unsharded step had left), with real headroom for the Explorer/Builder/Strategist expansion ahead. New `scripts/website-audit/merge-shard-reports.mjs` (+ `scripts/test-merge-shard-reports.ts`) merges the 3 shard JSON reports into the exact shape `report.mjs` already expected — zero changes to `report.mjs` itself. `fail-fast: false` on the shard matrix and a hard failure on any missing shard report mean a failure in one shard cannot be hidden by the others succeeding (confirmed directly: run 2's `report` job demonstrated exactly this safety net firing for real, on a genuine missing-artifact condition) | Open PR for review; no merge without owner authorization (per task instructions) |

## Additional requirements

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| MIS-01 | DONE | Claude | `src/app/[locale]/{library,museum,quiet-corner}` all exist and serve content | — |
| MIS-02 | PARTIAL | Work (product) | All 4 features located (Brain Lab + Emotion Lab + Future Skills share `src/content/learning-labs.ts`; Money Personality is standalone). Real overlap found: Emotion Lab's relationship/conflict tasks vs. LQ's team-conflict missions; Future Skills' leadership/entrepreneurship/AI-literacy tasks vs. each Quest's own core teaching | Needs a product decision — keep as "quick-practice" drills or consolidate — see PRODUCT-DECISIONS.md |
| MIS-03 | NOT_STARTED | Work (content) | `family-original-books.ts` holds only Money Quest's own original books; no third-party real-book recommendation feature exists anywhere | Net-new |
| MIS-04 | PARTIAL / count discrepancy | Work (content) | Shop: real Stripe checkout confirmed (`ShopCheckout.tsx`). Worksheets: **21 per language** found (`public/worksheets/<locale>/01–21`), not 60 as the brief states — a 39-worksheet gap against the stated figure, or a stale planning number; needs reconciling. Journal: the existing printable PDF product documented across `docs/journal-*.md` | See PRODUCT-DECISIONS.md for the worksheet-count reconciliation |
| MIS-05 | NOT_STARTED | Claude (data) + Work (UI) | No "free play" concept anywhere; every activity counts toward certificate progress today | Needs a data-layer flag + UI distinction |
| MIS-06 | DONE | Claude | `FULLY_TRANSLATED_LOCALES` (9 locales) + `currencyCode` validation confirmed | — |
| MIS-07 | **CONFLICTING — live production regression** | Claude | `src/components/AcademyCertificateReward.tsx:44` renders user-visible `"Money Quest Academy · {band}"` text on the AI Quest, Leadership Quest and Money Quest (`/play`) pages, to any family that has actually earned a certificate. The certificate PDF itself (`src/lib/certificates/pdf.ts`) and `messages/en.json` were already confirmed clean. Route is still `/academy-certificate`; CI script is `scripts/test-academy-certificates.ts` | **Fixed in this pass** — see the small follow-up PR noted in `RELEASE-CHECKLIST.md`; route/script renaming deferred as a separate, larger change (needs a redirect to avoid breaking shared certificate links) |
| MIS-08 | DONE | Claude | `pdf.ts`'s `fitLines()` already does per-line, per-language width-checked dynamic font-sizing with a regression test covering a known edge case (Dutch "Verantwoordelijkheid") | — |
| MIS-09 | DONE | Claude | Same CI step as QA-08 | — |
| MIS-10 | DONE | Claude | Not touched by this plan's own work; confirmed intact | — |
| MIS-11 | SEQUENCING | — | Existing SEO work (PR #146, `docs/seo-strategy.md`) is solid; brief explicitly defers further SEO work, not a current ask | No action due now |
| MIS-12 | SEQUENCING, correctly followed | Claude | No mobile-app code/config/plan found anywhere | No action due now |
