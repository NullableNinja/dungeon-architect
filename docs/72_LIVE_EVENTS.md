# 72 · Live events: every roll matters, a weekly rotation, seasons

**Status:** PROPOSAL, v2, 2026-12-26 UTC. **Author:** Claude (live-events designer, sent by the lead developer). **Approval:** Tommy.
Nothing here changes the shipping game. Every rule below is a proposal; Tommy's decisions are in §13.
**Branch:** `claude/live-events` (based on `claude/redesign-v2` for the shared kit).
**Evidence:** the simulator in [`tools/sim/proposals/live-events/`](../tools/sim/proposals/live-events/) and its committed output
[`results.md`](../tools/sim/proposals/live-events/results.md). **Prototypes:**
[`docs/proposals/redesign-v2/events/`](proposals/redesign-v2/events/index.html).
**Builds on:** doc 51 (tone, ethics), the Redesign v2 [LANGUAGE.md](proposals/redesign-v2/LANGUAGE.md) including **§2b, the
merged set Tommy approved on 2026-12-26** (currencies Gold, Souls, Red Tape, Partners, Gems; bones fold into gold; Red Tape keeps its live ±1 nudge and pays for the roll Multiplier; Daily Briefing, Board Meetings, Market Research and Case Files merge into the **Memo from
the Board**; Special Projects fold into the **Endless Dungeon**; Petty Cash, the Vending Machine and envelopes move into **live
events**), doc 70 (economy v2, in progress), doc 71 (Endless Dungeon and PvP, `claude/endless-pvp`) and doc 73 (monetization and
the season pass, `claude/monetization`).

