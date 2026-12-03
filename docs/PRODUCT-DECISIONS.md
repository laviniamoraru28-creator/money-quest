# Money Quest Education: open product decisions

Questions surfaced by the 30 November 2026 baseline audit that need the owner's or ChatGPT Work's decision before implementation — not something to infer or implement unilaterally. Each links back to its requirement ID in `docs/IMPLEMENTATION-TRACKER.md`. Record the decision inline here once made, and update the tracker's row.

---

### 1. Lucas & Friends interaction principles (EXP-02)
The brief asks for interaction principles "inspired by Lucas & Friends without copying protected assets or code." No existing reference to this exists anywhere in the codebase or docs. **Needed**: a concrete description of which specific interaction principles are meant (pacing? reward cadence? visual language?) from whoever has the reference in mind — this audit found nothing to build from and won't guess at a third party's IP boundary.
**Decision**: Owner approved 30 November 2026. Applies to every Explorer educational activity, not only Quests. See [mandatory learning rules](OWNER-LEARNING-RULES.md) for the interaction and minimal-text requirements and the Builder animated-comic lesson rule.

### 2. "Five persistent, customisable virtual businesses" — migration path (EXP-04)
Today every Entrepreneur Quest child has exactly one business (`EntrepreneurQuestState.business` is a singleton). Moving to an array of 5 needs a real decision on:
- Do existing children's single business become business #1 of 5 automatically, or does the family choose which of the 5 "slots" it becomes?
- Are all 5 businesses available from day one, or unlocked progressively (matching the existing Build → Run → Rescue & Grow phase progression)?
**Decision**: _pending — proposed default if no response: migrate the existing single business into slot 1 unchanged, unlock the other 4 progressively on the same cadence as the existing phase strip, so no family's current progress reads as lost or reset._

### 3. "Collaborative" in Leadership Quest (EXP-05)
LQ's "team" is currently narrative only (static NPC dialogue — Emma/Ben/Mia/Sam), not real collaboration between children. The product is local-first and has no child accounts. **Needed**: does "collaborative" mean (a) deeper NPC-team narrative richness (no new infrastructure), (b) a same-device "pass the tablet" shared-turn mode (no accounts, no network), or (c) genuine cross-device multiplayer (a real infrastructure project, and a privacy/moderation question for a children's product)? These have wildly different cost and risk profiles.
**Decision**: _pending_

### 4. Emotion Lab / Future Skills duplication (MIS-02)
Confirmed overlap: Emotion Lab's relationship/conflict-resolution tasks cover similar ground to Leadership Quest's `team-conflict`/`motivation-problem` missions; Future Skills' leadership/entrepreneurship/AI-literacy tasks overlap each Quest's own core teaching. **Needed**: keep both as deliberately different depths (a quick standalone drill vs. a full in-Quest mission — the current de facto state, which is defensible), or consolidate/relabel so the site doesn't visibly teach the same concept twice under different names?
**Decision**: _pending — recommend keeping both, explicitly reframed in copy as "quick practice" (Labs) vs. "full adventure" (Quests), rather than removing either — avoids content-loss risk for a copy-only fix._

### 5. Worksheet count: 21 vs. 60 (MIS-04)
The brief says "60 printable worksheets." The actual current count is **21 per language** (`public/worksheets/<locale>/01` through `21`). **Needed**: is 60 a target for new worksheets to author (a real, large content gap — 39 more needed), or a stale figure from an earlier plan that should be corrected to 21?
**Decision**: _pending_

### 6. "Personal Best" / "Creative Thinker" achievements (RWD-04)
The brief says "preserve" these, but neither exists anywhere in the current codebase (zero hits on an exhaustive search). "Problem Solver" exists, but as two separate quest-specific badge IDs, not one unified achievement. **Needed**: were Personal Best/Creative Thinker removed at some point in a past redesign (and should be restored), or is this a brief inaccuracy (and the three names should map onto whatever badges currently exist)?
**Decision**: _pending_

### 7. Naming cleanup: "three-quest"/"academy" internal names (STR-05, MIS-07)
`isThreeQuestCertificateReady`/`three-quest-eligibility.ts`/`/academy-certificate` route/`scripts/test-academy-certificates.ts` are all stale names left over from earlier product stages; none of them indicate a functional bug (the logic is correct and four-Quest-aware). Renaming the **route** specifically needs a decision, because:
- Any certificate link a family has already bookmarked or saved uses `/academy-certificate?level=...` — renaming without a redirect breaks it.
**Decision**: _pending — recommend renaming the internal file/function/script names now (zero user-facing risk, pure code hygiene) but leaving the public route alone until a redirect is built alongside the rename, as a separate small PR._

### 8. A dedicated "Quality Assurance" agent name (AGT-01)
No agent is named exactly "Quality Assurance" — the function is covered by the `quality-improvement.yml`/`website-quality.yml` CI workflows instead. **Needed**: does the brief want a literal named agent (matching the other 8 named roles' pattern), or is the existing CI-workflow coverage sufficient and the brief's phrasing just descriptive?
**Decision**: _pending — recommend treating the existing CI coverage as sufficient; a renamed/relabeled workflow entry in the agent registry (no new workflow) would close this cheaply if the owner wants the name to exist formally._

### 9. `docs/gamification-ethics.md` is describing the old architecture (RWD-05)
This doc's anti-manipulation policy (no gambling mechanics, gentle streak resets, etc.) is written against the pre-redesign Supabase architecture (`children.xp_total`, a SQL `check_and_award_badges()` function) that no longer exists. The current local-only architecture has no streak concept at all, which trivially satisfies the policy's intent but isn't described anywhere accurately.
**Decision**: _pending — recommend a documentation-only rewrite of this doc against the current architecture; no code change needed, since the policy is already satisfied by the current design's absence of any streak/penalty mechanic._

### 10. Family Cloud Sync: realistic free-tier backend choice (Phase 4, FCS-01–06)
Not yet investigated in this pass (correctly deferred — the brief itself says not to start this before a privacy/cost assessment). Once that assessment begins, it needs: a real evaluation of free-tier limits for whatever backend is proposed, a UK GDPR / children's-privacy review, and the owner's explicit sign-off before any schema work. This is listed here as a placeholder so it isn't lost, not as a decision to make now.
**Decision**: _not due yet — tracked, not pending_

### 11. Inclusive learning across the existing platform (3 December 2026)
**Decision: approved.** No separate SEND curriculum. Adopt [Inclusive Learning & Neurodiversity Standard](INCLUSIVE-LEARNING-STANDARD.md), INC-01–12, as a release-plan addendum. Core accessibility and claim verification are release gates; optional enhancements follow the standard's delivery order. Implementation pending; no merge or deployment authorized by this documentation decision.

### 12. Seasonal Adventures (3 December 2026)
**Decision: approved, deferred until current educational release is verified.** See [Seasonal Adventures](SEASONAL-ADVENTURES.md). Reuse existing reward infrastructure; no new release blocker, no implementation now.

### 13. Unified My Learning Hub and Adventure Passport (3 December 2026)
**Decision: approved for coordinated implementation.** See [Personal Learning Hub](PERSONAL-LEARNING-HUB.md). Preserve current release priorities and deferred Seasonal Adventures; international missions remain proposals.
