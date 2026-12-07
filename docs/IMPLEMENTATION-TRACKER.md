# Money Quest Education: Implementation Tracker

**Single source of truth for requirement status.** Every ID is defined in `docs/MASTER-DEVELOPMENT-PLAN.md`. Update this table in place as work lands — do not duplicate requirement text here, only status.

**Status values**: `DONE` (implemented and verified — evidence required), `PARTIAL` (some real progress; "Remaining" column says exactly what's left), `NOT_STARTED`, `CONFLICTING` (two implementations/decisions disagree), `WITHDRAWN` (requirement dropped by the owner).
**Baseline this tracker was audited against**: `main` @ `634293eff851cff2178ebe291866ba4162178668`, 30 November 2026. Every row below reflects a real read of the current code or a live check, not an assumption — re-verify before trusting a row that's more than a few weeks old.

**Educational acceptance alignment (5 December 2026):** The historical implementation evidence below remains dated to its stated baseline; this documentation pass does not certify current code. The latest owner rules and Master Plan govern acceptance. See `OWNER-LEARNING-RULES.md`, `INCLUSIVE-LEARNING-STANDARD.md`, `COMPETENCY-MATRIX.md` and `EXPLORER-MONEY-ACTIVITY-REGISTER.md`. Adventure Passport competency mapping remains proposed until stable activity IDs and changed-context evidence are verified; no new certificate conditions. Work supplies candidate browser evidence, Claude supplies state/regression evidence, educational coordination independently reviews it. Existing INC-10 claim register remains authoritative. No implementation status promoted by this pass.

## Educational structure

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| STR-01 | DONE | Claude | `src/app/[locale]/{play,entrepreneur-quest,leadership-quest,ai-quest}` all exist and serve content | — |
| STR-02 | DONE | Claude | `src/types/database.types.ts:15` `AgeBand = "explorer" \| "builder" \| "strategist"` | — |
| STR-03 | DONE | Claude | 7 `worldId`s in `src/content/curriculum/structures.ts`; no leakage into other Quests, confirmed by grep | — |
| STR-04 | PARTIAL | Shared | Money Quest 3/3 bands genuine (STG-03); EQ/LQ/AI Quest Builder=Strategist core content identical (see STG-02) | Resolve STG-02 |
| STR-05 | DONE (logic) / naming debt | Claude | `isFourQuestCertificateReady()` (`src/lib/certificates/three-quest-eligibility.ts`) correctly requires all 4 Quests; wired into every real call site (`AdventureHud.tsx:92`, `AcademyCertificateReward.tsx:37`, `academy-certificate/page.tsx:33`) | Rename file/function/route away from "three"/"academy" (see PRODUCT-DECISIONS.md) |
| STR-06 | NOT_STARTED (as an enforced standard) | Work (content) | No doc or code reference found anywhere (`grep -rn "money is a tool\|not the purpose\|balanced decision"` = 0 hits) | Needs to become a named standard in `EDUCATIONAL-STANDARDS.md` with a real check, not just informal tone |

## Explorer

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| EXP-01 | PARTIAL | Work (content) | Money Quest: DONE, all 10/10 topics have a real interactive component. EQ: 2/18 stages + 1 visual. LQ: 6/12 missions get lighter-touch reduction (still dialogue-based). AI Quest: 2/5 missions get a real fork, still quiz-format not visual-simulation. | Audit all four quests plus Labs, Agency, mini-games, simulations, challenges and extras against OWNER-LEARNING-RULES.md; practical interaction, no compulsory literacy or speech. Require activity IDs and candidate browser evidence; baseline topic coverage is not acceptance. |
| EXP-02 | NOT_STARTED | Work (product) | No reference anywhere | Owner interaction rules now documented in OWNER-LEARNING-RULES.md and EXPLORER-MONEY-ACTIVITY-REGISTER.md. Verify actual varied mechanics, audio/visual alternatives, tap alternatives and retry across every Explorer entry point. |
| EXP-03 | PARTIAL | Work (content) | Only `digital_money` topic is explicitly digital by name; no cash/digital classification field exists in the content schema | Needs a schema field + a real audit of each topic's split, not just a content read |
| EXP-04 | NOT_STARTED | Claude (schema) + Work (content) | `EntrepreneurQuestState.business` is a singleton object, not an array — confirmed by reading `src/lib/entrepreneur-quest/state.ts` | Real architecture change — see `TECHNICAL-CONTRACTS.md` §7 |
| EXP-05 | PARTIAL | Work (content) | Roles/emotions/conflict-resolution: DONE (team-conflict, motivation-problem missions). Animated avatars: component exists (`AdventureAvatar`'s `animated` prop) but never used in LQ. "Collaborative" (real multi-child): NOT_STARTED, no multiplayer infra anywhere | Approved collaboration means animated virtual teammates and persistent projects, not multiplayer. Verify roles, emotions, shared resources, conflict, consequences and resume in browser; recheck current implementation before changing status. |
| EXP-06 | PARTIAL | Work (content) | Concept coverage (patterns, instructions, mistake-correction) exists across the 5 Challenge missions, delivered as quiz/MC, not visual simulation | Format gap, not topic gap |
| EXP-07 | DONE (baseline) | Claude | `isExplorer`-driven larger text/read-aloud through game-engine mechanics, `touch-min` tokens, site-wide Read Aloud across 9 languages — confirmed working | Baseline accessibility only. Verify muted visual instruction, no compulsory reading/writing/typing/speech, reduced motion and alternative input for every activity; see INC-08 in INCLUSIVE-LEARNING-STANDARD.md. |

## Builder

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| BLD-01 | NOT_STARTED | Work (content) | No comic-to-interactive-story adaptation pipeline exists; Builder currently gets identical content to Strategist, not an adapted comic | All Builder lessons must be cinematic animated comics; Labs, Agency, projects, simulations and games stay interactive. Audit lesson inventory across four quests, nine locales and mobile; verify animation alternatives and separate practical transfer. |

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
| PER-01 | NOT_STARTED | Claude (data) + Work (UI) | No returning-visitor detection anywhere; no `lastActivity` field in `LocalProgressState` | Data layer proposed in `TECHNICAL-CONTRACTS.md` §9; UI is Work's |

## Rewards

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| RWD-01 | PARTIAL | Work (UI) | Coin animation exists (`CoinRewardEffect.tsx`, triggered by `moneyquest-coin-award`, respects reduced motion); no "spend" animation moving coins *out* | Spend-direction animation not found |
| RWD-02 | NOT_STARTED | Work (UI) + Claude (event) | No star animation component found | Needs `moneyquest-star-award` event (§8 of contracts) + UI |
| RWD-03 | NOT_STARTED | Work (UI) + Claude (event) | No trophy/badge animation component found | Needs `moneyquest-badge-award`/`moneyquest-trophy-award` events + UI |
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
| WAL-02 | NOT_STARTED | Claude | Only one net balance field exists; no separate earned/spent totals anywhere in `LocalProgressState` | See `TECHNICAL-CONTRACTS.md` §8 |
| WAL-03 | NOT_STARTED | Claude | No transaction array anywhere in the state shape | See `TECHNICAL-CONTRACTS.md` §8 |
| WAL-04 | NOT_STARTED | Claude | Consequence of WAL-03 — nothing to attach an ID to yet | Ships with WAL-03 |
| WAL-05 | DONE | Claude | `applyActivityCompletion()` checks `wasFirstCompletion` before awarding anything — replaying a completed activity is a guaranteed no-op, verified by reading the function body | — |
| WAL-06 | PARTIAL | Claude + Work | Spending exists as `contributeToGoal`/`withdrawFromGoal` (savings only); `play/investing-lab` route exists but its relationship to the main wallet balance was not confirmed in this pass | Confirm investing-lab reads/writes the same wallet or is a separate sandbox |
| WAL-07 | NOT_STARTED | Claude | No description string field anywhere in the reward data layer — only numeric amounts | Ships with WAL-03 |
| WAL-08 | PARTIAL | Claude | `moneyquest-coin-award` event exists and carries `{amount, currency}`. No star/badge/trophy event exists; `awardBadge()` has no event dispatch at all | See `TECHNICAL-CONTRACTS.md` §8 |
| WAL-09 | DONE | Claude | `isFourQuestCertificateReady()` correctly requires all 4 Quests, same band — see STR-05 | — |
| WAL-10 | DONE | Claude | Exactly one reward wallet app-wide; EQ's own `cashMinorUnits`/`revenueMinorUnits` is a clearly separate business-simulation sandbox, never read from or written to the main wallet | — |
| WAL-11 | DONE | Claude | State write happens first, unconditionally; the animation-trigger event is separate and conditional | — |

## Educational agents

| ID | Status | Owner | Evidence | Remaining |
|---|---|---|---|---|
| AGT-01 | DONE (naming variance) | Claude | All 9 named roles exist in `governance/agent-registry.json`'s 39-entry roster by exact or clear functional match; "SEO and Growth" maps to a 4-agent cluster rather than one role; **no agent named exactly "Quality Assurance"** (functionally covered by `quality-improvement.yml`/`website-quality.yml`) | Decide whether a dedicated "Quality Assurance" role name is needed or the functional coverage is sufficient — PRODUCT-DECISIONS.md |
| AGT-02 | DONE | Claude | `scripts/specialist_agents.py` confirmed to run real regex/file-existence checks against actual source, not canned findings | — |
| AGT-03 | PARTIAL | Claude | Age differentiation has a real audit (PR #157); accessibility has `docs/accessibility-audit.md` + axe CI; real-world-relevance/educational-feedback/localisation exist only as scattered informal doc coverage | Apply approved 4 December quality and continuous evolution standards in OWNER-LEARNING-RULES.md using existing agents. Record objective, activity ID, candidate SHA, observable action, transfer, access, reward integrity and reviewer; weekly scan/monthly triage/quarterly audit/annual review. No new agent or certificate gate. |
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
| QA-01 | PARTIAL | Claude | `entrepreneur-quest-age-bands.spec.ts`/`leadership-quest-age-bands.spec.ts` exist but only assert Explorer-vs-the-rest, never Builder≠Strategist (confirmed in PR #157) | Verify 12 quest/band pathways across nine locales, including extras; distinguish source review, automated checks and independent browser evidence. Use COMPETENCY-MATRIX.md and existing activity registers; completion is not mastery. |
| QA-02 | DONE | Claude | `multilingual_curriculum_coverage.py` + per-locale CI checks | — |
| QA-03 | PARTIAL | Claude | Defensive migration pattern exists and works (`readFromStorage()`, `band-scoped-storage.ts`) but no dedicated regression test suite asserting old-shape blobs migrate correctly was found in this pass | Worth a dedicated migration-fixture test |
| QA-04 | NOT_STARTED | Claude | Depends on WAL-03's transaction history existing first | Ships with WAL-03 |
| QA-05 | PARTIAL | Claude | The idempotency logic itself is tested indirectly via unit tests on `applyActivityCompletion`; a dedicated "replay attack" regression test was not independently confirmed in this pass | Verify/add an explicit duplicate-completion regression test |
| QA-06 | NOT_STARTED | Claude | Depends on PER-01's resume-state field existing first | Ships with PER-01 |
| QA-07 | DONE | Claude | `isFourQuestCertificateReady()` logic correct and live-wired (STR-05/WAL-09) | — |
| QA-08 | DONE | Claude | `website-quality.yml`'s "Generate and inspect all 27 certificate PDFs" step runs `scripts/test-academy-certificates.ts`, a real generate-and-inspect check | — |
| QA-09 | PARTIAL | Claude | `accessibility-offline.spec.ts` exists; scope not independently re-verified against the full "offline behaviour" requirement in this pass | Re-verify scope |
| QA-10 | N/A | — | No cloud sync exists yet (FCS) | Ships once FCS exists |
| QA-11 | DONE | Claude | Broad existing Playwright suite (~1,300 tests) with axe checks across `wcag2a`/`wcag2aa`/`wcag21aa` | — |
| QA-12 | PARTIAL | Claude | Mobile-viewport Playwright coverage exists broadly; no dedicated bottom-nav test can exist yet since NAV-02 isn't built | Ships with NAV-02 |
| QA-13 | DONE | Claude | Full CI suite runs on every PR; this session's own work (PRs #152–#156) repeatedly caught and fixed real regressions via this suite | — |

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

## Educational quality evidence overlay (7 December 2026)

This overlay records the owner-approved 4 December quality and continuous-evolution requirements in [OWNER-LEARNING-RULES.md](OWNER-LEARNING-RULES.md). It does not overwrite historical implementation statuses above, add release gates, or assert current code completion. Source decisions: [quality](https://github.com/laviniamoraru28-creator/money-quest/pull/163#issuecomment-7408858241), [future readiness](https://github.com/laviniamoraru28-creator/money-quest/pull/163#issuecomment-7409956557). Existing [competency matrix](COMPETENCY-MATRIX.md) and [Money Explorer register](EXPLORER-MONEY-ACTIVITY-REGISTER.md) remain the curriculum anchors.

| Existing tracker area | Required evidence before educational signoff | Owner / outstanding evidence |
|---|---|---|
| EXP-01–07, MIS-02 | Inventory actual activity IDs including extras; demonstrate muted, non-reading/non-speaking completion, tap alternative, meaningful retry and changed-context transfer. Proposed MQ-E IDs are design references, not implementation IDs. | Work: route and interaction evidence; educational coordinator: independent rubric review; pending combined candidate |
| BLD-01, STR-04 | Separate cinematic lesson from practical activity; compare same concept across bands using different cognitive demand, not merely longer text. | Work: paired routes and activity IDs; educational coordinator: review; pending |
| MOD-01 | Map transversal competencies to existing activities; use fictional AI/fraud scenarios, independent verification and human accountability; record source/date and proposed changes. | Educational coordinator: source mapping; Work: existing activity updates; pending actual ID mapping |
| ADU-01–03 | Adult resources accurately describe available features, give a practical offline task and observable evidence, distinguish completion from demonstrated skill, avoid universal SEND or efficacy claims. | Educational coordinator: claim review; Work: rendered pages and PDFs; pending |
| QA-07–11 | Link exact candidate SHA, test run, locale, device, route and observed outcome; distinguish automated assertions from independent observation. Accessibility help/retry must not reduce progress. | Claude: regression evidence; Work: browser evidence; Dot: combined release evidence; pending |

Proposed review procedure (not a new gate): for each existing activity record objective, actual ID, locale, scenario, support used, observed action/consequence, feedback/retry, changed-context evidence, reviewer and source link. Mark unobserved fields pending rather than pass. A successful click or certificate download alone cannot demonstrate learning. Critical correctness, safety and access failures cannot be offset by other scores. Do not introduce child telemetry or new paid services. Review cadence and material-change approval follow OWNER-LEARNING-RULES.md. Family Sync, Teacher Hub phase 2 and live assistant remain deferred per existing release coordination.