**v2 changes (same day):** the multiplier is paid in **Red Tape** (Coffee is gone) and is called **Multiplier ×2 / ×5** (LANGUAGE §2; "Overtime" now
names the Endless Dungeon's farm run); no bones rewards; event gems cut to 10 a week (doc 73 §11); Today's Job is the one daily event job, delivered in the Memo from the Board and event-scoped (it never repeats the Memo's own goals); Special Projects point at doc 71; Petty Cash and the Vending Machine join events (§5.4); **seasons** of 7
weeks with a season album, a finale and the Payroll / Executive Tracks (§8); Sponsored memo placement (§5.1).

Tommy's brief, verbatim: *"We need to add the X factor somehow where every roll is meaningful. We should have a few stock
rotating events outside of the board that gain resources. Monopoly Go does this with things like corner events, Capybara Go
has the festivals, both do things like pachinko drops and mini games. I'd like to see some ideas for this that rotate on a
weekly basis to add more resources and an addictive trait."* We borrow mechanics only; every name, number and image is ours.

Contents: 1 The short version · 2 What exists today · 3 Every roll matters · 4 The stock events · 5 Currencies, prizes,
the Binder and the daily job · 6 What each system replaces · 7 Economy and the simulator · 8 Seasons · 9 The calendar ·
10 Tech notes · 11 Art and sound · 12 Build estimate · 13 Decisions for Tommy · 14 Prototypes

---

## 1. The short version

- **During every event, your newest dungeon's board grows event stickers.** Landing the party on one pays Brownie Points (BP);
  the far corner is the **Jackpot**. Before each roll the die shows its **hot faces**, and the player decides whether to spend
  **Red Tape** on the **Multiplier ×2 or ×5** for that roll, or on a **±1 nudge** onto a sticker. Near misses fill the **Pending
  Tray**; stickers in a row build a **Productivity streak**. The raid rules do not change.
- **One headline event a week** plus one or two **flash events**; **seasons of 7 weeks** (4 headlines, 2 encores, a finale week)
  with a theme, a **season album**, a finale and the season pass (**Payroll Track** free, **Executive Track** paid; doc 73 owns the
  pass). All from a calendar seeded by the local date: no server needed (remote config optional, doc 73 §15).
- **One 30-step track per event**, priced from **R** (one won raid at your newest dungeon), so it means as much at D1 as at D40
  and never pays more than moving on.
- **One mini-game per headline,** played with **Raffle Tickets**: The Shredder (peg-drop), The Party Floor (festival screen),
  Expense Reports (scratch cards), The Budget Wheel; plus the **Vending Machine** and **Petty Cash** envelopes, now part of events.
  One printed prize table, no blanks.
- **Simulated:** a 3 × 20 min daily player finishes the track on day 5 and the season album in week 5 of 7; event gold is
  7–10% of their raid gold at every depth (11–13% if they also take the 3 daily Sponsored memos); a continuous player gets 3–5%;
  pushing the frontier beats farming at every depth (§7).

## 2. What exists today (the facts the design stands on)

| Thing | Today (file) | What it means for events |
|---|---|---|
| The board | One d6; boards of `min(40, 24 + 2(n−1))` tiles; loop and run shapes; forks; boss alarms at turn 8/16/24 rising to 12/24/36 (`engine/data05.ts`, `board.ts`, `raid.ts`) | About 30 rolls and 5 minutes a raid. Loop boards have corners. |
| Bullseye / So close | Cosmetic only: "nothing here reads or changes the seeded die" (`ui/juice/hope.ts:4`) | The near-miss moment exists and pays nothing; events give it a payout. |
| Red Tape | Today a ±1 nudge, 1 a raid, max 3, lost at raid end (`engine/redTape.ts`). **Merged set (LANGUAGE §2 @ 0657917):** keeps the ±1 nudge and also pays for the Multiplier; "re-rolls" is [Tommy] | the Multiplier and the re-roll both spend it: a real choice on every roll. |
| Autopilot | Off / roll / path / continue; forks by `bestFork`, nudges by `bestNudge` (`forkChoice.ts`) | Auto gets one new chip: Multiplier Smart. |
| Petty Cash | 3 envelopes on ~1 in 6 frontier wins from D3, tiers 5/60/28/7% paying 0/5/12/35% of the pot; sound hook is a no-op stub (`pettyCash.ts`, `ui/results/sfx.ts`) | Moves into events (§5.4), odds unchanged; pack 2 sounds wired. |
| Vending Machine | Site Visit PC2 (reels coffee, stapler, paperclip, briefcase), stand-in art | Moves into events: Casual Friday and the Break Room (§5.4). |
| Board Meetings, Daily Briefing, Market Research, Case Files | Four rooms on three clocks | Merged into the Memo from the Board (lane 5). Events add Today's Job, the one daily event job, delivered there. |
| Special Projects | Takeover and Overtime with daily tickets from the D6 clear (`projects.ts`) | Folded into the Endless Dungeon (doc 71). |
| Active-play streak | +1% raid gold per 6 min, max +5%, resets after 30 min idle (`activeStreak.ts`) | Replaced by the roll-level Productivity streak (decision D5). |
| Sound pack 2 | `reel_spin`, `reel_stop`, `jackpot`, `jam`, `envelope_flip`, `milestone`, `bullseye`, `walk_step`, `star_pop`… (`audio/paperSfx2.ts`) | Most event sounds exist (§11). |
| Economy | `raidPot = 250 × 1.42^(n−1)`, being rebuilt as one magnitude curve per dungeon (doc 70; LANGUAGE §3 N10, §3b) | Every event reward is priced in R, so it follows whatever curve ships. |

## 3. Every roll matters: the board hooks

All hooks run **only during an event and only on the player's frontier dungeon** (the newest uncleared one), plus the Endless
Dungeon's Overtime floors (doc 71 §2.3 took that hook). Never in Field Trips or PvP defence. "Events happen where the action is"
keeps old dungeons from becoming event farms (§7.3) and gives a stuck player something for every roll even when the raid goes badly.

| Hook | Rule (proposal) | Why it makes a roll matter |
|---|---|---|
| **Event stickers** | `round(N / 8)` tiles of an N-tile board carry the week's sticker (Confidential bin, Party invite, Receipt, Budget line), never START or a corner; re-stuck every raid from a seeded stream. Landing pays **10 BP**. | A visible target every roll (18% of rolls land on one). |
| **Jackpot corner** | The corner at N/2 (the Heart's door on run boards). Landing pays **40 BP + 1 ticket stub** (5 stubs = 1 Raffle Ticket). | The big moment, about 1 roll in 27. |
| **Hot faces** | Before each roll the six die faces show what each lands on (`—`, `+10`, `+40`); the roll button says "3 of 6 faces hit". | The player reads the board instead of watching it. |
| **Multiplier ×2 / ×5** | Paid in **Red Tape**: ×2 costs 1, ×5 costs 4. Each Red Tape buys exactly one extra ×1 of that roll's BP, so the skill is **when**, not how much. One chip with a pop-over (M5); resets to ×1 after the roll. | The decision. Simulator: a Red Tape on a hot roll earns 11–13 BP, spent blind 2.1. |
| **Red Tape nudge** | The live ±1 nudge, one per roll. Hand players may nudge onto a sticker when the raid does not care; Auto's `bestNudge` adds sticker value only as a tie-break after its defence score. If Tommy confirms re-rolls instead (LANGUAGE §2 [Tommy]), the same slot becomes "re-roll after a miss". | The same currency now has two good uses: tension. |
| **Pending Tray** | Stopping exactly one tile short of a sticker (today's "So close") files a slip (max 5). The next sticker landing pays **+5 BP per slip**, multiplied. | Near misses build anticipation (15% of rolls). |
| **Productivity streak** | Stickers on consecutive rolls: second +50%, third and on +100%. A miss resets it; nothing earned is lost. | A run of luck feels like a run. |
| **Bullseye ×5** | A Jackpot landing at ×5 plays `bullseye` and a short ceremony; normal payout. | The best moment is named and rare. |
| **Raid results** | Repelled **50 BP**, escaped **20 BP** at the frontier; 10 / 0 elsewhere. First clear of a dungeon **250 BP**. | Losing still progresses (doc 51 V6). |
| **Fire Drill** (flash) | For one hour every corner pays ×3 Jackpot BP and every sticker drops a stub. | A weekly spike of variable reward. |

### 3.1 Autopilot

- Auto-roll / path / continue keep their defence-first rules; event value only breaks ties. The raid never gets worse because an
  event is on.
- **New chip in the autopilot pop-over: Multiplier Off / Smart (default) / Always ×2.** Smart spends ×5 when the roll's expected
  BP is ≥ 15 and ×2 at ≥ 7, only with Red Tape for it, and keeps a reserve for the raid's own nudges (economy designer sets it).
- **Auto still plays well:** the simulator sweeps the threshold a reading player might use (6–24); Auto's fixed 15 reaches **97%**
  of the best, and earns **5×** the BP per Red Tape of blind ×2 (results §1).
- **Hand rolls feel better** without paying more: the hot-faces read, the decision, a short slow-down as the pawn nears a sticker
  (reduced motion: a highlight), the tray and streak sounds. Whether hand rolls also earn +10% BP is decision D4.

## 4. The stock events

Four headlines rotate (Monday 00:00 to Sunday 24:00, local); two flash events sit inside the weeks; one finale event closes each
season (§8). Every headline uses the same 30-step track (§7.1) and the same prize table (§5.2), reskinned.

### 4.1 Headline: Shred Week — The Shredder (peg-drop)

*"Feed the Shredder. The auditors are coming Monday."* Stickers: **Confidential bins**; Jackpot: **The Big Bin**.
- **Mini-game:** one Raffle Ticket drops a crumpled memo through 8 rows of staples into 9 bins (Jackpot at both edges). The tier is
  drawn first from the printed table; the memo then takes a path of 8 bounces with exactly the right number of rights to reach a
  bin of that tier. Drop ×5.
- **Finale:** **The Big Shred**: a ceremony that shreds the week's paperwork. Takings first, then steps and drops, then next week.
  Unclaimed steps are paid; leftover BP becomes Overtime Envelopes (§7.1).
- **Step 30 cosmetic:** Shredder die skin and a bin-strewn board trim (returns next rotation).

### 4.2 Headline: The Office Party — The Party Floor (festival screen)

*"Attendance is mandatory. Fun is also mandatory."* Stickers: **Party invites**; Jackpot: **The Punch Bowl**.
- **Mini-game:** a separate screen outside the raid board: a 20-space loop; one Raffle Ticket = one d6 roll for your party animal.
  Spaces: Party hat (Small prize), Gift table (Medium), Photo booth (Swag Bag), Small talk (+1 Red Tape), Secret Santa (+2 stubs),
  Conga line (move 3), Karaoke (free roll), The Speech (START: lap prize). Lap prizes rise over 5 laps on a visible strip. Space
  payouts average one Shredder drop per roll. Roll ×5. Kept tasteful per LANGUAGE §6: paper bunting and one warm accent, no confetti
  loops in the reading area.
- **Finale:** **The Raffle Draw**: every leftover stub (under 5) draws a Small prize, so no stub is wasted.

### 4.3 Headline: Performance Review Season — the Auditor + Expense Reports (scratch cards)

*"The Auditor is walking your board. Catch him first."* Stickers: **Receipts**; Jackpot: **The Filing Cabinet**.
- **Boss-chase:** the Auditor (a guest pawn, not a fighter) walks 1–3 tiles after each of your rolls on the frontier board. Land
  exactly on him for a **Write-up**: 60 BP, he flees 6–12 tiles and drops 2 receipt stickers behind him. Auto never chases. (Not in
  the Endless Dungeon: doc 71 declined the guest.)
- **Mini-game:** nine foil boxes; three matching receipts win that tier (coffee = Small, stamp = Medium, briefcase = Large, horned
  seal = Jackpot). Drag to scratch, or Reveal all. The tier is drawn first; the card is dealt with one triple and only pairs elsewhere.
- **Finale:** **The Review Meeting**: your Write-ups grade the week (Meets / Exceeds / Outstanding / Terrifying); every grade pays
  the same; the grade is a stamp in the Memo's archive.

### 4.4 Headline: Budget Season — The Budget Wheel

*"Use it or lose it. (You never lose it.)"* Stickers: **Budget lines**; Jackpot: **The Discretionary Fund**. Two featured album pages.
- **Mini-game:** one ticket = one spin of a 20-segment wheel sized to the printed table. On the last day the outer ring "Year-end
  surplus" opens: same expected value, fewer and bigger segments.
- **Finale:** **Budget Approved**.

### 4.5 Flash: Fire Drill (1 hour, weekly)

*"Everyone to the corners."* Tuesday to Thursday at a seeded hour between 12:00 and 21:00 local: for one hour every corner of the
frontier board pays ×3 Jackpot BP and every sticker drops a stub. `alarm_bell` on start. **Rain Check:** if you did not play in it,
run your own Fire Drill hour any time before Sunday midnight. A flash can never be missed outright.

### 4.6 Flash: Casual Friday (48 hours, alternate weeks)

*"Dress code suspended. So is the Red Tape."* Friday 18:00 to Sunday 18:00 local on even weeks: Multiplier ×5 costs 2 Red Tape
instead of 4, and the Break Room Vending Machine gives one free pull a day. Rain Check as Fire Drill.

### 4.7 Season finale event: The All-Hands (week 7 of every season)

*"Mandatory. Snacks will not be provided."* A seven-day headline that closes the season. Stickers: **Agenda items**; Jackpot:
**The Podium**. Its mini-game is the season's own skin of The Party Floor (a 20-space **Town Hall**), its track is the normal 30 steps,
and its finale is the **season finale** (§8.4). The week features the season album's last page at ×2.

### 4.8 Backlog mini-games

**Sort the In-tray** (match-3 of stamps, no fail state), **Envelope Shuffle** (find-the-prize with Petty Cash envelopes), **The
Mail Run** (a flash courier pawn). Each slots in without changing the economy because all use the shared prize table.

## 5. Currencies, prizes, the Binder and the daily job

### 5.1 What the player holds

| Name | What it is | Earned in events | Spent | Expires? |
|---|---|---|---|---|
| **Brownie Points (BP)** | The event **score**, not a currency. Fills this week's track. | Stickers, Jackpot, Write-ups, the Multiplier, raid results, clears, Today's Job | Nothing | No: leftover BP becomes Overtime Envelopes at the finale |
| **Red Tape** (merged-set currency) | The ±1 nudge and the Multiplier | During events a tray of **+20 a day, holding 60** (three days away loses nothing; it stops filling when full); track steps 1, 6, 7, 12, 13, 18, 19, 24, 25, 30 (+10); Small prizes (+1); Today's Job (+5) | Multiplier ×2 (1), ×5 (4); nudges (1) | No. Gems never buy Red Tape (doc 73 T3 recommendation) |
| **Raffle Tickets** | One play of the current mini-game (doc 73's "event roll") | Track steps 3, 9, 15, 21, 25, 27; 5 ticket stubs; a **Sponsored memo** (opt-in rewarded ad, +1 ticket, 3 a day, on mini-game screens only, "Optional · N of 3 left today"; ad-free players get it with no ad) | Mini-game plays | No: carry over to the next mini-game |
| **Swag Bags** | 3 album stickers each | Track steps 4, 8, 16, 22, 26, 28; Photo booth; Large and Jackpot prizes | Opened in the Binder | No |

Gold and souls are the rewards; gems are a rare reward (10 a week from the track, 30 per finished album page; doc 73 §1.4). Event
rooms show Red Tape and tickets as pills, never a third HUD stub (C5). Events never sell anything: the season pass and any gem
offer live in `shop/` (doc 73); events link there.

### 5.2 The shared prize table (every mini-game)

| Tier | Chance | Gold | Extra |
|---|---:|---:|---|
| Small | 62% | 0.05 R | +1 Red Tape |
| Medium | 28% | 0.10 R | +2 ticket stubs |
| Large | 8.5% | 0.30 R | +1 Swag Bag |
| Jackpot | 1.5% | 1.00 R | +2 Swag Bags |
| Blank | 0% | — | never |

Expected gold per play **0.099 R**. The table is printed on every mini-game; the tier is drawn from a seeded stream when the play
starts and the animation only shows it. If Tommy approves gem-bought event rolls (doc 73 T3), each is one Raffle Ticket at most 3 a
day with this table shown before the play; the simulator's Sponsored-memo profile is the same budget.

### 5.3 The Swag Binder and the season album

- **The Binder holds one album per season.** A season album has **4 pages of 9 stickers** in the season's theme (Onboarding: lanyards,
  welcome mugs, ID badges, orientation binders). Star mix per page 1, 1, 1, 2, 2, 3, 3, 4, 5 (draw weights 10 / 6 / 3.5 / 1.6 / 0.7).
  The word on controls is **page** (LANGUAGE §2: "set" and "collection" are banned).
- **A Swag Bag holds 3 stickers** (`envelope_flip`). Each week features one page at ×2 odds (Budget Season and the All-Hands: two).
- **Swag Swap:** a duplicate N★ is worth N Swap Points; a missing sticker of your choice costs 10 / 15 / 22 / 32 / 45 points for 1★–5★.
  The last sticker never depends on luck.
- **Page prize:** 30 gems (doc 73 §1.4) and a Supply Crate; the finished album pays a Legendary Crate and the season's frame cosmetic.
- **Nothing expires:** unfinished pages stay in the Binder. When the season returns in a later rotation its stickers drop again, and
  Swap Points earned in any season can buy them.
- **Pacing (simulated):** 3 × 20 min daily: 9.6 bags a week, first page week 3, album **week 5 of 7**; continuous: week 3; two days a
  week: week 14 (it finishes when the season returns).
- The Bestiary (lane 2/4) keeps its own dossier pages; the Competitor Analysis Agent Album retires with Competitor Analysis (§2b).

### 5.4 Petty Cash, the Vending Machine and envelopes (moved into events)

- **Petty Cash envelopes** stay a raid-win surprise (about 1 in 6 frontier wins from D3, three envelopes, the same 5/60/28/7% table and
  pity after a blank). Their ceremony moves to the events family: the Swag Bag/envelope reveal, `envelope_flip`, `jackpot`, `jam`.
  During an event an envelope can also hold one ticket stub.
- **The Break Room Vending Machine** becomes an events screen: one pull per Raffle Ticket on the shared table (reels coffee, stapler,
  paperclip, briefcase), plus one free pull a day during Casual Friday. Between events it is the fallback mini-game for leftover tickets.
- **Envelopes** as art and sound are the events' reveal language (Swag Bags, Petty Cash, Overtime Envelopes).

### 5.5 Today's Job (the one daily event job, delivered in the Memo)

One task per local day, about 20 minutes of normal play, drawn by `createRng(companySeed, 'job:' + localDay)`: "Land on 8 event
stickers", "Repel 3 parties at your newest dungeon", "Use the Multiplier 5 times", "Catch the Auditor twice", "Play 3 mini-games",
"Upgrade gear 5 times". It is **event-scoped**: it only exists while an event runs, only pays into the event (**400 BP + 5 Red Tape**), and never
duplicates the Memo from the Board's daily goals (lane 5 owns those, with their gems and weekly sign-off). It is the Events hub's
Next card and appears as one entry in the Memo while an event runs. An unfinished job waits; two at most.

### 5.6 The rhythm in one view

| When | What happens | Cost of missing it |
|---|---|---|
| Every day | Event Red Tape +20 (tray 60); one Today's Job | None for 3 days; the job waits |
| Monday | New headline; new featured album page | None: unclaimed steps were paid at the finale |
| Tue–Thu, 1 h | Fire Drill | None: Rain Check |
| Alternate weekends | Casual Friday (48 h) | None: Rain Check |
| Sunday | Event finale | None |
| Every 7th week | The All-Hands and the season finale; the next season starts Monday | None: pass rewards and album pages carry (§8) |

## 6. What each system replaces

Tommy's merge map (LANGUAGE §2b) settled most of this; events take the parts below.

| Today | Verdict | Becomes | Owner |
|---|---|---|---|
| Daily Briefing, Board Meetings, Market Research, Case Files | **Merged** (approved) | The Memo from the Board; Today's Job is the one daily event job, delivered in the Memo while an event runs | Lane 5 + events |
| Special Projects (Takeover, Overtime, tickets) | **Merged** (approved) | The Endless Dungeon (doc 71): Overtime floors (with event stickers), Takeover's raider every 10th floor | Endless designer |
| Active-play streak | **Replaced** (decision D5) | The roll-level Productivity streak; its +5% folds into base raid gold | Events + economy |
| Petty Cash, Vending Machine, envelopes | **Moved into events** (approved) | §5.4 | Events |
| Bullseye / So close (cosmetic) | **Kept, now meaningful** | So close files a Pending Tray slip; Bullseye ×5 names the best landing | Events |
| Red Tape nudge | **Changed by the merged set** | Keeps the ±1 nudge and also pays for the Multiplier (re-rolls [Tommy]) | Economy + events |
| Competitor Analysis Agent Album | **Retired** with Competitor Analysis (approved) | The season album is the one collection on the main screens | — |

Net for the player: one daily item (in the Memo), one weekly event, one season, one Red Tape tray.

## 7. Economy and the simulator

### 7.1 The unit R, the track and the guardrails

Every gold reward is a multiple of **R = one won raid at your newest dungeon** (pot + purses, after gold find), read **at claim
time** from whatever curve ships (doc 70: D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions…). Souls are priced in one
frontier win's souls; gems are flat. A player who pushes the frontier mid-week sees every remaining step grow.

**The track:** 30 steps costing 200 → 600 BP (**12,000 BP**). Rewards cycle event Red Tape (+10), gold (0.14–0.41 R), Raffle Tickets
(+2), Swag Bags, souls (one win's worth); Supply Crate at 10, +5 gems at 15, Rare Crate at 20, +3 tickets at 25, Legendary Crate +
1 R + 5 gems + die skin and board trim at 30. After step 30, an **Overtime Envelope** (0.06 R + 3 Red Tape) every 600 BP, each 10%
dearer. Each claimed step also pays **Merit** to the season pass (doc 73 sizes it).

**Guardrails (asserted):** G1 a week of event gold ≤ **15%** of the week's raid gold, every profile and depth (souls the same);
G2 event-track gems ≤ 10 a week; G3 pushing the frontier pays more gold and more BP per raid than farming, at every depth, on both
curves; G4 a daily player finishes the track but not before day 5, Auto reaches step 28+, a continuous player cannot run away.

### 7.2 Simulated resource impact (frontier D5; `results.md` §2)

| Player | Raids / week | BP | Track done | Event gold | Raid gold | Gold share | Souls share | Track gems | Swag Bags | Crates |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| 3 × 20 min a day, hand rolls | 84 | 17,675 | day 5 | 5.2 R | 60.4 R | **8.5%** | 9.4% | 10 | 9.6 | supply, rare, legendary |
| … plus 3 Sponsored memos a day | 84 | 16,225 | day 6 | 6.9 R | 55.9 R | **12.3%** | 10.6% | 10 | 11.6 | supply, rare, legendary |
| 3 × 20 min a day, Auto | 84 | 17,775 | day 5 | 5.1 R | 62.7 R | **8.2%** | 8.9% | 10 | 9.4 | supply, rare, legendary |
| Continuous, 8 h a day on Auto | 672 | 95,310 | day 1 | 17.0 R | 429.6 R | **4.0%** | 1.4% | 10 | 21.8 | supply, rare, legendary |
| Two days a week, 1 h each | 24 | 4,980 | step 16 | 1.4 R | 17.9 R | **7.8%** | 12.5% | 5 | 4.2 | supply |

Where the daily player's BP comes from: stickers and Jackpots 53%, Multiplier 11%, raid results 19%, Today's Job 16%, the week's clear
1%. Across D1–D40 the shares hold: 6.8–9.9% daily, 10.6–13.0% with Sponsored memos, 3.3–4.9% continuous (results §3). On today's curve
the casual week is worth 1,615 gold at D1 and 85.5K at D13; on the doc 70 v2 ladder 897 at D1, 8.52M at D3 and 7.1e36 at D13. **In words:** an event week
adds about a twelfth to a daily player's gold, plus a crate ladder, about 9 Swag Bags, Red Tape and 10 gems (plus album pages); it adds
about a twenty-fifth for a continuous player. The 15% band leaves room for doc 73's season pass gold if it pays any.

### 7.3 "Ready for next dungeon" stays the best route (results §4)

| Curve | Push the frontier (60% wins) vs farm the cleared dungeon (100% wins), gold per raid incl. events | BP per raid |
|---|---|---|
| Today's (×1.42 a dungeon) | **×1.06** at every depth | 173 vs 10 |
| Economy v2 (doc 70 ladder) | **×58** at D2–D3, ×190 for D5–D13, ×7 by D40 (where a dungeon is ×10) | 173 vs 10 |

On today's flat curve raid gold alone is about even between pushing at a 60% win rate and farming; events tip it to pushing because
stickers exist only on the frontier board and raid results pay 5× BP there. On the v2 curve pushing dominates anyway. Event rewards can
never out-earn moving on: they are a fixed share of *frontier* gold, and L3's "Ready for Dungeon N" card always outranks the event's
Next card.

### 7.4 What the simulator models

Rolls on a loop board with the shipped d6, stickers, the Jackpot, Multiplier policies, the nudge, the tray and the streak, then a week
per profile, the season album and the calendar. Not modelled: forks, boss gates, run boards, the Auditor's walk (budgeted inside the
sticker BP) and real battles (fixed win rates: 65% casual, 55% continuous). The v2 curve is the economy designer's doc 70 ladder (P(n): D1 150,
×100 to D3, ×1,000 for D4–D13, ×100 to D26, ×10 to D52, ×1.42 after); the shares do not depend on it, only the magnitudes.

```sh
npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts
```

## 8. Seasons

Tommy loves seasons (the lead, 2026-12-26). The weekly rotation rolls up into them.

### 8.1 Shape

- **Length: 7 weeks.** Weeks 1–4 run the four headlines (their order rotates each season), weeks 5–6 two **encores** the season's
  theme picks, week 7 **The All-Hands** (§4.7) with the season finale. Seven weeks keeps every headline at least once a season and
  makes the finale a week of its own.
- **Theme:** each season reskins the stickers' frame, the die and board trims on its track steps, the All-Hands' Town Hall, the
  season album's four pages and the pass cosmetics. Themes are draft copy for the narrative owner (doc 51 V9).
- **Season pass (doc 73 owns the economics):** **30 tiers** over 7 weeks. **Payroll Track** (free) and **Executive Track** ($7.99,
  doc 73 §11). Progress is **Merit**, earned by normal play (raids, event track steps, Memo sign-offs, Endless runs; PvP for taking
  part only). Doc 73's target: a casual 3-sessions-a-week player reaches tier 30 around week 5. Late buyers unlock every tier already
  reached; unclaimed rewards arrive by themselves; season cosmetics return in a later season. Events show the season strip and link
  to `shop/`; they never sell.
- **Album:** the season album (§5.3), 4 pages, finished in about week 5 by a daily player.
- **Finale:** §8.4.

### 8.2 The four stock themes (rotate; draft names)

| # | Season | Encores (weeks 5–6) | Album pages (9 stickers each) | Finale cosmetic |
|---|---|---|---|---|
| 1 | **Onboarding Season** | The Office Party, Shred Week | Welcome Mugs · ID Badges · Orientation Binders · Trust Falls | The New Hire frame |
| 2 | **The Restructuring** | Performance Review Season, Budget Season | Org Charts · Pink Slips · Open-Plan Desks · Consultants | The Survivor frame |
| 3 | **The Merger** | Budget Season, The Office Party | Logos · Handshakes · Due Diligence · Golden Parachutes | The Synergy frame |
| 4 | **Hell Freezes Over** (winter) | Shred Week, Performance Review Season | Space Heaters · Frozen Assets · Office Party Sweaters · Snow Days | The Cold Call frame |

### 8.3 Sample season: Season 1, Onboarding Season (from the seeded calendar, `results.md` §6)

| Week (starts Monday) | Season week | Headline | Mini-game | Featured album page | Flashes |
|---|---|---|---|---|---|
| 0 · Dec 28 | 1 of 7 | Shred Week | The Shredder | Welcome Mugs | Fire Drill Wed 16:00 · Casual Friday |
| 1 · Jan 4 | 2 of 7 | The Office Party | The Party Floor | ID Badges | Fire Drill Thu 17:00 |
| 2 · Jan 11 | 3 of 7 | Performance Review Season | Expense Reports + the Auditor | Orientation Binders | Fire Drill Thu 16:00 · Casual Friday |
| 3 · Jan 18 | 4 of 7 | Budget Season | The Budget Wheel | Trust Falls + Welcome Mugs | Fire Drill Thu 13:00 |
| 4 · Jan 25 | 5 of 7 | The Office Party (encore) | The Party Floor | ID Badges | Fire Drill Wed 17:00 · Casual Friday |
| 5 · Feb 1 | 6 of 7 | Shred Week (encore) | The Shredder | Orientation Binders | Fire Drill Thu 18:00 |
| 6 · Feb 8 | 7 of 7 | **The All-Hands** + season finale | The Town Hall | Trust Falls (last page) | Fire Drill Wed 20:00 · Casual Friday |
| 7 · Feb 15 | Season 2 begins | The Office Party (order rotated) | — | — | Fire Drill Thu 21:00 |

### 8.4 The season finale

On the last Sunday of the All-Hands (or the first open after): a ceremony, **The Year in Review**, in the LANGUAGE §4 ceremony grammar
(skippable, the CTA live by 600 ms, settling into a summary that answers what, why, next). It shows the season's takings (events,
album, pass tier reached), stamps the season's page in the Binder, pays anything unclaimed on the pass and the tracks, shows the
season frame cosmetic if the album is done, and previews the next season's theme. Nothing is lost: unfinished pages wait for the
theme's return; Swap Points carry; pass cosmetics return later (doc 73).

## 9. The calendar

The calendar is code (`weekPlan(week)` in the simulator is the reference): week 0 starts Monday 2026-12-28 local; seasons of 7 weeks;
Fire Drill weekly at a seeded day and hour; Casual Friday on even weeks. Doc 73 §15 proposes serving the calendar and season tiers from
remote config so a new season needs no app update; the offline seeded calendar stays the default when there is no network, so the game
never depends on a server. **Opening:** after 10 raids (the old Briefing gate); a player who starts mid-week gets a short welcome week on
the current headline with a 15-step track.

## 10. Tech notes

- **Offline and deterministic:** `eventWeek(localDay) = floor((localDay − anchorMonday) / 7)`; season and headline from §9;
  flashes from `createRng('live-events-calendar', 'week:' + week)`; the local day from the existing `localDateKey` (`daily.ts`).
  Optional remote override per doc 73 §15, versioned and cached.
- **Engine:** a pure module `src/v04/engine/events/` (calendar, hooks, track, prizes, album, job), like `pettyCash.ts`. Content as data in
  `src/v04/content/events/*.json`. Stable ids: `shred_week`, `office_party`, `performance_review`, `budget_season`, `all_hands`,
  `fire_drill`, `casual_friday`; seasons `onboarding`, `restructuring`, `hostile_merger`, `hell_freezes`.
- **Raid integration:** `raid.ts` calls `eventOnLand(state, tile, mult)` after `land()` and `eventOnRaidEnd()` in `finishRaid`. Stickers
  come from a separate RNG stream (`ev:<instance>:stickers:<raid>`) so the raid's own stream, every replay and every golden save are
  unchanged. The Multiplier is chosen before the roll and cannot read the die; a nudge uses the live `redTape.ts` rule.
- **Save:** optional `CompanyState.events?: { instance; bp; claimed; tray; stubs; tickets; job; album: { season; have; points }[];
  rainChecks; maxLocalDay }`; Red Tape is the merged-set currency field. Absent stays absent; repair in `save.ts`. The instance id
  `<eventId>@<week>` grants each milestone once.
- **Clock changes:** grants are tied to `maxLocalDay`; if the clock goes backwards, events freeze (no new grants, none lost) until the
  date catches up.
- **Honest randomness:** every mini-game draws its tier first; peg path, scratch layout, wheel stop and festival roll are presentation.
- **Rewards at claim:** `R = frontierWinGold(company) = P(frontier) × (1 + 0.08 × (raid − 1)) × gold find` (doc 70; agreed with the economy designer).
- **Endless Dungeon (doc 71 §2.3):** Overtime floors show stickers and pay BP at the frontier rates; never in Field Trips or PvP defence;
  no PvP or ladder reward depends on events.
- **Analytics (doc 73):** `event_action` (event id, rolls, milestone reached) is the only event telemetry; offline play queues it.

## 11. Art and sound (for the ChatGPT art request)

The prototypes use real game art wherever it exists. New art, papercraft per doc 51 §3 (white die-cut edge, no text, WebP):

| # | Asset | Notes |
|---|---|---|
| 1 | Event icons: Brownie Point, Raffle Ticket, ticket stub, Swag Bag | Red Tape already has `emblem-red_tape` |
| 2 | Five sticker overlays: Confidential bin, Party invite, Receipt, Budget line, Agenda item | Readable at 22 px on a tile |
| 3 | Jackpot corner overlays (Big Bin, Punch Bowl, Filing Cabinet, Discretionary Fund, Podium) | Compose over the tile kit (A10) |
| 4 | The Shredder: machine front, mouth, staple peg, memo ball, 9 bin cups | Separate pieces |
| 5 | The Party Floor and the Town Hall: backgrounds, 8 space icons, bunting | Festival board as a kit |
| 6 | The Auditor: two-pose sheet (idle, writing a ticket) | Doc 51 §9; plum accent |
| 7 | Scratch card frame, foil, 4 receipt symbols | Symbols reused on the wheel |
| 8 | The Budget Wheel face (20 segments, no numbers), pointer, outer ring | Text rendered by the game |
| 9 | Season albums: 4 themes × 4 pages × 9 stickers (one 36-cell atlas per season) + page tabs + binder cover | Season 1 first; the rest per season |
| 10 | Key art banners: 4 headlines, the All-Hands, 2 flashes, 4 season banners | 640 × 240 |
| 11 | Die skins and board trims (one per headline per season theme, start with 4 + 4) | No numerals |
| 12 | Finale backdrops (5) and four season frame cosmetics | Ceremony backgrounds |
| 13 | Break Room Vending Machine and Petty Cash envelope at 2× | Replaces the stand-ins |

Sound: reuse pack 2 `reel_spin`, `reel_stop`, `jackpot`, `jam`, `envelope_flip`, `milestone`, `bullseye`, `walk_step`, `star_pop`,
`odometer_tick`, `review_stamp`, and pack 1 `alarm_bell`, `coin_shower`, `seal_crack`. New: `peg_tick` (3 pitches), `shredder_whirr`,
`scratch_scrape`, `wheel_tick`, `party_horn`, `sticker_peel`, `tray_slip`, `season_fanfare`.

## 12. Build estimate

Focused agent-days including tests, after the economy-v2 R function and the merged Red Tape currency exist.

| Phase | Work | Units |
|---|---|---:|
| **1 · MVP** | `engine/events` calendar, track, prizes, save fields; raid hooks on a separate RNG stream; Multiplier chip and Auto Smart; hub, track and board UI; Shred Week + The Shredder; Today's Job; Fire Drill + Rain Check; event finale; tests (determinism, raid replays unchanged, golden saves) | **14** |
| 2 · Rotation | The Party Floor; Expense Reports + the Auditor; The Budget Wheel; Casual Friday; the Vending Machine and Petty Cash move | **9** |
| 3 · Seasons | 7-week calendar, The All-Hands, season album in the Binder, Swap, season finale; Merit hook for doc 73's pass | **6** |
| 4 · Polish | Art (§11), sounds, reduced-motion paths, copy pass, browser and device QA | **4** |
| | **Total** | **33** |

## 13. Decisions for Tommy

| # | Decision | Recommendation |
|---|---|---|
| D1 | The hook set: stickers on the frontier board only, Jackpot corner, hot faces, Multiplier ×2/×5 and nudges in Red Tape, Pending Tray, Productivity streak | Approve |
| D2 | Event currencies: BP as a score, Raffle Tickets, Swag Bags, plus the merged Red Tape (no event-only fuel) | Approve |
| D3 | Special Projects: settled by the merge map (doc 71) | — |
| D4 | Hand rolls equal to Auto, or +10% BP | Equal |
| D5 | Remove the active-play streak; fold its +5% into base raid gold | Yes |
| D6 | Season length 7 weeks (4 headlines, 2 encores, the All-Hands) and 30 pass tiers | Approve; doc 73 sizes the pass |
| D7 | Band: event gold ≤ 15% of raid gold, or 10% (the economy designer's preference). Simulated 7–10% daily, 11–13% with Sponsored memos | 15% if Sponsored memos ship; 10% holds only without them (or with memo tickets paying half) |
| D8 | The names (six events, the All-Hands, four seasons, four mini-games) | Draft; copy through the narrative owner |
| D9 | Calendar: weeks Monday–Sunday local; Fire Drill weekly with Rain Check; Casual Friday alternate weekends | Approve |
| D10 | Where Events lives. My first draft replaced the Notice Board and the Daily Briefing; the approved merge map puts both in the Memo. Proposal: **Events** is its own Town building, plus an entry on the Memo and the Next card while an event runs (LANGUAGE §2 marks it [Tommy]) | Own place; the replacement idea is withdrawn unless you want it |
| D11 | Event opening gate: after 10 raids | Approve |
| D12 | Gem-bought event rolls (doc 73 T3): if yes, one Raffle Ticket each, odds shown, max 3 a day | Your call; the band holds either way |

## 14. Prototypes

Static pages on the Redesign v2 kit (v2 skin from Tommy's mock-ups, LANGUAGE §6b) at 390 × 844, with state switchers, annotations and live checks. Open
[`docs/proposals/redesign-v2/events/index.html`](proposals/redesign-v2/events/index.html).

| Prototype | Path | Playable |
|---|---|---|
| Event hub (tabs This week · Track · Album, season tool row, Sunday finale, Fire Drill live) | `events/hub/index.html` | Claim job, finale |
| Board on the live diorama: stickers, hot faces, Multiplier, tray, streak, Auto, Fire Drill | `events/board/index.html` | Roll, Multiplier, Auto |
| Milestone track | `events/track/index.html` | Claim, claim all |
| The Shredder (peg-drop) | `events/shredder/index.html` | Drop, drop ×5, Sponsored memo |
| Expense Reports (scratch) | `events/scratch/index.html` | Scratch or Reveal all |
| The Party Floor (festival screen) | `events/festival/index.html` | Roll, roll ×5, laps |
| Swag Binder with the season album (+ open a Swag Bag) | `events/binder/index.html` | Swap sheet, bag ceremony |

Limits: the board is the live diorama (a capture of the raid-roll save, D2) and the prototype hops only its 20 outer-loop tiles (no forks or boss gates); the Budget Wheel, the Vending Machine and the season finale are
specified, not built; the album uses light kit icons as placeholder stickers; numbers use today's
curve.
