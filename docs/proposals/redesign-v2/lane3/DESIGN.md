# Redesign v2 · Lane 3 · design spec (gear and money)

**Status:** draft, design phase. Builds on [AUDIT.md](AUDIT.md). Copy is draft (doc 51 V9). Words, tokens, headers,
buttons and number formats follow the orchestrator's `LANGUAGE.md`; where this file and LANGUAGE.md disagree,
LANGUAGE.md wins and this file is corrected.
Real numbers come from the golden saves through the engine ([`tools/extract-data.test.ts.txt`](tools/extract-data.test.ts.txt)).

Rule changes are marked **[Proposal for Tommy]**. Everything else is presentation: same prices, same rules, same
engine actions.

---

## 0. The money model (the fix for "too many currencies")

> **Superseded in part (2026-12-26, Tommy's merge map, LANGUAGE §2b):** the game now has **five currencies: Gold, Souls,
> Red Tape, Partners, Gems.** Bones fold into gold (the Forge costs gold); Intel and the vouchers retire with their modes;
> gems are premium (earned a little, purchasable; the store lives in the Treasury). The prototypes follow the five; the
> table below is kept as the record of the first proposal. The principle (one job per currency, named by its room) stands.

Each resource gets **one job**, named by the room where it is spent. That sentence is the first line wherever the
resource appears: the HUD chip's sheet, the wallet, the room's balance plaque, any price.

| Resource | Its one job | Spend at | Main source (20h rate) | Group |
|---|---|---|---|---|
| Gold | Everything everyday: hires, training, rooms, supervisors | anywhere | raids; supervisors 224.1K/h | Everyday money |
| Bones | Gear levels | the Forge | every raid move; salvage | Room money |
| Souls | Permanent company perks | the Strategy Board | downed heroes; supervisors | Room money |
| Gems | Chests and contracts | the Treasury | first clears, the Briefing, Case Files | Room money |
| Intel | Competitor Analysis upgrades | Competitor Analysis | Site Visit days | Room money |
| Free-hire pass (today "Exit Interview voucher") | One free Tavern hire | the Tavern | exit interviews | Passes |
| Travel Voucher | One Site Visit | Competitor Analysis | one a day while the department is open | Passes |
| Red Tape | Nudge a die ±1 during a raid | raids only (gone after the raid) | 1 per raid, paperwork, memos | Raid tokens |

- **Gem dust** stays hidden, as v0.9 C-4 decided.
- **Colour and icon:** one icon per resource everywhere. That fixes the gem's two icons (red cut gem vs purple pentagon). Room money uses the room's colour role (doc 51 §1): mustard for gold, plum for gems.
- **[Proposal for Tommy]** Rename "Exit Interview voucher" to **free-hire pass**, so "voucher" means only the Travel Voucher.
- **[Proposal for Tommy]** The HUD coin loses its "+" (nothing can be bought) and becomes a chip that opens the wallet on that coin.

## 1. The wallet

- **Opens from** every screen's HUD coin chip (any chip), and from any price ("26.9K gold · i").
- **Layout:** a bottom sheet with three groups (Everyday · Room money · Passes and tokens). Each row: icon, name, amount, the one-line job and a single **Spend at <room> ›** button. Tapping a row expands it in place to show "Earn" (the top 2 sources, with a rate or count) and "Next buy" (the next thing it pays for, and how far off that is: "Next Strategy Board node: 165 souls · you have 43").
- **Locked resources** show "Opens after Dungeon 3" in place of the button and stay listed, so the player knows they exist.
- **Taps:** "what are souls for" = 1 tap (any chip → the sheet with every job visible without scrolling). Red Tape, Intel, passes = 1 tap (today: not in the wallet).

## 2. Gear (inventory, equip, auto-equip, stockroom, Clear-out Sale)

- **First screen = gear.**
  - Header: the room title, then one line: the **stockroom bar** "Stockroom 200/200 · 90 worn · 110 spare", with worn and spare as two segments.
  - Under it, one tool row of chips: Slot ▾ · Sort ▾ · Clear out ▾ (doc 51 M5: modes are pop-overs).
  - The grid starts in the first third of the screen.
- **Cells:**
  - art, level, rarity edge and letter;
  - a teal **↑** badge when the item beats what the best-suited monster wears in that slot;
  - the wearer's face only on worn items (the 20h grid has a face on most cells).
- **Item file** (sheet):
  - stats vs the slot's current wearer (now vs worn, per stat);
  - **Equip on <best taker> · +N PWR** (the engine's best taker; numbers computed in the prototype data), plus "Choose monster ›";
  - Upgrade (bones), Lock, then Sell or Salvage with the better value marked.
- **Auto-equip** is the room's one tomato button, at the bottom in thumb reach: **Equip best · 19 changes**. Tapping it opens a receipt, never a bare toast:
  - one row per monster: face, the slots that changed, PWR before → after;
  - total PWR;
  - **Undo**.
  - The 20h receipt is honest about the engine: Fennel −6,583 and Thimble −8,481, while Munch, Matilda and Gail gain. Net +2,487 PWR over 7 monsters.
  - **[Proposal for Tommy]** Auto-equip's score (itemScore: crit damage, gold find) and the PWR number shown everywhere disagree. Either Auto-equip never lowers a monster's PWR, or PWR counts what the score counts.
- **Stockroom cap:**
  - the bar turns mustard at 190 and tomato at 200, with a line: "Full: new drops sell your cheapest spare (last: Mop of Malice, 19 gold)";
  - an overflow receipt appears in every reward ("1 sold to make room");
  - **[Proposal for Tommy]** a **Loading dock** of up to 20 items instead of auto-selling.
- **Clear-out Sale:**
  - a pop-over with all four tiers shown at once with their counts and both values: "Rare & below · 81 items · 3,852 gold or 3,960 bones";
  - one recommended button (bones while the Forge has upgrades to buy, else gold).
- **Empty state (fresh):** one card ("No gear yet · heroes drop it when your crew downs them · Defend ›"), with no sale and no filters.

## 3. The Forge

- **Title line:** "Spend bones to raise worn gear's level".
- **One tomato button:** **Upgrade · +24 levels · 2.7K bones** (Max). The gold part shows as its own line: "also 4.3K gold of your 702.7K".
- **[Proposal for Tommy]** A gold floor. Optimise never spends gold below the next hire's price (3h: today 407 of 410 gold).
- **Bulk control:**
  - modes: "+1" · "+10" · "**As many as bones allow**" · "+1 on everything";
  - "+1 on everything" shows "need 7.2K more bones" when short.
- **"Put better spares on first"** is a toggle chip (on by default), and its effect is named in the receipt.
- **Receipt:** levels, items, bones, gold, PWR before → after, and the next goal ("next +1 on everything: 7.2K more bones").
- **No padlock on the tab.** The rank 3 jobs (merge, reforge, salvage) live in the item file and say when they open.
- **The per-item list** opens in a sheet and renders only when opened (performance §6).

## 4. The Treasury

- **Order:**
  - Earned (free) first, as a shelf of crates with a count badge: Case Files legendary chest, milestone crates.
  - Then **Gold chests** (Supply Crate ×1 / ×10 / Max).
  - Then **Gem chests**, each with a gem progress bar ("17 / 40 gems").
- **Contracts move to the Tavern** **[Proposal for Tommy]**: they hire monsters. They stay reachable from the Treasury by one link row.
- **HUD** shows the currency of the chests on screen (gold and gems).
- **Pity** shows on every chest that has it, as a fraction ("Legendary within 10 · 0 of 10 opened").
- **Chest moment:**
  - the box shakes and opens, and cards flip rarest-last;
  - each card carries ↑ if it beats the worn item;
  - the summary: "2 items · 1 better than worn · 0 sold to make room";
  - **Equip 1 upgrade** (tomato) or **Keep in stockroom**.
- **Free chests from the HQ in-tray land on the shelf**, so opening one is its own moment.

## 5. The HQ desk (in-tray, Claim all, tiles, search)

- **In-tray rows** carry a kind tag: **Free** (claim now), **Needs you** (a choice: envelopes), **Go** (a place: free hire, free training).
- **Claim all · 2 free** takes the free rows only and says so: "2 free claimed · 1 needs you".
- **The receipt** lists one line per source:
  - "Supervisor takings: +209.0K gold · +168 souls · +8 gear (8 to the stockroom, 0 sold)";
  - "Case Files: a legendary chest, on the Treasury shelf · Open ›".
- **Tiles:** the Competitor Analysis tile shows **Travel Vouchers** (or "Day 3" during a visit), never Exit Interview vouchers.
- **Search** also finds currencies and gear words ("souls" → the Strategy Board, "chest" → the Treasury, "stockroom" → Gear).
- **Cross-room links:**
  - an in-tray gear row → Gear (filtered to new items);
  - "Forge ready: +24 levels" → the Forge;
  - "1 free chest" → the Treasury shelf;
  - every room's Back returns to the desk.

## 6. Performance targets

| Screen | Before (20h, 4× CPU, median longest task / DOM) | Target |
|---|---|---|
| Forge | 100 ms / 1,587 nodes | under 50 ms / under 400 nodes: the per-item list renders only in its sheet |
| Gear open | 154 ms / 1,602 nodes | under 80 ms: opens on Inventory, first 20 cells, the rest on scroll |
| Inventory tab | 195 ms / 616 nodes | under 80 ms: 20 cells first; no sprite on unworn cells (the 20h save has 110 spare items) |
| Wallet | 67 ms / 248 nodes | the same |

Prototype measurements are taken with the same probe (`tools/perf.cjs`) against the static prototype. Static pages
aren't React, so the prototype figure is a DOM-count proxy. The React cost is estimated from the node ratio.
