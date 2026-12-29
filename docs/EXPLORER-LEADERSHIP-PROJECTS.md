# Explorer Leadership: practical collaborative projects

Status: proposed educational specifications, 1 December 2026. Mandatory owner rules remain in OWNER-LEARNING-RULES.md. Project themes, grouping and resource values below are proposals, not additional owner decisions.

## Source audit
Read main src/content/leadership-quest/structures.ts (LQ_MISSIONS, LQ_EFFECTS, LQ_CHARACTERS, clue IDs, deadline and pressure tasks) and main docs/TECHNICAL-CONTRACTS.md sections 4, 6, 7. The PR 163 branch copy of the technical contracts is older: use main for infrastructure. Existing curriculum has 12 mandatory mission IDs, four recurring fictional teammates and eight Lab situations. Preserve IDs and competency coverage; do not equate existing text choices with compliant Explorer interactions. Main contracts describe collaborative-projects.ts and use-collaborative-projects.ts as foundation only, with one active project, bounded decision history, local persistence and no wallet integration. Direct module behavior and browser acceptance remain to be verified.

## Common interaction contract
Child avatar joins animated virtual teammates, not real multiplayer. Demonstrate one action visually, optionally narrate in the selected locale. Use object manipulation, tap-select/place and keyboard equivalents. No mandatory speech, reading, writing, timed responses or precise dragging. Use symbols and concrete visible outcomes; never rely on color, facial expression or audio alone. Teammates communicate preferences with objects/gestures and optional audio. No fixed personality labels or compulsory eye contact. Allow replay, breaks, reduced motion and silent operation. Show repair rather than shame. Multiple workable solutions are valid; do not reward compliance or speed over safety and inclusion.

## Proposed project sequence and individual mission specifications
Three sequential projects reuse one active project slot. Each row identifies the existing mandatory mission ID and a proposed observable completion condition. Project progress is a display, not proof of mastery.

| Project / existing mission | Practical scene and action | Consequence, recovery and evidence |
|---|---|---|
| Community garden / meet-your-team | Four teammates demonstrate drawing, building, greeting and organising. Child places tool cards with willing teammates, then selects a role. | Each demonstrates assigned task; swap or request help. Complete after four feasible assignments, not a self-reported emotion. |
| Garden / first-challenge | Assemble a garden display: place poster, planter, visitor symbol and plan board with team members. | Team builds assigned pieces. Missing piece stays visible; redistribute or ask for help. Complete when all four tasks have an owner. |
| Garden / everyone-has-an-idea | Two teammates offer different garden layouts. Child previews both, combines compatible pieces or facilitates a shared choice. | Show actual layout and each teammate's response. Allow revisiting. Complete after considering both contributions and constructing a feasible layout. |
| Garden / missing-task | Empty planter; inspect teammate, shared plan and another teammate through three visual clues before acting. | Reveal missing materials rather than assume laziness. Bring materials or redistribute with consent. Complete after investigation and a repaired task. |
| Community fair / big-mistake | A display collapses. Child moves people away, then helps teammate repair pieces and chooses private supportive feedback via gesture cards. | Safe area and repaired display become visible. Public blame does not repair it; demonstrate recovery. Complete after safety and constructive repair. |
| Fair / angry-customer | Visitor shows a mismatched item and order picture. Child matches requested item, offers replacement or asks teammate to help. | Visitor confirms or declines; allow respectful boundaries and adult help for unsafe behavior. Complete after identifying need and offering feasible resolution. |
| Fair / better-idea | Compare two stand designs with a toy visitor and accessibility path; physically test both. | One design may improve access, another save materials. Combine or select based on demonstrated constraint. Complete after testing both and making a workable adaptation. |
| Fair / team-conflict | Two avatars reach for same tool. Child gives each a turn to show their plan, then places a shared tool schedule or separate tools. | Both can work again; if disagreement remains, pause and seek support. Complete after both perspectives and a safe workable arrangement. |
| Accessible exhibition / motivation-problem | Inspect unclear goal board and ignored contribution; reveal clues before changing plan. | Add visual goal and invite contribution without forcing participation. Break or alternate role available. Complete after addressing both observed barriers. |
| Exhibition / the-deadline | Allocate five large time tokens among essential construction, repair and optional decoration; no live countdown. | Preview what will be ready; remove optional decoration or ask for help. Complete when essential work and known repair fit available tokens and team sees plan. |
| Exhibition / pressure-test | Sort blocked teammate, waiting visitor, upset teammate and minor cosmetic issue into now/next/later using pictorial cards. | Animate sequence; immediate safety/distress can override default order. Complete after resolving blocking tasks and acknowledging teammate needs; accept justified equivalent orders. |
| Exhibition / final-challenge | Assemble a new display with four roles, a surprise missing component and a shared check-in; then place acknowledgement tokens for contributions. | Team presents finished accessible display; replay repair if necessary. Complete only after role allocation, adaptation and acknowledgement, not a final button. |

## State and assessment handoff
Use existing role IDs leader, organizer, communicator, resourceManager as configurable roles, not ranks. Proposed resource pools: materials and time tokens, subject to actual band constraints. Use recordDecision with localized consequence keys and bounded progress deltas; do not derive mastery from progressPercent or the last 20 decisions. Preserve stable LQ_MISSION_IDS and existing certificate gate; Claude must verify mapping from completed practical actions to existing band-scoped mission completion, idempotence and project transition before Work relies on it. Never overwrite an unfinished project silently. Resume must restore scene and action state or safely replay unfinished action without duplicate credit. No real funds, accounts, chat or personal data.

## Leadership Lab inventory (existing eight LQ_EFFECTS keys)
All are practice, not mandatory new certificate gates. Proposed practical replacements:
- lab-rejected-idea: rebuild a shared model using a rejected contribution or show why it cannot fit.
- lab-quiet-teammate: offer a visual choice board and optional role; respect decline.
- lab-hide-or-tell: reveal a broken piece and arrange a repair with team.
- lab-doesnt-agree: test two layouts and compare visible outcomes.
- lab-credit-for-idea: place contribution tokens beside actual creators.
- lab-tired-teammate: offer rest or redistribute a task with consent.
- lab-new-member: demonstrate tools and invite a role choice.
- lab-mixed-feedback: mark a working part and repair a specific problem together.
Existing five uh-oh events (printer, absent teammate, changed customer request, misunderstood instructions, failed idea) should become visual interruptions with recoverable actions, not text quizzes. Agency mission and other route inventory still require separate audit.

## Acceptance evidence required
Work: demonstrate all 12 missions and eight Lab interactions on mobile and desktop, all nine locales, sound off, keyboard/tap alternative and reduced motion; test resume midway, repeat completion, failed strategy recovery and project transition. Claude: verify band isolation, stable completion mapping, no duplicate rewards, no wallet effects, and no certificate bypass. Independent educational reviewer: check observable competencies, inclusion, multiple valid strategies and absence of compulsory literacy. No implementation or browser verification claimed here.

## Remaining coordination
Money individual specifications, AI offline experiments, full Labs/Agency/extras inventory, Builder and Strategist differentiation, 12-path matrix, standards and adult hubs, independent review remain open. Five business scenarios are separately documented. This document does not authorize merging or deployment.
