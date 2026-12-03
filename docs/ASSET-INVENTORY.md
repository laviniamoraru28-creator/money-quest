# Money Quest Education: asset inventory

What visual, audio, print and content assets exist today, confirmed by direct inspection on 30 November 2026 (`main` @ `634293eff851cff2178ebe291866ba4162178668`), not assumed from an earlier plan. Use this before proposing new assets — reuse what's here first, per the Master Plan's "do not restart from scratch" rule.

## Money Quest worlds (7 — matches brief exactly)

`coin-cove`, `golden-vault`, `guardian-gate`, `horizon-peaks`, `kindness-grove`, `market-town`, `sky-exchange` — all defined in `src/content/curriculum/structures.ts`, confirmed exclusively within Money Quest (no leakage into other Quests).

## Avatars

**6 avatars** (`public/cinematic/avatars/avatar-01` through `avatar-06`), each with **both** a static `portrait.webp` **and** a real `animation.webm`. The animated asset exists for every avatar — the gap found in this audit (`IMPLEMENTATION-TRACKER.md` CIN-01) is that the `AdventureAvatar` component's `animated` prop is only passed `true` at 2 of 6 render sites, not that the animated asset is missing. Any new UI work wanting "animated avatars" everywhere needs a code change (pass the prop), not a new asset.

## Portal / cinematic videos

`public/cinematic/world/age-portals.mp4` (+ `.webp` poster), `public/cinematic/world/transitions/blue-portal.mp4` (+ poster), and per-band static portal images (`portal-explorer.webp`, `portal-builder.webp`, `portal-strategist.webp`). Confirmed to exist and be in active use per `docs/cinematic-universe-implementation.md` and PR #134's "Cinematic consolidation."

## Original books

**196 entries** in `src/content/family-original-books.ts` (`familyOriginalBooks` array) — Money Quest's own originally-authored books, already translated across the 9 locales per the existing Library/translation pipeline. These are the books MIS-03 says to "preserve" — confirmed intact, not touched by this audit. Third-party real-book recommendations (the other half of MIS-03) do not exist yet — see `PRODUCT-DECISIONS.md` item 5.

## Printable worksheets

**21 distinct worksheets per language** (`public/worksheets/<locale>/01-what-is-money.pdf` through `21-...`, confirmed by directory listing), covering: what money is, where money comes from, saving concepts (3 worksheets), exchange rates, scams (3 worksheets), giving, digital money (2 worksheets), investing/growing money (2 worksheets), Junior ISAs (2 worksheets), needs vs. wants (3 worksheets). Present for all 9 locales plus a separate `answer-key` directory. The 60 original workbook pages are catalogued separately below.

## Agency missions (12 — exactly matches the 4 Quests × 3 bands design)

`src/lib/agency/missions/`: `money-{explorer,builder,strategist}-*`, `entrepreneur-{explorer,builder,strategist}-*`, `leadership-{explorer,builder,strategist}-*`, `ai-{explorer,builder,strategist}-*` — 12 mission files plus `index.ts`. Each confirmed (in this audit's AI Quest fork pass) to be a genuinely distinct mission definition per band, not a stub — this is the one place in the whole codebase where all 4 Quests × 3 bands are already uniformly, genuinely differentiated.

## Game engine mechanics

8 reusable mechanic types (`sort`, `compare`, `allocate`, `match`, `numeric`, `spot`, `multiple-choice`, `mission`) in `src/game-engine/types.ts`, used by Money Quest's 12 core games and reused directly by EQ and LQ. See `TECHNICAL-CONTRACTS.md` §3 for the full contract.

## Certificate assets

27 combinations (3 bands × 9 languages) — the PDF generator (`src/lib/certificates/pdf.ts`) and the dynamic per-line, per-language font-fitting logic (`fitLines()`) are confirmed working with a regression test covering a known edge case (Dutch). The certificate design itself is confirmed free of "Academy" branding in the rendered PDF and in `messages/en.json`'s certificate strings — the branding leak found this pass (MIS-07) was in a different component's on-page text, not the certificate artifact itself.

## Reference activity audit, 30 November

The [media index](visual-media-index.csv) records 379 public image, audio, film and PDF paths and their Git blob IDs at main commit 8862ac57. It establishes file identity, not visual approval. The cinematic directory contains 12 avatar files, 8 Quest files, 11 reward files and 32 world files. Compare the cinematic trees of PRs 130, 134 and 157 before commissioning artwork.

Reward sources include `public/cinematic/rewards/star-animation.mp4` and `golden-particles.mp4`, each with its own WebP still. Use these as candidates for the reward background and milestone celebration. A separate blue or purple retry film has not been identified. The owner’s hero archive, hero film and poster also appear in the project files.

The 21 numbered public worksheets form a separate collection from the three original English workbooks. The originals manifest in `content/printables/academy-originals.json` records 20 pages per age band, 60 in total, with individual hashes. Page counts do not verify checkout or translation readiness.

## Implementation order and ownership

1. Work owns `work/explorer-reference-20261130`. Pilot the Explorer digital-money lesson using existing artwork, local currency formatting, narration and the existing lesson completion callback. Check retries, keyboard input, narrow screens, and a single completion award before extending the pattern.
2. Extend Explorer by objective. Reuse the cash activities, build offline robot simulations, then local team decisions. Start the business interface when Claude’s persistent-business contract ships.
3. Use PR 157’s per-path findings for separate Builder decision stories and Strategist simulations. Preserve the differentiated Money Quest paths.
4. Integrate responsive navigation, rewards and Welcome Back against released wallet, event and resume interfaces. Claude owns shared state, migrations, cloud, security and automated testing. His separate wallet branch is `feature/wallet-transactions-resume-state-2026-11-30`.
5. Consolidate adult resources, then validate the three full journeys and certificate downloads. Free play follows stable core pathways. Keep human review and measured browser evidence attached to each stage.
