# Redesign v2 · Lane 3 (gear and money) · audit of v0.30.0

**Status:** draft audit, design phase. No game code changed. **Author:** Claude (Lane 3 designer).
**Build:** v0.30.0 at `7e901f9`, `npm run build` then `npx vite preview --port 4883`, Chromium (Playwright), 390×844, touch.
**Saves:** `tests/fixtures/saves/fresh.json`, `3h.json`, `20h.json` (seed `golden-a`). The away-sheet runs back-date
`lastActive` as the fixture stores it; every other run stamps it to now so no away sheet covers the room.
**Screenshots:** [`before/`](before/) (25 WebP files, named by save and state).

Rooms: **Gear** (inventory, equip, auto-equip, the stockroom cap, Clear-out Sale), **the Forge**, **the Treasury**,
**the HQ desk**, **the wallet**.

---

## 1. What confuses (by room)

Each line is something seen on the build, with the save it was seen on.

### Gear (inventory, equip, auto-equip, stockroom, Clear-out Sale)

| # | What the player sees | Why it confuses | Seen on |
|---|---|---|---|
| G1 | The first Inventory screen shows **no items**. A bones and gems plaque (a repeat of the HUD), two big buttons, three tabs, an "Item Audits" chip, a 7-control Clear-out Sale and 7 filter chips come first. The grid starts below the fold. | The room is about gear, and the gear isn't on screen. | 20h `20h-inventory-first-screen` |
| G2 | **Two or three tomato buttons** on one screen: Auto-equip best gear and Sell 1 on Inventory, and Auto-equip and Optimise and upgrade on the Forge. | Which one is the main action? This fails doc 51 M-c. | 3h, 20h |
| G3 | The item file for a **Mythic Performance Bow, Lv 21**, says "In storage, not worn." It has stats but no comparison, and no Equip button or "who should wear it". | Why is my best item in a drawer? Is it better than what my monsters wear? To equip it the player has to leave for Crew, open the right monster and find the slot. | 20h `20h-item-file-mythic-unworn` |
| G4 | Auto-equip answers "**Auto-equip: 19 changes.**" in a toast. | Who got what? How much stronger are they? The Crew menu also says "Auto-equip after raids: on", yet 19 better items were sitting unworn. | 20h `20h-auto-equip-toast` |
| G5 | "**200 of 200 items**" in small grey text. Nothing says it is a cap, that the 90 worn items count toward it, or what happens next. The engine (`grantItem`, actions.ts:135) **silently sells the cheapest common or uncommon** when a 201st item arrives. | Why is the stockroom full, and where did my loot go? A 2-item Supply Crate bought at the cap revealed **one** item. A Claim all promising "+8 gear" showed 4 items. | 20h `20h-supply-crate-one-item`, `20h-claim-all-result` |
| G6 | The Clear-out Sale opens on "Common · Sell 1 · 19 gold". The tiers don't show their counts, so the player has to tap each one to find out. Sell (gold) and Salvage (bones) sit side by side with no hint of which is worth more. | Is clearing out worth it? Which button should I press? | 20h |
| G7 | Bones appear twice: 2,785 in the HUD and 2.8K in the room plaque. **Gems have two icons**: a red cut gem in the HUD and wallet, and a purple pentagon in the Gear plaque. | Are these the same thing? | 20h |
| G8 | Policy pop-ups ("New jobs at the Forge", "New Title: Associate") cover the bottom half of the room the first time it opens. | Information arrives before the player has seen the room. | 20h |
| G9 | Fresh company: an empty stockroom still shows the full Clear-out Sale with a disabled "Sell 0 · 0", plus filters and sort. | Too much chrome for "you have no gear yet". | fresh `fresh-gear-empty` |

### The Forge

