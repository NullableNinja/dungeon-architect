# 65 — The v1.0 gap: everything not started, measured on v0.21.0

**Change:** `20261225-claude-v1-gap-001` · **Base:** `claude/focused-ptolemy-0g8hln` at `986fd0e` (v0.21.0 plus the v0.20.0 live
record) · **Author:** Claude (audit sub-agent) · **Date:** 2026-12-25 · An audit only. No game code was changed.

**Why.** Tommy asked: *"What else haven't we started on?"* The lead's updates gave ETAs per team, but never the full list
of work nobody has started. This doc is that list. It is meant to under-promise.

## 1. The honest summary

v1.0 is **not about two hours away**. A realistic, conservative estimate is **about 24–30 hours of wall-clock work, so 2–4
working days**, and that assumes ChatGPT and Tommy answer quickly and nothing big turns up. The five builds in progress
(Package A, the new Lords, Package D polish, the Competitor Analysis copy hook-up, the raid screen redesign) are only part
of it. **Nobody has started 22 items that the v1.0 bar (C1–C12, doc 43) needs:**
- the final QA and exploit passes on a frozen candidate: the last ones ran on v0.10.6, before the Competitor Analysis,
  the Town, the board shapes and Packages B and C;
- Handbook pages for six systems;
- wiring the copy and art ChatGPT has already delivered;
- the Competitor Analysis art still to come (CA-2 to CA-5);
- a full screen audit;
- the first-screen code split;
- the real-phone checks (install, offline, speed) that only Tommy can run.

Of the 12 criteria, measured cheaply on this build at 390×844:
- **met on automation:** C3 and C9;
- **met on the simulator:** C5 (C2 met at v0.10.8, not re-run);
- **partly met:** C6, C7, C8 and C12;
- **not met, or waiting on Tommy or a real phone:** C1, C4, C10 and C11.

The simulator's first hour of a fresh company clears Dungeon 1 in 29–52 minutes and Dungeon 2 on none of 4 seeds within 90
minutes, so C4 needs Tommy's playtest before anyone calls it done. A further **27 items** have not started either, but they
are post-v1.0 by the bar (§3).

## 2. Not started: blocks v1.0 (by the C1–C12 bar)

Size: **S** ≤ 1 h of one team, **M** 1–3 h, **L** > 3 h. "Claude team" = one Claude sub-agent team. A size is the build;
each wave's release adds about 1 h (§6).

