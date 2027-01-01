# Money Quest Education: Master Development Plan

**Version:** 1.0 — 30 November 2026, consolidating the owner's Master Development Plan of the same date.
**Status:** Permanent planning document, updated in place (not recreated) as requirements are implemented, revised, or superseded. This is the **single source of truth** for what the next major release must contain. Every bullet from the owner's brief is preserved below with a unique requirement ID; implementation status, owner, dependencies, PR and verification evidence for each ID live in `docs/IMPLEMENTATION-TRACKER.md` — this document states *what*, the tracker states *where it stands*.

**Companion documents**: `docs/PRODUCT-DECISIONS.md` (open questions needing the owner's or Work's decision before implementation), `docs/EDUCATIONAL-STANDARDS.md` (the 5 formal standards every new activity must meet), `docs/RELEASE-CHECKLIST.md` (the release gate), `docs/TECHNICAL-CONTRACTS.md` (stable interfaces for Work to build against), `docs/ASSET-INVENTORY.md` (what visual/audio/print assets exist today).

**Division of labour** (restated so it's never ambiguous mid-implementation): ChatGPT Work owns the main educational UI, cinematic experience, interactive activities and visual assets, and provides educational specifications, product decisions, independent audits and quality standards. Claude owns technical architecture, shared infrastructure, progression integrity, security, persistence, automated testing and coordination. Neither duplicates the other's work; shared infrastructure Work depends on is published as a contract (`TECHNICAL-CONTRACTS.md`) before Work needs it, not discovered mid-build.

---

## Requirement ID scheme

`<SECTION>-<NN>`, assigned once, never reused, never renumbered even if a requirement is dropped (mark it `WITHDRAWN` in the tracker instead). Sections: `STR` (educational structure), `EXP`/`BLD`/`STG` (age bands), `MOD` (modern relevance), `CIN` (cinematic), `NAV` (navigation), `PER` (personalisation), `RWD` (rewards), `FBK` (magical feedback), `ADU` (adult ecosystem), `FCS` (Family Cloud Sync), `WAL` (wallet), `AGT` (educational agents), `AST` (AI Lesson Assistant), `QA` (automated QA), `MIS` (additional requirements), `LOC` (localisation and linguistic quality).

---

## Educational structure

- **STR-01**: Four Quests — Money Quest, Entrepreneur Quest, Leadership Quest, AI Quest.
- **STR-02**: Three age bands — Explorer (6–8), Builder (9–11), Strategist (12–14).
- **STR-03**: The 7 existing Money Quest worlds remain exclusively within Money Quest.
- **STR-04**: All 12 Quest × age-band pathways must be genuinely age-appropriate.
- **STR-05**: One certificate per age band, awarded only after completing all four Quests at that band.
- **STR-06**: "Money is a tool, not the purpose of life" — preserve community, relationships, creativity, culture, wellbeing and balanced decision-making as a standing editorial/educational value across all content.

## Explorer (6–8)

- **EXP-01**: Replace traditional lessons and comics with practical visual activities across all four Quests, Labs, Agency missions, mini-games, simulations, challenges and every other Explorer educational experience.
- **EXP-02**: Use interaction principles inspired by Lucas & Friends, without copying protected assets or code.
- **EXP-03**: Money Quest: approximately 50% cash / 50% digital-money activities.
- **EXP-04**: Entrepreneur Quest: five persistent, customisable virtual businesses.
- **EXP-05**: Leadership Quest: collaborative projects, animated avatars, roles, emotions, conflict resolution.
- **EXP-06**: AI Quest: visual simulations, classification, patterns, instructions, training and correcting mistakes.
- **EXP-07**: Written educational text only when strictly necessary, using very few words; no mandatory reading, writing, typing or speaking. Provide short audio and visual demonstrations, large interactive objects and accessible alternatives including tap instead of drag.

## Builder (9–11)

- **BLD-01**: All Builder lessons use age-appropriate cinematic animated comics; adapt existing assets where suitable, never transfer comics unchanged. Non-lesson activities remain interactive practical experiences, with meaningful decisions and visible consequences.

## Strategist (12–14)

- **STG-01**: Realistic simulations, strategic planning, negotiation, resource management, risk analysis, reasoning.
- **STG-02**: Resolve the identical Builder/Strategist core content in Entrepreneur Quest, Leadership Quest and AI Quest.
- **STG-03**: Preserve Money Quest's existing, successful age differentiation.

## Modern educational relevance

- **MOD-01**: Apply Real-World & Future-Ready Learning across all four Quests — cash, digital payments, subscriptions, in-game purchases, inflation, fees, credit, interest, fraud, online businesses, digital products, responsible marketing, sustainability, online collaboration, cyberbullying, inclusion, AI hallucinations, deepfakes, privacy, recommendation algorithms, automation, changing careers. Differentiate by age and local context. Never use real financial transactions or personal financial data in children's activities.

## Cinematic experience

- **CIN-01**: Preserve the approved cinematic universe, existing assets, four Quest identities, child-selected avatars, animated avatars, portal videos.
- **CIN-02**: Remove legacy guide characters.
- **CIN-03**: Simplified cinematic environments for Explorer.

## Navigation

- **NAV-01**: One universal hamburger menu; remove duplicate navigation and redundant content.
- **NAV-02**: Age selection available in the bottom navigation.
- **NAV-03**: Preserve the selected age band between Quests.
- **NAV-04**: Redesign the bottom bar to prevent clipping, overflow, unreadable labels.
- **NAV-05**: Bottom nav shows virtual wallet balance, trophies, progress, world-map access.
- **NAV-06**: Parent Hub and Teacher Hub accessible from the homepage footer.

## Personalisation

- **PER-01**: Returning children see a personalised Welcome Back screen first — selected avatar, actual progress, current world, last activity, Continue My Adventure. Don't repeat onboarding unnecessarily.

## Rewards

- **RWD-01**: Coins animate toward the wallet when collected; spending animates them out.
- **RWD-02**: Stars animate toward the progress indicator.
- **RWD-03**: Trophies and badges animate toward the reward album.
- **RWD-04**: Preserve the Personal Best, Creative Thinker and Problem Solver achievements.
- **RWD-05**: Avoid manipulative engagement mechanics and penalties for absence; reward transactions stay independent of animations.

## Magical Feedback System

- **FBK-01**: Reuse original cinematic video assets where available; large golden star behind the reward interface, simultaneous "Claim your coins" messaging, golden decision feedback, supportive blue/purple feedback, major celebrations, animated golden progress paths. Preserve Reduced Motion and Focus Mode.

## Adult ecosystem

- **ADU-01**: Parent Hub — progress dashboard, family activities, learning portfolio, PDF exports, printable resources, articles, SEND support, recommendations, backup/restoration.
- **ADU-02**: Teacher Hub — curriculum, learning objectives, lesson plans, short activities, classroom projects, assessment tools, printable resources, inclusive teaching guidance.
- **ADU-03**: School Hub — phased development of school management and classroom functionality.
- **ADU-04**: Keep school and family data separated.

## Family Cloud Sync

- **FCS-01**: Optional, parent-authorised synchronisation across devices.
- **FCS-02**: Disabled by default; explicit parent activation; no mandatory child account.
- **FCS-03**: Parent-authorised device linking; offline functionality; backup, restoration, data deletion.
- **FCS-04**: Safe conflict resolution between devices; separate age-band progress; protection against lost/duplicated rewards.
- **FCS-05**: Minimal personal data; UK GDPR and children's-privacy assessment.
- **FCS-06**: Local-first remains the default even once this exists. No paid service, external account, or child-data collection before the owner approves the privacy/cost assessment.

## Virtual wallet and reward infrastructure

- **WAL-01**: Persistent virtual balance.
- **WAL-02**: Earned and spent totals (separate from the net balance).
- **WAL-03**: Transaction history.
- **WAL-04**: Unique transaction identifiers.
- **WAL-05**: Idempotent reward collection; protection against duplicate rewards.
- **WAL-06**: Virtual spending and investment.
- **WAL-07**: Age-appropriate transaction descriptions.
- **WAL-08**: Events for coin/star/badge/trophy animations.
- **WAL-09**: Accurate progression and certificate gating.
- **WAL-10**: Virtual coins stay separate from real-world currency examples; no second competing wallet.
- **WAL-11**: Transactions persist independently of visual effects.

## Educational agents

- **AGT-01**: Audit the existing agents/specialists (Educational Psychology, Financial Education, Entrepreneurship Education, Leadership Education, AI Literacy, Learning Architect, Language Guardian, SEO & Growth, Quality Assurance).
- **AGT-02**: Verify they perform real checks, not role-description stubs.
- **AGT-03**: Integrate standards for age differentiation, real-world relevance, accessibility, educational feedback, localisation.
- **AGT-04**: Avoid unnecessary duplicate agents and uncontrolled API spend.
- **AGT-05**: Require human review before publishing substantive educational changes.
- **AGT-06**: Keep PR #133 separate unless explicitly authorised.

## AI Lesson Assistant

- **AST-01**: Coordinate with the existing responsible agent; no competing assistant.
- **AST-02**: Preserve: nine languages, age-specific guidance, Listen functionality, personal-information filtering, 10 interactions/visitor/day, £5 hard monthly budget, no application-level conversation retention, fail-closed behaviour.
- **AST-03**: Verify the actual Zero Data Retention status.
- **AST-04**: Never enable for children before all mandatory privacy/safety requirements are satisfied.

## Automated quality assurance

Apply the owner-approved [Educational Quality and Continuous Evolution standards](OWNER-LEARNING-RULES.md#owner-approved-educational-quality-and-continuous-evolution-4-december-2026) and [Inclusive Learning Standard](INCLUSIVE-LEARNING-STANDARD.md) to existing QA requirements. Inventory activity IDs across all 12 pathways and nine locales, including extras; record objective, scenario, evidence, reviewer, gap and status. Distinguish completion from demonstrated competency and automated checks from observed learning. Critical safety, accessibility and correctness failures cannot be offset by aggregate scores. Use the existing review process and fictional simulations; no new agent, child data collection or live AI dependency. Weekly horizon scan, monthly gap triage, quarterly audit and annual strategy review; material scope, cost or privacy changes require owner review.


- **QA-01**: All 12 Quest/age pathways.
- **QA-02**: All nine languages.
- **QA-03**: Progress persistence and migrations.
- **QA-04**: Wallet transactions.
- **QA-05**: Duplicate reward prevention.
- **QA-06**: Resume-state integrity.
- **QA-07**: Certificate eligibility.
- **QA-08**: All 27 certificate combinations.
- **QA-09**: Offline behaviour.
- **QA-10**: Cloud conflict resolution where implemented.
- **QA-11**: Accessibility.
- **QA-12**: Mobile navigation.
- **QA-13**: Regression protection.

## Additional requirements

- **MIS-01**: Preserve Library, Museum, Quiet Corner.
- **MIS-02**: Audit Emotion Lab, Brain Lab, Future Skills, Money Personality for duplication and relevance.
- **MIS-03**: Preserve existing books; add real-book recommendations with correct author info and official links.
- **MIS-04**: Audit the shop, the printable worksheets, the educational journal.
- **MIS-05**: Separate free play from the formal certificate pathway.
- **MIS-06**: Preserve all 9 languages and appropriate currency localisation.
- **MIS-07**: Remove Academy branding, including from certificates.
- **MIS-08**: Preserve the approved certificate design; fix text overflow.
- **MIS-09**: Test all 27 age/language certificate combinations.
- **MIS-10**: Preserve the existing AI Lesson Assistant work.
- **MIS-11**: Complete SEO and performance optimisation **after** major educational changes stabilise (sequencing, not a current task).
- **MIS-12**: Defer the standalone mobile application until the website is stable (sequencing, not a current task).

## Localisation and linguistic quality

- **LOC-01**: Owner-approved final release gate (issue #79, 11 Dec 2026), triggered by the owner observing unnatural Romanian wording in a live SEO article. Run a comprehensive linguistic and localisation review across all 9 languages (EN RO ES FR DE IT PT NL PL) covering every user-facing string and article, lessons, activities, feedback/dialogues, navigation, library, SEO titles/descriptions, PDFs/certificates, adult hubs, AI preset questions/knowledge/fallbacks, and audio/read-aloud scripts - natural idiomatic phrasing, age-appropriate vocabulary, terminology consistency, cultural/jurisdiction accuracy, grammar, punctuation, placeholders, pluralisation, text overflow, and actual read-aloud pronunciation where supported. Preserve educational meaning, SEO intent, and Explorer's no-mandatory-literacy rule. Maintain a per-locale inventory with reviewed-coverage evidence that distinguishes automated checks from real linguistic review; use independent bilingual review where available and disclose any language still lacking native-human validation - no invented signoff, no blanket machine-translation overwrite. Scheduled for after content stabilisation and before publication; does not interrupt current implementation work. Educational coordinator owns meaning/age fit; Language Guardian and the existing growth team own localisation/SEO review; Claude/Work implement fixes; Muse verifies the rendered UX; ChatGPT coordinates. No new agents, no duplicate tasks.

---

## Coordination rules (binding on all future work against this plan)

- Dedicated feature branches only. Never edit a component assigned to Work without coordination. Publish a technical contract before Work depends on it. Small, independently testable PRs — never one giant combined PR. Never merge incomplete or unverified changes. Never deploy the full new release until educational, visual, technical and privacy checks are all complete.
- Do not restart the project from scratch. Reuse existing, working infrastructure (see `TECHNICAL-CONTRACTS.md`) wherever it already does the job.
- This document is updated in place as work lands — a requirement's status lives in `IMPLEMENTATION-TRACKER.md`, linked by its ID; this document's own prose changes only when the requirement itself changes (scope, wording, or is withdrawn), not on every status update.