| # | What the player sees | Why it confuses | Seen on |
|---|---|---|---|
| F1 | **Optimise and upgrade also spends gold.** At 3 h it took **407 of the player's 410 gold** (plus 384 bones) for +75 levels. The gold sits in 11 px type inside the button. | Gold at 3 h is hire money. The verb says "upgrade with bones" (the room's own help line); the gold cost is a surprise. | 3h `3h-forge`, `3h-forge-after-optimise` |
| F2 | "12 better spares put on first" is a side effect inside the summary line, and the toast doesn't name them. | Optimise also re-equips the crew, but the player can't tell who changed. | 3h, 20h |
| F3 | The Forge tab carries a **padlock** while upgrading is open. The lock stands for the rank 3 extras (merge, reforge, salvage). | Can I use it or not? | 3h |
| F4 | ×1 / ×10 / Max / All: "All" means +1 on every worn item, and "Max" means as many levels as the bones buy. Only the summary line tells them apart. | Two buttons that sound the same. | 3h, 20h |
| F5 | After the tap: "Forge: +24 levels on 24 items for 2.7K bones." There's no power change and no "what's next". | Was it worth it? | 20h |
| F6 | "Upgrade one item instead · 90 worn" is folded, but its 90 rows are still in the DOM (**1,587 nodes** for the Forge). | Performance (§4). | 20h |

### The Treasury

| # | What the player sees | Why it confuses | Seen on |
|---|---|---|---|
| T1 | Once contracts unlock, the Treasury tab opens on **Executive search: Hiring and Mythic Contracts**, which hire monsters. The chests are below the fold. | The chest room leads with a hiring product (and so does the Tavern). | 20h `20h-treasury-contracts-first` |
| T2 | Switching to Treasury inside Gear leaves the HUD on gold and bones. Chests are priced in **gems**, which aren't in the HUD. | The price's currency isn't on screen. | 20h |
| T3 | There is **no shelf of earned, free chests**. The Case Files "free legendary chest" was opened invisibly inside Claim all, and its 4 items appeared mixed with the supervisors' takings. | A free legendary chest should be the best moment of the day, and here it's a line item. | 20h `20h-claim-all-result` |
| T4 | A 2-item Supply Crate revealed 1 item at the 200 cap (see G5). | Did I get robbed? | 20h |
| T5 | The pity line ("Guaranteed Legendary within 10 chests") shows, but nothing shows how far gems are from the next chest: 17 of 120. | No visible progress (doc 51 M11). | 20h |
| T6 | The chest reveal's tomato "Equip best" doesn't say whether anything in the chest beats what's worn. | Equip what? | 20h |

### The HQ desk (in-tray, Claim all, tiles, search)

| # | What the player sees | Why it confuses | Seen on |
|---|---|---|---|
| H1 | "Claim all · 2" with 3 rows in the tray. Afterwards the Board Meeting envelope stays, and nothing says why: it needs a choice. | What did Claim all claim, and why is one left? | 20h `20h-hq-intray-full` |
| H2 | The result card "In-tray cleared · 2 claimed" lists +209.2K gold, +168 souls, +1 gem and 4 items. The supervisors' row had promised +8 gear, and the legendary chest gave 4 more. | There's no per-source breakdown: 12 items were promised and 4 shown (the stockroom cap ate the rest, G5). | 20h `20h-claim-all-result` |
| H3 | The tile "Competitor Analysis · 0 · **vouchers**" counts **Exit Interview vouchers** (free hires). The Site Visit itself runs on **Travel Vouchers**. | Two different currencies share the word "voucher", and the tile shows the wrong one. | 20h `20h-hq-desk` |
| H4 | The fresh in-tray holds two "Go" rows (a free hire, free training) and no Claim all. That's correct, but the rows look the same as claims. | Is it a claim or a link? | fresh |
| H5 | Search ("Find a department") and A to Z work. Search can't find a currency ("souls" finds the Strategy Board only by its line). | Minor. | 3h |

### The wallet (currency sheet)