| # | Item | Source | Who | Size | Criterion |
|---|---|---|---|---|---|
| B1 | A fresh Rex-style stress pass on the frozen v1.0 candidate (the last ran on v0.10.6; since then the Competitor Analysis, the Town shell, board shapes, Packages B and C and drag-and-drop all shipped) | doc 43 C1 | Claude team | L | C1 |
| B2 | A fresh Vera-style exploit and economy pass on the candidate (save codes, Site Visit pay cap, Lite + R6, board shapes; queue item 26 covers only the board shapes) | doc 43 C1 | Claude team (or Codex) | L | C1 |
| B3 | Fix what B1 and B2 find (unknown; budgeted, not guessed) | doc 43 C1 | Claude teams | L | C1 |
| B4 | Re-run the save gate on the candidate: new golden saves with Site Visit, branches, shapes and Field Agents data; the fuzzers; the two-tab script | doc 43 C2 | Claude team | M | C2 |
| B5 | Tommy's first-hour playtest (the fun curve, the first clear rated ≥ 8) and his "find Crew, Gear, Hire and the Handbook unaided" check on the new Town bar | doc 43 C3, C4 | Tommy | M | C3, C4 |
| B6 | A scripted fresh-player rerun (the readiness audit's driver, `tests/audit-probes/v1r-pw/driver.cjs`) on the candidate, after the raid redesign lands | doc 43 C4 | Claude team | M | C4 |
| B7 | Handbook pages, and a first-use explainer where missing, for the Town, Branch Offices, Silent Partners, board shapes and Renovate, the Staffing board, and the Competitor Analysis meta (rivals, Mergers, Field Agents, the Intelligence Division, Petty Cash); plus the in-progress Stars, Hostile Takeover and Overtime. Today: 35 pages, none for these | doc 43 C6 | Claude team (draft) + ChatGPT (voice) | M | C6 |
| B8 | Audit the juice checklist moment by moment (clear, hire, merge, promotion, chest, card, champion, Case File) with sound, motion and a reduced-motion version. Add the missing ones: making a supervisor permanent plays only the generic "level" sound and has no moment; the promotion and Case File cues are unverified | doc 43 C7; readiness audit | Claude team | M | C7 |
| B9 | Wire the delivered doc 48 art that has no home yet: the promotion letterhead, six stamps and NEMESIS DEFEATED, the boardroom seating chart, Divisions tabs, mugshot wall, photo kit, permit and Remodel emblems, synergy thread and pin, the Nemesis trophy | doc 43 W6; ledger `20261225-claude-chatgpt-int-v1art-001` | Claude team | M | C8, C12 |
| B10 | Wire the doc 60 extras the in-progress builds don't use: the Dividend certificate (Silent Partners), and the class glyphs if the raid redesign doesn't | ledger `20261225-claude-chatgpt-int-extras-001` | Claude team | S | C8, C12 |
| B11 | Town: fix the sky strip's smeared wrap (about 150 px at each tile seam); replace the Town tab's stand-in icon (`TOWN_TAB_ICON` is still `basement-start`) | queue item 17 note; `Navigation.tsx` | ChatGPT (sky) + Claude team (icon) | S | C8, C12 |
| B12 | The full C8 screenshot audit of every screen and drawer at 390×844, after Packages A and D land. Today's walk covered the bar rooms, drawers and raid only; it did not cover the Competitor Analysis screens, Branch Offices, Silent Partners, Remodel, the ceremonies or the new Package A screens. Includes the fixes | doc 43 C8 | Claude team | L | C8 |
| B13 | Wire ChatGPT's item 13 copy that never reached the runtime: 320 class lines (no code reads the class `dialogue`), the 12-a-theme room-name pools, and the 121-row replacement table for drafts held in code | ledger `20261225-codex-v1-copy-pass-001`; doc 43 W7 | Claude team | M | C12 |
| B14 | A copy round 3 for every draft still on screen: 20 of 35 Handbook pages, the Town, Branch Offices, Silent Partners, the doc 57 Lords' lines, and Package A and D's new strings. **Not queued yet** | doc 43 W7; doc 55 | ChatGPT (after a Claude brief, S) | L | C12 |
| B15 | Apply round 3's copy (B14) | — | Claude team | M | C12 |
| B16 | Wire CA-2 to CA-5 as each batch lands: agents, the other rivals' walk panels, CEOs, elites, event vignettes, the doorway layer (doors have a lookup but no layer), and Field Kit and agent stand-ins | doc 58 §16 P11; queue 18 | Claude team | L | C12 |
| B17 | Apply copy round 2 (queue item 28) when ChatGPT delivers it; the 77 runtime-less entries are already with the in-progress copy team | doc 64 | Claude team | S | C12 |
| B18 | Split the Handbook, art tables and reward ceremony out of the first screen's chunk (entry 1,684 kB at v0.21.0) | doc 43 W8 | Claude team | M | C10 |
| B19 | Measure C10 on a real mid-range phone (Lighthouse mobile, frames over 200 ms in normal play), plus the diorama's ≥ 50 fps hop gate (doc 53 §5.5; the default flips to Classic if it's choppy) | doc 43 C10; doc 53 | Tommy / a real device | S | C10 |
| B20 | Fix what B19 finds. The known remainder is the whole app re-rendering on each raid step, which needs an architecture change (L) if the phone confirms it. **Partly done** (`20261225-claude-perf-001`, doc 47 §8b): raid mode never mounted the shell; the double render of the raid screen per step and the per-hop redraw of the whole board are gone (183 → 55 components per raid step), and the start-up, Defend and Gear tasks are shorter. Left: ~300 ms start-up on long saves at 4×, and the phone | doc 43 C10 row | Claude team | L (if needed) | C10 |
| B21 | Real-phone install, offline play and `storage.persist()` on Android and iPhone | doc 43 C11, W8 | Tommy / a real device | S | C11 |
| B22 | Cut and release the v1.0 candidate: freeze, version, release.sh, live check, ledger | doc 43 | Claude (lead) | S | all |

