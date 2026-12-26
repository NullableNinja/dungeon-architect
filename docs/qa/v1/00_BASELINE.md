# 00 · Baseline playtest: v0.31.0

**Stream:** Q1, the playtest bot (doc 78 §1.4). **Date:** 2026-12-26 UTC. **Build:** v0.31.0, `claude/v1-build` at `3afb784`, built with `npm run build` and served with `npx vite preview`. **Phone:** Chromium at 390×844 with touch, reduced motion and no vibration. **Harness:** [`tests/e2e/playtest/`](../../../tests/e2e/playtest/README.md), branch `claude/v1-q1`.

Tommy says the game is "still confusing to play". This report finds where. The ranking puts the most damaging finding first: the one that costs a new player the most time, raids or trust.

## How it was played

| Run | Command | What it did |
|---|---|---|
| (a) New player by hand | `PLAYTEST_SEED=q1-baseline node tests/e2e/playtest/run.mjs new` | A brand-new company (seed `q1-baseline` gives company seed `company-fb99d054f640260~1`). It followed whatever the screen pointed at for 20 player minutes, with the phone pocketed for 1 hour half-way. **Result: 9 raids (5 won), Dungeon 1 cleared at minute 16.7; still 5 monsters and 2,893 gold unspent at the end.** |
| (b) New player on Auto | `… run.mjs auto` | The same company. Auto-continue at 4× from the raid's mode chip from raid 1 onward. **Result: 14 raids (5 won). Dungeon 1 cleared at minute 14.5 with the starting 3 monsters; 3,188 gold unspent; then stuck at Dungeon 2's *Staff Crypt Annex first* (Q1-006).** |
| (c) Golden saves | `… run.mjs golden` (6 player minutes each, then 1 hour away) | `fresh`, `0.5h`, `1h`, `3h`, `8h`, `20h` and `state-buyout`. For each save the run asked three questions: what next, can I find it, and does it pay off. See §3. |

Every step is a screenshot plus one line. The journals, which list every step with its save state, are in [`journals/00/`](journals/00/); "step NNN" below refers to them. The full screenshot set stays in the git-ignored run folder. The shots this report cites are copied to [`shots/00/`](shots/00/). Each finding below was confirmed by repeating it: either a second run with the same seed, or a short script on the same save (§4).

**Owners** are the stream ids in doc 78 §1. Where a fix crosses streams, the first one named leads.

## 1. Ranked findings

### Q1-001 · After a loss, the red button retries the same losing raid; the fix is the small teal button · **dead end** · S2, E6

- **What happens.** From raid 2 onward the statement diagnoses each loss correctly: *"Why: the Mini-boss room was unstaffed, so they strolled past it · Hire a monster · Do it 50 gold"*. But the big red button is **Next raid · Retry 5 · long odds**, and on the first statement a coach hand points at it.
- **What the player does.** A player who follows the loudest button retries the identical raid. The hand run lost raid 5 (the Champion raid) **three times in a row** with 1,750+ gold in the wallet and a fix costing 50.
- **The second cause.** Before raid 2 the statement already says *Next: Raid 2 · Long odds*, and the hand still points at it. The game knows the next raid is a likely loss and sends the player in anyway.
- **Repro.** Run (a). Play to raid 2 following the red button (a loss is likely), then raid 5 (the Champion raid). Journal steps 032, 062, 063 and 068.
- **Shot.** [q1-001-statement-retry-over-fix.jpg](shots/00/q1-001-statement-retry-over-fix.jpg) and the first statement, [q1-012-statement-numbers.jpg](shots/00/q1-012-statement-numbers.jpg).
- **Fix direction.** When the statement has a *Why* with a fix the player can afford, make the fix the primary action and the retry secondary. That is S2 (`results/**`), with E6 for the walkthrough beat.

### Q1-002 · New hires post to the Final boss, so the Mini-boss stays empty from minute 0 · **bug / misleading** · S3, then the lead (engine posting rule)

