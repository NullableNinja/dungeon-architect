# Playtest and regression cases

[Start here](README.md) · [Delivery order](DELIVERY.md) · [Demo instructions](../play/README.md) · [Design fixture](cinderpeak-fixture.json)

These are proposed checks. Record the exact revision and evidence for each run. A successful arithmetic check says nothing about how the interface feels on a phone.

## Five-minute review

Start a clean demo. Give the player a goal, then let them try it without a walkthrough. Record the first hesitation and the words they use to describe the outcome.

| Goal for the player | What to observe |
|---|---|
| Get the farm working while you go elsewhere. | Do they find the first batch and recognize automation by watching the scene? |
| Help the tram depot, then win the night shift. | Can they tell the difference between a delivery and an order? Do they understand what the pump costs? |
| Become the majority supplier. | At 35 contracts, can they find the acquisition, decline it and decide between competing and buying? |
| Explain why the boilers matter. | Can they distinguish ownership, service capacity and waiting demand? Do they spot Bram's benefit before taking the next job? |
| Look for a clue. | Does the paperwork reward curiosity without explaining the conspiracy early? Can a non-buyer still find the essential evidence? |

Repeat with separate starts for absorption, the branded subsidiary and organic growth. Try 320×640, 390×844, 430×932 and a physical Android phone. Check one-thumb reach, 44 CSS pixel targets, enlarged text, screen-reader labels, reduced motion, Back, sheet scrolling, backgrounding and a cold restart. Keep device results distinct from emulation.

## Deterministic engine checks

The [JSON fixture](cinderpeak-fixture.json) is independent test data for the proposed production engine. Each order tuple lists a test label, weight and current holder. Labels are local to this fixture. Resolve them to catalog IDs in a test adapter. Never load the fixture as a save. Use the [demo engine](../play/engine.js) and [demo notes](../play/README.md) for actual demo pacing, bonuses and state fields.

Run `node docs/foldhaven/claude/verify-example.mjs` from the repository root for a [small comparison check](verify-example.mjs). The script supplies explicit millisecond timestamps and invokes the standalone engine in memory. It checks the fixture, both deeds, the changing price and the timing example. It never opens a browser save.

**Separate the clocks.** For the signing comparison, hold time fixed and start with 2,000 spendable. For the timed comparison, reset to that state, accrue ten minutes before signing, then ten more after signing. Both isolate customer contracts. The playable example can also earn farm income. With the gel delivery active, the farm adds 90 per minute, or 1,800 during the twenty-minute example. Expect 4,400 total for absorption and 4,300 for the subsidiary. Remove that farm income to compare D6.

| Test | Action | Expected observation |
|---|---|---|
| D1 | Start at the fixture and open both offers. | Eight orders sum to 100. Player owns 35, Lowchimney 20 and Sootglen 45. Both quotes cost 1,200. Preview and cancel preserve the state. |
| D2 | Select absorption and confirm twice. | One charge, one deed, 55 served. The second confirmation has no effect. The lab condition remains unmet. |
| D3 | Start over, keep the brand and inspect the pump house. | Five contracts wait. Bram satisfies the certification condition. The player still needs to win the bid. With 55 slots all 55 pay. |
| D4 | Win school while holding the original quote, then win kiln. | The old quote fails. New prices are 900 then 600. At 55 owned there are no Lowchimney customers left to purchase. |
| D5 | Earn all three Sootglen lots organically after reaching 55. | 70 → 85 → 100, with no extra deed. Unearned ladder bonuses and story chapters stay locked. |
| D6 | Test the separate timing case and repeat the last timestamp. | Final balances of 2,600 for absorption and 2,500 for the subsidiary. The repeated timestamp pays zero. |

- **Optional side trips.** Play Defense, reach Hollowbell and read the Chronicle from both viewpoints. Check that an optional witness note cannot duplicate a contract, force a takeover or unlock the campaign ending. Leave and resume a run without losing the pending choice.

## Integration checks

- [ ] **Old and future saves.** Load a company from before Enterprise, one with a signed deed, one with an unknown future Enterprise version and one with a corrupt local order. Preserve unrelated state. Prevent unsafe writes and silent starter re-grants.
- [ ] **Concurrency.** Confirm from two tabs, exhaust storage on a disposable profile, interrupt a write and retry. One durable order transfer, one receipt and one evidence grant survive. A tab without write ownership cannot sign.
- [ ] **Time.** Test single versus split intervals, fractions, clock rewind and recovery, the configured absence cap and repeated collection. Settle at the old rate before changing capacity or a route. No loss of customers while away.
- [ ] **Boundaries.** Compare Gold, ladder Market Share, investor shares, existing branches and story position before and after acquisition. Replay the Chronicle and try an ordinary Investor Buyout. Preserve the deed. Avoid duplicate grants.
- [ ] **Rollout.** Compare feature off, on and off again. Check the production app still opens and its save is untouched by demo actions. Verify eligibility without any linked supplier.

For an integration checkout matching the reviewed package, use Node 22.12 or later and the repository lockfile. Run `npm ci` in a clean checkout, then `npm test` and `npm run build`. See the [existing regression suites](../ENTERPRISE_PLAN.md#verification-before-any-integration-request). The static example needs no npm installation.

**Report per case** — revision, build, device or emulator, viewport, fixture, steps, expected and observed result, evidence, pass/fail/untested, next owner. Use synthetic saves only.
