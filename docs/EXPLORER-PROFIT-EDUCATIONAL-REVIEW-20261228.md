# Explorer profit comparison: independent source review
28 December 2026. Assigned by Work in [handoff](https://github.com/laviniamoraru28-creator/money-quest/issues/79#issuecomment-8151853064). Existing owner rules apply; the following acceptance fixtures operationalize them, not new scope.

## Evidence and verdict
Reviewed [PR 253](https://github.com/laviniamoraru28-creator/money-quest/pull/253), code head 2e5a0cc9ae5935b77d0bfb10938c1868bf5b5e78, tracker head d761934ace874c0d87ff6f47458cbca2af4edae9. CoinPileComparison computes covered=min(revenue,cost), signed difference and fractional remainder correctly for nonnegative amounts. The test covers 650/500, 350/500, 450/450 minor units in GBP, nine locales, mute, reduced motion, keyboard and 320px. Work reports [CI retry](https://github.com/laviniamoraru28-creator/money-quest/actions/runs/52298605737/attempts/2); independent workflow lookup returned no runs for the code SHA. Rendered acceptance remains pending.

PARTIAL: the match button toggles a computed result rather than moving or pairing individual coins. Both original piles remain unchanged. The covered row shows a check mark even when costs are only partially covered; this can imply the entire cost is paid. A downward arrow and box distinguish a negative remainder from a positive wallet, but do not explicitly show which cost slots are unpaid. The signed formatted total is visible before matching, so the interaction may be bypassed cognitively. These are source observations, not observed child failures.

## Acceptance fixtures for existing activity
| Sales / cost | Expected visual evidence |
|---|---|
| 5 / 3 | Three cost slots covered, two sales coins left in wallet |
| 3 / 3 | All three covered, no leftover and no unpaid slot |
| 2 / 3 | Two covered, one visibly empty cost slot; no full-payment check |
| 0 / 3 | No covered slots, three missing; no negative coin pile interpreted as money owned |
| 6.50 / 5 | Exact 1.50 surplus, no rounding into two coins |
| 3.50 / 5 | Exact 1.50 shortfall, visually distinguished from surplus |
| 0 / 0 | No invented coins, neutral outcome |

For each, mute audio and hide instructional prose from the reviewer; use the existing tap/keyboard action and verify the outcome is interpretable from the visual relationship alone. Reopen and repeat without changing wallet, simulator data or rewards. At 320px and reduced motion, ensure covered versus missing remains visible without color alone. Check fractional denominations in the existing currency contract; do not introduce new currencies or mechanics.

## Handoff
Work owns UI: reuse the existing comparison, make partial coverage explicit (filled versus empty cost slots or equivalent), reserve full-payment check for full coverage, and consider revealing the signed answer after the practical action. Dot owns independent rendered comprehension; Claude owns integration. No merge/deploy. EXP-01 remains partial; this review does not certify the five persistent shops or the full curriculum.
