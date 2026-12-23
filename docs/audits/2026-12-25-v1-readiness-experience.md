# Audit: v1.0 readiness, experience (Dana, Marcus, Priya), v0.10.6

**Change:** `20261225-claude-v1-experience-001` · **Build:** local `v1-int` at `fea0449` (package 0.10.6) · **Team:** Dana (fresh-player experience), Marcus (systems), Priya (retention and ethics), working as one review · **Criteria judged:** [doc 43](../43_V1_PLAN.md) C3, C4, C5, C6, C7 and C12.

This is an audit. It changed no product code. Fun ratings are persona reads made through automation: they are evidence for Tommy's judgement, not a declaration of fun (AGENTS.md). Every number comes from the engine through the simulator, a probe or the real UI; none comes from reading code alone.

## 0. The short version

The game has moved a long way since the 2026-12-24 audits. The premise now lands on the first Incident Report, Defend is always one tap away, the Company HQ directory answers "where is everything", hires and mergers have moments, a loss says why, and "Try this one by hand" invites the skill the game needs. Most of DANA-01 to -10 and PRIYA-01, -02, -06, -12, -19 and -22 are visibly in the build.

What still stands between this and a great v1.0, candidly:

1. **The first hour still has two quit points**: Dungeon 1 raid 3 (three losses on autopilot around minute 14) and the Dungeon 2 raid 3 wall (minutes 48–55), where Dana's v0.9.1 run also stalled. The loss reason and the hand-play invite soften them; they do not remove them.
2. **The first dungeon clear, for a player on Auto-continue, is a 4.4-second card** that files itself. The biggest milestone of the first session is still easy to miss.
3. **The idle player runs away.** A realistic player on three 20-minute sessions a day reaches Dungeon 37 after 10 hours of play (about 10 real days), wins 99.6% of frontier raids in hours 8–12 and banks 10¹³–10¹⁶ gold by day 35 (one seed past 2^53). The continuous player the balance pass tuned for is at Dungeon 7 at 10 hours. Every C5 guard so far measures only continuous play.
4. **The late game is long to watch.** On the 20 h save a single fight lasts 30–43 seconds at 4×, and one champion raid took about 8 minutes of real time at 4×.
5. **Content is not complete**: narrative placeholder copy, art stand-ins, a few copy bugs and a few repeated lines on one screen.