**Decisions only Tommy can make, and each one gates something above:**
- Dungeon 1's length (doc 41 Decision 7) gates B5 and B6.
- The narrative owner (DEC-026) gates B14.
- The offline taper's strength ("a material call", doc 43) gates B5.
- The store blurb (doc 49) is post-v1.0.

## 3. Not started: post-v1.0 (by the bar)

None of these is in C1–C12. Several are things Tommy has asked for, so he may want to promote some.

| # | Item | Source | Who | Size |
|---|---|---|---|---|
| P1 | Crew roster overhaul: icon grid, one filter sheet, multi-select, owned-bonus bar (14 monsters on the first screen, was 2.5) | Package B prototype 02 | Claude team | L |
| P2 | Monster file as four tabs with the gear paper doll and Post | Package B prototype 03 | Claude team | L |
| P3 | Package B's new rules: building levels, auto-upgrade and auto-judge, a daily crate and clear crates, Occupational Health, the R8 Headcount Bonus, a rare guarantee in each ×10 | Package B §9–10 step 5 | Tommy (yes) + Claude team + simulator | L |
| P4 | Gold-find-aware auto-equip (E6): parked, fails the 8 h desk-fill guard | ledger v0.11.1, `20261225-claude-crew-econ-004` | Claude team | M |
| P5 | Package C rules batch 1 (Branch Offices numbers and the 30-min in-tray), after queue item 24 finds a ladder that fits the 10–12 h band | Package C §12 step 8 | ChatGPT (item 24, queued) → Claude team | M |
| P6 | Package C rules batch 2: the Silent Partners formula, performance reviews, titles, re-keyed rank gates | Package C step 9; decisions 2 and 4 | Tommy + Claude team | L |
| P7 | Package C batch 3: Bylaws, a branch's opening ceremony, the perk deck | Package C step 10; decisions 3, 5, 6 | Tommy + Claude team | M–L |
| P8 | A real replacement for the rank-4 promotion perk (worthless since the offline taper) | ledger `20261225-claude-v0111-001` | Claude team + Tommy | S |
| P9 | Package C's bulk control merged into the Crew team's shared one | doc 43 decision (deferred) | Claude team | S |
| P10 | The Dungeons screen, board first (board 53% → 69%; Remodel in one tap) | Package A prototype 03 | Claude team | M |
| P11 | Staffing: Best team, Upgrade posts, ×1 / ×10 / Max upgrades; faces and the tray on the Dungeons board; Undo re-calls a temp | Package A 04; ledger `20261225-claude-staffdrag-001` | Claude team | M |
| P12 | Remodel: a trap's kind change keeps its permit (lead decision 3, not built) | ledger `20261225-claude-remodel-drag-001` | Claude team | S |
| P13 | Board: per-biome camera presets (doc 53 P3); far rows of dense boards overlapping their tap boxes; boss plates over markers | doc 53 §7.2; ledger `20261225-claude-boardkit-001` | Claude team | M |
| P14 | Deep Dive, the endless fog board (doc 53 P4). The lead should confirm whether Package A's Overtime replaces it | doc 53 §6.1 | lead → Claude team | L |
| P15 | The fog seam for event boards (built, unused until P14) | ledger `20261225-claude-boardkit-001` | — | — |
| P16 | A save from before doc 57 that is past D13 gets a second "Basement II" at D14 (names only) | ledger `20261225-claude-art-int-001` | Claude team | S |
| P17 | Competitor Analysis Auto-pick policy so no card is in > 40% of winning builds (53% today), after study item 25 | doc 58 §14.4; queue 25 | ChatGPT (study) → Claude team | M |
| P18 | Competitor Analysis guards from Codex's model: class spread in 10 of 11 rows, 4 of 5 Contract Terms, a meta step of +9.4% a chapter; and the doc 58 §14.4 text for the full-meta guard, rewritten as decided | ledger `20261225-claude-chatgpt-int-casim-001`; doc 43 decision | Claude team | M |
| P19 | The Chaperone echoes the build's run skills (needs an engine flag); Merger hooks that need engine changes | ledger P7, P8 | Claude team | M |
| P20 | Tommy's Competitor Analysis playtest: does a chapter feel fair at ~25%? | doc 58 §14.3 #6 | Tommy | S |
| P21 | The active-play streak bonus; late targets and rank rules (a 4th gate, a 2nd Director seat) | doc 43 W2 | Claude team | M |
| P22 | "Staff it" on threat rows; line pools second pass (Workplace Incident variants, story-party retry lines, staff cameos) | doc 43 W7 | Claude team + ChatGPT | M |
| P23 | Package D's remaining stylesheet migration (33 old sheets, shrink-only today); the game-feel areas its prototypes did not cover (battle hit feel, raid payout, first 30 seconds) | Package D §2.2, §12 | Claude team | L |
| P24 | Native packaging (Capacitor Android, then iOS), its storage and lifecycle spike, and store submission; pricing and monetization (DEC-019, DEC-023) | ledger P00-09; CLAUDE.md native gate | Claude team + Tommy + a real device | L |
| P25 | Store kit art (queued, item 27), the store blurb and screenshot storyboard (doc 49, a draft for Tommy) | queue 27; doc 49 | ChatGPT + Tommy | M |
| P26 | A manual screen-reader pass (TalkBack, VoiceOver) on a phone. The C9 check is automated and passes | doc 47 | Tommy / a real device | S |
| P27 | Close queue item 5 (Postal and Kitchen ring boards, on HOLD since doc 53 replaced ring boards) with a decision row | queue 5 | lead | S |

