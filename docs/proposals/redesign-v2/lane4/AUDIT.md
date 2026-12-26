# Redesign v2 · Lane 4 (the company) · audit of v0.30.0

**Status:** design audit, 2026-12-26 UTC. **Build:** v0.30.0 (`7e901f9`), `npm ci && npm run build`, served with
`npx vite preview --port 4884`. **Viewport:** 390×844, touch, DPR 1. **Saves:** `tests/fixtures/saves/` `fresh`, `3h`,
`20h` (the golden pair), plus `v022-40h` for the 13 Lords and `8h` for an early Remodel. Before each load the script sets
`lastActive` to now and clears `lastOutcome`, so no away sheet or old statement sits over the room. No rule is changed here.

Screenshots: [`shots/before/`](shots/before/), named `<save>-<room>-p<page>.webp`. Each page is one screenful of the
room's own scroller, so `-p3` means the third screen down. Flow shots are `flow-*.webp`.

## 1. How the rooms unlock (fresh company)

The fresh HQ shows nine department tiles. Eight are dashed and locked, each with a red line such as "Opens after 5 wins in
Dungeon 4" ([`fresh-hq-p1`](shots/before/fresh-hq-p1.webp)). Two cards sit in the in-tray (a free hire, 5 free training
levels). What the player learns:

| Room | Opens at (engine `unlocks.ts`) | What the locked tile tells you |
|---|---|---|
| Company (rank) | always | the dark career card at the top |
| Branch Offices | first cleared dungeon | "Opens with your first cleared dungeon" |
| Case Files | Dungeon 2 clear | "Opens after Dungeon 2" |
| Daily Briefing | 10 raids | "Opens after 10 raids" |
| Strategy Board, Board Meetings | Dungeon 3 clear | "Opens after Dungeon 3" |
| Directors | 5 wins in Dungeon 4 | "Opens after 5 wins in Dungeon 4" |
| Remodel | 4 wins in Dungeon 5 | **nothing on HQ**: it is a chip in the Dungeons desk |
| Investor Buyout | Dungeon 5 clear | "Opens after Dungeon 5" |

**Confusion F1.** A locked tile says *when* it opens and never *what it is for*. "Directors" or "Buyout" tells a new
player nothing. **F2.** Eight locked tiles out of nine make the desk read as a wall of padlocks: 89% of the grid is
"not yet". **F3.** Remodel is the one Lane 4 system that is not on HQ at all.

## 2. Confusion log, room by room

The numbers come from the 20 h save unless noted.

### 2.1 Company HQ and the Career (rank, attributes, promotion)

[`20h-hq-p1`](shots/before/20h-hq-p1.webp), [`20h-company-p1`](shots/before/20h-company-p1.webp), [`-p2`](shots/before/20h-company-p2.webp)

- **C1, two hubs for one company.** HQ is a desk of 9 tiles. Its "Company" room then lists the same departments again
  as 8 long rows (Board Meeting, Branch Offices, Competitor Analysis, Strategy Board, Case Files, Silent Partners,
  Directors, the Handbook). The tiles for Directors, Strategy Board, Case Files and Buyout open their drawer *over the
  Company room*, so Back lands on the Company room, not on HQ. The player has two maps for the same building.
- **C2, the career card is a code.** "Rank 7/12 · training 0/50 · review 30/30" is three counters with no units. What is
  "training 0/50" (levels bought this rank)? What is "review 30/30" (raid wins needed)? The 12 dots duplicate "7/12".
- **C3, what a rank does for you is buried.** The only perk line is a grey footnote under the button: "Rank 9 (Dark
  Division Chief): Absurd merges at the Forge." It names one later rank (9), not what the next promotion (to 8) gives.
- **C4, attributes say "Lv 60/70 +1 · 167.2K" and nothing else.** No line says Might is attack, Grit is defence, and so
  on, or that the cap is the rank's cap. The buy chip "Buy ×1" with a caret is a hidden mode.
- **C5, promotion is not a button.** At 20 h the player meets 30/30 wins and needs 50 levels. The screen says "Promotion
  needs every attribute at Lv 70 and 30 raid wins" in grey. There is no "File for promotion" control on screen until the
  rule is met, and the help "?" is the only place it is named ("Help: File for a promotion").
- **C6, the in-tray and the tile counts disagree.** At 40 h the in-tray holds three "Case Files: … page · Claim" cards
  while the Case Files tile says "0/9 pages closed" ([`v022-40h-hq-p1`](shots/before/v022-40h-hq-p1.webp)). A page you
  can claim is not counted as closed until you claim it, but nothing says so.
- **C7, the HQ desk is 856 px tall at 20 h** (720 px visible), so the elsewhere chips and the Handbook fall below the fold.

### 2.2 The Boardroom (Directors and the 13 Lords)

[`20h-directors-p1`](shots/before/20h-directors-p1.webp), [`v022-40h-directors-p1`](shots/before/v022-40h-directors-p1.webp), [`-p2`](shots/before/v022-40h-directors-p2.webp)

