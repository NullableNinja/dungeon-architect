# 01 · Tommy's preview against the baseline

**Stream:** Q1. **Date:** 2026-12-26 UTC. **Target:** https://nullableninja.github.io/dungeon-architect/preview/, phone 390×844 with touch and reduced motion. **Harness:** `tests/e2e/playtest/` with `PLAYTEST_URL` set to the preview, the same seed (`q1-baseline`, company `company-fb99d054f640260~1`) and the same saves as [00](00_BASELINE.md). New this round: `run.mjs hub` walks the "New · N" entries.

## 0. Which build each run played

The preview was **redeployed at least five times during this session**, with different branch combinations. A single-page app keeps the build it loaded, so each run below played one build: the build its page loaded, read from the bundle or from Settings.

| Run | Build (Settings or bundle stamp) | Branches (gh-pages commit message) |
|---|---|---|
| **A**: new by hand, Auto, golden `fresh` to `8h` | v0.31.0, build **784daa7** | v1-build + v1-ui + v1-features + v1-e1 + v1-town + v1-s2 + v1-s6 |
| **B**: new by hand with the walkthrough on; golden `20h` and `state-buyout` | v0.32.0, build **e4eeffb** | v1-build + v1-features |
| **C**: hub walk on `3h` and `20h` | v0.32.0, builds **72c48bf**, **6ec3c3f** and **cc1f32d** (one per attempt) | not recorded |
| **D**: new on Auto with the walkthrough on (rerun after a harness fix) | the live build when it started | not recorded |

