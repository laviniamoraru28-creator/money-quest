# Explorer Money: individual practical specifications
2 December 2026. Proposed scenes and assessment evidence, not approved activity count or implemented features. OWNER-LEARNING-RULES.md remains authoritative.

## Audit and reuse
Sources read: EXPLORER-MONEY-ACTIVITY-REGISTER.md (blob cc66e2b791a15ba02497ca240478ed83475afc13), OWNER-LEARNING-RULES.md (6c1a4dc9f0e3377d8a526ff40bee055d917e14e7), main IMPLEMENTATION-TRACKER.md (EXP-01/03/09/10, STG-03), PR #162 head 96df9371fdb6a29b41c903e95fbd32a1590909aa. Tracker documents interactive components in all ten Money topics but remaining comic routes; this is not an independent browser audit. PR #162 describes a tested contactless pilot; reuse it for 17–19 rather than creating three mandatory clones. Donation change is not independently browser-verified. Map existing topic IDs and completion callbacks before replacing any route; preserve certificates and existing progress. IDs below are design references, not new storage keys.

## Common interaction contract
Show one action by demonstration, then let the child manipulate large objects. Optional short localised audio, equivalent silent visual cues, tap-select/place and keyboard alternative, no timer, no mandatory literacy or speech. On error show the actual consequence and offer retry; never deduct earned rewards. Use a new equivalent example after guided practice to distinguish independent demonstration from imitation. No real payments, accounts or personal data. Use locale-appropriate currency independently of language. Numbers and essential symbols are allowed; no explanatory paragraphs. Evidence below is proposed formative evidence, not an additional certificate gate.

| ID / existing topic candidate | Scene and child action | Feedback, recovery and observable evidence |
|---|---|---|
| 01 money_basics | Sort three locally valid coin denominations into matching trays, then change positions | Coin fits outline and value symbol; mismatch returns coin; match each denomination in rearranged layout |
| 02 money_basics | Assemble two note images from large pieces using tap placement | Completed note reveals value; wrong piece stays available; assemble and match note to its value |
| 03 money_basics | Fill a tray to a target of 5 units using 1 and 2 unit coins | Running total represented by number and dots; excess can be removed; reach target with any valid combination |
| 04 money_basics | Buy a pictured item costing 4 units by moving cash to till | Item delivered only on exact payment; under/overpayment shown visually; pay exact amount in a second example |
| 05 money_basics | Act as cashier: customer pays 5 for item costing 3 | Show two units remaining on number track; return change; demonstrate correct change on another small amount |
| 06 needs_wants | Pack water and weather-appropriate clothing for a trip, then choose optional toy if space remains | Show thirsty/cold avatar if essentials missing; allow repacking; meet contextual needs without treating wants as bad |
| 07 needs_wants | Fill basket for a picnic with 6 units; items cost 2, 3, 4 | Show remaining coins; remove item if over budget; complete any basket meeting pictured goal within budget |
| 08 money_basics | Compare identical size/quality products at two stalls costing 2 and 3 | Show remaining coins after preview; no purchase forced; identify lower cost for identical item |
| 09 saving | Choose a goal image costing 6; move coins into decorated jar over several turns | Fill goal meter; withdrawals reversible during practice; reach goal without exceeding available funds |
| 10 long_term_thinking | Place three deposits of 2 on a three-day picture calendar for a 6-unit goal | Animate each deposit; rearrange if short; demonstrate plan reaches goal |
| 11 currencies | Match two real currency symbols to illustrated local money sets | Reveal matching country/region picture; retry; distinguish currencies without assuming one per country |
| 12 currencies | Exchange pretend tokens at kiosk with explicit illustrated rate 1 token for 2 others | Show equal exchange groups; undo; exchange 2 tokens for 4 under the displayed fictional rate |
| 13 long_term_thinking | Preview spending 3 now versus saving toward a 5-unit goal | Show both timelines and remaining funds; replay either; demonstrate consequence of both, no morally preferred choice |
| 14 giving | Choose animal shelter or food bank and send one simulated coin | Show recipient and debit; allow keeping money in separate practice branch; assess understanding of destination, not willingness to donate |
| 15 giving | Pool illustrated contributions to buy shared garden supplies | Show available total and missing supplies; rearrange; fund agreed project within shared budget |
| 16 digital_money | Move pretend deposit of 3 into account of 2, then withdraw 1 | Animate account 2→5→4; reverse practice; identify final balance through number or quantity matching |
| 17 digital_money | Existing crystal shop: choose affordable item, select card, tap reader | Show debit only on confirmation; retry unaffordable item; complete purchase with correct balance |
| 18 digital_money | Reuse same checkout with second affordable purchase and contactless action | Reader confirms once; show insufficient balance before debit; complete second purchase without duplicate debit |
| 19 digital_money | Alternate instrument in same pilot: phone instead of card | Show same account balance and debit; no separate mandatory gate; demonstrate instrument does not create money |
| 20 digital_money | Assemble online basket with item 3 and delivery 2, budget 5 | Reveal total before confirmation; remove item if needed; demonstrate affordability including delivery |
| 21 digital_money | Preview game cosmetic costing 2 from balance 3, or keep funds | Show both outcomes; no pressure or reward for spending; identify remaining balance after simulated purchase |
| 22 digital_money | Advance three calendar periods with recurring charge of 1 | Animate each debit; cancellation stops future charge, not past charge; demonstrate repeated cost and cancellation |
| 23 scams | Suspicious message asks for pretend secret; close it and tap trusted adult avatar | Show blocked request and adult support; no real link or secret; demonstrate safe exit on a second example |
| 24 scams | Sort fictional address, password and public shop picture into private/public containers | Lock private items; explain visually via avatar; retry; protect fictional secrets without entering own data |
| 25 saving | Transfer 2 from available balance 5 into goal pot | Show available 3 and pot 2, total unchanged; undo; demonstrate allocation without treating transfer as income |
| 26 investing_basics | Place fictional tokens in stable practice pot and variable-value pot; observe two possible outcomes | Show gain and loss without celebratory bias; no investment recommendation; distinguish uncertainty from stable nominal example |
| 27 investing_basics | Run two preset value paths, 5→4 and 5→6 | Show both outcomes with equal emphasis; compare starting and ending values; no random reward loop |
| 28 junior_isa / long_term_thinking | Arrange adult-supported future saving goal across pictured years | Show time passing and contributions; no product selection; demonstrate longer horizon; UK Junior ISA context only where appropriate |
| 29 needs_wants | Budget 6 for two planned purchases, then reveal repair costing 2 | Reallocate basket; show remaining amount; meet essential repair and stay within budget with multiple valid solutions |
| 30 cross-topic | Complete a day with one cash purchase, one digital purchase and a savings allocation | Separate cash/account/goal balances; show each change; demonstrate transfer of skills without requiring a particular wealth outcome |

## Verification and remaining work
Work should trace each candidate to existing activities and reuse assets, not implement 30 new routes automatically. Record route, band, locale, original competency, replacement interaction and existing completion key. Test silent mode, reduced motion, keyboard, tap-only, 320px mobile, reload and replay; verify simulation balance independent of earned wallet and completion credited once. Check cash/digital coverage by competency and time, not merely number of scenes; cross-topic scenes count in both where appropriate. No claim of browser acceptance. Remaining: AI experiments, Labs/Agency/extras inventory, Builder/Strategist differentiation, 12-path matrix, standards/adult hubs, independent audit. EXP-08/09 remain release blockers until verified remediation.