## 4. In progress (being built now, not listed above)

- **Package A:** one-screen results, Performance Stars, Hostile Takeover and Overtime, the Petty Cash envelope.
- **The seven new Lords' own abilities, and each new dungeon's loot pool** (Tommy, `20261225-claude-decisions-006`).
- **Package D polish:** the collect odometer, the reward ladder, dice, the HQ desk, and Clock out retired.
- **The unused Competitor Analysis copy hooked up:** the 77 entries with no runtime home (`20261225-claude-ca-copy2-*`).
- **The raid screen redesign:** a bigger board (today 300 px, **35.5%** of the 390×844 screen on the fresh and 3 h saves),
  whole-board zoom, the label overflow fix.

**Queued with ChatGPT** (not started on their side as far as the ledger shows):
- item 18, CA-2 to CA-5 art;
- items 24–27: the Package C ladder study, the Auto-pick study, the board-shape review, the store kit art;
- item 28, Competitor Analysis copy round 2.

**Already done** from the other plans (for the record):
- doc 53 P1, P2 and P3's art (v0.13.0, v0.20.0);
- doc 57's seven dungeons and their art (v0.16.0);
- doc 58 P5–P11 (v0.15.0, v0.17.0, v0.21.0);
- doc 59's Town art (v0.19.0);
- Package A 02 and 04 (v0.16.0, v0.20.0);
- Package B steps 1, 3, 4 and the Town (v0.14.0, v0.18.0, v0.19.0);
- Package C's screens on today's rules (v0.16.0);
- Package D steps 1, 2, 4 and 8 (v0.14.0);
- queue items 1–4, 6–17 and 19–23.

## 5. The v1.0 criteria, re-measured on v0.29.0 (the final re-check, wave 3)

Build `claude/v1-next` 6800d7e (v0.29.0) plus the three fixes on `claude/v1-final-qa` (`20261226-claude-final-qa-001..004`).
Method and evidence: [the final QA report](audits/2026-12-26-v029-final-qa.md). Statuses: met · partly · not met · needs a device ·
needs Tommy · needs ChatGPT.

