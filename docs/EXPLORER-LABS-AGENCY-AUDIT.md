# Explorer extras: source audit and practical adaptations
2 December 2026. Proposed specifications, not implementation. OWNER-LEARNING-RULES.md remains mandatory. Reuse existing IDs and optional status; do not create new certificate gates.

## Evidence
Main source blobs inspected: play/page.tsx d1238e854f03bbd2765f1540aa72bc7401257ed1; play/world/[worldId]/page.tsx 0ce4c366370e034a6afd4e6e04a29e0b989ff461; play/investing-lab/page.tsx f80cebb08fef021d70d05c8df41bfd8592a2a19b; entrepreneur-quest/page.tsx 71ad2c6d7e6f9a69c54c5cd91bab34088288bc19; entrepreneur-quest/challenges/page.tsx 556f8bf6013a6d592b868b52107da271a6237fc0; src/content/entrepreneur-quest/structures.ts 01306fa26fb668b2edbc577b636b9db273a9a5e2; leadership-quest/lab/page.tsx a7fcfa44d7a0ac9780a9abe8584d5e9ce533968b; LeadershipLabCard.tsx 232e12604137e1d59e07ade011c08b4b1686ab65; src/content/leadership-quest/structures.ts bdaf73608b8942d51f1ace704927b5014f0bfb2b; ai-quest/page.tsx 4c09d246d4f5004e71646d0d0a3da7abde88befd; AgencyMissionLink.tsx 24ea5604e1bf6d5f52aaa2ab701fb66954b4d052; agency/[missionId]/page.tsx 18302ca4363e4b754c525ee959205756eb3ae476. Route paths relative to src/app/[locale] unless otherwise stated. PR #163 open at inspection, head 5b4684e4516ffafe550c6c5aa18c3f77ed1e906e.

## Common contract
Every practice scene demonstrates the action, supports silent tap-select/place and keyboard, optional localized audio, reduced motion, visible consequences, recovery and a changed example. No mandatory reading, writing, speaking or timed response. Use fictional data and separate practice balances. Preserve existing completion IDs and do not award repeated completion rewards. Hide unsuitable content in Explorer navigation and guard direct URLs without destroying older-band progress. Builder non-lessons remain interactive.

## Leadership Lab: eight existing scenarios
Current lab passes isExplorer to a text-driven MissionMechanic; title, situation, choices and consequences are localized prose. This is not sufficient. Proposed replacements:
| Existing ID | Practical action and observable evidence |
|---|---|
| lab-rejected-idea | Reassemble two teammates' model proposals; invite rejected contribution and test a compatible piece. Evidence: considers contribution without forced agreement. |
| lab-quiet-teammate | Offer picture, gesture and tool choices, including decline; assign chosen task only with consent. Evidence: accessible participation without forced speech. |
| lab-hide-or-tell | Find broken model part, mark it on shared plan, ask teammate for repair; verify repaired model. Evidence: communicates problem safely. |
| lab-doesnt-agree | Preview two layouts, place shared goal token, test either or combine. Evidence: disagreement handled without blame. |
| lab-credit-for-idea | Match contribution tokens to teammates on display; correct misplaced credit. Evidence: accurate attribution. |
| lab-tired-teammate | Offer break and redistribute tools with consent. Evidence: feasible workload and respected boundary. |
| lab-new-member | Show project model, offer role choices, pair with willing teammate. Evidence: inclusion and clear task. |
| lab-mixed-feedback | Compare model to goal, mark one working piece and one repair, enact repair together. Evidence: specific constructive feedback. |
Keep Lab independent of team resources. Existing archetype tally must not become a personality diagnosis or rank; propose evidence in portfolio instead.

## Entrepreneur extras
Challenge list exposes five existing IDs; structural source says standalone practice does not affect persistent company. Preserve that separation.
| Existing ID | Proposed interaction |
|---|---|
| five-pound-challenge | Fill supply basket within five fictional units; remove unaffordable item; show remaining coins. |
| pricing-challenge | Set coin-tile price, serve simulated customer, compare cost and proceeds; test second price without promising demand. |
| customer-challenge | Match actual order to available products; ask via picture tokens when preference unclear. |
| marketing-challenge | Assemble accurate product sign from real sample and price tiles; reject misleading image by comparing to stock. |
| bad-review-challenge | Inspect damaged item, offer repair/replacement/refund where feasible; show customer response without guaranteed praise. |
Four existing optional real-world IDs: find-a-problem-at-home (match pictured problem and tool); notice-what-people-buy (sort fictional shopping baskets); improve-a-product-you-use (assemble improved model); ask-someone-what-they-would-change (offer picture feedback choices in simulated scene). Real-world adult-assisted equivalents optional, no evidence upload, stranger contact or purchase. Existing checkbox alone is participation, not demonstrated mastery.
Simulator and pitch links exist on EQ hub. Reuse five-business specifications for Explorer simulator and visual tour; verify route guards and actual simulator/pitch components separately. Run and rescue-grow must not leak advanced content into Explorer.

## Money investing lab
Current route uses text explanations, company selection, holdings, diversification, watchlist, transaction history and time machine; no age-band guard visible in inspected page. Separate localStorage sandbox documented in source. Proposed Explorer replacement within existing MQ-E-26/27: place fictional tokens in savings pot and variable-value pot; advance illustrated calendar, show both increase and decrease, then compare two different baskets. No real market, company, investment advice or reward for risk. Keep advanced trading interface for appropriate older bands. Verify direct URL and every navigation entry. Money world catalog is band-filtered; complete enumeration of its mini-games, simulations and other lab routes remains pending.

## Agency
All four Quest hubs link a mission selected by current band. Generic direct route renders prose prompts, resource labels, text buttons and history; it loads progress but does not visibly check selected band against mission definition. LessonAssistant is mounted when locale supported; verify disabled for Explorer and no requests. Source definition path src/lib/agency/missions.ts returned 404; exact mission IDs and node/resource contracts beyond money-explorer-week-one remain unverified in this run. Do not invent replacements or modify graph.
Proposed practical scenes based on previously identified themes, pending definition verification:
- Money pocket-money week: place coins on day slots, enact spending/saving and unexpected cost; show remaining balance and recover by rearranging.
- Entrepreneur lemonade: prepare stock, set price, serve order, move stand under shelter when rain changes demand; show cost and sales separately.
- Leadership fort: allocate materials and roles, build together, resolve missing piece and include teammate; show repair and shared outcome.
- AI helper robot: assemble visual instruction, compare output against actual objects, correct mismatch, confirm human decision.
Map each scene to existing choice/node IDs only after reading definitions. Keep requestRecovery available without penalty; restart must not erase unrelated progress. Test all 12 direct routes and return links, band switching, reload, silent operation and no bypass.

## Remaining / handoff
Work: implement these proposed scenes after checking existing component/graph contracts; Claude: verify band guards, idempotency and persistence. This is partial source inventory, not exhaustive browser audit. Remaining: Money world mini-games and other Labs, exact Agency definitions, EQ simulator/pitch/challenge detail routes, AI extras, navigation and direct-link inventory, all nine locales. Then Builder/Strategist differentiation, 12-path matrix, standards and adult hubs. Browser acceptance remains pending implementation. No merge/deploy or application edits.
