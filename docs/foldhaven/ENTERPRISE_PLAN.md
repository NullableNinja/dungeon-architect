# Dungeon Enterprise • Implementation plan for Claude and Codex

29 December 2026 · Design review only · [Player experience and worked deal](ENTERPRISE.md) · [Business catalog](ENTERPRISE_CATALOG.md) · [Decisions DA-051 to DA-054](DESIGN.md#21-decision-register)

**Question to prove.** Can players explain why they would absorb a rival, retain the brand as a subsidiary or keep competing? Test one Cinderpeak street and one local purchase before building the wider economy.

**Scope.** Tommy approved the high-level direction and the ownership choice in DA-054. The [Lowchimney effects](ENTERPRISE.md#absorb-or-keep-the-brand) are proposals. The steps below are proposed engineering work. No live changes, save rollout, release or production screen design are implied. Claude owns runtime integration. Codex owns the design examples, independent verification and balance review. Tommy decides whether the test is fun and what advances. Synchronize with the current ledger before claiming runtime work.

## First playable test

Use a disposable midgame company. Start with a working Infernal Foundry parent, Cinderpeak discovered, and an optional Magma Slime Refinery delivery. A preset makes the decision reachable in minutes. The later opening teaches how to earn the same things.

1. Charter a Cinderpeak foundry and see ten contracts already served. Meet the tram's capacity requirement for 15 more. See the depot and trams change in the street.
2. Tap the night shift's cooling request. Offer gel or fit a backup pump. Show the cost or lost surplus sale. Both routes can qualify. Stamp ten contracts from Lowchimney on the city when the job completes.
3. At 35%, inspect Bram's offer. Decline it and continue, or preview the 20-contract purchase at capacity 50. Use independent starting snapshots for each comparison, including a snapshot with 2,000 available at the quote. A snapshot is never a repeatable cash grant.
4. Compare both choices before confirmation. Absorb to serve all 55 immediately. In a separate run, keep Lowchimney as a subsidiary, see five waiting and show Bram certifying the pump house bid. Upgrade capacity and see the queued orders start automatically. Let the player inspect the changed pressure log without a story spoiler.
5. Exit, reload and verify the same deed, earnings checkpoint and evidence. Replay from a clean fixture and earn the same majority without a purchase. Keep Sootglen visible as the next rival.

Exclude the 24-company rollout, parent acquisitions, leadership collection, prestige, currency exchange and mandatory cross-mode rewards from this test. No real-time waiting for NPC decisions. No redesign of the wireframe is required.

## Existing integration points

Reference tree [main at 12d40257](https://github.com/NullableNinja/dungeon-architect/tree/12d40257c6ac0ec39876cb6a936ef0ee51f79ba9). Recheck on the integration branch. Paths in the table are relative to `src/v04/` except where stated. Existing names and stored meanings stay intact.

| Current surface | Plan |
|---|---|
| `src/main.tsx`, `ui/V04App.tsx`, `ui/lazyScreens.ts` | Use the mounted V04 app and its `act` writer. Add one lazy Enterprise district with a reusable order/deed sheet. Existing Branch Offices and Competitor screens keep their current jobs. |
| `engine/rivalLadder.ts`, `engine/rivalLadderGold.ts` | Ladder Market Share already contributes +1% global Gold per point via `ladderGoldMult`. Label this pilot **Local contracts**. Derive its percentage independently. Never update `rivalLadder.marketShare`, ladder results or Gold. |
| `content/rivalLadder/firms.json` | Reuse the existing names, personalities and optional references to `lowchimney_boilers` and `sootglen_instruments`. Provide new local records alongside that 100-firm catalog. Keep the existing schema and ordering intact. A ladder win conveys no deed. |
| `engine/buyout.ts` | `investorBuyout` sells the player's operation and resets progress. **Acquire division** uses a separate transaction. Never increment `shares` or `buyouts`. Test that an ordinary investor reset preserves the proposed Enterprise records. A future Enterprise prestige needs its own retention rules. |
| `engine/branches.ts`, `engine/divisions.ts`, `engine/directors.ts` | Branch income, dungeon divisions and combat directors already have separate gameplay meanings. Keep Enterprise subsidiaries, rival licenses and regional staff in a distinct domain. Reuse bulk preview patterns where useful. |
| `engine/company.ts`, `engine/save.ts`, `ui/saveSlot.ts` | Propose optional versioned Enterprise state on `CompanyState`. Reuse `encodeSave`, `decodeSave`, `repair`, `createCompanyWriter` and `holdCompanyLock`. Retain `V04_SAVE_KEY` and epoch 2. Start with in-memory fixtures. |
| `engine/away.ts`, `engine/dungeon.ts` | Coordinate with `awaySummary`, `collectAll` and `restampRewound`. Enterprise needs its own time checkpoint and accounting. Existing `pendingIncome` and `claimIncome` settle dungeon income. |
| `engine/acts/sync.ts` | Keep `actsSync` authoritative for current story progression. A purchase can record access to an optional document. It cannot advance a story chapter. |
| `engine/features.ts`, `src/previewIsolation.ts` | Lead adds an opt-in switch, off for live. Verify feature-off loads preserve unknown Enterprise data. For later integration tests, VITE_PREVIEW=1 isolates prefixed storage after an initial copy. Exercise storage-denied cases with a disposable profile. Never assume a shared-origin preview alone guarantees isolation. |

## Delivery order and acceptance

Each row should be separately reviewable. Ship nothing to the live game as part of the design exercise.

| Step | Work and responsibility | Evidence needed to proceed |
|---|---|---|
| E0 · Contract | Claude and Codex reconcile current code, agree IDs, branch ownership and the fixture. Tommy reviews the proposed takeover rules. | Both named firms resolve. Confirm that none of the live currencies, ladder fields or resets are overloaded. |
| E1 · Simulation | Claude builds a pure catalog-driven market and quote functions. Codex checks the fixture independently. Start in memory with one region, one industry and two rivals. | All eight orders total 100. Both purchase options and the organic path reach 55. All orders can be won without an acquisition. Disabled or unaffordable actions cannot mutate state. |
| E2 · Street | Claude shows customer buildings, shipments, competitor seals and a single review sheet behind a test switch. | Watch first-time players find the open job, win it, turn down the offer, reopen it and explain the queue. No hidden scroll requirement to see the price or balance. |
| E3 · Persistence | After the choice is worth keeping, integrate save repair, single-writer settlement, offline accounting and recovery. | Replay the acceptance cases below on legacy and new fixtures. Verify data isolation before testing on a phone. |
| E4 · First company | Add the Slime Farm, parent automations, open-market fallback, regional survey, charter, supply route and supervisor. | Reach the Cinderpeak example from a fresh company via Enterprise alone and via raid salvage. Confirm both paths grant a single starter benefit. |
| E5 · Expansion | Try a second region, a rival with two local deeds, one director, policy limits and one mega-project. Test a whole-company offer only after local purchases work. | Add the new district through data. Confirm no double charge, inherited production, meaningful staff choice, one offline summary and a path for non-buyers. |

**Later decisions.** Tune against a new company, an established company, a return after eight hours and a much larger empire. Compare organic growth, early acquisition and mixed portfolios. Measure time to first automation and first majority, unnecessary taps, idle contracts, revenue per minute, payback, source of each currency and choices made. If one strategy wins every comparison, revisit the alternatives before writing dozens of markets.

## Proposed data and command boundaries

Use versioned, validated definitions independent of display text. The following are suggested new fields. Keep existing project identifiers and casing.

| Record | Minimum contents |
|---|---|
| Business and branch | Parent business ID, region, eligibility, charter price, capacity curve, independent revenue, shipment options, relevant milestone IDs and art references. One owned branch per business and region. |
| Market | Stable region and industry IDs, catalog version and order IDs. Each order has a positive whole weight, initial holder, qualification alternatives, service reward and visible destination. Validate exactly 100 total and one signature order per saleable local rival. |
| Rival division | Local ID, parent brand ID, market, optional existing firm ID, signature order, asset price, per-contract price, benefits keyed by ownership choice and optional evidence ID. Keep hidden ownership outside pre-reveal display data. |
| Player enterprise | Schema version, dedicated revenue balance, last settlement time, fractional carry, earned starter entitlement, businesses, branches, pinned routes, spending limits, assignments and market records. |
| Player market | Order ownership and acquisition source, completed project IDs, purchased division IDs with their ownership choice, evidence IDs and revision. Keep original wins distinguishable from purchases. Derive share, active count, queued count, qualification and prices from this state. Never save a second editable percentage. |
| Receipt | Stable purchase ID, revision, selected ownership choice, transferred order IDs, charged amount, acquired asset and evidence IDs. Reopening a receipt has no gameplay effect. |

- **Validate catalog first.** Reject duplicate IDs, unresolved references, impossible milestones, unsafe numeric ranges, self-funding loops and a market with no route to every order without purchases. Provide a specific migration when an existing market's order weights change.
- **Compute, then commit.** Pure projections answer “can I charter?”, “can I win this order?” and “what exactly will this cost?” Use an explicit game timestamp. Bind each quote to market, division, revision, terms, membership and the explicit choice of `absorb` or `subsidiary`. Changing the choice refreshes the preview. An updated balance from routine income alone should not force dismissal. Check available funds after any protected reserve.
- **Deal transaction.** Settle elapsed time at the old rate in a draft. Recompute eligibility, ownership, terms and funds from authoritative data. On a mismatch, discard the draft and refresh the offer. On acceptance, transfer the remaining IDs, preserve previously earned sources, debit once, retire the bought orders, record exactly one ownership choice, grant the workshop and evidence once, increment revision and persist as one state transition. A failure to save must never show a durable success. Reload the last complete revision on conflict. Protect against double tap, replay and a second tab.
- **Benefits.** Derive the selected effect from the saved deed. Absorption adds five local service slots in the pilot. The subsidiary supplies a reusable qualification on eligible jobs. Never issue both effects. A certificate cannot transfer orders by itself. Reject an absent or invalid choice on purchase. Keep a signed deed fixed for the pilot. Do not duplicate a benefit on reload, prestige, a parent purchase or another confirmation.
- **Income.** Active contracts equal the smaller of owned contracts and effective service capacity, including any absorption slots. Pay the active count times the regional rate in addition to ordinary production. Cap it at 100 contracts. For the fixture, use 2 Enterprise Revenue per served contract per minute. Count each interval once. Carry fractional earnings across interval boundaries. Use bounded exact integers for the test and a separately reviewed large-number strategy before exponential scaling.
- **Time.** Settle before changing capacity, ownership, policy or staffing. Advance the stored checkpoint exactly once even when the away limit discards time. Clamp clock rewinds, prevent replay on clock recovery, and skip unattended acquisitions. For the pilot the same production rule applies online and offline within the declared limit. No real-time NPC theft or expired offers.
- **Recovery.** An older company without this optional field remains usable. Never infer local ownership from old ladder points. A newer or invalid Enterprise version should be preserved, with its transactions disabled and a recoverable error shown. No silent replacement with a new cash grant. Preserve receipts and owned orders if the feature is switched off and back on.

## Acceptance examples

| Case | Action | Expected outcome |
|---|---|---|
| Organic | Charter, win tram, night shift, school and kiln | 10 → 25 → 35 → 45 → 55. The unbought workshop remains available at 600. Zero contracts change hands if purchased now. |
| Mixed | At 35, with 2,000 free, buy Lowchimney, then earn Sootglen's three lots | Price 1,200. Balance 800. Holdings 55 → 70 → 85 → 100. Only 35 points qualify as earned immediately after signing. |
| Early | Try buying at 10, or at 25 without the signature win | Explain missing conditions. Having abundant revenue or winning the ladder never skips them. |
| Counteroffer | At 35, earn another 10 from Lowchimney while its old offer is open | Old quote rejected. Revised offer is 900 for ten contracts and the workshop. |
| Absorb | From 35 with 50 slots, absorb Lowchimney | 55 owned and served, no queue. 110 per minute, 30-minute payback. Upgrade base capacity to 55 and verify 60 slots but only 55 paid. No lab qualification. |
| Subsidiary | Keep Lowchimney and inspect the pump house job | Reliability condition met, no automatic award. Bram and the original sign remain. No bonus slots. Payback at signing is 40 minutes. |
| Preview | Toggle both choices before purchase, cancel, then replay the unselected quote after signing | No preview mutation. One purchase can succeed. Reload preserves the choice, staff, history and clue once. |
| Capacity | Keep the subsidiary with 55 contracts and capacity 50, then expand to 55 | 50 served, five waiting, 100 per minute. Then 55 served, zero waiting, 110 per minute. Ownership stays 55. |
| Time boundary | At 35 served, earn ten minutes, retain the subsidiary at capacity 50, earn ten more minutes | Contract earnings alone are 700 + 1,000. From 2,000, less 1,200 paid, the end balance is 2,500. The same test with absorption gives 2,600. Reopening adds zero at that instant. |
| Refusal | Decline, switch districts, spend elsewhere, return below the price | Offer persists. Insufficient funds leaves orders, receipt and balance intact. No pressure to spend. |
| Duplicate | Confirm twice, reopen a saved receipt, replay a stale tab | One deed, one charge, one clue. Capacity and income remain derived. |
| Isolation | Buy the local division and inspect the ladder, saves, other markets and story | Gold, ladder rewards, investor shares, other deeds and chapter remain unchanged. An ordinary investor reset must not delete the deed. |
| Story | Play with early acquisition, late acquisition and no acquisition | Compare optional paperwork at the authorized reveal. Mandatory evidence and story ending remain accessible in all three paths. |

### Verification before any integration request

- Extend the engine tests with independent fixtures and bad inputs. Run the existing Vitest suites including `rival-ladder-guard`, `rival-ladder-content`, `v07-buyout`, `pkgc-branch-rules`, `save-corpus`, `v1-away-pay`, `v092-saves-safety` and `v08-away-goals`. Run `npm test` and `npm run build` on the proposed runtime branch.
- Check 320×640, 390×844 and 430×932, then a physical Android phone. Exercise Back, comfortable thumb reach, 44-pixel minimum targets, text enlargement, reduced motion, focus return, backgrounding, cold restart, stale offers and storage failure. Verify the public game and its save remain untouched.
- Record exact revision, fixture, actions, results and remaining uncertainties in the ledger and matching work log. These runtime tests remain future work.
