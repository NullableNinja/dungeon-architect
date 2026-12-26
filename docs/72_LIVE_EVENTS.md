# 72 · Live events: every roll matters, a weekly rotation, one daily job

**Status:** PROPOSAL, 2026-12-26 UTC. **Author:** Claude (live-events designer, sent by the lead developer). **Approval:** Tommy.
Nothing here changes the shipping game. Every rule below is marked as a proposal; the decisions Tommy must make are in §12.
**Branch:** `claude/live-events` (based on `claude/redesign-v2` for the shared kit).
**Evidence:** the simulator in [`tools/sim/proposals/live-events/`](../tools/sim/proposals/live-events/) and its committed output
[`results.md`](../tools/sim/proposals/live-events/results.md). **Prototypes:**
[`docs/proposals/redesign-v2/events/`](proposals/redesign-v2/events/index.html).
**Builds on:** doc 51 (tone, Priya's ethics rules), the Redesign v2 [LANGUAGE.md](proposals/redesign-v2/LANGUAGE.md), doc 50
(Board Meetings), doc 58 (Market Research, the Agent Album), doc 44 §6.2 (the Briefing punch card), the economy-v2 rebuild
(doc 70, branch `claude/economy-v2`, in progress) and the Endless Dungeon work (branch `claude/endless-pvp`, in progress).

Tommy's brief, verbatim: *"We need to add the X factor somehow where every roll is meaningful. We should have a few stock
rotating events outside of the board that gain resources. Monopoly Go does this with things like corner events, Capybara Go
has the festivals, both do things like pachinko drops and mini games. I'd like to see some ideas for this that rotate on a
weekly basis to add more resources and an addictive trait."*

We borrow the reference games' **mechanics** only (landing events, milestone tracks, multiplier rolls, festival boards,
peg-drops, collection albums). Every name, number, piece of art and line of copy here is ours.

Contents: 1 The short version · 2 What exists today · 3 Every roll matters: the board hooks · 4 The six stock events ·
5 Currencies, the Binder and the daily rhythm · 6 What each system replaces · 7 Economy and the simulator · 8 The rotation
calendar · 9 Tech notes · 10 Art and sound list · 11 Build estimate · 12 Decisions for Tommy · 13 Prototypes

---

## 1. The short version

- **During every event, your newest dungeon's board grows event stickers.** Landing the party on one pays Brownie Points (BP).
  The far corner is the **Jackpot**. Before each roll the die shows its **hot faces** (which faces land on a sticker), and
  the player decides whether to pay **Coffee** for **Overtime ×2 or ×5** on that roll. Near misses file slips in the
  **Pending Tray** that pay out on the next hit; stickers in a row build a **Productivity streak**. That is the decision and the
  anticipation in every roll; the raid rules do not change.
- **One headline event a week** (4 in rotation, 7 days each), **plus one or two flash events** (1 h and 48 h), from a fixed
  calendar seeded by the local date: no server.
- **One track per event:** 30 steps, priced from **R** (one won raid at your newest dungeon), so rewards are as meaningful at
  D1 as at D40 and never pay more than moving on.
- **One mini-game per headline,** played with **Raffle Tickets**: a peg-drop (The Shredder), a festival board (The Party
  Floor), scratch cards (Expense Reports) and a prize wheel (The Budget Wheel). Same printed odds for all, no blanks.
- **One album across weeks:** the **Swag Binder**, 81 stickers in 9 sets, with a featured set each week and a Swap for
  duplicates. About five weeks to finish for a daily player.
- **One daily thing:** **Today's Job**, plus the **Coffee pot** (+20 a day, holds three days).
- **Five daily systems become one:** the Daily Briefing, Market Research dailies, Special Projects tickets, Board Meeting
  timers and the active-play streak are replaced or absorbed (§6).
- **Simulated:** a 3 × 20 min daily player finishes the track on day 5; event gold is 10–15% of their raid gold at every depth;
  a continuous player gets 5–7%; pushing the frontier beats farming at every depth on both curves (§7).

## 2. What exists today (the facts the design stands on)

