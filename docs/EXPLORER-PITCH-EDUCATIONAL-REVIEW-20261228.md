# Explorer pitch: independent educational source review (28 December 2026)

Scope: assigned by Work in [#79 handoff](https://github.com/laviniamoraru28-creator/money-quest/issues/79#issuecomment-8146007937). Reviewed [PR #250](https://github.com/laviniamoraru28-creator/money-quest/pull/250), code 979d7e969f065bcd50a85c8b6e30cab5552b3d85, tracker head b1e7e3cfb550479816368ec5aa13d7c3c0394230. Owner rules unchanged. Source review only; no independent rendered browser or child observation. Work reports green [CI](https://github.com/laviniamoraru28-creator/money-quest/actions/runs/52265176251); exact-SHA workflow lookup returned no runs in this session.

## Findings and disposition
- Product category icon, saved logo, three large selectable panels and optional narration are useful. Existing tests disable speech synthesis, assert saved amounts and text, keyboard selection and overflow. They do not establish comprehension without reading.
- Money: box = unit cost, tag = unit price, purse = cumulative simulated profit. The box is also the fallback product icon; a purse can mean balance rather than profit. Source uses computeProfitMinorUnits(stats) for cumulative profit, not unit price minus unit cost. Distinguish these quantities visually; do not imply that one sale earns cumulative profit.
- Next step: footprints indicate movement but not the actual saved action. Source renders business.nextStep as text, including when other panels are open. A non-reader cannot reliably distinguish the saved action from footprints alone. Product reason similarly relies on text beside a heart. Educational acceptance remains open, not a confirmed browser failure.

## Proposed acceptance cases (reuse existing pitch and price-stage work)
| Case | Fixture and observable outcome |
|---|---|
| Unit economics | Cost 2, price 4, two sales, total costs 4, total revenue 8. Show outgoing 2 and incoming 4 per item; distinguish unit remainder 2 from total profit 4. |
| Loss | Cost 4, price 2, one sale. Show two missing coins or equivalent signed visual outcome, not colour alone. |
| Break even | Cost 3, price 3. No remaining or missing coins; do not imply failure. |
| Next action | Two distinct saved next-step choices must have distinguishable pictorial actions, not identical footprints plus text. Reuse existing choice IDs/assets if available; arbitrary saved free text may remain optional with narration, not a required comprehension gate. |
| Access | At 320px, mute speech, use touch and keyboard separately, reduced motion, all nine locales; identify product, outgoing cost, incoming price and next action using visual cues. Record reviewer and screenshot per candidate; automated selectors are not child comprehension evidence. |
| Persistence | Reopen saved pitch after reload; no changed business values, rewards or completion simply by viewing panels. |

Work owns pitch and price UI; Claude owns candidate integration and state. Do not duplicate their implementation. Dot should retain independent visual review as pending. These are proposed tests of existing approved requirements, not additional features or certificate gates.
