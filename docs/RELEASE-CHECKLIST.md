# Money Quest Education: release checklist

The gate before deploying the next major release described in `docs/MASTER-DEVELOPMENT-PLAN.md`. Do not deploy until every applicable item below is checked, per the plan's own coordination rule: "Do not deploy the entire new release until the required educational, visual, technical and privacy checks are complete."

This checklist does not replace `docs/namecheap-ssh-deploy.md` (the deployment mechanism itself) or `docs/deployment-runbook.md` (the manual process) — it is the content/quality gate that must pass *before* either of those run for this release.

## 1. Baseline

- [ ] Current `main` commit SHA recorded and matches what was actually tested (not an assumption).
- [ ] Production verified live against that same SHA, no drift (`curl /api/health`, spot-check a few routes).
- [ ] No open merge conflicts on the release branch.
- [ ] Essential CI + Broad CI both green on the exact commit being released.

## 2. Educational completeness (per `IMPLEMENTATION-TRACKER.md`)

- [ ] Every requirement ID targeted for this release is `DONE`, not `PARTIAL` — a `PARTIAL` item ships only if explicitly accepted as a known limitation and disclosed, never silently.
- [ ] STG-02 (Builder/Strategist identical content) — if this release claims to have fixed any part of it, the age-differentiation audit's own verification method (PR #157's classification scheme, §1 of `EDUCATIONAL-STANDARDS.md`) has been re-run and shows a real difference, not just a re-labeling.
- [ ] All content changes pass `docs/EDUCATIONAL-STANDARDS.md`'s 5 standards.

## 3. Age-band and progression integrity

- [ ] All 12 Quest × age-band pathways manually or automatically spot-checked in a real browser (not source-code inspection alone) — age-band switch reactivity, persistence across refresh, no cross-band progress leakage.
- [ ] Certificate eligibility re-verified against `isFourQuestCertificateReady()` for each of the 3 bands with a realistic completed-progress fixture.
- [ ] All 27 age/language certificate combinations generated and inspected (existing CI step; confirm it ran and passed on this exact commit).

## 4. Wallet and rewards

- [ ] No duplicate-reward regression — replay an already-completed activity and confirm zero XP/coins awarded a second time.
- [ ] If this release adds transaction history (WAL-03/04) or new reward-animation events (WAL-08/RWD-02/03): a dedicated regression test exists and passes; existing children's saved progress loads correctly under the new schema with no data loss (see migration strategy in `TECHNICAL-CONTRACTS.md`).

## 5. Privacy and AI Assistant

- [ ] `https://moneyquesteducation.com/api/lesson-assistant` returns `{"ready":false}` **unless** AST-03 (Zero Data Retention) has real, documented evidence of approval AND the owner has explicitly authorized activation in writing for this release. Absence of either blocks activation — no exception.
- [ ] No new child-data collection, analytics, or tracking introduced without the owner's explicit review (per the plan's "privacy-first architecture" preservation rule).
- [ ] If Family Cloud Sync (FCS) ships any part in this release: the privacy/cost assessment (Phase 4 of the Master Plan) has been reviewed and approved by the owner first — this is a hard gate, not a recommendation.

## 6. Accessibility and multilingual

- [ ] Zero new axe violations (`wcag2a`/`wcag2aa`/`wcag21aa`) on any new or changed page.
- [ ] `validate-translations.ts` reports 100% coverage across all 9 locales for every new string.
- [ ] LOC-01 (`IMPLEMENTATION-TRACKER.md`): the comprehensive linguistic/localization review across all 9 languages has run and its acceptance criteria are met - 100% key coverage above proves every string *exists* per locale, not that its wording is natural, idiomatic or culturally accurate; this is the separate, human/bilingual-reviewed gate for that.
- [ ] Mobile viewport (320–375px) checked for new UI — no horizontal scroll, no clipped/overflowing labels (directly relevant if this release includes any part of NAV-02/04/05's bottom navigation).
- [ ] Any new disabled/unsupported-feature state follows `ReadAloudButton.tsx`'s "hide, don't grey out" pattern (`TECHNICAL-CONTRACTS.md` §10) — not `PageReadAloud.tsx`'s older, inconsistent pattern.

## 7. Branding and content hygiene

- [ ] No "Academy" branding visible anywhere in the live UI, including the certificate-earned banner (MIS-07 — found and fixed this pass; re-check it hasn't regressed).
- [ ] No fabricated book author/link information if MIS-03 (real-book recommendations) is part of this release — every author name and link must be independently verifiable, not generated.

## 8. Coordination hygiene

- [ ] No component assigned to ChatGPT Work was edited without coordination.
- [ ] Every technical contract this release's UI work depends on (`TECHNICAL-CONTRACTS.md`) was published and stable *before* that UI work started, not discovered mid-build.
- [ ] PR #148 (TikTok samples) and any other explicitly-separate draft PR remain untouched and unmerged by this release process, unless the owner explicitly authorized including them.
- [ ] This release is composed of small, independently-reviewed PRs — not one combined PR covering multiple requirement IDs at once.

## 9. Final sign-off

- [ ] Owner has reviewed `PRODUCT-DECISIONS.md` for any decision this release depended on, and it's recorded as decided (not still "_pending_").
- [ ] A rollback plan exists and has been verified reachable (per `docs/namecheap-ssh-deploy.md`'s existing automatic-rollback-on-failure design) before the deploy is triggered.
- [ ] Deployment is triggered only after every section above is checked, by the owner's explicit authorization for *this specific* release.