| # | Status | Evidence (one line) |
|---|---|---|
| C1 | **met** | Fresh Rex and Vera passes on v0.29.0: Critical 0; the one High (C8-01, the board button over raid pop-ups) fixed with a test; all v0.22 Highs and Rex Mediums hold; 6 Mediums open, none a progress loss or a normal-play exploit |
| C2 | **met** (engine fuzz re-run; browser fuzz last on v0.22) | rex-fuzz F1 and the rest of `REX_PROBES` 9 passed, `V022_PROBES` save fuzz passed, `vera29` save-field probes: no refusal or hang of a repairable save; VQ29-01/05 are forged-save values kept by repair (Medium/Low); boot-fuzz and two-tab not re-run (no save-format change since v0.22) |
| C3 | **met (automation); needs Tommy** | Defend visible, unobscured, status fitting in every room and drill-in on fresh, 3 h and 20 h (`v1gap-walk`); a person finding Crew, Gear, Hire and the Handbook unaided is Tommy's check |
| C4 | **needs Tommy** | Simulator first hour: D2 clears at 105–133 min, inside the guarded 1.2–6 h band (Vera v0.22 §6); whether the D2 champion wall is a quit point is the playtest's call |
| C5 | **met on the simulator** | `LONG_GUARDS=1` v10-balance + pkgA-balance + battle replay 62/62 on 6800d7e (and on the fixed tip, `-004`), including the 8–12 h band |
| C6 | **partly; needs ChatGPT** | Every shipped system has a Handbook page and a first-use memo; 12 pages are lead drafts awaiting ChatGPT item 29; FQ-01: Package A's house-voice Stars / Takeover / Overtime pages stay hidden (wiring, Medium) |
| C7 | **met (automation); needs a device** | Doc 68's 9 moments each have sound, motion and a reduced-motion path (permanent supervisor added in B8); the by-ear check is on a phone |
| C8 | **partly** | 404 shots on fresh/3 h/20 h and fixtures ([contact sheets](audits/2026-12-26-v029-evidence/)): the theme holds; C8-01 High fixed; C8-08 Settings fieldsets unthemed (Medium); basalt ink accents accepted as Package D design pending Tommy's eye; small truncations (Low) |
| C9 | **met (automated)** | `a11y.e2e.mjs` in the full phone e2e (axe 0 serious, focus, Readable text) on both sizes; 0 text under 12 px on every walked screen |
| C10 | **needs a device** | No raid task over 200 ms on the container at 4× (doc 47 §8b); start-up ~300 ms on long saves; the board-lean-at-a-fork watch item; Lighthouse on a mid phone is Tommy's |
| C11 | **needs a device** | `offline.e2e.mjs` passes (service worker, offline reload, raid saved); real Android/iPhone install and `storage.persist()` untested |
| C12 | **needs ChatGPT** | 0 placeholder words on walked screens; stand-ins remain: Town tab icon (`basement-start`), the Site Visit doors (CA-2 to CA-5), two emoji icons, 12 draft Handbook pages, copy round 2 |

## 5a. The v1.0 criteria, re-measured on v0.21.0 (390×844) (history)

Build `986fd0e`, `npx vite build`, preview on port 4845, Chromium (`/opt/pw-browsers/chromium`), DPR 2–3, reduced
motion. The walk is `tests/e2e/v1gap-walk.probe.mjs` (report-only); the simulator run is `tools/sim/v1gap.sim.ts`.