- **D1, "seated" means two things.** The header says "13 / 13 seated on the board" while every polaroid says "No chair
  yet". A Lord *on the board* (joined) is not *in a chair* (assigned to a dungeon). The seating chart's 13 wax seals show
  joined, not seated.
- **D2, why this Lord?** The recommendation is the engine's (`recommendDirector`): a Lord that counters the party
  (2+ of its classes, aura ×2), else the highest aura level, else tenure; a type aura with no matching staff counts as
  zero. The screen says only "Seat Archbarrister Clauseworth Hexwrit in D28 · Heroes heal 30% less · aura ×2.00". At 20 h,
  where nobody counters, it says "No Director counters this party" and still recommends Baron Grundel, with no reason
  (he wins on the tie-break by list order, all six being Lv 1).
- **D3, the counters are invisible.** Each Lord counters two classes (`DIRECTOR_COUNTERS`). No polaroid shows its two
  class glyphs, so the player cannot plan.
- **D4, 13 polaroids say "Lv 1 / 250 · No chair yet"** at 40 h: 13 identical captions, three screens of them. The aura,
  the thing that matters, is only in each sheet.
- **D5, the chair lives in two places**: the Board drawer and each dungeon's Director's Chair. Neither names the other.
- **D6, names wrap to 3 lines** ("Archbarrister Clauseworth Hexwrit") and push the caption below the polaroid.

### 2.3 Branch Offices and Silent Partners (Package C)

[`20h-branches-p1`](shots/before/20h-branches-p1.webp), [`v022-40h-branches-p1..p4`](shots/before/v022-40h-branches-p1.webp), [`20h-buyout-p1`](shots/before/20h-buyout-p1.webp), [`-p2`](shots/before/20h-buyout-p2.webp), [`flow-sell-confirm`](shots/before/flow-sell-confirm.webp)

- **B1, what a branch is.** "Branch" is a cleared dungeon with a supervisor. The word "supervisor" appears; "dungeon"
  does not. "Takings, every branch 224.1K/h" has no line saying where the gold goes (it waits for Collect, capped by the
  offline cap).
- **B2, the row is dense**: "Lv 17 · 8.2K/h · ×2 at Lv 20", a bar with "+45" and "20 s", a button "+3 Lv · ×2 · 69.0K".
  Two different "×2" on one row (the milestone and the button), and "+45" is gold per shift with no unit.
- **B3, the payback window.** "Pays back in 1 h ▾" decides what Level all buys. It is the most important setting and
  reads like a caption.
- **B4, 40 h is 4 screens** of 28 rows (2,404 px), with unsupervised rows mixed among the rest.
- **S1, what a share is.** The Buyout says "+52 shares · +104% on everything". Nowhere does it say *one share = +2%
  gold, XP, bones and monster stats, for good* in one plain line; the reader has to divide.
- **S2, "Silent Partners" and "Investor Buyout" and "Sell to investors" are one system with three names** (Company row
  title, drawer title, the button). Shares are also called "partners" nowhere else.
- **S3, should I sell now?** The screen has a good "GOOD TIME" chip and a three-column forecast (now +52, D17 +115,
  D22 +200). It does not say what you lose in time: the "next run reaches D12 in about 1 h" line is grey text at the
  bottom of page 2.
- **S4, the "You keep / Starts over" lists are two columns of 7 items in 12 px text**, below the fold.
- **S5, a stale count.** "You keep · Directors 6 of 6" (`partnersView` hard-codes 6). There are 13 Lords since doc 57:
  the 40 h save would read "13 of 6". Flagged for the integrator; the prototype shows "13 of 13".

### 2.4 Strategy Board, Case Files, Daily Briefing

[`20h-strategy-p1..p3`](shots/before/20h-strategy-p1.webp), [`3h-casefiles-p1`](shots/before/3h-casefiles-p1.webp), [`20h-casefiles-p1..p4`](shots/before/20h-casefiles-p1.webp), [`20h-briefing-p1`](shots/before/20h-briefing-p1.webp)

- **T1, the Strategy Board is 40 icons and no words.** Four columns of ten unlabeled node icons. What "R&D 3 · Card
  Index" does ("card shrines offer 4 cards", a milestone) appears only after you tap it. The branch blurbs ("Traps, rooms
  and building") are not on screen.
- **T2, the price rule is a trap.** "every node bought raises the price of all the others" is grey text. The board's
  whole strategy (the order you climb) lives in that one line.
- **T3, Fine-Tuning is a second system** in the same drawer (11 stat rows at 65 souls), with no line saying how it
  differs from nodes. Both spend souls; the player cannot compare a node at 165 with +2% Attack at 65.
- **T4, Case Files: a page is a collection of hero cards.** "Knights on Record 25/29" is a page, "15/15 filed" is a
  page; the tab strip scrolls sideways and hides 7 of 9 pages. "189/231 on file · 210 duplicates": duplicates are not
  explained on the first screen (they can be shredded for rewards further down).
- **T5, Case Files is 4 screens of polaroids** at 20 h (2,242 px) and the claimable page is the 9th tab.
- **T6, the Daily Briefing works** (3 jobs, rewards, a streak). Confusion is small: "FILED" means claimed, "Streak: 5
  days · every 7th complete day pays +20 gems" sits below the fold, and the reward for all three ("a free Supply Crate")
  reads as a footnote.

