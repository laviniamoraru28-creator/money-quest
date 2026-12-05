# Printable educational audit — 3 December 2026
Source audit, not PDF rendering or browser acceptance. Main sources: [registry](../src/content/worksheets.ts), [generator](../scripts/generate-localized-worksheets.py), messages/{locale}.json curriculum keys, IMPLEMENTATION-TRACKER MIS-04. Registry has 20 lesson sheets (6 Explorer, 8 Builder, 6 Strategist), plus one answer guide per locale. Thus 180 activity sheets and 9 guides, not 189 activities or 60 per language. No new quota approved. All 180 source quiz keys exist and correctAnswer matches an option; this is structural validation only, not semantic translation validation.
Generator uses identical story/quiz/challenge template for all bands, with text options and writing lines. All six Explorer sheets therefore need practical visual redesign before being advertised as independently accessible Explorer resources. Adult instructions separate; optional assisted use is not equivalent to independent completion. Preserve legacy URLs and answer guides; no compulsory printable for certificates.

## Individual English source review and proposed replacements
| Registry number / lesson | Finding | Proposed practice and answer evidence |
|---|---|---|
| 01 explorer-money_basics-l1 | Coin recognition alone excludes digital money | Match coins and card to checkout demonstrations; pay two pretend coins for apple |
| 02 builder-money_basics-l1 | Work is one source of income, not the only source | Match wages, gift and sale examples; distinguish earning from receiving; pretend card only |
| 03 explorer-saving-l1 | Text definition and daily wording | Move five tokens into jar across five simulated turns, no real attendance |
| 04 builder-saving-l1 | Assumes allowance | Fictional 12-unit goal, 3 per week = four weeks; allow other plans |
| 05 strategist-saving-l1 | Interest explanation needs rate assumptions | Compare 100 at fictional 5% annual compound rate: 105 then 110.25, versus no interest; discuss inflation and fees |
| 06 strategist-currencies-l1 | Exchange-rate direction and fees absent from quiz | Fictional 1 A = 2 B; 10 A yields 20 B before fees; 2 B fee yields 18 B; no live quote required |
| 07 explorer-scams-l1 | Written message and real-message challenge | Illustrated suspicious prize popup; close and choose trusted adult symbol; never click real link |
| 08 builder-scams-l1 | Urgency is warning, not proof | Compare fictional urgent and legitimate notices; verify independently with adult |
| 09 strategist-scams-l1 | Emotion mechanism overgeneralised | Compare impersonation, urgency and quiet fraudulent invoice; verify source, not emotion alone |
| 10 builder-giving-l1 | Family giving disclosure unnecessary | Allocate fictional 10 tokens across needs, saving and optional giving; zero giving valid if justified |
| 11 explorer-digital_money-l1 | Card is payment instrument; no need for real transaction | Tap pretend card and observe 5 minus 2 = 3 balance; compare cash checkout |
| 12 builder-digital_money-l1 | Incorrectly equates confirmation with actual movement of money | Distinguish approved, pending, declined, settled; check fictional receipt and balance; do not pay twice blindly |
| 13 strategist-digital_money-l1 | Physical action claim not universal | Compare fictional cash and digital logs, reconcile 20 minus 3 minus 4 = 13; discuss alerts and accessibility |
| 14 explorer-investing_basics-l1 | Written abstract comparison | Manipulate two pots: fixed token count and simulated value 5→4→6; no real investment |
| 15 builder-investing_basics-l1 | Company performance does not guarantee share price | Fictional share 10→8 despite good sales; discuss expectations and uncertainty |
| 16 builder-junior_isa-l1 | UK-specific product | Label UK example, normally withdrawal at 18; generic long-term goal alternative for other contexts |
| 17 strategist-junior_isa-l1 | Tax-year figure needs official review before publication | Retain dated UK example only after official check; generic comparison of access, risk and contribution limits |
| 18 explorer-needs_wants-l1 | Coat depends on weather/context; written quiz | Pack visual winter trip bag; accept contextually suitable warm clothing and AAC choices |
| 19 builder-needs_wants-l1 | Laptop need depends on available alternatives | Compare school device loan, shared device and purchase; justify access need rather than ownership |
| 20 strategist-needs_wants-social-pressure-l1 | Sound concept; personal disclosure unnecessary | Annotate fictional adverts, identify FOMO and compare alternatives; no real purchase |

## Locale evidence
Source blob SHAs: en 55a6a6f4662462c66764696311f4999c985fd456; ro 1090a96b1e15bbd4d38149c5d060717dc111491c; es 016947a7ef0aa39791af1d4ea5e599f6f5cefb79; fr 7705a694127bc0c08e9cfedcb9c658c40e4e5333; de 2298a8391e0abc807bfcde43230ade18ce4dcdd6; it 6c64f2810efa13e2e61ac29110523f888c1d5a37; pt 2d3e8254b05c491bd6a64511c25ce258f6163448; nl 3efe5e4dcabf3140525339cf5e7915504180cb57; pl cda6c55cc5de8684a97e90319e615be73d47d288. Each 20/20 exact answer-option matches. No native-language signoff claimed.
## Acceptance and handoff
Work: reuse registry and redesign six Explorer sheets with cut/sort/match/manipulate and adult-only guidance; Builder printables remain practice, not replacements for animated lessons. Claude: preserve generator/legacy URLs, test unique IDs, answer-key consistency, page counts, font coverage, print margins and actual downloads. Educational coordinator: semantic review nine locales, country-specific claims and actual PDF page inspection; check new resources against competency matrix and INC-10 evidence register. No PDF binaries inspected in this pass. No app edits, merge or deploy. Existing parent FAQ messages/en.json parentInfo.pq2Body/pq3Body describe seven worlds and reading/quiz workflow; update only after actual new curriculum verified. Remaining: semantic translations, asset/print rendering, independent browser audit; no claim of release readiness.