| Thing | Today (file) | What it means for events |
|---|---|---|
| The board | One d6; boards of `min(40, 24 + 2(n−1))` tiles (D1 24, D5 32, D13 40); loop and run shapes; forks; boss alarms at turn 8/16/24 rising to 12/24/36 (`engine/data05.ts`, `board.ts`, `raid.ts`) | About 30 rolls a raid, about 5 minutes. Corners exist on loop boards. |
| Bullseye / So close | Cosmetic only: "nothing here reads or changes the seeded die" (`ui/juice/hope.ts:4`) | The near-miss moment already exists and pays nothing: events give it a payout. |
| Red Tape | Not a re-roll: one token nudges the die ±1, 1 per raid at start, max 3, lost at raid end; opens after the D2 clear (`engine/redTape.ts`) | A nudge onto a sticker becomes a real decision. Auto keeps its defence-first rule (event value is only a tie-break). |
| Autopilot | Off / roll / path / continue; forks by `bestFork`, nudges by `bestNudge` (`forkChoice.ts`) | Auto gets one new chip: Overtime Smart. |
| Petty Cash | 3 envelopes on ~1 in 6 frontier wins from D3, tiers 5/60/28/7% paying 0/5/12/35% of the pot; the sound hook is a no-op stub (`pettyCash.ts`, `ui/results/sfx.ts`) | Kept. Its tier idea seeds the shared prize table; pack 2 sounds get wired. |
| Site Visit PC1/PC2 | Expense Envelopes and the Break Room Vending Machine (reels coffee, stapler, paperclip, briefcase) inside Competitor Analysis only; stand-in art | The Vending Machine is reused for Casual Friday. |
| Board Meetings | An envelope every 12 h (tray 2) from the D3 clear; 3 of 7 directives, each lasting 3 raids (`boardMeeting.ts`, doc 50) | Directives move onto the event track; the timer goes. |
| Market Research | A daily brief per UTC day (tray 3, 15–25 Intel) and a weekly Industry Report (60 Intel + 1 Album polaroid) (`siteVisitMeta.ts`) | Dailies fold into Today's Job; the weekly report stays in Competitor Analysis. |
| Daily Briefing | 3 objectives per **local** day, 5 gems each, all three = Supply Crate, every 7th complete day +20 gems; opens after 10 raids (`daily.ts`) | Replaced by Today's Job (same gems). |
| Special Projects | Takeover and Overtime with approval/shift tickets, +1 per UTC day, cap 3, from the D6 clear (`projects.ts`) | Retired into events and the Endless Dungeon (§6, Tommy). |
| Active-play streak | +1% raid gold per 6 min of play, max +5%, resets after 30 min idle (`activeStreak.ts`) | Replaced by the roll-level Productivity streak; it punishes breaks today. |
| Sound pack 2 | `reel_spin`, `reel_stop`, `jackpot`, `jam`, `envelope_flip`, `milestone`, `d20_roll`, `d20_land`, `bullseye`, `walk_step`, `star_pop`, `odometer_tick`… (`audio/paperSfx2.ts`) | Most event sounds already exist (§10). |
| Economy | `raidPot = 250 × 1.42^(n−1)`, a win ≈ pot + 8% purses × gold find; consolation 12% of the pot per downed hero (`data05.ts`, `raid.ts`); being rebuilt as one magnitude curve (doc 70) | All event rewards are priced in R, so they follow whatever curve ships. |

Three different clocks run the daily systems today (local day, UTC day, rolling 12 h and 30 min timers). Events use **one**: the
player's local calendar day.

## 3. Every roll matters: the board hooks

All hooks run **only during an event and only on the player's frontier dungeon** (the newest uncleared one), and in Endless
Dungeon runs if that designer takes the hook (§9). "Events happen where the action is" keeps old dungeons from becoming event
farms (§7.3) and gives a stuck player something for every roll even when the raid goes badly.

