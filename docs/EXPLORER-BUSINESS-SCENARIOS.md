# Explorer Entrepreneur Quest: five practical business scenarios

Status: proposed educational specifications, 1 December 2026. The five business identities and universal Explorer rules are owner-approved; the scenario numbers, progression and assessment mapping below are proposals. No implementation or release claim.

## Source audit
Read PR #163 head 02da8034f2b06046882b8cbfcaa5979e3bc0e0e5 and main snapshot reported by PR metadata 8862ac57dbcb464e17779ea5fc5eab5867b26ffb. Sources inspected: OWNER-LEARNING-RULES.md, EXPLORER-MONEY-ACTIVITY-REGISTER.md, main docs/TECHNICAL-CONTRACTS.md §2–9, docs/IMPLEMENTATION-TRACKER.md EXP-04, src/content/entrepreneur-quest/structures.ts and src/lib/entrepreneur-quest/businesses.ts. Existing 18 stages include typed reflection/name, logo builder, market research, pricing, customer and competition decisions, simulator and pitch. Reuse competencies and visual logo options; do not reuse mandatory typing. Existing challenges and real-world missions require separate Explorer entry-point audit.

## Common practical loop
Animated customer demonstrates a need; child observes two customer requests, makes one sample without spending, chooses a pictorial shop identity, assembles the shop, selects supplies, sees cost before confirming, creates stock, sets price using coin tiles, serves a matching customer, compares incoming and outgoing coins, chooses whether to retain or reinvest funds, and shows the finished shop through a visual tour. Every gesture has tap-select/place and keyboard equivalents. Narration optional, visual demonstrations sufficient, no written instructions except essential symbols/values. No timer, shame, forced speech or mandatory reading. Use original cinematic assets with simple backgrounds. Practice is free and repeatable; actual business purchases and sales use fictional persistent wallet coins. No real transactions.

## Individual scenarios
Amounts are illustrative whole fictional units, converted through the existing minor-unit contract, not hardcoded currency symbols. Two products maximum per business.

| Business | Creation and products | Example trade | Difficulty and recovery | Observable assessment |
|---|---|---|---|---|
| EQ-E-01 Lemonade | Assemble stand, choose sign, place lemon and water into cup; plain or berry drink | Cost 2, price 3, one cup sold; show 2 out and 3 in | Two customers arrive, one cup remains; offer waiting or make another only after cost preview | Match order, pay affordable supplies, deliver correct cup, identify remaining stock |
| EQ-E-02 Bakery | Assemble cake layers, choose topping and decorate; cupcake or small cake | Cost 3, price 4 | Customer requests a different topping; remake in free practice before committing stock | Match customer preference, compare material cost and price, offer honest replacement |
| EQ-E-03 Flowers | Sort flowers, assemble bouquet, wrap and decorate; small or large bouquet | Cost 2, price 4 | Requested colour unavailable; offer alternative with customer consent or wait | Allocate limited flowers, avoid promising unavailable stock, serve agreed order |
| EQ-E-04 Bracelets | Thread beads in chosen pattern, choose size; simple or patterned bracelet | Cost 2, price 3 | Pattern differs from sample; compare visually and repair without penalty in practice | Complete pattern, match requested design, price and sell available product |
| EQ-E-05 Produce | Sort fruit and vegetables, arrange stall, assemble baskets; fruit or vegetable basket | Cost 3, price 4 | Unsold produce remains; choose smaller next order or offer truthful discount | Count stock, respond to demand, compare revenue and expense, avoid overbuying |

## Coverage of existing curriculum
| Existing stage IDs | Replacement evidence in practical loop |
|---|---|
| find-a-problem, create-an-idea, research-demand, test-the-idea | Observe customer need, compare requests, build free sample |
| name-your-business, create-your-logo | Choose pictorial identity and assemble sign; no typing |
| choose-your-product, choose-your-customer | Make sample and match request |
| understand-costs, set-your-price | Preview supply cost, select price with coins |
| create-your-marketing | Create accurate pictorial sign showing actual product |
| make-your-first-sale, calculate-your-profit | Complete sale, compare outgoing/incoming amounts; distinguish cash and revenue |
| handle-competition, handle-a-customer-problem | Compare offers, respond to scenario difficulty without punishing child |
| make-a-business-decision, grow-your-business | Choose affordable next order or improvement; retaining funds valid |
| create-your-final-pitch | Assemble visual shop tour with optional narration; no speech required |

## Technical handoff and blockers
Claude's existing module supports five generic keys food/service/retail/digital/sustainability, one slot per key. Approved shops do not map cleanly to these categories; Claude should define stable distinct shop IDs and migration before Work binds scenarios. Do not rename keys blindly: validation drops unknown keys. Existing business shape stores name, products, stock, sales and totals but no visual decoration state or per-scenario step evidence. Claude to specify persisted customization and competency completion contract, including resume after reload. Reuse existing hooks, no duplicate ledger. Profit helper subtracts expenses from revenue but reinvestment is separately tracked; do not label this number net profit after reinvestment without reconciliation. Revenue-based levels are not competency assessment. Prevent zero-wallet deadlock with free practice and a route to earn ordinary rewards; no invented grants or repeated reward farming. Distinguish repeatable legitimate sales from duplicate submission of the same sale; Claude to verify rapid taps/reload and transaction consistency. Work must not derive certificate readiness from revenue or opening a shop. Map new evidence to existing eligibility with Claude before removing old gates; required number of businesses for certificate remains a proposal, not an approved decision.

## Acceptance and remaining work
For each shop verify independent completion muted, keyboard/touch, nine locales, reload after purchase and sale, separate persistent shop identity, no duplicate transaction on rapid tap, insufficient balance recovery, no stock below zero, and no forced purchase or profit target. Test zero starting wallet, exact balance, two products, switching shops and bands, reduced motion, mobile and desktop. Document actual observed competency evidence, not merely completion flags. Independent educational and browser reviews remain pending. Next documentation batches: detailed MQ register, Leadership projects, AI experiments, Labs/Agency/extras, Builder/Strategist and 12-path matrix, adult hubs and standards. No app files changed.