| # | Status | Evidence (one line) |
|---|---|---|
| C1 | **not met** (not re-checked) | The last Rex and Vera passes ran on v0.10.6, and nine releases of new systems have shipped since (B1–B3) |
| C2 | **met at v0.10.8; not re-run** | Golden saves load in the suite; no fresh fuzz or two-tab run on the candidate's new save fields (B4) |
| C3 | **met (automation); needs Tommy** | Defend was on screen and unobscured, with its status fitting, in all 7 rooms and drill-ins (Town, Dungeons, Crew, Tavern, Gear, HQ, Company) on the fresh, 3 h and 20 h saves, and on the Forge and Treasury; HQ departments lower down were not opened by the walk; a person still has to find things unaided (B5) |
| C4 | **not met / needs Tommy** | Simulator (REAL_PLAYER, 4 seeds): first win at 3–4 min, D1 cleared at 29 / 38 / 41 / 52 min, D2 cleared on 0 of 4 seeds by 90 min, D2 raid 3 took up to 7 tries, quiet stretches of 11–16 min in hour one |
| C5 | **met on the simulator** | `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54 passed in 954 s (40 h win ≤ 80%, idle ≤ 1.5× continuous, gold < 10¹² by day 35, finite to D200, the dedicated player). The crew ×2 and buyout probes (`V1R_PROBES`) were last run on v0.10.9; B6 re-runs them |
| C6 | **partly** | The guidance, line-pool and content-gate suites pass (145 tests); the Handbook has no page for six shipped systems, and 20 of its 35 pages are placeholder copy (B7) |
| C7 | **partly** | Hire, merge, chest, collect, card, champion and win/loss have cue plans and reduced-motion paths; no moment for a permanent supervisor; promotion and Case File unverified (B8) |
| C8 | **partly** | A contact sheet of 23 screens (every bar room, the drawers, the raid) is all in the scrapbook theme; un-audited screens and 13 delivered art pieces still unwired (B9–B12) |
| C9 | **met (automated)** | `a11y.e2e.mjs` 12/12 on both phone sizes (axe 0 serious on every room, the drawers, raid, Big Call, fight panel, loss pause; focus; Readable text); 0 text under 12 px on 28 walked screens (41 scans) |
| C10 | **needs a real device** | Not met on this shared container at v0.11.x (frames over 200 ms in Auto-continue). Re-measured on an idle container at 4× (doc 47 §8b): no raid task over 200 ms; start-up on the 3 h and 20 h saves still ~300 ms (B18–B20) |
| C11 | **needs a real device** | PWA and offline e2e exist and pass in the suite; never checked on a real Android or iPhone (B21) |
| C12 | **partly** | 0 placeholder words on 28 walked screens, but drafts sit behind them: 20 Handbook pages, undelivered Competitor Analysis art (CA-2 to CA-5), unwired copy (B13–B17) |

**Board share** (Tommy's "I wish I could see more of it"): the raid board is a fixed 300 px band, **35.5%** of the screen
on the fresh and 3 h saves. Package A's target is 65%; that is the raid redesign in progress.

## 6. Proposed order (waves of at most 4 parallel Claude teams)

Each wave's release takes about 1 h. The machine is shared and loaded (load average 21 on 4 CPUs), and the disk filled to
0 bytes during this audit: the session scratchpad holds 23 GB of old release folders (`rel-*`, `gate`, `redesign`). Builds
and gates run slower than on a quiet machine, so the hours below are padded.

| Wave | Teams (≤ 4) | Waits on | Build | + release | Wall clock |
|---|---|---|---|---|---|
| 0 | Finish and integrate the five in-progress builds (§4); they are five teams today | — | 3–5 h | 1 h | **4–6 h** |
| 1 | B7 Handbook and explainers · B13 wire item 13 copy · B9 + B10 + B11 art wiring · B8 juice checklist | wave 0 merged; brief B14 to ChatGPT at the start | 2–3 h | 1 h | **3–4 h** |
| 2 | B16 CA-2 to CA-5 wiring · B12 full screen audit and fixes · B18 first-screen split · B15 + B17 apply copy rounds 2 and 3 | ChatGPT items 18, 28 and B14 delivered | 3–4 h | 1 h | **4–5 h** |
| 3 (freeze) | B1 Rex pass · B2 Vera pass · B4 save gate · B6 fresh-player rerun (with the C5 probes) | wave 2 released; Tommy's B5, B19, B21 run alongside | 3–4 h | — | **3–4 h** |
| 4 | B3 + B20 fixes from wave 3, Tommy's playtest and the phone (budget, not a guess) | wave 3 findings | 3–5 h | 1 h | **4–6 h** |
| 5 | B22 cut v1.0 | Tommy's acceptance | — | 1 h | **1 h** |

**Total: about 19–26 h of wall-clock work. Call it 24–30 h** once the waits on ChatGPT batches (CA-2 to CA-5 is four
PRs, round 3 isn't queued yet) and Tommy's sessions are counted. **That is 2–4 working days, not 2 hours.** If Tommy's
first-hour playtest finds a quit point (the simulator's D2 wall says it might), add a balance wave of about 4–6 h before
wave 3.

**How Tommy can shorten it:**
- Make the four decisions in §2.
- Play the first hour once wave 0 ships (B5).
- Run the three phone checks (B19, B21, and the diorama fps) on his phone as soon as possible: they gate C10 and C11, and
  nothing else can.
- Say which §3 items he wants in v1.0 anyway. Each one added is a wave-sized cost.