| Hook | Rule (proposal) | Why it makes a roll matter |
|---|---|---|
| **Event stickers** | `round(N / 8)` tiles of an N-tile board carry the week's sticker (Confidential bin, Party invite, Receipt, Budget line), never START or a corner; re-stuck every raid from a seeded stream. Landing pays **10 BP**; passing pays nothing. | A visible target every roll. Simulator: 21% of rolls land on one. |
| **Jackpot corner** | The corner at N/2 (the far side of a loop; the Heart's door on run boards). Landing pays **40 BP + 1 ticket stub** (5 stubs = 1 Raffle Ticket). | The big moment, about 1 roll in 24. |
| **Hot faces** | Before each roll the six die faces show what each lands on (`—`, `+10`, `+40`). The roll button says "3 of 6 faces hit". | The player reads the board instead of watching it. |
| **Overtime ×2 / ×5** | Paid in **Coffee**: ×2 costs 1, ×5 costs 4. Each Coffee buys exactly one extra ×1 of that roll's BP, so the skill is **when** to spend, not how much. Resets to ×1 after the roll. | The decision. Simulator: a Coffee on a hot roll earns 12 BP, spent blind 5. |
| **Pending Tray** | Stopping exactly one tile short of a sticker (today's "So close") files a slip (max 5). The next sticker landing pays **+5 BP per slip**, multiplied by that roll's Overtime. | Near misses build anticipation instead of disappointment. 13% of rolls are near misses. |
| **Productivity streak** | Stickers on consecutive rolls: the second in a row +50%, the third and on +100%. Any miss resets it (nothing earned is lost). | A rare run of luck feels like a run. |
| **Red Tape onto a sticker** | The existing ±1 nudge. Hand players may nudge onto a sticker when the raid does not care; `bestNudge` adds sticker value only as a tie-break after its defence score. | An existing currency gets a second, real use. |
| **Bullseye ×5** | A Jackpot landing with ×5 Overtime plays the `bullseye` sound and a short ceremony. Payout is the normal rule (no extra). | The best-feeling moment is named and rare. |
| **Raid results** | Repelled **50 BP**, escaped **20 BP** at the frontier; 10 / 0 elsewhere. First clear of a dungeon **250 BP**. | Losing still progresses (doc 51 V6); the frontier is always the best place. |
| **Fire Drill** (flash) | For one hour: every corner pays ×3 Jackpot BP and every sticker drops a stub. | Once-a-week spike of variable reward. |

### 3.1 Autopilot

- **Auto-roll / path / continue keep their rules.** Forks and nudges stay defence-first (`bestFork`, `bestNudge`); event value
  only breaks ties. The raid never gets worse because an event is on.
- **New chip in the autopilot pop-over: Overtime Off / Smart (default) / Always ×2.** Smart spends ×5 when the roll's expected BP
  is at least 15 and ×2 at 7 or more, only with Coffee for it.
- **Auto still plays well.** The simulator sweeps the threshold a reading player might use (6 to 24): Auto's fixed 15 reaches
  **100%** of the best threshold, and earns **2.3×** the BP per Coffee of blind ×2 (results §1).
- **Hand rolls feel better** without paying more: the hot-faces read, the decision, a short slow-down as the pawn approaches a
  sticker (reduced motion: a highlight instead), the tray filling and the streak sound. Whether hand rolls should also earn
  +10% BP is a decision for Tommy (§12, D4).

## 4. The six stock events

Four headlines rotate weekly (Monday 00:00 to Sunday 24:00, local); two flash events sit inside the weeks. Every headline uses
the same 30-step track economy (§7.1) and the same prize table (§5.3), reskinned, so the economy is tuned once.

### 4.1 Headline: Shred Week — mini-game: The Shredder (peg-drop)

*"Feed the Shredder. The auditors are coming Monday."*

| Part | Spec |
|---|---|
| Stickers | **Confidential bins.** The Jackpot corner is **The Big Bin**. |
| Points | §3 hooks. Today's Job pool leans on landings ("Land on 8 bins"). |
| Track | The shared 30 steps (§7.1); step 30 = Legendary Crate + the **Shredder die skin** and a bin-strewn board trim (returns next rotation). |
| Mini-game | **The Shredder**: one Raffle Ticket drops a crumpled memo through 8 rows of staples into 9 bins (Jackpot at both edges, Large, Medium, Small in the middle). The tier is rolled first from the printed table; the memo then takes a path of 8 left/right bounces with exactly the right number of rights to reach a bin of that tier. Drop ×5. |
| Finale (Sunday, or first open after) | **The Big Shred**: a ceremony that shreds the week's paperwork: takings first, then steps and drops, then next week's event; unclaimed steps are paid; leftover BP becomes Overtime Envelopes. |
| Art / sound | Shredder machine, staple pegs, memo ball, 9 bin cups, bin sticker, die skin, board trim. Sounds: new `peg_tick` (3 pitches), `shredder_whirr`; reuse `reel_stop`, `jackpot`, `jam`. |

### 4.2 Headline: The Office Party — festival screen: The Party Floor

*"Attendance is mandatory. Fun is also mandatory."*

| Part | Spec |
|---|---|
| Stickers | **Party invites.** Jackpot corner: **The Punch Bowl**. |
| Track | Shared; step 30 = Legendary Crate + **party-hat die skin** + bunting trim. |
| Mini-game | **The Party Floor**, a separate screen outside the raid board (festival style): a 20-space loop, one Raffle Ticket = one d6 roll for your party animal. Spaces: Party hat (Small prize), Gift table (Medium), Photo booth (Swag Bag), Small talk (+1 Coffee), Secret Santa (+2 stubs), Conga line (move 3 more), Karaoke (free roll), The Speech (START: lap prize). Lap prizes rise over 5 laps (Medium, Large, Large, +2 Swag Bags, Jackpot) on a visible lap strip. Space payouts are tuned so one roll averages one Shredder drop. Roll ×5. |
| Finale | **The Raffle Draw**: every leftover ticket stub (under 5) draws a Small prize, so no stub is wasted; then the usual summary. |
| Art / sound | Party floor background, 8 space icons, party-animal pawn pose, bunting. Sounds: `walk_step`, `star_pop`, new `party_horn`. |

### 4.3 Headline: Performance Review Season — boss-chase + scratch cards

*"The Auditor is walking your board. Catch him first."*

| Part | Spec |
|---|---|
| Stickers | **Receipts.** Jackpot corner: **The Filing Cabinet**. |
| Boss-chase | **The Auditor** (a guest pawn, not a fighter) stands on your frontier board and walks 1–3 tiles after each of your rolls. Land exactly on his tile: a **Write-up**: 60 BP, he flees 6–12 tiles ahead and drops 2 receipt stickers behind him. A Write-up counts as a sticker landing for the tray and streak. Passing him does nothing. Auto just rolls (it never chases); hand players can use Red Tape to catch him. |
| Track | Shared; step 30 = Legendary Crate + **red-pen die skin** + audit-tape trim. |
| Mini-game | **Scratch-off Expense Reports**: nine foil boxes; three matching receipts win that tier (coffee = Small, stamp = Medium, briefcase = Large, horned seal = Jackpot). Drag to scratch (canvas) or tap Reveal all. The tier is drawn first; the card is dealt with exactly one triple and only pairs elsewhere. |
| Finale | **The Review Meeting**: your week's Write-ups grade you (Meets / Exceeds / Outstanding / Terrifying); every grade pays the same track rewards, the grade is a stamp in your Case Files. |
| Art / sound | The Auditor (two-pose sheet, doc 51 §9 bible), receipt sticker, scratch card frame, 4 receipt symbols. Sounds: new `scratch_scrape`, `review_stamp` (pack 2), `bullseye` on a Write-up. |

### 4.4 Headline: Budget Season — mini-game: The Budget Wheel

*"Use it or lose it. (You never lose it.)"*

| Part | Spec |
|---|---|
| Stickers | **Budget lines.** Jackpot corner: **The Discretionary Fund**. |
| Track | Shared; step 30 = Legendary Crate + **calculator die skin** + ledger-paper trim. Binder week: **two** featured sets instead of one. |
| Mini-game | **The Budget Wheel**: one ticket = one spin of a 20-segment wheel with segments sized to the printed table (no blanks). On the last day the outer ring **"Year-end surplus"** opens: same expected value, higher variance (fewer, bigger segments). |
| Finale | **Budget Approved**: the Board signs off the week; summary ceremony. |
| Art / sound | Wheel face (no text, A8), pointer, ledger trim. Sounds: reuse `reel_spin` (loop) and `reel_stop`, `jackpot`; new `wheel_tick`. |

### 4.5 Flash: Fire Drill (1 hour, weekly)

*"Everyone to the corners."* Once a week, Tuesday to Thursday at a seeded hour between 12:00 and 21:00 local. For one hour every
corner of your frontier board pays ×3 Jackpot BP and every sticker drops a ticket stub. `alarm_bell` (pack 1) on start.
**Rain Check:** if you did not play during it, the hub offers your own Fire Drill hour any time before Sunday midnight. A flash
can never be missed outright (Priya rules 2–3).

### 4.6 Flash: Casual Friday (48 hours, alternate weeks)

*"Dress code suspended. So is the Coffee budget."* Friday 18:00 to Sunday 18:00 local on even weeks. Overtime costs half (×5 = 2
Coffee, ×2 still 1) and the hub offers **one free Break Room Vending Machine pull a day** (the Site Visit PC2 reels: coffee,
stapler, paperclip, briefcase) on the shared prize table. Rain Check as Fire Drill.

### 4.7 Backlog mini-games (not in the first rotation)

**Sort the In-tray** (a match-3 of stamps against a move count, no fail state), **Envelope Shuffle** (Board Meetings' envelopes as
a find-the-prize shell game), **The Coffee Run** (a flash where a courier pawn crosses the board and landing on it pays Coffee).
Each slots in as a fifth headline or a flash without changing the economy, because all use the shared prize table.

## 5. Currencies, the Binder and the daily rhythm

### 5.1 What the player holds

| Name | What it is | Earned | Spent | Expires? |
|---|---|---|---|---|
| **Brownie Points (BP)** | The event **score**, not a currency. Fills this week's track. | Stickers, Jackpot, Write-ups, Overtime, raid results, clears, Today's Job | Nothing (it is progress) | No: leftover BP becomes Overtime Envelopes at the finale |
| **Coffee** | The Overtime fuel. One shared amount across all events. | +20 a day into a pot that holds 60 (three days away loses nothing); track steps 1, 7, 13, 19, 25 (+10); Small prizes (+1) | Overtime ×2 (1), ×5 (4) | No; the pot just stops filling when full (same rule as the Market Research tray) |
| **Raffle Tickets** | One play of whatever mini-game is current. | Track steps (+2 at 3, 9, 15, 21, 27; +3 at 25); 5 ticket stubs; Today's Job on some days | Mini-game plays | No: carry over to next week's mini-game |
| **Swag Bags** | 3 Binder stickers each. | Track steps 4, 10, 16, 22, 28; Today's Job; Photo booth; Large and Jackpot prizes | Opened in the Binder | No |

Raid gold, souls, bones and gems stay the real currencies; events pay into them. The HUD rule (C5, at most two stubs) holds:
event rooms show Coffee and tickets as pills, never as HUD stubs. **Decision D2:** one shared set (above) or per-event
currencies; I recommend shared, because carrying over is how "nothing expires" is kept without explaining a conversion.

### 5.2 Today's Job (the one daily)

One task per local day, about 20 minutes of normal play, drawn from a pool by `createRng(companySeed, 'job:' + localDay)`:
"Land on 8 event stickers", "Repel 3 parties at your newest dungeon", "Use Overtime 5 times", "Catch the Auditor twice",
"Play 3 mini-games", "Upgrade gear 5 times", "Finish a Market Research brief" (Competitor Analysis days only, pays its Intel too).
It pays **400 BP + 15 gems + 1 Swag Bag** and punches the **Timesheet**: every 7th punch adds **+20 gems and a Supply Crate**
(the Briefing's punch card, kept: complete days, never reset by a missed day). An unfinished job waits; at most two are held.
Gems per week stay at the Briefing's level (7 × 15 + 20 = 125), plus 40 from the track (§7.2).

### 5.3 The shared prize table (every mini-game)

| Tier | Chance | Gold | Extra |
|---|---:|---:|---|
| Small | 62% | 0.06 R | +1 Coffee |
| Medium | 28% | 0.12 R | +2 ticket stubs |
| Large | 8.5% | 0.40 R | +1 Swag Bag |
| Jackpot | 1.5% | 1.50 R | +2 Swag Bags |
| Blank | 0% | — | never |

Expected gold per play: **0.127 R**. The table is printed on every mini-game (Priya: keep pity visible). The outcome is drawn from
a seeded stream when the play starts; animation only shows it.

### 5.4 The Swag Binder (album across weeks)

- **81 stickers of company swag in 9 sets of 9:** Break Room Mugs, Lanyards & Badges, Rubber Stamps, Stationery Cupboard,
  Employees of the Month, Lost Property, Visitor Passes, Company Picnic, Executive Washroom. Star mix per set: 1, 1, 1, 2, 2, 3, 3,
  4, 5 (draw weights 10 / 6 / 3.5 / 1.6 / 0.7).
- **A Swag Bag holds 3 stickers** (`envelope_flip`). The week's headline **features one set at ×2 odds** (Budget Season: two).
- **Swag Swap:** a duplicate N★ is worth N Swap Points; a missing sticker of your choice costs 5 / 8 / 12 / 18 / 25 points for
  1★–5★. The last sticker never depends on luck.
- **Set prizes:** 10 to 40 gems, Rare Crates on sets 5 and 8, a Legendary Crate on set 9; the full Binder pays a Legendary Crate
  and the **Employee of the Year** frame (cosmetic).
- **Editions, not seasons:** a finished Binder opens Edition 2 (same sets, foil art); Edition 1 stays on the shelf.
- **Pacing (simulated):** 3 × 20 min daily: 16.7 bags a week, first set week 3, Binder **week 5**; continuous: week 3; two days a
  week: week 14.
- The Competitor Analysis **Agent Album** stays where it is (decision D6).

### 5.5 The daily and weekly rhythm in one view

| When | What happens | Player cost of missing it |
|---|---|---|
| Every day | Coffee +20 (pot 60); one Today's Job | None for 3 days (pot); the job waits (2 held) |
| Monday | New headline event; new featured Binder set | None: last week's unclaimed steps were paid at the finale |
| Tue–Thu, 1 h | Fire Drill | None: Rain Check |
| Alternate weekends | Casual Friday (48 h) | None: Rain Check |
| Sunday | Finale ceremony (or on first open after) | None |

## 6. What each system replaces

| Today | Verdict | Becomes | Why |
|---|---|---|---|
| **Daily Briefing** (3 objectives, local day, 5 gems each, crate, 7-day punch card) | **Replaced** | **Today's Job** (1 task) + **Timesheet** (the punch card) | Same gems, one thing to remember, feeds the event. The Notice Board becomes the **Events** place (LANGUAGE §2 rename: Notice Board → Events). |
| **Market Research daily briefs** (UTC day, tray 3, Intel) | **Absorbed** | One of Today's Job's tasks on Competitor Analysis days (pays its Intel) | Removes a second daily tray and a second clock. |
| **Market Research weekly Industry Report** | **Kept** inside Competitor Analysis | Also pays 250 BP to the current event | It is content, not a chore. |
| **Board Meetings** (envelope every 12 h, tray 2, directives last 3 raids) | **Absorbed** | Directive envelopes at track steps 5, 10, 15, 20, 25, 30 | Keeps the directives, removes the timer. |
| **Special Projects** (Takeover and Overtime, approval/shift tickets, UTC day, cap 3, D6) | **Retired** (decision D3) | Daily tickets → the Coffee pot; Takeover's milestone crates → the track; the Overtime climb → the Endless Dungeon (coordinate with that designer) | A third ticket type and a third clock go; the name "Overtime" moves to the roll multiplier. |
| **Active-play streak** (+1% gold per 6 min, max +5%, resets after 30 min idle) | **Replaced** | The roll-level **Productivity streak** (events only); the +5% folds into the base raid gold for everyone (decision D5) | Today it punishes taking a break, which breaks Priya rule 3. |
| **Petty Cash** envelopes | **Kept** | Unchanged; its `sfx.ts` stub is wired to pack 2 (`envelope_flip`, `jackpot`, `jam`) | It is a raid-win surprise, not a daily system. |
| **Bullseye / So close** (cosmetic) | **Kept, now meaningful** | So close files a Pending Tray slip; Bullseye ×5 names the best landing | The moments already exist; now they pay. |
| **Competitor Analysis Agent Album** | **Kept** (decision D6) | Option later: Field Agents as a tenth Binder set | One album on the main screens. |

Net: five recurring systems with four different clocks become **one daily job, one weekly event and one Coffee pot**, on one
clock (local day).

## 7. Economy and the simulator

### 7.1 The unit R and the guardrails

Every gold reward is a multiple of **R = one won raid at your newest dungeon** (pot + purses, after gold find), read **at claim
time** from whatever curve ships (economy v2: D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions…). Bones are priced
in one frontier raid's bones, souls in one frontier win's souls; gems are flat counts (gems do not scale today). Because R is
read at claim, a player who pushes the frontier mid-week sees every remaining step grow: the track itself nudges "move on".

Guardrails (asserted by the simulator):
- **G1:** a week of event gold ≤ **15%** of that week's raid gold, for every profile and depth; bones and souls the same.
- **G2:** gems ≤ 1.5× the Daily Briefing they replace.
- **G3:** pushing the frontier pays more gold **and** more BP per raid than farming a cleared dungeon, at every depth, on both
  today's curve and the v2 band proposal.
- **G4:** a 3 × 20 min daily player finishes the track, but not before day 5; Auto (Smart) reaches step 28+; a continuous player
  cannot run away (overflow envelopes get 10% dearer each).

The track: 30 steps costing 200 → 600 BP (**12,000 BP**). Step rewards cycle Coffee (+10), gold (0.21–0.49 R), Raffle Tickets (+2),
Swag Bag, bones (1 raid's worth), souls (1 win's worth); Supply Crate at 10, +15 gems at 15, Rare Crate at 20, +25 gems and 3
tickets at 25, Legendary Crate + 1.25 R + die skin and board trim at 30; a Board directive envelope every 5th step. After step 30,
an **Overtime Envelope** (0.08 R gold + 3 Coffee) every 600 BP, each 10% dearer.

### 7.2 Simulated resource impact (frontier D5; `results.md` §2)

| Player | Raids / week | BP | Track done | Event gold | Raid gold | Gold share | Bones share | Souls share | Gems | Swag Bags | Crates |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---|
| 3 × 20 min a day, hand rolls | 84 | 18,305 | day 5 | 7.6 R | 60.4 R | **12.5%** | 6.0% | 9.4% | 165 | 16.7 | supply, rare, legendary |
| 3 × 20 min a day, Auto | 84 | 18,745 | day 5 | 7.5 R | 62.7 R | **11.9%** | 6.0% | 8.9% | 165 | 16.6 | supply, rare, legendary |
| Continuous, 8 h a day on Auto | 672 | 106,060 | day 1 | 26.5 R | 429.6 R | **6.2%** | 0.7% | 1.4% | 165 | 32.2 | supply, rare, legendary |
| Two days a week, 1 h each | 24 | 5,160 | step 16 | 2.1 R | 17.9 R | **11.8%** | 8.3% | 12.5% | 45 | 7.2 | supply |

Where BP comes from for the daily player: stickers and Jackpots 52%, Overtime 13%, raid results 18%, Today's Job 15%, the week's
clear 1%. The continuous player overflows into 29 envelopes worth 2.3 R in all, so heavy play keeps paying a little without
breaking the band. Event gold as a share of raid gold stays inside 9–15% for daily players at **every** depth from D1 to D40
(results §3) because every reward reads R; on today's curve the casual week is worth 2,255 gold at D1 and 129K at D13, on the v2
band proposal 8,350 at D1 and 24.9M at D3. **In words:** an event week adds about one-eighth to a daily player's gold, plus a crate
ladder, ~17 Swag Bags and ~40 extra gems; it adds about one-sixteenth for a continuous player.

### 7.3 "Ready for next dungeon" stays the best route (results §4)

| Curve | Push the frontier (60% wins) vs farm the cleared dungeon (100% wins), gold per raid incl. events | BP per raid |
|---|---|---|
| Today's (×1.42 a dungeon) | **×1.09** at every depth | 181 vs 10 |
| v2 band proposal | **×21** at D2, ×55 at D3, ×150 from D5 | 181 vs 10 |

On today's flat curve, raid gold alone is about even between pushing at a 60% win rate and farming (0.99 R vs 1.00 R); the events
tip it to pushing because stickers exist only on the frontier board and raid results pay 5× BP there. On the v2 curve pushing
dominates anyway. Event rewards can never out-earn moving on because they are a fixed share of *frontier* gold.

### 7.4 What the simulator does and does not model

It plays rolls on a loop board with the shipped d6, the sticker count, the Jackpot corner, Overtime policies, the tray, the streak
and one Red Tape nudge per raid from D3, then rolls a week up per profile. It does **not** model forks, boss gates, run boards or
the Auditor's walk (the Auditor adds ~2 Write-ups a day for a hand player; budgeted inside the sticker BP), and it uses fixed win
rates (65% casual, 55% continuous) rather than playing battles. Re-run with the economy-v2 R once doc 70 lands; the shares will not
move, only the magnitudes.

```sh
npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts
```

## 8. The rotation calendar

The calendar is code, not a server: `weekPlan(week)` in the simulator is the reference. Week 0 starts Monday 2026-12-28 local.
Headlines cycle every 4 weeks; Fire Drill weekly at a seeded day/hour; Casual Friday on even weeks.

| Week (starts Monday) | Headline (7 days) | Mini-game | Featured Binder set | Flashes |
|---|---|---|---|---|
| 0 · Dec 28 | Shred Week | The Shredder | Break Room Mugs | Fire Drill Wed 16:00 (1 h) · Casual Friday Fri 18:00 → Sun 18:00 |
| 1 · Jan 4 | The Office Party | The Party Floor | Lanyards & Badges | Fire Drill Thu 17:00 |
| 2 · Jan 11 | Performance Review Season | Expense Reports + the Auditor | Rubber Stamps | Fire Drill Thu 16:00 · Casual Friday |
| 3 · Jan 18 | Budget Season | The Budget Wheel | Stationery Cupboard + Employees of the Month | Fire Drill Thu 13:00 |
| 4 · Jan 25 | Shred Week | The Shredder | Lost Property | Fire Drill Wed 17:00 · Casual Friday |
| 5 · Feb 1 | The Office Party | The Party Floor | Visitor Passes | Fire Drill Thu 18:00 |

**Opening:** events open with the Daily Briefing's gate today (after 10 raids), so the first event a new player sees is a few
sessions in, not on the first screen. The first week a player sees is always a full one: a player who joins on a Saturday gets a
**short welcome week** on the current headline with a 15-step track.

## 9. Tech notes

- **Offline, deterministic, no server.** `eventWeek(localDay) = floor((localDay − anchorMonday) / 7)`; headline =
  `HEADLINES[week mod 4]`; flashes from `createRng('live-events-calendar', 'week:' + week)`. The local day uses the existing
  `localDateKey` (`daily.ts`), so the whole game shares one clock. New stock events ship with app updates; an optional remote
  calendar override can come later without changing the save.
- **Engine:** a pure module `src/v04/engine/events/` (calendar, hooks, track, prizes, binder, job) with no UI or storage, like
  `pettyCash.ts`. Content as data: `src/v04/content/events/*.json` (event skins, track, prize table, job pool, binder sets). Stable
  ids: `shred_week`, `office_party`, `performance_review`, `budget_season`, `fire_drill`, `casual_friday`.
- **Raid integration:** `raid.ts` calls `eventOnLand(eventState, tile, mult)` after `land()` and `eventOnRaidEnd()` in
  `finishRaid`; stickers come from a separate RNG stream (`ev:<instance>:stickers:<raid>`) so the raid's own stream — and every
  existing replay and golden save — is unchanged. Overtime is chosen before the roll and cannot read the die.
- **Save:** optional `CompanyState.events?: { instance: string; bp: number; claimed: number; coffee: number; tickets: number;
  stubs: number; tray: number; job: {...}; binder: { have: number[]; points: number; edition: number }; rainChecks: string[];
  maxLocalDay: number }`. Absent stays absent; repair in `save.ts` like `DailyState.carried`. The instance id is
  `<eventId>@<week>`, so a milestone is granted once per instance.
- **Clock changes:** offline only cheats yourself, but grants are tied to `maxLocalDay`: if the clock goes backwards, events freeze
  (no new grants, no lost ones) until the date catches up. Skipping forward triggers the normal finale and payout once.
- **Honest randomness:** every mini-game draws its tier from a seeded stream first; the peg path, scratch layout, wheel stop and
  festival roll are presentation chosen to match. Odds are printed on screen.
- **Rewards at claim:** `R = frontierWinGold(company)` from the economy-v2 module (doc 70 to name it); bones and souls per frontier
  raid the same way.
- **Endless Dungeon hook (offered to that designer):** Endless runs may show stickers and count toward BP at the frontier rates; the
  Auditor can appear as an Endless guest; the Overtime climb from Special Projects can become an Endless mode. No PvP reward ever
  depends on events (Priya rule 4: no reward gated on other people).
- **Performance:** stickers are one extra absolutely positioned sprite per tile (≤ 5 per board); the mini-games are DOM/canvas with
  transform-only animation, well inside the LANGUAGE §8 budgets in the prototypes.

## 10. Art and sound list (for the ChatGPT art request)

Real game art is used in the prototypes wherever it exists (tiles, chests, stamps, envelopes, monsters, the fire bell, the party
hat). New art needed, all papercraft per doc 51 §3 (white die-cut edge, no text in images, WebP):

| # | Asset | Notes |
|---|---|---|
| 1 | Event icons: Brownie Point, Coffee cup (pot + cup), Raffle Ticket, ticket stub, Swag Bag | 256 px stickers; the Coffee icon must read at 20 px in a pill |
| 2 | Four sticker overlays: Confidential bin, Party invite, Receipt, Budget line | Round sticker, readable at 22 px on a board tile |
| 3 | Four Jackpot corner tiles (Big Bin, Punch Bowl, Filing Cabinet, Discretionary Fund) per board kit theme, or one overlay | Composable over the tile kit (A10) |
| 4 | The Shredder: machine front, mouth, staple peg, memo ball, 9 bin cups in 4 tier colours | Peg-drop parts as separate pieces |
| 5 | The Party Floor: background, 8 space icons (hat, gift table, photo booth, small talk, Secret Santa, conga, karaoke, Speech), bunting | Festival board as a kit |
| 6 | The Auditor: two-pose character sheet (idle, writing a ticket) | Doc 51 §9 bible; plum accent |
| 7 | Scratch card frame, foil texture, 4 receipt symbols (coffee, stamp, briefcase, horned seal) | Symbols also used on the wheel |
| 8 | The Budget Wheel face (20 segments, no numbers), pointer, outer "surplus" ring | Text rendered by the game |
| 9 | Swag Binder: binder cover, 9 set divider tabs, one 81-cell sticker atlas | The biggest item; phase 2 (placeholders until then) |
| 10 | Key art banner per event (4 headlines, 2 flashes) | 640 × 240, for the hub banner |
| 11 | Four die skins and four board trims (track step 30 rewards) | Die faces without numerals (the game draws pips) |
| 12 | Finale backdrops (4) and the Employee of the Year frame | Ceremony backgrounds |
| 13 | Vending Machine (replaces the PC1/PC2 stand-ins) and envelope at 2× | Shared with Site Visit |

Sound: reuse pack 2 `reel_spin`, `reel_stop`, `jackpot`, `jam`, `envelope_flip`, `milestone`, `bullseye`, `walk_step`,
`star_pop`, `odometer_tick`, `review_stamp`, and pack 1 `alarm_bell`, `coin_shower`, `seal_crack`. New: `peg_tick` (3 pitches),
`shredder_whirr`, `scratch_scrape`, `wheel_tick`, `party_horn`, `coffee_pour`, `sticker_peel`, `tray_slip`.

## 11. Build estimate

Units are focused agent-days including tests, on the v0.30 codebase, after the economy-v2 R function exists.

| Phase | Work | Units |
|---|---|---:|
| **1 · MVP (one event end to end)** | `engine/events` calendar, track, prizes, save fields and repair; raid hooks (stickers, Jackpot, Overtime, tray, streak) on a separate RNG stream; Auto Smart chip; hub, track and board UI; Shred Week + The Shredder; Today's Job replacing the Briefing; Fire Drill + Rain Check; finale; tests (determinism, no change to raid replays, golden saves) | **14** |
| 2 · Rotation | The Party Floor; Expense Reports + the Auditor walk; The Budget Wheel; Casual Friday + Vending Machine; retire Special Projects and the active streak; Board directives on the track; Market Research daily fold-in | **10** |
| 3 · Binder | Swag Binder, Swag Bags, Swap, editions; featured sets | **4** |
| 4 · Polish | Art integration (§10), sounds, reduced-motion paths, copy pass with the narrative owner, browser/device QA | **4** |
| | **Total** | **32** |

Codex is a good fit for the independent replay/economy check (re-run the simulator against the built engine) and the save-repair
review.

## 12. Decisions for Tommy

| # | Decision | Recommendation |
|---|---|---|
| D1 | Approve the hook set: stickers on the frontier board only, Jackpot corner, hot faces, Overtime ×2/×5 for Coffee, Pending Tray, Productivity streak | Approve; it is the "every roll matters" answer and leaves raid rules alone |
| D2 | One shared event currency set (Coffee, Raffle Tickets, Swag Bags; BP as score) or per-event currencies | Shared |
| D3 | Retire Special Projects (tickets → Coffee pot, Takeover crates → track, Overtime climb → Endless Dungeon) | Retire, with the Endless designer |
| D4 | Hand rolls: equal to Auto, or +10% BP | Equal (Auto reaches the best threshold; hand rolls get the feel) |
| D5 | Remove the active-play streak and fold its +5% into base raid gold | Yes (it punishes breaks) |
| D6 | Keep the Competitor Analysis Agent Album separate from the Swag Binder | Keep separate for now |
| D7 | Band: event gold ≤ 15% of a daily player's raid gold (simulated 9.6–14.5%) | Approve 15%; lower to 10% if the v2 curve feels generous |
| D8 | The six stock events and their names (Shred Week, The Office Party, Performance Review Season, Budget Season, Fire Drill, Casual Friday) and the four mini-games | Approve as draft names; copy goes through the narrative owner (doc 51 V9) |
| D9 | Calendar: weeks Monday–Sunday local; Fire Drill weekly 1 h with Rain Check; Casual Friday alternate weekends | Approve |
| D10 | Notice Board → **Events** as the place name; the hub replaces the Daily Briefing room | Approve (LANGUAGE §2 update via the orchestrator) |
| D11 | Event opening gate: after 10 raids (the Briefing's gate) | Approve |

## 13. Prototypes

Static pages on the Redesign v2 kit, at 390 × 844 with state switchers, annotations and live checks. Open
[`docs/proposals/redesign-v2/events/index.html`](proposals/redesign-v2/events/index.html).

| Prototype | Path | Playable |
|---|---|---|
| Event hub (+ Sunday finale, Fire Drill live) | `events/hub/index.html` | Claim job, finale |
| Board with stickers, hot faces, Overtime, tray, streak, Auto, Fire Drill | `events/board/index.html` | Yes: roll, Overtime, Auto |
| Milestone track | `events/track/index.html` | Claim, claim all |
| The Shredder (peg-drop) | `events/shredder/index.html` | Yes: drop, drop ×5 |
| Scratch-off Expense Reports | `events/scratch/index.html` | Yes: scratch or Reveal all |
| The Party Floor (festival screen) | `events/festival/index.html` | Yes: roll, roll ×5, laps |
| The Swag Binder (+ open a Swag Bag) | `events/binder/index.html` | Swap sheet, bag ceremony |

Known prototype limits: the board is a simplified loop (no forks, rooms or boss gates); the Budget Wheel is specified, not built;
the Binder uses kit icons as placeholder stickers (so it exceeds the image budget until the sticker atlas exists); numbers use
today's curve.