So the "new screens" (Town A4, the S2 raid HUD, the S3 Crew, S6's menu) were seen in **A**, and the walkthrough and the hub in **B–D**. B–D's branch lists differ from A's, and I did not walk their Town and Crew rooms. The findings below say which run showed them.

Journals: [`journals/01/`](journals/01/). Shots: [`shots/01/`](shots/01/).

## 1. Diff against 00

| Id | 00 finding | On the preview | Status |
|---|---|---|---|
| Q1-001 | Loss statement: red "Next raid · Retry" beats the diagnosed fix | Identical in A and B. In B the walkthrough's teaching-win statement still points its coach hand at **"Next raid · Raid 2 · Long odds"** ([shot](shots/01/walkthrough-teaching-win-next-long-odds.jpg), [shot](shots/01/q1-001-statement-unchanged.jpg)) | **open** |
| Q1-002 | Free hires post to the Final boss; the Mini-boss stays empty | Same in A, and the Tavern copy is unchanged. **Worse in D2:** after "Relocate team from Basement · Strongest to the Heart first", the Crypt Annex Mini-boss is unstaffed again with 0 in the break room ([shot](shots/01/q1-002-d2-after-relocate.jpg)) | **open, wider** |
| Q1-003 | Defend says "Boss room empty" without naming the room | A: the bar truncates it to **"Boss roo…"**. B: it reads **"Risky"**, which says even less. Improvement in the S2 raid HUD: **"Mini-boss in 8 rolls · EMPTY"** sits in the raid header ([shot](shots/01/raid-hud-miniboss-empty.jpg)) | **open (the HUD is better)** |
| Q1-004 | NOW card asks for a move from an empty break room | Same. On the `fresh` save it now shows at **minute 0** ([shot](shots/01/q1-004-now-card-minute-0.jpg)) | **open** |
| Q1-005 | Auto chains raids over a fixable loss (**corrected:** the pause fires at loss 2 as designed; the remaining issue is only that on the pause card the fix is the small white button, S2) | A: same seed, identical results (14 raids, 5 won, D1 at minute 14.5). The pause card is unchanged ([shot](shots/01/q1-005-pause-unchanged.jpg)). D: raid 1 hides Autopilot during the tour (see Q1-021). Auto came on from raid 2 and lost it twice, then paused. A level-up toast covers the pause card's headline, and the fix is still the small white **Do it · Free**. The run then **stopped at minute 2.8**: the harness hung tapping Next raid, which sits under the "New · 5" button (Q1-020). This is a harness issue, to be fixed before the next run | **open** |
| Q1-006 | Three instructions disagree when D2 opens | A: Relocate works, then the NOW card still says "Move a monster into the Mini-boss room" (see Q1-002) | **open** |
| Q1-007 | Greyed-out option badged AUTO-CONTINUE PICK | Same, "Lost Lunches" in A ([shot](shots/01/q1-007-still.jpg)) | **open** |
| Q1-008 | No "What should I do next?" | A has S6's new menu (*Employee Handbook · Every rule, as a question · Where did it go? · Everything, A to Z*), but still no next-step entry. B–D have the old menu | **open (S6 in progress)** |
| Q1-009 | Second wallet pill says Gems in the Tavern | Same in A ([shot](shots/01/q1-009-tavern-gems-still.jpg)) | **open** |
| Q1-010 | HQ: a wall of 12 locked departments | A: **"Departments · 0 of 4 open"** with two tiles, plus the in-tray. One new card for a minute-1 player: *"Investors: D5 · 0 held · First offer at Dungeon 5"* ([shot](shots/01/q1-010-hq-four-departments.jpg)) | **fixed** (one new nit) |
| Q1-011 | Town labels cut off; "N to do" leads nowhere | A, Town A4: one place per screen, no cut labels, **Directory** with badges on the places that have something waiting ([shot](shots/01/town-a4-first-screen.jpg), [shot](shots/01/town-a4-directory-badges.jpg)) | **fixed** |
| Q1-012 | Unexplained numbers | Unchanged ("Reviews start at Dungeon 4 · ★3/15", "Projects · D6 clear") | **open** |
| Q1-013 | Red Tape after the roll greys out Roll dice | Same on every golden save | **open** |
| Q1-014 | Advice picks a paid upgrade while monsters sit idle | A, S3 Crew: **"22 open desks · 11 in the break room · Staffing plan"**. Free posting is no longer bundled with paid hires ([shot](shots/01/q1-014-crew-staffing-plan-3h.jpg)). The statement's *Why* still suggests a paid fix | **partly fixed** |
| Q1-015 | "New Title: Associate" on a VP's save | Same on `20h` | **open** |
| Q1-016 | No away sheet on the fresh save | Same: `fresh` +0 after an hour (A). **H1: this is the fixture, not a game bug.** `fresh.json` has no `firstSession`, so it never gets an Interim Supervisor | **closed (fixture); Q2 may regenerate `fresh`** |
| Q1-017 | A 20h raid by hand at 1× runs past 6 minutes | Same | **open** |

**Summary:** 2 fixed (Q1-010, Q1-011), 2 better (Q1-003 in the raid HUD, Q1-014 in Crew), 1 wider (Q1-002), 1 closed as a fixture issue (Q1-016), and 11 open.

**Since this run (H1, `claude/v1-h1` 1716e89, part of it merged into `claude/v1-build`):**
- H1 reports fixes for Q1-002 (hires fill boss rooms in route order), Q1-004 (the NOW card offers a free hire into the Mini-boss), Q1-014 (the 3h advice is the free "Best team") and Q1-015 ("Career Paths Are Open").
- The "AUTO-PATH PICK" sticker now reads "Autopilot's pick".
- These will be verified on the next integrated build: report 02.

## 2. New findings

### Q1-018 · The whole app shifts about 140 px left on loss statements during the tour · **bug** · S2, H1 (shell: S1)

- **What happens.** On build B, 2 of the 9 statements show the shell translated left: the statement, the bar and the header cut off, while the fixed "New · 5" button and the tour chip stay put ([shot 1](shots/01/bug-shell-shifted-left-1.jpg), [shot 2](shots/01/bug-shell-shifted-left-2.jpg)). Both have the tour chip up (*Tour 8 of 12*, *Tour 9 of 12*).
- **Why it was missed.** The harness's sideways-scroll check runs once per turn and did not catch it, so this may be a transition caught mid-way or a horizontal scroll that resets.
- **Repro.** Run B: journal `new-hand` steps 012 and 059 (loss statements in raids 2 and 5).
- **Next step.** Repro is the first job. I will add a scroll-offset check at screenshot time next round.

### Q1-019 · The walkthrough does not break the early loss loop; D1 got harder · **dead end** · E6, E1 (S3 for the hire)

- **What happens.** Run B, by hand, same seed:
  - beat b0 (*"Welcome to middle management · Defend the Basement"*), then a teaching win;
  - then **raid 2 lost twice** before any hint to hire appears. The Town and HQ dots surface at minute 4.4, after the second loss;
  - after the hires: **15 raids, 4 won**, with the **Champion raid lost 6 times in a row** (raids 9–15). D1 was **not cleared** in 20 minutes, with 3,146 gold unspent.
- **Comparison.** Run A cleared D1 at minute 16.8 (9 raids, 5 won).
- **Economy.** The first raid pays +150 against +278 in A, consistent with E1 option D (D1 150).
- **Repro.** Run B, journal `new-hand` steps 008–061 ([teaching win](shots/01/walkthrough-teaching-win-next-long-odds.jpg), [loss at tour 5](shots/01/walkthrough-loss-tour5-fab-overlap.jpg), [free hire only after two losses](shots/01/walkthrough-free-hire-after-two-losses.jpg)).
- **Fix direction.**
  - Make a walkthrough beat out of "staff the Mini-boss" before raid 2, ahead of the second party, rather than after a loss (E6).
  - Q2/E1 should check D1's Champion raid odds for a 6-monster crew under option D.

### Q1-020 · The "New · N" button and the tour chip cover controls · **bug** · S1 (preview hub: lead), E6

- **What happens.**
  - On every statement, **"New · 5"** sits on the right end of the red **Next raid** button and hides "…long odds".
  - The **"Tour N of 12 · Skip tour"** chip covers the **Souls** wallet pill.
- **Repro.** Run B, any statement ([shot](shots/01/walkthrough-loss-tour5-fab-overlap.jpg)).
- **Fix direction.** Dock the hub button where it covers nothing (above the bar, left side), and let the tour chip push the wallet rather than overlap it.

### Q1-021 · The first tutorial raid shows the live-events panel, and two coach lines overlap · **confused** · E3, E6

- **What happens.** In raid 1 of a new company (build B, first Auto attempt), under the board, a **"Shred Week · ★0 BP · step 0 of 30 · 1–6 track"** panel appears.
- **Overlapping coach lines.** The coach bubble *"Tap Roll to move the heroes."* is drawn over a second coach line, *"1/4 Tap Roll to move the visiting party / Your c…"*.
- **Autopilot.** It is hidden on this raid, which is fine for a tour, but nothing says Auto comes later.
- **Shot.** [walkthrough-raid1-event-panel-coach-overlap.jpg](shots/01/walkthrough-raid1-event-panel-coach-overlap.jpg).
- **Fix direction.** Hide live events until the walkthrough ends (E3 reads E6's state), and show one coach line at a time (E6).

### Q1-022 · Store: most items are "Coming soon", every item says "PvP effect: none", and there are two back buttons · **confused** · E5

- **What happens.** Store (hub, `20h`):
  - 4 of the 5 gem items are **"Coming soon"**;
  - every card says **"PvP effect: none"**, but v1.0 has no PvP, so this raises a question it does not answer;
  - the header stacks **"‹ New in preview"** over **"‹ Treasury"**.
- **Shot.** [hub-store.jpg](shots/01/hub-store.jpg).

### Q1-023 · Events: two different ticket counts on one screen; one build's back button reads "Back to Back" · **number / bug** · E3

- **What happens.**
  - The Events header shows a ticket chip with **20**; the footer shows **"0 Raffle Tickets"**. The Shredder's table lists gold prizes of 292K–5.8M on a 3h save.
  - On a later build the back button's accessible name was **"Back to Back"**.
- **Shots.** [hub-live-events.jpg](shots/01/hub-live-events.jpg), [hub-live-events-shredder.jpg](shots/01/hub-live-events-shredder.jpg).

### Q1-024 · Endless: a double header and a mostly empty card · **note** · E2

- **What happens.** On `20h` the Endless entry shows the hub's header (*‹ New in preview · Endless Dungeon*), then its own (*‹ Dungeons · Endless Dungeon*), then a tall card that is mostly blank above **Open your dungeon** ([shot](shots/01/hub-endless.jpg)).
- **On `3h`.** *"Opens at the Dungeon 3 clear"* ([shot](shots/01/hub-endless-locked-3h.jpg)): clear, but nothing on that save points there.
- **Bestiary and Season pass** read well: *"6 pages ready · Claim all +85 gems"*, and the preview test kit ([shot](shots/01/hub-bestiary.jpg), [shot](shots/01/hub-season-pass.jpg)).

### Q1-025 · Economy v2: the hour away pays 1–2% of 6 minutes of play, and the 20h save stays in the old magnitude · **number** · E1, Q2

Golden saves, same steps as 00. Each cell shows what 6 minutes of play paid, then what the hour away paid.

| Save | Run A (econ v2): play / away | 00 baseline: play / away |
|---|---|---|
| `0.5h` | +123K / **+853** | +2.6K / +855 |
| `1h` | +10.4K / +1.1K | +1.2K / +1.1K |
| `3h` | +11.7M / +194K | +9.7K / +7.1K |
| `8h` | +2.26e15 / +3.6e13 | +46K / +44K |
| `20h` (run B) | +219K / +201K | +146K / +477K |

- **The away ratio.** Play income moved to the new magnitudes, but the in-session hour away barely moved on the early saves. It fell from 30–100% of 6 minutes' play to **0.7–2%**.
- **The 20h save.** It sits at Dungeon 13 and earns in the hundreds of thousands, while the 8h save at Dungeon 6 holds 2e15. Doc 43's curve puts D13 near 1e36, so either old saves past some dungeon are not on the curve, or B's build has no E1. B is "v1-build + v1-features", which would explain it.
- **Ask.** Q2 to confirm on the integrated build.

## 3. What got better

- **Town A4 (A)** is the clearest screen in the game: one place, one card, one red Go in, and a Directory that marks what is waiting.
- **HQ (A)** now shows 4 departments instead of 12.
- **Crew (A)** shows *"22 open desks · 11 in the break room · Staffing plan"*.
- **The raid HUD (A, B)** names the empty Mini-boss and counts the rolls to it.
- **The walkthrough (B)** opens with a single clear card and a single button.
- **The Bestiary** is easy to read and rewarding to claim.
- No page errors in any run. One console 503 on `20h` was a remote asset fetch during a redeploy.

## 4. Harness changes this round

- `hub.mjs` (new): walks every "New · N" entry, taps three obvious actions in each, finds its way back, reads the build stamp from Settings, and records new save slices.
- The Auto bot plays by hand while the walkthrough hides Autopilot.
- "Sign off" and "Relocate" were added to the first-timer's vocabulary. Dialog-loop closing never presses Escape inside a raid.
- Not yet run: the S2 raid HUD and the Town A4 as `*.e2e.mjs` specs. They land when those flows reach `claude/v1-build`, because the specs run against the repo build, not the preview.

## 5. Ask

- **Pin one preview build per Q1 run,** or post the build id when it changes. Five redeploys during one run made the A/B split necessary.
- **The first thing to fix is still Q1-001 + Q1-002** (the empty Mini-boss and the retry button). They reproduce identically on every build seen today, and the walkthrough now sits on top of them (Q1-019).