- **What happens.** A new company has 3 monsters: 2 on the Final boss, 1 in the Copy Room, and the Mini-boss empty. The Tavern says *"new hires report to the first open post"*, and the two free hires go to the **Final boss** (making it 3 on duty) and the **Mid-boss**. The Mini-boss, the first boss every party reaches, stays unstaffed.
- **Consequence.** Every early loss has the same cause (*"the party passed your empty Mini-boss room"*), and the free hires that should have fixed it went elsewhere.
- **Repro.** Seed `q1-baseline`, fresh company, Town › Tavern › Go in › Hire 1 twice. The save then reads `bosses: {"mini":[],"mid":["m:5"],"final":["m:2","m:3","m:4"]}`.
- **Shot.** [q1-002-tavern-after-two-free-hires.jpg](shots/00/q1-002-tavern-after-two-free-hires.jpg).
- **Fix direction.** "First open post" should fill the boss rooms in the order a party meets them (Mini, then Mid, then Final), or at least fill an empty boss room before a staffed one. The rule lives in the engine (roster or actions); S3 owns the Tavern copy.

### Q1-003 · Defend's status says "Boss room empty" from the first screen and never says which room · **confused** · S1, S2

- **What happens.** The main call to action reads **Defend · Boss room empty** on a brand-new company, before any choice is made. The board meanwhile shows *The Dungeon Heart · Final boss · 2 on duty*, so the two contradict each other. It means the Mini-boss, but nothing says so.
- **How long it lasts.** The status stays up for the whole of Dungeon 1: through every raid of run (a), 16 minutes.
- **What the player does.** A player who reads it opens the Final boss, finds it staffed, and is stuck.
- **Repro.** Any fresh company, first screen.
- **Shot.** [q1-003-first-screen-boss-room-empty.jpg](shots/00/q1-003-first-screen-boss-room-empty.jpg).
- **Fix direction.** Name the room (*"Mini-boss room empty"*) and make the status tappable, opening the Mini-boss post. That is S1 (`Navigation.tsx`, the shell's Defend), with the status text from S2's `defend.ts`.

### Q1-004 · The NOW card asks for a move the player cannot make · **dead end** · S2

- **What happens.** After raid 1, Dungeons shows **NOW · Move a monster into the Mini-boss room · Free**. Tapping it opens the break room, which holds **0** monsters: all five are already posted.
- **What the player does.** The card offers no way to hire, and no way to move someone off the over-staffed Final boss. The hand bot tapped it repeatedly on two visits; nothing changed.
- **When D2 opens.** The card is still there when Dungeon 2 opens, and by then it contradicts two other instructions on the same screen (Q1-006).
- **Repro.** Run (a) steps 076–086, or any fresh company after raid 1. The shot comes from an earlier run on the same build, at step 030 of that run.
- **Shot.** [q1-004-now-card-empty-break-room.jpg](shots/00/q1-004-now-card-empty-break-room.jpg).
- **Fix direction.** With an empty break room the card should offer **Hire** (the Tavern) or **Move from the Final boss**. That is S2 (`dungeons/**`), with S6 if the advice engine words it.

### Q1-005 · On Auto, the next raid starts over the loss diagnosis · **dead end** · S2, E6

- **What happens.** With Auto-continue on, each statement shows the correct *Why* and a teal **Do it · Free · for raid 4**. The red button counts down (*"Auto-continue · next raid in 4…"*) and launches the next raid before a player could read the diagnosis.
- **What the player does.** The Auto player never hires and keeps the starting 3 monsters all session. In run (b) they lost 9 of 14 raids (including the Champion raid three times) and cleared Dungeon 1 only at minute 14.5.
- **The pause.** Autopilot pauses after **2 losses in a row** (*"Autopilot paused: 2 raids lost in a row"*, journal `new-auto` step 022; `AUTO_LOSS_PAUSE` is 2). *Corrected in report 01: an earlier version of this paragraph said 3. That reading was the bot's doing; it pressed the red Retry on the pause card, so the later cards counted 3 and 4.* On the pause card the two big red buttons are **Try this one by hand** and **Next raid · Retry · long odds**. The fix, *"The one fix: Free hire waiting · Do it · Free"*, is the small white button between them.
- **Repro.** Run (b), or any fresh company with Auto-continue on from raid 1.
- **Shots.** [q1-005-auto-loss-countdown.jpg](shots/00/q1-005-auto-loss-countdown.jpg) and the pause card, [q1-005-auto-paused-fix-secondary.jpg](shots/00/q1-005-auto-paused-fix-secondary.jpg).
- **Fix direction.** When a loss has a free or affordable fix, Auto-continue should pause on the statement until the player takes the fix or chooses to continue. On the pause card, make the fix the red button.

### Q1-006 · When Dungeon 2 opens, three instructions disagree and Defend greys out · **confused** · S2, S1

- **What happens.** After *Grand Opening: Basement cleared* and *Choose the route*, the Crypt Annex board shows three instructions at once:
  - a big red **Relocate team from Basement · Strongest to the Heart first**;
  - a pill, **FIX · Relocate the D1 team**;
  - the NOW card, still **Move a monster into the Mini-boss room · Free**.

  Defend greys out with the status *Staff Crypt Annex first*.
- **What the player does.** The hand bot followed the NOW card (it reads as "Free") and went nowhere. A human has to choose between three, and two of them say the same thing in different words.
- **Repro.** Run (a) steps 071–090: clear Dungeon 1 by hand.
- **Shot.** [q1-006-d2-three-instructions.jpg](shots/00/q1-006-d2-three-instructions.jpg).
- **Fix direction.** One instruction at a time. While Relocate is the job, hide the NOW card.

### Q1-007 · A greyed-out memo option is badged AUTO-CONTINUE PICK · **misleading** · S2

- **What happens.** In *Lost Lunches* the first option, **Heal the crew**, is greyed out (*"nobody on your crew is hurt yet"*). It still carries the **AUTO-CONTINUE PICK** badge, so the game says Auto would choose the option the player cannot choose.
- **Repro.** Seed `q1-baseline` by hand. It appears in the Champion raid (raid 5) of run (a), at step 056, and also in an earlier run on another seed.
- **Shot.** [q1-007-greyed-option-auto-pick.jpg](shots/00/q1-007-greyed-option-auto-pick.jpg).
- **Fix direction.** Badge the option Auto would actually take. That is S2 (`ui/events/` or the memo sheet).

### Q1-008 · No "what should I do next?" anywhere · **confused** · S6

- **What happens.** The Menu has only *Settings*, *Employee Handbook* and *Everything, A to Z*. There is no next-step helper on any save, from `fresh` to `20h`.
- **Repro.** Any save › Menu.
- **Shot.** [q1-008-menu-no-what-next.jpg](shots/00/q1-008-menu-no-what-next.jpg).
- **Fix direction.** This is planned S6 work (doc 78 §1.2: the "What should I do next?" helper). It is listed here so that later reports can track when it lands.

### Q1-009 · The second wallet pill changes from Souls to Gems inside the Tavern · **bug / confused** · S1

- **What happens.** Everywhere else the header shows *Gold 0 · Souls 0*. In the Tavern it shows *Gold 0 · Gems 0*, with a different icon in the same slot.
- **Repro.** Fresh company › Town › Tavern › Go in. The header buttons read `Gold 0 | Gems 0`.
- **Shot.** [q1-009-wallet-gems-in-tavern.jpg](shots/00/q1-009-wallet-gems-in-tavern.jpg).
- **Fix direction.** The pill should not swap currencies by room. If the Tavern needs gems, add a pill instead of replacing Souls. That is S1 (header and wallet pills), with E5 if gems are its currency.

### Q1-010 · A new player's HQ is a wall of 12 locked departments · **confused** · S5

- **What happens.** HQ on minute 1 shows the in-tray (good), then **12 padlocked tiles**: Branch Offices, Board Meeting, Daily Briefing, Strategy Board, Directors, Case Files, Competitor Analysis, Buyout, Treasury and others. Each has its own unlock rule ("after Dungeon 3", "after 5 wins in Dungeon 4", "after 10 raids"…). It reads as homework.
- **Repro.** Fresh company › HQ.
- **Shot.** [q1-010-hq-locked-wall.jpg](shots/00/q1-010-hq-locked-wall.jpg).
- **Fix direction.** Show the next one or two unlocks, not all twelve. That is S5 (`hq/**`), with E6 for hidden tabs.

### Q1-011 · Town: neighbouring place labels are cut off, and a "to do" hint leads nowhere · **confused** · S7

- **What happens.**
  - The street view cuts the neighbouring places' signs at the screen edges ("…tor / …e dungeons", "Opens w…").
  - The top-left card, **Main Street · 2 of 14 · 2 to do**, opens the directory. The two "to do" items are not marked there; tapping the first entry (Elevator) just walks the street.
- **Repro.** Fresh company › Town; tap the Main Street card.
- **Shot.** [q1-011-town-cut-labels.jpg](shots/00/q1-011-town-cut-labels.jpg).
- **Fix direction.** S7 (`town/**`).

### Q1-012 · Unexplained numbers on the statement and the board · **number** · S2, S5

- **What happens.**
  - *Reviews start at Dungeon 4 · ★ 3/15* appears on raid 1 of Dungeon 1. What is a review, and why 15?
  - *Projects · D6 clear* sits on the Dungeon 1 board.
  - *Rank 1/12 · training 0/50 · review 0/1* sits on the rank card.
  - *RISKY · party ~47% HP after* sits in the raid header.
  - The star chips truncate their own explanation (*"Left empty-han…"*, *"Turn 1 · before a…"*).
  - A loss shows **Nothing stolen** greyed out with **141 gold taken** under it, which reads as a contradiction (the label is the missed goal).
- **Repro.** Run (a), the first statement and any loss statement.
- **Shot.** [q1-012-statement-numbers.jpg](shots/00/q1-012-statement-numbers.jpg) and [q1-001-statement-retry-over-fix.jpg](shots/00/q1-001-statement-retry-over-fix.jpg).
- **Fix direction.** S2 (`results/**`, raid header) and S5 (rank card). Tap-to-explain on each number, or drop the ones Dungeon 1 does not need.

### Q1-013 · A Red Tape −1 / Keep / +1 choice appears after the roll and greys out Roll dice · **confused** · S2

- **What happens.** On the 3h save the roll stops on *"You rolled a 3 · 1 Red Tape: spend one to move one tile less or more"* with three cards. Roll dice is greyed out underneath, and nothing says the roll is waiting on this choice.
- **Comparison.** Cosmetic beside the items above, but this is the first time a player meets Red Tape.
- **Repro.** `3h` save › Defend › Open the doors › Roll dice.
- **Shot.** [q1-013-red-tape-after-roll.jpg](shots/00/q1-013-red-tape-after-roll.jpg).
- **Fix direction.** S2 (`dice/**`). A one-line caption such as *"Choose one to move"*, or default to Keep after a beat.

### Q1-014 · Returning players: the advice picks a paid upgrade while 11 monsters sit idle · **confused** · S3, S2, S6

- **What happens.** The `3h` save loads to a loss statement: *"Why: the Heart crew was outmatched · Train Grit Lv 18 → 19 · Do it 291 gold"*. Meanwhile Crew reads *"24 staff · 13 on duty · 11 idle · 22 open desks"*.
- **What is wrong with it.**
  - Posting the 11 idle monsters is free and would help most, but nothing outside Crew mentions it: the Crew bar item has no dot.
  - Crew's only big button, **Staff every desk · 836 gold**, bundles the free posting with 11 paid hires, so it looks like it costs gold.
  - The same pattern shows on `8h` (*"Post 9 idle · hire 60 · 69 desks open · 10.1K gold"*) and `1h` (*"Post 1 idle · hire 10"*).
- **Comparison.** On `state-buyout` the Dungeons NOW card says **Post all 8 idle monsters · Free**, and it works: confirmed, 8 posted in one tap. That card is what `3h` needs, but it is not shown while a statement is waiting.
- **Repro.** `3h` save › collect the away sheet › Dungeons (the statement), then Crew.
- **Shots.** [q1-014-3h-advice-paid-grit.jpg](shots/00/q1-014-3h-advice-paid-grit.jpg) and [q1-014-3h-eleven-idle.jpg](shots/00/q1-014-3h-eleven-idle.jpg).
- **Fix direction.**
  - Split "Post N idle · Free" from "Hire N · gold" in Crew (S3).
  - Let the statement's *Why* prefer a free fix (S2 `results/**`, or the advice engine with S6).
  - Put a dot on Crew while monsters sit idle beside open desks (S1).

### Q1-015 · "New Title: Associate" pops on a Vice President's save · **confused** · S3, E6

- **What happens.** On `20h`, a rank-7 *Vice President*, Crew opens a *New Policy* sheet: **New Title: Associate · A monster reached Associate (level 10)…**.
- **Why it confuses.** It is about monster titles, but Associate is also the company's rank-2 title, shown in the HQ career card. The sheet reads as a demotion. It is also a first-time explainer arriving on a 20-hour save whose crew is already level 32.
- **Repro.** `20h` save › Crew.
- **Shot.** [q1-015-20h-new-title-associate.jpg](shots/00/q1-015-20h-new-title-associate.jpg).
- **Fix direction.**
  - Monster titles should not reuse company rank names (S3 and the copy owner).
  - Skip "first time" explainers whose trigger is long past on an old save (E6 `beats.ts`).

### Q1-017 · A hand-played raid on the 20h save is still going after 6 minutes at 1× · **note** · S2

- **What happens.** The 20h Champion raid, played by hand at the default 1×, took 27 turns in 5.5 player minutes and had not finished when the session ended.
- **Why it matters.** Each roll waits on the pawn's walk and the camera even with reduced motion. Nothing suggests 2× or 4×, or Auto, to a returning player whose raids are now long. Against the ~15-minute session goal (DEC-002) a single raid fills half a session.
- **Repro.** `20h` save › Defend › by hand at 1× (journal `golden-20h` steps 029–048).
- **Shot.** [q1-017-20h-raid-at-6-min.jpg](shots/00/q1-017-20h-raid-at-6-min.jpg).
- **Fix direction.** S2. Remember the last speed, or suggest 4× after N raids. Q2 may want to measure raid length by dungeon.

### Q1-016 · No "While you were away" sheet after an hour on a fresh company · **not a game bug (fixture)** · Q2

- **Correction (report 01, from H1).** `fresh.json` is a bare `newCompany` without `firstSession`. A win there never seats an Interim Supervisor, and without a supervisor there is no away income. A new player's company (run a) does get the sheet. Away checks should use the new-player path, or Q2 can regenerate `fresh`.

- **What happens.** On the `fresh` golden save, after 4 raids (2 won) and the promise *"An Interim Supervisor now earns while you're away"*, pocketing the phone for 1 hour brought no sheet and no gold.
- **The other run.** In run (a) the same pocket did bring *While you were away · +176 gold*.
- **Status.** The trigger may depend on a supervisor being seated, or on reload rather than visibility. This needs a reload-based recheck before anyone works on it.
- **Repro.** `fresh` save, play 6 minutes, pocket for 1 hour (journal `golden-fresh` steps 054–056).
- **Shots.** [q1-016-no-away-sheet-fresh.jpg](shots/00/q1-016-no-away-sheet-fresh.jpg) against [q1-016-away-sheet-hand.jpg](shots/00/q1-016-away-sheet-hand.jpg).

## 2. What worked

- The first raid is a teaching win, and the incident report explains the job in one paragraph (*"Welcome aboard. You run this dungeon…"*).
- Loss diagnosis is accurate every time: the *Why* names the real cause. The problem is only which button wins (Q1-001, Q1-005).
- The free first hire and the "5 free training levels" in-tray are easy to find from the Town and HQ dots.
- Big Call, memo and card-shrine sheets are self-explanatory, and their effects show their numbers (*"+59 gold (22% of the 270 gold pot)"*).
- No page errors, console errors or sideways scrolling in any run.

## 3. Golden saves

Each save was loaded with the clock at 2026-12-26 18:00 UTC. Every save's own timestamp is earlier, so it opens on a *While you were away* sheet, which the bot collected. It then walked the rooms, played 6 player minutes by hand and was pocketed for 1 hour.

| Save | On load | What next? | Can you find it? | 6 min of play | 1 h away | Notes |
|---|---|---|---|---|---|---|
| `fresh` | 0 gold, 3 crew | No helper (Q1-008) | Town dot leads to the free hire, HQ dot to free training | +817 gold, 4 raids (2 won), 5 crew | **+0, no sheet** (Q1-016) | Same Mini-boss gap as run (a) |
| `0.5h` | 676 gold, 13 crew, D2 | No helper | The HQ *Strategy Board 1/40 Ready* hint is easy to find | +2,622 gold, 3 raids (2 won) | +855 | Crew: *Staff every desk · 800 gold · hire 10 · 10 desks open* |
| `1h` | 122 gold, 13 crew, D2, loss waiting | No helper | Dungeons statement: retry is primary (Q1-001) | +1,198 gold, 2 raids (0 won) | +1,111 | *Post 1 idle* buried in Crew (Q1-014) |
| `3h` | 410 gold, then 7,834 after collecting; 24 crew, D3, loss waiting | No helper | *Why: Train Grit · 291 gold* while 11 sit idle (Q1-014) | +9,747 gold, 2 raids (1 won) | +7,102 | Red Tape after the roll (Q1-013) |
| `8h` | 1,167 gold, then 47.2K; 33 crew, D6, loss waiting | No helper | The HQ dot leads to Branch Offices, which shows only *Level all* | +46.3K gold, 2 raids (0 won) | +44.3K | *Post 9 idle · hire 60 · 69 desks open* (Q1-014) |
| `20h` | 703K gold, then 912K; 30 crew, D13 | No helper | HQ: *Claim*, *Branch Offices 224K/h*, *Strategy Board 8/40*; Crew: *276 open desks · 350K gold* | +146K gold, 1 raid unfinished (Q1-017) | +477K | *New Title: Associate* (Q1-015); the Champion raid starts immediately |
| `state-buyout` | 0 gold, 52 souls, 30 crew, rank 1 | No helper | The Dungeons NOW card *Post all 8 idle monsters · Free* works in one tap | +14.2K gold, 4 raids (2 won), D3 reached | +164 | Each new dungeon greys Defend until relocated (as Q1-006) |

**Does it pay off?** Yes, and visibly. Every save grows in 6 minutes and the hour away pays a comparable amount; on `3h` it pays 70% of what 6 minutes of play does. The issue is not reward but direction. On no save did "what should I do next" have an answer the game spelled out, and the cheapest wins (posting idle monsters, staffing the Mini-boss) were never the primary button.

## 4. Confirmation scripts

These are kept with the harness and are not checked in:
- the Tavern hire and posting check behind Q1-002 and Q1-009;
- the raid-view check showing that the game itself never leaves the raid mid-raid (an early harness false lead).

Both use `tests/e2e/playtest/lib.mjs` (`phone({ url, seed: 'q1-baseline' })` and `company(page)`).

## 5. Harness notes for later rounds

- The hand bot follows the loudest button. It never opens Crew to spend gold unless a hint points there. That matches a first-timer who does what the screen says, and is why runs (a) and (b) end with gold unspent. Tommy's "confusing" may be exactly this.
- Each later report reruns the same seed (`q1-baseline`) and diffs the findings by id.