| # | What the player sees | Why it confuses | Seen on |
|---|---|---|---|
| W1 | The wallet lists **4 resources** (gold, souls, bones, gems). The game has at least **9**: those four, **Red Tape** tokens (per raid, max 3), **Exit Interview vouchers** (free hires), **Travel Vouchers** (Site Visit days), **Intel** (Competitor Analysis nodes), and **gem dust** (kept by the engine, hidden since v0.9). | "Which currency does what?" can't be answered in one place. | all saves |
| W2 | The HUD shows two coins chosen per room: gold and souls, swapped to gold and bones in the Gear room. Each has a **"+"**, which on a phone reads as "buy more". | Nothing can be bought (Priya rule), but the "+" says it can. | all |
| W3 | Blurbs are vague or contradict the lists. Souls: "Permanent upgrades" (which?). Gems: "Supervisors trickle it in slowly", while the earn list puts first clears and champion raids first. | Not plain enough to act on. | all |
| W4 | Earn and spend rows are bare links with no amounts or rates. The player can't see, say, "supervisors pay ~224K gold/h" or "next Strategy Board node: 60 souls". | The wallet doesn't say how much, so it can't help plan. | 20h |

### Engine-measured (the same saves, through the engine's own functions; [`tools/extract-data.test.ts.txt`](tools/extract-data.test.ts.txt))

| # | Finding | Numbers (20h unless noted) |
|---|---|---|
| E1 | **Auto-equip lowers some monsters' PWR**. Its score (`itemScore`: crit damage, gold find) is not the PWR the game shows. 19 changes touch 7 monsters, and items move in a circle: the Legendary Wand of Oh No goes from Fennel to Matilda, and an Uncommon Spork goes the other way. | Net +2,487 PWR. But Fennel 16,422 → 9,839, Thimble 16,023 → 7,542, Nubbin 20,753 → 15,755, while Munch, Matilda and Gail gain 6–9K each |
| E2 | **The best spare items aren't worn.** Auto-equip doesn't pick the unworn **Mythic Performance Bow**. | The bow on Bramble: 15,015 → 21,206 PWR (**+6,191**), replacing an Epic Ultimate Pie Server. The Legendary Executive Power Suit on Nubbin: +9,371 |
| E3 | **The Forge's Max is a weak buy, and nothing says so.** | Max: +24 levels, 2.7K bones, 4.3K gold → total crew PWR 413,484 → 414,729 (**+0.3%**). 3h: +75 levels for 384 bones and 407 gold → 9,920 → 10,130 (+2.1%) |
| E4 | **The next overflow sale is predictable**, yet the player never sees it. | The next drop at 200/200 sells the Mop of Malice (uncommon, 17 gold) |
| E6 | **A power-safe Equip best is worth far more than today's Auto-equip**: a greedy pass that only makes swaps raising a monster's power (the [Tommy] proposal) | 20h: **+222,830 power over 40 changes** (+54%) vs today +2,487. 3h: +1,002 over 25 vs today +13 over 12 |
| E7 | **At the cap, every chest item costs a spare**: openChest at 200/200 keeps some new items and sells the rest plus old spares | Supply ×1: 2 paid, 1 kept, 2 spares sold. ×10: 20 paid, 9 kept, 20 sold. Case Files chest: 4 kept, 4 old spares sold |
| E5 | **The wallet's hidden resources are real balances.** | 20h: 1 Travel Voucher, 0 Exit Interview vouchers, 0 Intel, gem dust 0.48 (hidden); the next Strategy Board node costs 165 souls (43 held) |

---

## 2. Taps for the key tasks (before)

Counted from the bottom bar (any tab root), on the 20h save unless noted. A first-visit policy pop-up adds one tap ("Got it").