| Criterion | Score | One line |
|---|---|---|
| C3 Defend front and centre, findable navigation | **Met** (pending Tommy's playtest) | Defend on every screen; HQ and A to Z found everything unaided; two papercuts |
| C4 First hour: no segment below 5; first clear ≥ 8 | **Not met** | Three segments at 4; first clear 6 on Auto-continue (8 by hand) |
| C5 The late game stays a game | **Partly met** | Continuous player: crew matters (+16.7 at 20/40 h), 77.8% at 30–40 h, ladder buyout beats never selling (D40 vs D33). Idle player: runaway. Late fights long and passive |
| C6 Every system explained when it opens; "what next" always clear | **Partly met** | Show me spotlights, Handbook, loss reasons work; first instruction is a dead end, explainers arrive late and stack, Get Stronger goes blank at the D2 wall |
| C7 Juice on every big moment | **Partly met** | Hire, merge, chest, champion, Grand Opening, So close, Your calls all exist; the first clear auto-files on autopilot, supervisor and battles have no payoff |
| C12 Content complete, no repeated lines | **Not met** | Placeholder copy and art stand-ins remain (W6, W7 todo); repeats on the Hire screen; copy bugs |

---

## 1. How it was played and measured

- **Build:** `npm ci`, `npm run build`, `npx vite preview --port 4291`. Playwright Chromium (`/opt/pw-browsers/chromium`), 390×844, isMobile, hasTouch, DPR 2.
- **Driver:** `tests/audit-probes/v1r-pw/driver.cjs` (gated on `V1R_DRIVER=1`). A persistent browser takes one JS body per HTTP POST, so each tap was a separate "player" decision made after reading the previous screen. Playwright's fake clock is installed at load, so `page.clock.runFor` compresses the board's animation waits; battles were left to run in real time (they stall under `runFor`). Every command writes the save, settings and page clock to a state file, so a crashed browser can resume.
- **Two runs.** Run 1 was played by hand from a fresh company for about 28 effective minutes (Dungeon 1, four raids, hand-picked forks, cards and memos, one merger) until the browser was killed under machine load. Its save was lost. Run 2 started a fresh company again, repeated the opening quickly, then played as a commuter would: Auto-continue at 4×, interventions when the game paused or a red dot appeared, by hand when the game invited it. It reached minute 60 in Dungeon 2, then a 9-hour absence, a return and a Clock out. Fork, card and memo choices came from a simple preference script (traps and fights over campfires and shrines, skills over stat cards, "Good for you" memo options).
- **Time accounting.** "Effective minutes" are page-clock minutes minus harness stalls: about 25 minutes in run 1 (an automation bug left a Build Site open) and about 4 minutes in run 2 (battles that stalled under the fake clock). The fun curve uses effective minutes.
- **Late game:** the `20h.json` golden save in the same driver at 4× on Auto-continue (a champion raid at Dungeon 13).
- **Simulation (Marcus):**
  - the balance runner: `BALANCE_STUDY=1 BALANCE_POLICIES=real,real-remodel npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts` (quick, stance and 40 h long parts, seeds `pace-a` to `pace-d`); it reproduces doc 44 §5.4 exactly;
  - Marcus's probes: `MARCUS_PROBES=1 npx vitest run tests/audit-probes/marcus-probes.test.ts --silent=false` (stock `pace-a` company at 3, 6, 12 and 20 h);
  - new probes: `V1R_PROBES=1 V1R_PARTS=buyout|late|idle|idlebook npx vitest run tests/audit-probes/v1-readiness-probes.test.ts --silent=false` (the realistic player, `REAL_PLAYER`, with buyout plans, crew ×2 by age and mid-frontier, the idle schedule, and gold by source).
- **Screenshots:** 75 in the session scratchpad (`/tmp/claude-0/s/497567161513/scratchpad/readiness/`), not committed; every one cited here was looked at. The appendix indexes them.

---

## 2. Dana: the first hour, again

### 2.1 Diary (effective minutes)

**0:00 · Cold open** (`00-first.png`). Dungeons, the Basement letterhead, a NOW chip "Post someone in the Mini-boss room · Free", the board, and the red **DEFEND** button with "Boss room empty · The…". A Spotlight points at the Mini-boss room: *"Empty boss room: parties walk straight past it. Tap it to post someone."* I tapped it. The drawer says **"Nobody idle. Hire at the Tavern"** (`02-miniboss-drawer.png`). The very first instruction is a dead end. Defend is obvious and red, which is the point of C3; the premise is still not on this screen. 5.

**0:01 · Tavern.** The same lovely recruiter lines. One card says **Hire · Free**, the next ones say "50 after your free hire": the price lie is gone. The hire is now a **Welcome aboard polaroid** with a HIRED stamp and a NEW SPECIES sticker (`04-hired.png`). That is a real moment of ownership. 7.

**0:02 · Back to the room.** Both hires went to the Heart and the Mid-boss room, so the Mini-boss room was still empty. The NOW chip's second tip says "move one from a room if nobody is idle"; it took four taps. NOW then offered "Train Might · Free" and the five free levels (`09-train.png`). Chores, but clear ones. 5.

**0:03 · Incident Report** (`11-incident.png`). *"Welcome aboard. You run this dungeon for the Infernal Board. Heroes walk in to take your gold. Defend it: herd them over traps and into your monsters…"* Then Garran and his lunchbox. **This is the hook, and it now explains itself.** 8.

**0:04–0:09 · First raid by hand.** Forks are labelled "Helps them / Good for you" with an Auto-path pick (`13-roll1.png`); the card shrine is a clean three-card pick with a skill (`15-pick.png`). The first room fight still leaves the lower 35% of the screen empty (`14-mid1.png`). **APPROVED**, "The committee regrets to announce a very short recess", and a new **Your calls** box (`16-first-win.png`). The box has two copy bugs: *"You herded them into the The Copy Room once"* and *"You picked Chain Lightning, Chain Lightning and 1 more."* 8.

**0:09–0:14 · Raid 2, the clerics.** Lost. The statement now says **why**: *"Why: the Heart crew was outmatched. The biggest fix right now: Hire a monster."* and **Get Stronger** buys it in one tap (`20-raid2-end.png`, `21-getstronger-hire.png`). Losing feels like information rather than punishment. 6.

**0:14–0:21 · Raid 3 on Auto-roll, then the popups** (run 1). A win, then four sheets in a row: *Forks: Auto-path Chooses* (a NEW POLICY about forks I had been choosing for three raids, `26-home-656.png`), *3 new departments opened* (`29-popup.png`), a Spotlight on Auto-merge, and *Three of a Kind* (`31-what.png`), which repeats the Mergers memo I had just read. 5.

**0:21 · The merge** (run 1). "Merger approved", two stars, UNCOMMON, a stamp (`32-merge-moment-a.png`): the moment DANA-07 asked for. The maths still reads as downsizing: three goblins worth 102, 98 and 127 power became one at 118 for 150 gold, and the Crew room now shows 5 open desks. The game's own memo pushed me into it. 5.

**0:14–0:18 · The first wall** (run 2; run 1 met the same party at 0:22–0:28). The Pocket Patrol (D1 raid 3): "So close: 2 heroes escaped with 4% HP between them. Why: they healed at a campfire." On Auto-continue, run 2 lost three in a row by minute 14 and paused with **"Try this one by hand"** (`40-r2-3losses.png`). Six hires later I herded it by hand and won. The invite is right; the wall comes too early. 4, then 7.

**0:24 · First clear, on Auto-continue.** The champion fell, the statement said APPROVED, the **Grand Opening** card played for about 4.4 seconds and filed itself ("Auto-continue files this in a moment"), and the screen settled on *"Auto-continue paused: staff the new dungeon first"* with a greyed Defend reading "Staff Crypt Annex first" and a **FIX Relocate the D1 team** chip (`43-ac.png`). The fix chip is excellent. The ceremony itself is good when held (the juice change's own capture, `scratchpad/juice/grand-1900ms.png`), but at 4× a commuter blinks and misses it. 6.

**0:26 · Dungeon 2, by invite.** *"Next up: a brand-new floor plan. Play its first raid by hand to learn where the traps and forks are."* I did and won. The interim supervisor became permanent for free with no moment at all. 7.

**0:29–0:31 · The NOW chip as a vending machine.** Twenty-eight taps: hire, equip, Train Grit ×9, Train Sorcery ×9, equip 6, then "Upgrade Unpaid Lightning Rod", which opens a drawer instead of doing it (`51-after-now.png`). It only ever trained Grit and Sorcery, so the promotion (all five to 10) never came in the hour. 4.

**0:32–0:48 · Dungeon 2 on Auto-continue.** Wins and losses. A Heart fight against two clerics runs about 35 seconds at 4× (`52-long-battle.png`), with the lower third of the screen empty again. Gold piles up at 2.5K because autopilot never spends. 5.

**0:48–0:55 · The D2 wall.** The Rival Interns, three losses, paused (`53-d2.png`). **Get Stronger offered "Raid Dungeon 2 again" and nothing else, with 2.3K gold, 11 open desks and three Exit Interview vouchers at their cap of 3.** The Hire room showed three Skeleton Clerks saying *"I can start immediately. Or next century."* three times on one screen (`54-hire-d2.png`). I hired seven and lost again by hand (`56-hand-loss-d2.png`). The loss reason said to herd away from campfires, but no fork in that raid offered a campfire; it was landed on by the roll. 4.

**0:55–1:00 · HQ, Briefing, Treasury.** Company HQ is a clear directory with "Defend is the red button. Everything else lives here." (`57-hq.png`). The Briefing claim has a FILED stamp. Two more NEW POLICY sheets (Forge, Treasury) stood between me and a Rare Chest; its three-card flip gave me a **Legendary** (`61-chest-b.png`). 7.

**Return, 9 hours later.** "While you were away" with **Since you left** headlines: *"Mosswick Dampwell ran Basement for a full 8 h shift. 4 pieces of gear came in with the haul."* and the honest *"supervisors stopped at 8 h"* (`63-return-9h.png`). Collect & defend is a good one-tap. The first thing after collecting was a NEW POLICY explaining card shrines, an hour after I had picked about twenty cards (`64-collected.png`). A second Clock out and reopen showed the **shift report**: Best moment, raids, gold, heroes filed, a next step and Back to work (`67-reopen-b.png`). It is warm and useful. Copy: *"Repelled A quartet of…"* (capital A mid-sentence). 7.

### 2.2 Fun curve, old (v0.9.1) against new (v0.10.6)

| Effective time | Moment | v0.9.1 | v0.10.6 | Why it moved |
|---|---|---:|---:|---|
| 0:00–0:01 | Cold open | 5 | **5** | Defend is clear; the first Spotlight is a dead end; no premise yet |
| 0:01–0:02 | Tavern hires | 6 | **7** ▲ | Honest Free label; Welcome aboard polaroid |
| 0:02–0:03 | Staffing and free training | — | **5** | Clear NOW steps, but chores |
| 0:03–0:04 | Incident Report | 7 | **8** ▲ | The premise is on it |
| 0:04–0:09 | First raid, forks, shrine, APPROVED, Your calls | 7 / 8 | **8** | Labelled forks; Your calls (with two copy bugs) |
| 0:09–0:14 | Raid 2 lost, loss reason, Get Stronger | 4–5 | **6** ▲ | A loss now teaches |
| 0:14–0:18 | D1 raid 3 wall (3 losses on autopilot), then a hand win | (no D1 wall in v0.9.1) | **4 → 7** | The invite works; the wall is early |
| 0:14–0:21 (run 1) | Auto-roll win, then four explainer sheets | 5 | **5** | Stale and duplicate explainers |
| 0:21 (run 1) | Merger | 4 | **5** ▲ | A moment, but still a downsizing |
| 0:24 | First clear | 5 | **6** ▲ | Grand Opening for 4.4 s on Auto-continue; FIX chip |
| 0:26 | D2 first raid by hand (invited) | — | **7** | Good nudge |
| 0:29–0:31 | NOW chip tap-fest | 4 (Forge) | **4** | 28 taps, one choice |
| 0:32–0:48 | D2 on Auto-continue | 4 | **5** | Long passive Heart fights |
| 0:48–0:55 | D2 wall, Get Stronger blank, vouchers capped | 3 | **4** ▲ | Reason and invite help; no spend advice |
| 0:55–1:00 | HQ, Briefing, Legendary from a Rare Chest | 6 / 8 | **7** | Clear HQ; two more explainer sheets first |
| Return | Since you left, shift report | 7 | **7** | Warm; a stale explainer on top |

**Peaks:** the Incident Report with the premise, the first APPROVED with Your calls, the hand-herded win at the D1 wall, the Legendary flip. **Valleys:** the NOW tap-fest, the early D1 wall on autopilot and the D2 wall. Three segments sit at 4, so **C4 is not met**. The first clear scores 6 for the commuter who has Auto-continue on (most will, by minute 15) and about 8 by hand: **C4's "first clear ≥ 8" is not met for the default path.**

### 2.3 Dana's notes on C3 (navigation)

- **Found unaided:** Crew and Hire (bar), Gear (HQ, and the NOW chip's "Equip N upgrades"), the Handbook (HQ and every room's "?"), the Briefing (HQ To do now), Clock out (bottom of HQ). Defend was on every screen except raid mode, and its status line ("Risky · The Rival Interns", "Collect first", "Staff Crypt Annex first") always told me what it would do.
- **Papercuts:** Defend's status truncates ("Boss room empty · The…"); the 4× speed button is cut off at the right edge while a fork is open (`13-roll1.png`); Clock out is the last row of HQ, under Settings.
- **Verdict:** Tommy's "you don't know where anything is" is answered. **C3 met**, subject to his own playtest.

---

## 3. Marcus: systems on v0.10.6

### 3.1 The continuous player (balance runner, 4 seeds, 40 h, reproduces doc 44 §5.4)

| Metric | real | real-remodel | Target |
|---|---|---|---|
| Depth at 40 h (median) | D32 (31–33) | D34 (33–36) | — |
| Frontier win, 10–12 h | 60.2% | 72.5% | 55–70% |
| Frontier win, 30–40 h | 77.8% | **82.9%** | ≤ 80% |
| Clears per hour 30–40 h ÷ 8–12 h | 1.2× | 1.14× | ≤ 1.2× |
| Gaps over 75 min in the first 10 h | none | none | none |
| Non-finite values to D200 | 0 | — | 0 |

The designing player sits just over the 80% band at 30–40 h. Everything else holds.

### 3.2 Does the crew matter past D8? (crew ×2, 24 paired raids per seed)

| Company | Base win % (per seed) | Move (per seed) | Median / mean move |
|---|---|---|---|
| 20 h, realistic | 100, 87.5, 75, 62.5 | 0, +12.5, +16.7, +16.7 | **+16.7** median |
| 40 h, realistic | 91.7, 62.5, 79.2, 45.8 | +8.3, +16.7, +16.6, +25 | **+16.7** median |
| D8 mid-frontier | 100, 54.2, 91.7, 58.3 | 0, +12.5, +4.1, +33.4 | +12.5 mean |
| D20 mid-frontier | 37.5, 41.7, 87.5, 95.8 | +37.5, +29.1, +12.5, +4.2 | **+20.8** mean |
| Stock 12 h company (Marcus M-03), D9 | 41.7 | crew ×2 0; halved levels 0; traps to Lv 1 0; traps +10 0; every gold spend 0 | **0** |
| Stock 20 h company, D15 | 95.8 | crew ×2 +4.2; halved levels −12.5 | — |

- The crew matters again in most companies, by age and at D20. D8 is still under the 15-point bar, and some slots are crew-proof: pace-a's D8 party is won 100% by any crew, and the stock 12 h company's D9 slots are 10 of 24 won **whatever is changed** (crew, levels, traps, gold, Directors except Sewer). Those raids are decided by the party, not by the player (doc 44 §5.7's Paladin self-heal and bleed thresholds).

### 3.3 Is the buyout worth taking? (R-073; realistic player, 40 h, 4 seeds)

| Plan | Best depth at 10 / 20 / 30 / 40 h (median) | Frontier win 30–40 h | Shares at 40 h |
|---|---|---|---|
| Never sell | D7 / D15 / D23 / **D33** | 77.8% | 0 |
| Sell at D5 every run | D5 / D5 / D5 / D5 | — | 3 a sale |
| Sell at D8 every run | D7 / D8 / D8 / D8 | — | 18 a sale |
| Sell at D12 every run | D7 / D12 / D12 / D12 | 100% | 572–676 |
| Sell at D20 every run | D7 / D15 / D20 / D20 | 100% | 815–978 |
| **Ladder D8 → D15 → D25 → D40** | D7 / D14 / D25 / **D40** (all 4 seeds) | **100%** | 1,029 |

- **A buyout plan does beat never selling by 40 h**: the ladder reaches D40 on every seed against D31–33, and after its fourth sale (about 35–37 h) is back to D21–D37 within three to five hours. C5's buyout clause is met on paper.
- **But nothing in the game finds the ladder for the player.** Selling at a fixed depth (the obvious reading of the Buyout screen) caps progress forever. There is no "sell now" recommendation and no "next run reaches D[best] in about X h" line (R-073 is still todo).
- **And the re-clear is not a game**: every plan that sells wins 99.5–100% of frontier raids from 18 h on. Each run after a sale is a long, decision-free replay of dungeons already beaten. The ladder also ends with 2.2 × 10¹⁰ gold and 3.8 × 10⁸ bones with nothing to spend them on.

### 3.4 The idle player runs away (new; the biggest C5 gap)

The same realistic player, three 20-minute sessions a day (1 h of play a real day); supervisors pay offline up to their cap:

| | Continuous | Idle 3 × 20 min |
|---|---|---|
| Best depth at 10 / 20 / 30 / 40 h of play | D7 / D15 / D23 / D33 | **D37 / D51 / D57 / D64** |
| Real days to 40 h of play | ~2 | 35 |
| Frontier win, 8–12 h / 30–40 h | 68.2% / 77.8% | **99.6%** / 59.7% |
| Gold at 40 h | 9 × 10⁶ – 1.9 × 10⁸ | **1.7 × 10¹³ – 1.3 × 10¹⁶** (one seed past 2^53 ≈ 9 × 10¹⁵) |
| Souls / bones at 40 h | 10²–10⁴ / ~10⁷ | ~10⁹ / 2–4 × 10¹⁰ |

Gold by source on `pace-a` (`V1R-G`): in hours 8–12 the continuous player's supervisors pay 1.5 × 10⁶; the idle player's pay **3.9 × 10¹⁴**, and by hours 12–16 1.2 × 10¹⁶. The idle player spends it on supervisor levels (2.4 × 10¹⁴ in hours 8–12) and tile upgrades (1.5 × 10¹⁴). The loop is AdVenture-Capitalist compounding: offline gold buys supervisor levels (+25% income a level and ×2 every 10th, against cost ×1.32 a level) and tile levels (income ×2 every 25 average levels), so income outgrows every price. For the idle player the frontier advances four to six dungeons an hour of play (D9 at hour 4, D24 at hour 7) until the hero curve catches up past D50.

- This is the opposite of MARCUS-07's old complaint and it matters more: **the way most phone players play (a few short sessions a day) makes the game trivial within a few days and pushes gold towards the edge of exact integers by day 30.** Doc 44's 40 h guards only drive the continuous player, so CI cannot see it.
- R-032 / Decision 9 (the offline cap and the active-play bonus) is still todo, "decide together with the idle and commuter re-simulation". This is that re-simulation.

### 3.5 Dominant strategies and dead levers

- **Stances:** at the 12 h company All-out is +8.3 against Balanced while Hold, Protect and Focus the healer are −2 to −3; at D8 All-out +4.2, the rest ≤ 0. Across parties (doc 44 §5.5) All-out is best in 17 of 32 slots. Auto-continue's recommended stance hides this; a manual player learns "All-out unless there is a healer".
- **Gold allocation late:** on the stock 20 h company, spending a full budget on tiles, training or gear leaves the win rate at 95.8% each (M-02). From about 20 h gold is a score, not a decision (MARCUS-11 persists).
- **Directors:** at the 12 h stock company the Sewer Lord adds +25 points and the others 0–4 (M-04). Doc 44's counters help, but one aura still carries.
- **Remodel:** a free `autoRemodel` is +8 at the 12 h company and **−8** at 20 h (M-10): the automatic designer can make a late board worse.
- **Gold-find cap holds** (+299% at 20 h, M-08). **No overflow before D200** in the hero curve (M-09 heroes at D96–99 are 2–7 × 10¹⁵ HP: finite, and just under 2^53).

### 3.6 Does the late game feel like a game? (the 20 h save in the UI)

- A champion intro card now exists ("Champion incoming · Crumple vs Dame Terribly Professional", `71-20h-incident.png`) and the champion raid is a real fight again (DANA-06 and MARCUS-01 answered).
- **But it is long.** Fights at D13 lasted 30, 36, 37, 42, 42 and 43 seconds each **at 4×** (`72-20h-battle.png`); the raid took about 8 minutes of real time on Auto-continue at 4×, roughly half an hour at 1×. The battle screen shows names and bars and nothing to decide.
- The threat read said RISKY at every gate; the party lost (it was right this time).
- The Grand Opening filed itself under Auto-continue again; the 20 h player is offered the same "Relocate team" chip.

**Marcus's verdict:** for the player the tuning assumed, v0.10.6 is a game to 40 h: the crew matters, the clear rate is flat and a buyout ladder pays. For the commuter it is not, and the late fights are too long to watch and too settled to touch.

---

## 4. Priya: the session loop and the five rules

### 4.1 The loop as built

| Beat | What happens | Verdict |
|---|---|---|
| **Shift report** | Ends after 2 minutes hidden or on Clock out; the next open shows one card: length, best moment, raids won and lost, gold, heroes filed, a next step, Back to work (`67-reopen-b.png`) | Good, honest and short. In one of two trials (Clock out, then a 9 h absence, then the away sheet) no card appeared and the store held no report; not reproduced, and the harness fires `pagehide` on every command, so treat as "worth a check", not a bug |
| **Since you left** | Up to three headlines on the away sheet (supervisor shift, gear, "Today's Briefing is on your desk"); "supervisors stopped at 8 h" stated as a fact (`63-return-9h.png`) | Good. The cap copy is now a fact, not a nag |
| **Daily Briefing** | Three jobs, 5 gems each, a Supply Crate for all three; a FILED stamp per claim | Fine; see rules 1 and 2 |
| **Crates** | A milestone Supply Crate every 8th raid in an uncleared dungeon from D2 (one statement row); the Rare Chest flip | The milestone crate is a quiet row; the chest flip is a real peak |
| **Clock out** | A button at the bottom of HQ (and in Settings) | Exists, but the game never offers it |

### 4.2 The five rules

| Rule | Status | Evidence |
|---|---|---|
| 1. Nothing expires that you've earned | **Broken (small)** | A finished Briefing objective not claimed by midnight is lost; the shift report's next step even says *"Claim them before midnight"*. Exit Interview vouchers stop at 3; the next one is lost silently (run 2 sat at 3/3 for twenty minutes) |
| 2. Nothing is lost for being away | **Broken (small)** | Supervisors stop at 8 h below rank 4 (the night's sleep); the Briefing streak still resets to 0 after one missed day (`daily.ts`, PRIYA-07 not built) |
| 3. Every timer waits for you | **Mostly kept** | Auto-continue's countdown is the player's own mode; the Grand Opening and the champion card auto-file under it, which costs the moment but takes nothing |
| 4. No reward gated on other people | **Kept** | Nothing social |
| 5. The game tells you when it's a good time to stop | **Partly** | The shift report is a lovely stop card, but only after you have already stopped. Auto-continue still runs until three losses; nothing offers "a good place to stop" after a clear or 20 minutes |

### 4.3 Are the reasons to return strong?

**Moderately.** Supervisors banking (with honest headlines), the Briefing, the shift report's next step and Collect & defend make a pleasant return ritual. What is missing is a *positive appointment with a choice* (PRIYA-08's Board Meeting envelopes): nothing in the world changes while you are away except numbers. And for the idle player the numbers are the problem (§3.4): the strongest return hook is the thing that breaks the balance.

---

## 5. The criteria, scored

### C3 · Defending is front and centre; navigation where players know where things are · **Met** (pending Tommy's playtest)
- Defend on every screen but raid mode, with a status line and a one-tap fix when blocked (`43-ac.png`); HQ lists every department with a one-line "what's here" and locked rows saying when they open (`57-hq.png`, `62-clockout.png`); room headers say where you are.
- A fresh player found Crew, Gear, Hire and the Handbook unaided (§2.3).
- Open papercuts: truncated Defend status, the clipped 4× button during forks, Clock out buried.

### C4 · The first hour has peaks and no quit points · **Not met**
- Segments at 4: the D1 raid 3 autopilot loss streak (~minute 14), the NOW tap-fest (~29–31), the D2 wall (~48–55).
- First clear: 6 on Auto-continue (the card files itself after ~4.4 s), ~8 by hand.
- The new floor is real: no segment at 3, and the hook, the first APPROVED and the hand-herded win are 8s.

### C5 · The late game stays a game · **Partly met**
- Met for the continuous player: crew ×2 +16.7 (median) at 20 h and 40 h, +20.8 at D20; frontier win 77.8% at 30–40 h; clears per hour flat (1.2×); no non-finite value to D200; the D8/D15/D25/D40 ladder beats never selling (D40 against D33).
- Not met: the idle player's runaway (D37 by 10 h of play, 99.6% wins, gold to 10¹³–10¹⁶); D8 still under the 15-point bar with crew-proof slots; re-clears after a sale are 100% stomps; gold has no late decision; fights at 20 h last 30–43 s at 4×; designing player 82.9% at 30–40 h.

### C6 · Every system explained when it opens; "what next" always clear · **Partly met**
- Works: Show me spotlights land on the control (Mergers → Auto-merge); the Handbook has pages; the NOW chip always has an answer; loss reasons and "Try this one by hand"; the Defend FIX chip; Since you left; the shift report's next step.
- Fails: the first Spotlight asks to post someone when nobody is idle; explainers arrive after the system is in use (Forks after raid 3, One-Time Training after an hour) and stack three or four deep, with a Mergers memo and a Three of a Kind policy saying the same thing; Get Stronger at the D2 wall offers only "Raid again" with gold, open desks and capped vouchers available; the NOW chip trains Grit and Sorcery only, so promotion never comes into view.

### C7 · Juice: every big moment has sound, motion and a payoff · **Partly met**
- Present and good: Welcome aboard (hire), Merger approved (merge), the chest flip, Champion incoming, Grand Opening, So close, Your calls with Best trap combo, APPROVED/WRITTEN OFF stamps, the FILED stamp on the Briefing, the shift report stamp. Reduced-motion variants exist (`jc-still`).
- Missing or muted: the first clear auto-files under Auto-continue; making the supervisor permanent has no moment; battles have an empty lower third and no momentum read; the milestone crate is one statement row; promotion, Case Files "NEW FILE" and sound were not reached or not checked by ear in this run (cue calls exist in code).

### C12 · Content complete; flavour lines don't repeat within a session · **Not met**
- Placeholder copy still waits for the narrative pass (Handbook, glossary, tours, premise, staff cameos: doc 43 W7 todo); art stand-ins are still requested (doc 48).
- Repeats: three candidates of one type in Hire share one quote, three times on one screen; "Pick 1 of 3 shrine cards" memos repeat within a raid; the 20 h save's default win quote is still "We demand a refund…" (stored outcome).
- Copy bugs: "into the The Copy Room", "Chain Lightning, Chain Lightning and 1 more", "Repelled A quartet of…", "Purpose of visit: A rogue who claims to be an auditor" for a Paladin-led party (DANA-17), a champion intro quote "Already done! What did we do?".
- The line pools themselves work: Facilities Security gave four different lines over four losses.

---

## 6. The top 15 issues blocking a great v1.0

Ranked by player impact. Effort: S ≤ 1 day, M 2–4 days, L a week or more. "Rule" means a material gameplay change for Tommy.

| # | Issue | Criterion | Concrete fix | Effort |
|---|---|---|---|---|
| 1 | **The idle player runs away**: 3 × 20 min a day reaches D37 by 10 h of play, wins 99.6% in hours 8–12, gold 10¹³–10¹⁶ by day 35 | C5 | Decide R-032 now with this data: a soft offline taper (full rate to 4 h, half to 12 h), supervisor level income growth below its cost growth (+25% → +15% a level, keep ×2 every 10th), and a 40 h `LONG_GUARDS` row for the idle schedule (frontier win ≤ 80%, finite gold) so CI sees it. Rule | M |
| 2 | **Two quit points in the first hour**: D1 raid 3 (three autopilot losses ~minute 14) and D2 raid 3 (~48–55) | C4 | For a first company only (`firstSession`): the D1 third party and D2 third party at −15% HP, and Auto-continue pauses after the **second** loss of a new party with the hand-play invite and one herding tip. Rule | S–M |
| 3 | **The first clear auto-files in 4.4 s** on Auto-continue | C4, C7 | The first clear of every dungeon holds until tapped, even under Auto-continue (autopilot waits behind it, as it does for the statement); add the supervisor hire button to the card | S |
| 4 | **Late fights take 30–43 s each at 4×**; a 20 h champion raid ≈ 8 min real at 4× | C5, C7 | A decisive-fight rule (sudden death after 60 actions: both sides +50% damage a round) plus a "fast-forward to the result" for fights the threat read calls Favoured; show the summary card instead of the replay under Auto-continue at 4× | M |
| 5 | **Explainers arrive late and stack** (Forks after raid 3; One-Time Training after an hour; Mergers memo + Three of a Kind; Forge + Treasury back to back) | C6 | Fire each explainer at first use, not first unlock (card shrine on the first shrine, forks on the first fork); a memo that covers a feature marks its NEW POLICY read; at most one explainer per room visit | S–M |
| 6 | **Get Stronger goes blank at the wall**: "Raid again" with 2.3K gold, 11 open desks and 3/3 vouchers | C6 | Always list the best affordable spends (vouchers first, fill desks, trap and room levels, Forge) and only then "raid again"; say when vouchers are at the cap | S |
| 7 | **The first instruction is a dead end** ("Tap it to post someone"; nobody idle) | C4, C6 | On a fresh company the first Spotlight points at Hire's free hire, or the drawer's primary button becomes "Move one from the Heart" | S |
| 8 | **The NOW chip is a tap-farm** (28 taps, Grit and Sorcery only; some items act, some open drawers) | C4, C6 | Bundle ("Train all to the rank cap · 1.2K", "Equip 21 upgrades"), rank by impact, include all five attributes so promotion comes into view, and make every NOW item either act or open, consistently | S |
| 9 | **Buyout: right answer exists, the game hides it; re-clears are 100% stomps** | C5 | R-073: one-raid re-clears to the best depth, a "sell now: next run reaches D[best] in ~X h" line, and a suggested sell depth (about 1.6× the last) | M |
| 10 | **Late decisions collapse**: gold changes nothing at 20 h; All-out best on average; Sewer carries Directors; free autoRemodel −8 at 20 h | C5 | A late gold sink that moves fights (room levels scale with depth); stance numbers per party type (doc 44 §5.7); Director counters ×3; autoRemodel keeps the old board when its plan scores worse | M |
| 11 | **Crew-proof parties**: stock 12 h company at D9 is 10/24 whatever changes; D8 slots at 100% for any crew | C5 | Doc 44 §5.7: Paladin self-heal from stats, bleed doubling capped; a 4th gate (R-079) | M |
| 12 | **Ethics leaks**: Briefing rewards expire at midnight ("Claim them before midnight"), streak resets, 8 h cap at night, vouchers lost at the cap | C6 (and Priya's rules) | Bank finished objectives into the next day; a 7-stamp punch card; 12 h cap from rank 1 with a taper; overflow vouchers become a free hire token or gold; drop "before midnight" | S |
| 13 | **Content not complete**: placeholder narrative copy, art stand-ins, repeated quotes on one screen, copy bugs | C12 | The W7 narrative pass; 3+ quotes per monster type with no repeat on one screen; lead-class-matched purpose templates; a copy test for doubled articles, duplicate list items and mid-sentence capitals | M (narrative) + S |
| 14 | **Battles have nothing to look at**: the lower third is empty in every fight; healer Heart fights ~35 s at 4× | C7 | PRIYA-11: a momentum bar (party HP total against the crew's), the hero quip of the moment and the stance chip in the empty third; boss fights default to 2× after the first | S–M |
| 15 | **No stop cue**: Clock out is the last row of HQ; Auto-continue runs until three losses | C6 (rule 5) | After a dungeon clear or ~20 minutes, the countdown offers "Clock out · see your shift" beside "Next raid"; the shift report adds "supervisors are full in X h" | S |

Also seen, smaller: the merge is still a downsizing early (show net crew power before Confirm, and hold the Mergers memo until desks are full); the 4× speed button clips during forks; Defend's status line truncates; card shrines still deal four or five cards a raid in Dungeon 1 (there are several shrines); no moment when a supervisor is made permanent.

---

## 7. Three "make it special" moves still missing

1. **The Big Call: one decisive hand move per raid, even on autopilot.** The game's best moment is still winning by herding, and autopilot still teaches the opposite. Give every raid one slow-motion "Big Call" fork before the Heart: the two corridors with their odds ("Spikes: −18% · Campfire: +20%"), a short timer that waits, and Auto-continue pausing for that single tap. The statement credits it ("Your call saved the raid: +340 gold"). It keeps autopilot for the commute and gives every raid a reason to look.
2. **A nemesis party that remembers you.** The writing is the product, and the late game has no characters. One party per theme returns every cycle (The Platinum Inspectors, The Rival Interns) with lines that quote the last fight ("Last time it was the spikes. We brought shoes."), a grudge meter, and a trophy for the Case Files wall when you beat their final visit. It answers PRIYA-15 and DANA-20 and gives the 20 h player a story beat to play by hand.
3. **Board Meeting envelopes: an appointment with a choice.** Twice a day an envelope waits on the desk (it never expires): pick one of three directives ("Cut costs: −10% hire prices today", "Aggressive growth: +1 trap slot, heroes +10%"). It turns "come back to collect" into "come back to decide", is a healthy positive appointment (PRIYA-08), and is the natural place to give the idle player something to do other than bank gold.

(Runner-up: an Office Wall, one scrapbook page that collects every clear's plaque, every champion's mugshot and every supervisor's polaroid: the collection the first hour keeps hinting at.)

---

## 8. What this audit wrote into doc 43

A "Criterion status (v1.0 readiness audit, 2026-12-25)" table under the release criteria, with one line each for C3, C4, C5, C6, C7 and C12 and a link here.

## Appendix A: probes and commands

| Probe | File | Output (this run) |
|---|---|---|
| Driver | `tests/audit-probes/v1r-pw/driver.cjs` (`V1R_DRIVER=1`; run from `tests/e2e`) | 75 screenshots |
| Balance runner | `tools/sim/balance.sim.ts` (`BALANCE_STUDY=1`) | quick, stance, long-real, long-real-remodel JSON |
| Marcus probes | `tests/audit-probes/marcus-probes.test.ts` (`MARCUS_PROBES=1`) | M-01 to M-10 on v0.10.6 |
| V1R-B buyout | `tests/audit-probes/v1-readiness-probes.test.ts` (`V1R_PROBES=1 V1R_PARTS=buyout`) | 6 plans × 4 seeds × 40 h, 38 min |
| V1R-L late | same, `V1R_PARTS=late` | crew ×2 at 20 h, 40 h, D8 and D20 mid-frontier |
| V1R-I idle | same, `V1R_PARTS=idle` | 3 × 20 min a day to 40 h of play, 12 min |
| V1R-G idlebook | same, `V1R_PARTS=idlebook` | gold by source, continuous against idle, 16 h |

## Appendix B: screenshots cited (session scratchpad, `readiness/`)

`00-first` cold open · `02-miniboss-drawer` dead-end first tip · `04-hired` Welcome aboard · `09-train` free training · `11-incident` premise on the Incident Report · `12-board`, `13-roll1` board and fork (4× clipped) · `14-mid1` battle, empty third · `15-pick` card shrine · `16-first-win` APPROVED · `20-raid2-end`, `21-getstronger-hire` loss reason and Get Stronger · `26-home-656` stale Forks policy · `29-popup` 3 departments · `31-what` Three of a Kind · `32-merge-moment-a` Merger approved · `40-r2-3losses` D1 wall and the invite · `43-ac` first clear on Auto-continue, FIX chip · `51-after-now` NOW tap-fest · `52-long-battle` Heart fight · `53-d2` D2 wall · `54-hire-d2` repeated quotes, vouchers 3/3 · `56-hand-loss-d2` hand loss · `57-hq`, `62-clockout` Company HQ · `61-chest-b` Rare Chest · `63-return-9h` away sheet · `64-collected` stale card-shrine explainer · `67-reopen-b` shift report · `71-20h-incident` Champion incoming · `72-20h-battle` late fight · `74-20h-champ-result` late clear. The Grand Opening held by hand: the juice change's `scratchpad/juice/grand-1900ms.png`.