### 2.5 Remodel (the Franchise editor)

[`20h-remodel-p1..p4`](shots/before/20h-remodel-p1.webp), [`flow-trap-carry`](shots/before/flow-trap-carry.webp), [`flow-trap-review`](shots/before/flow-trap-review.webp)

- **R1, what a permit is.** "16 of 16 permits left · 702.7K gold". A permit is the free building allowance for this
  dungeon (5 + 1 per dungeon, max 16); once spent, each permit a component needs costs gold. The screen never says so.
- **R2, what a synergy is.** "7 synergies" is a button. The rules (two traps side by side = Chain Reaction, and so on)
  and the effect (+2% supervisor income per kind) are one tap away under "Plans".
- **R3, "tap a lit place" with no visible lit places.** On a full 40-tile board every slot looks the same. Whether a
  slot accepts the component, and why not ("Fire code: at most 2 traps in a row", "Keep at least 2 shrines") lives only
  in each slot's screen-reader label.
- **R4, the plan is 4 screens tall** (1,625 px of plan in a 449 px window) and its 40 chits are 18 px glyphs with level
  badges. Which tile is a trap and which a minion room is colour only.
- **R5, Review is a second screen** ("Review changes", before/after dots), then "Confirm remodel". Two taps where the
  footer could say the cost and confirm in place.
- **R6, render cost.** The editor is the heaviest room in the game: **1,440 DOM nodes and a 490 ms long task at 4×
  CPU** on open (20 h), against 196–420 for every other Lane 4 room.

## 3. Taps for the key tasks (from the Town, today)

Counted by `flows.cjs` (a Playwright script that taps the way a player would and logs each tap).

| Task | Save | Taps | Path |
|---|---|---:|---|
| Seat the best Director | 40 h | 3 | HQ tab → Directors tile → "Seat … in D28" |
| Level all branches | 20 h | 3 | HQ tab → Branch Offices tile → Level all |
| Decide whether to sell | 20 h | 3 + 2 screens of reading | HQ tab → Buyout tile → scroll → Sell the company |
| Place a trap in Remodel | 20 h, 8 h | 6 | Dungeons tab → Remodel → pick trap → tap slot → Review → Confirm |
| Read today's Briefing | 3 h | 2 | HQ tab → Briefing tile |
| Promote (when ready) | 20 h | 2 + scroll | HQ tab → career card → find the button |
| See what a Strategy node does | 20 h | 3 per node | HQ tab → Strategy Board → tap node |

The tap counts are already low; Package C did that work. **The cost is reading, not tapping**: the screens make the
player decode counters, hunt for the reason, and scroll 2–4 screens.

## 4. Render cost (4× CPU throttle, Chromium, the tap that opens the room)

`nodes` is `document.querySelectorAll('*').length` after the room settles; `longest` is the longest `longtask` entry
from the opening tap.

| Room | 3 h nodes / longest | 20 h nodes / longest | 40 h nodes / longest | Screens tall (20 h) |
|---|---|---|---|---:|
| HQ desk | 188 / 83 ms | 208 / 111 ms | 215 / 117 ms | 1.2 |
| Company (Career) | 178 / 101 ms | 196 / 104 ms | 203 / 106 ms | 1.8 |
| Branch Offices | 236 / 133 ms | 398 / 227 ms | 636 / 268 ms | 1.8 (40 h: 3.6) |
| Directors | locked | 335 / 204 ms | 378 / 212 ms | 1.7 |
| Strategy Board | 386 / 160 ms | 404 / 223 ms | 411 / 227 ms | 2.1 |
| Case Files | 369 / 216 ms | 333 / 238 ms | 420 / 264 ms | 3.4 |
| Buyout | locked | 273 / 177 ms | 280 / 175 ms | 1.4 |
| Daily Briefing | 244 / 79 ms | 264 / 98 ms | 271 / 115 ms | 1.2 |
| Remodel | locked | **1,440 / 490 ms** | **1,378 / 509 ms** | 3.6 |

Budget used for the prototypes: every room under **400 nodes** and under **100 ms** longest task at 4×, first screen
answers "what is this for" without scrolling.

## 5. What the prototypes must fix (the brief for each room)

1. **HQ:** one hub. Each tile says what it is *for* in plain words, and locked tiles say what they will do. The Company
   room stops repeating the directory. The career card names its counters.
2. **Boardroom:** split "on the board" from "in a chair"; show each Lord's two counter classes; say *why* the pick.
3. **Branches and Partners:** one name (Silent Partners), "1 share = +2% for good" on screen, the payback window as a
   visible chip, and the cost in time next to the gain.
4. **Strategy, Case Files, Briefing:** label every node with its effect; show the price rule as a number; compare nodes
   and Fine-Tuning; collapse Case Files pages to a grid of 9 with the claimable one first.
5. **Remodel:** say what a permit and a synergy are where they are counted; light the allowed slots and print the
   reason on the forbidden ones; confirm in place.