| Task | Route today | Taps |
|---|---|---|
| Equip the best gear (everyone) | Crew → Crew actions → Auto-equip best gear | 3 (the Gear route: Town → directory → Forge → Go in → Auto-equip = 5) |
| Equip one specific item (the unworn Mythic bow) | Item file has no Equip: Crew → find the right monster → Gear tab → weapon slot → pick the bow | 5+, and the player has to guess the monster |
| Upgrade (all worn gear) | Town → directory → Forge → Go in → Optimise and upgrade | 5 |
| Open a chest (Supply ×1) | Town → directory → Treasury → Go in → scroll → Open → Back to work | 6 + a scroll |
| Claim everything | HQ → Claim all → Back to work, then the envelope: Open → Board Meeting → choose | 3 (+3 for the envelope) |
| Find out what souls are for | Souls coin "+" → the wallet → scroll to "Souls: spend here". From the Gear room, where souls aren't in the HUD: Gold + → Souls row → scroll | 1–2 + a scroll |
| Find out what Red Tape, Intel or a voucher is for | Not in the wallet. Menu → Handbook → find the page | 3–4, if the player knows the word |

## 3. Render cost (before), 20h save

Chromium with CDP `Emulation.setCPUThrottlingRate` 4, 390×844 at DPR 2. Each figure is the longest long task within
1.5 s of the tap, over 3 runs (min/median/max). There's no GPU in the sandbox, so compare builds only with each other.

| Tap | Longest task, ms (3 runs) | Median | DOM nodes after |
|---|---|---|---|
| Open the wallet | 62 / 67 / 70 | 67 | 248 |
| Open HQ | 92 / 98 / 138 | 98 | 208 |
| Go in: Gear (opens on Forge) | 131 / 154 / 185 | **154** | **1,602** |
| Inventory tab | 52 / 195 / 226 | **195** | 616 |
| Forge tab | 72 / 100 / 101 | 100 | **1,587** |
| Optimise and upgrade | 111 / 119 / 167 | 119 | 1,583 |
| Treasury tab | 53 / 72 / 103 | 72 | 191 |
| Auto-equip | 0 / 51 / 78 | 51 | 613 |

Reading: the Forge's folded per-item list (90 rows, 4 buttons each) costs about 1,000 DOM nodes nobody sees. The Inventory
tab draws 60 cells, each with a monster sprite badge for the wearer. Both are the targets.
Probe: [`tools/perf.cjs`](tools/perf.cjs) and [`tools/walk.cjs`](tools/walk.cjs), with the work log ([worklog](../../../../worklogs/claude/20261226-claude-redesign-l3-001.md)).

## 4. Direction for the prototypes (to be built on the orchestrator's kit)

1. **One job per currency, said everywhere.** In the wallet, each resource gets one line, "**Spend at** <room>", with a
   button that goes there, plus its best source and rate. The rooms are grouped:
   - **Everyday money:** gold.
   - **Room money:** bones (the Forge), souls (the Strategy Board), gems (the Treasury and contracts), Intel (Competitor Analysis).
   - **Passes and tokens:** free-hire passes, Travel Vouchers, Red Tape (raid only).

   Gem dust stays hidden. The "+" on HUD coins becomes an "i"-free tap target with no plus (proposal).
2. **Gear shows gear first.** The grid sits on the first screen. "Better than worn" arrows go on cells. The item file
   gets an **Equip on <best monster> (+N PWR)** button. Auto-equip opens a receipt: who changed, old → new, +PWR total.
3. **The stockroom says it is a cap.** A "Stockroom 200/200" bar, with worn items shown as their own segment. A warning
   from 190. Overflow is shown, never silent: "1 common sold for 19 gold to make room". *Proposal for Tommy:* hold
   overflow in a "Loading dock" instead of auto-selling.
4. **The Forge spends bones only by default.** Gold appears as its own line with a guard, and Optimise never spends below
   a gold floor (*rule proposal*). The padlock goes from the tab. Max and All are renamed "As many as bones allow" and
   "+1 on everything".
5. **The Treasury leads with chests.** Earned crates come first, then gold and gem chests with progress bars; contracts
   move to the Tavern. Free chests from the in-tray land on the shelf instead of opening invisibly.
6. **Claim all says what it claimed**: one receipt row per source. Rows that need a choice are labelled "needs you"
   and sorted below.
7. **Performance:** the per-item Forge list is rendered only when opened, and the Inventory grid is virtualised to the
   visible rows.

Taps after and performance after are measured on the prototypes and recorded in each one's annotations panel.
