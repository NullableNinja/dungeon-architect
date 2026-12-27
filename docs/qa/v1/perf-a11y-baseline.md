# v1.0 performance and accessibility baseline (v0.31.0)

**Stream:** Q3, performance, accessibility and device (doc 78 §1.4). **Date:** 2026-12-26 UTC. **Build:** `claude/v1-build` at
`3afb784`. That is v0.31.0 plus docs only, built with `npm run build` and served by `npx vite preview`. **Browser:** headless
Chrome for Testing 159 (`/opt/pw-browsers/chromium`). **Machine:** 4-core container with no GPU, idle when each timing ran.

**Phone model:** 390×844 CSS px, touch, `isMobile`, DPR 2 for the probes and DPR 3 for the e2e budget. CPU is throttled 4×
through the DevTools protocol (`Emulation.setCPUThrottlingRate`).

**Saves:** `tests/fixtures/saves/fresh.json` and `20h.json`, the golden saves. **Settings:** Sound off, Auto-continue,
speed 1×, the Diorama board, unless a section says otherwise.

**How to read these numbers.** There is no GPU, and the container is not a phone. Compare builds measured back to back on
the same machine. Never compare these numbers with a phone. A single run varies by ±30% (docs/47 §8b).

**The comparison method (the lead, 2026-12-26; it applies to every perf comparison in v1.0):**
- Run with **Sound off**. In this container, headless Chromium's audio swings the long-task count about 10× from run to
  run with Sound on, on every build (§13).
- **Interleave** the builds (A, B, A, B), served side by side on the same machine.
- Make **at least 3 runs** of each build.
- Compare **rates**: long tasks per 1,000 frames of board, dice, hop and fork. Do not compare raw counts, which depend on
  how much of the window is battle.

**Re-measure** with the commands in §10. The three budget tests in §9 fail the gates on a regression.

---

## 1. Bundle

From `dist/assets` after `npm run build`. Gzip is level 9 and Brotli is the Node default.

| File | Raw | Gzip | Brotli |
|---|---:|---:|---:|
| **Entry JS** `index-*.js` | 1,651,701 | **532,887** | 428,663 |
| **Entry CSS** `index-*.css` | 459,471 | **92,628** | 72,276 |
| All JS (14 chunks) | 2,148,451 | 703,167 | 578,579 |
| All CSS (4 files) | 544,347 | 110,402 | 88,079 |

**Lazy chunks** (JS gzip): SiteVisitScreen 62,541 · visitArt 27,557 · FranchiseEditor 17,439 · CrewScreen 16,564 ·
HandbookDrawer 13,186 · GearScreen 9,785 · CompanyScreen 8,023 · director (the music, doc 77) 5,282 · TavernScreen 3,975 ·
RewardReveal 3,343 · LiaisonWall 1,216 · partners 1,051 · ShowMore 318. The lazy CSS files are SiteVisitScreen (11,244),
CrewScreen (4,164) and FranchiseEditor (2,366).

**Art:** 2,434 image files, 53 MB in `dist/assets`. The service worker precaches 31 shell files and caches the art on use.

**Notes**
- The entry JS is 1.65 MB raw, three times Vite's 500 kB warning. The Town, Dungeons, HQ, raid, battle, results and every
  sheet are in it. It parses in the 217–339 ms longest start-up task (§3). v1.0 adds the kit, the Endless Dungeon, the
  Bestiary, the Store, events and the walkthrough. Each feature behind a switch should arrive as a lazy chunk, as the
  music does, or the entry budget (§9) will fail.
- The entry CSS is 459 KB raw. Every room's CSS loads up front except Crew, Franchise and the Site Visit. The Redesign v2
  rebuild is the moment to split it per room.

## 2. Components rendered per raid step

| Measure | fresh | 20 h | 3 h | `raid-roll` save |
|---|---:|---:|---:|---:|
| Browser, dev build, 90 s of Auto-continue: components per raid-screen commit (median) | **55** | **54** | | |
| Browser: per app-root render (median) | 81 | 67 | | |
| Browser: the whole raid tree (median) | 172 | 280 | | |
| jsdom budget test: per raid-screen commit (median) | | | **53** | **55** |
| jsdom: per engine step, all of its commits (median / p90) | | | 121 / 146 | 118 / 163 |

The browser rows come from `tests/e2e/perf-v1-probe.mjs` with `RENDERS=1`; the jsdom rows from
`tests/perf-budget-renders.test.tsx`. The two methods agree, and both match v0.29's C10 result of about 55 (docs/47 §8b:
183 → 55).

An engine step renders RaidView in 2 to 4 commits, which is why the per-step totals are about twice the per-commit
figure. The most frequent components are Icon, GlyphTag/TileGlyph (the board legend chips), BoardTileIcon, Drawer and
CharacterSprite.

**Does the test catch a regression?** I disabled the Board Stage memo and recomputed the board plane on every render, then
put the code back. Per commit went 55 → 108 and the budget test failed. With only the memo disabled, the count barely moved
(55 → 56), because the plane's `useMemo` still keeps most of the board.

## 3. Time to interactive and frames (4× CPU)

**Load.** Median of 3 runs. "Defend ready" means the red Defend button is painted and enabled.

| | fresh | 20 h |
|---|---:|---:|
| First contentful paint | 184 ms | 160 ms |
| **Defend ready (time to interactive)** | **620 ms** | **744 ms** |
| Longest start-up task | 217 ms | 339 ms |

**Taps.** Median of 3 runs. "Task" is the longest main-thread task in the 1.5 s after the tap; "frame" is the time from
the tap to the frame that shows the result. 0 means no task over 50 ms.

| Tap: task (frame) | fresh | 20 h |
|---|---:|---:|
| Collect all | n/a | 0 (95) |
| **Defend → Incident Report** | 145 (198) | 143 (298) |
| Dungeons, first open | **211** (388) | 0 (15) |
| Crew | 53 (108) | 88 (224) |
| Tavern | 54 (112) | 60 (131) |
| HQ | 0 (9) | 0 (16) |
| Gear | 0 (92) | **188** (201) |
| Company HQ | 0 (87) | 53 (134) |
| Back to the Town | 62 (150) | 99 (203) |

**Raid.** A full raid on Auto-continue at 1×, the Diorama with board kit art. The fresh raid ran to its end in 120 s; the
20 h raid was cut at 300 s, of which the frontier battle took 12,167 frames. Each cell is fps · p95 frame · long tasks ·
longest task.

| Step | fresh | 20 h |
|---|---|---|
| Whole raid | 58 · 16.8 ms · 4 · **154 ms** | 57 · 16.8 ms · 31 · **86 ms** |
| board | 58 · 16.8 · 2 · 78 | 49 · 33.4 · 17 · 79 |
| dice | 57 · 16.8 · 1 · 63 | 54 · 33.3 · 9 · 66 |
| hop | 59 · 16.8 · 0 | 50 · 33.4 · 0 |
| fork | 56 · 33.3 · 0 | 56 · 33.3 · 3 · 68 |
| battle | 59 · 16.7 · 1 · 154 | 60 · 16.8 · 0 |
| intro | n/a | 57 · 16.8 · 2 · 86 |

No raid step had a task over 200 ms.

**At DPR 3**, measured by the e2e budget over 60 s, the longest raid-step task was 94 ms (fresh) and 79 ms (20 h). The
tasks over 200 ms were all **outside** the raid, on the Defend tap and the raid opening: 198 ms (fresh), and 286 and
299 ms (20 h). Finding P-1 is in §8.

## 4. Memory over a 30-minute Auto session (20 h, 4× CPU)

Sampled every 60 s after a forced GC (`tests/perf-probes/q3-probe.mjs memory`). The run was repeated, with the same result.

| min | 0 | 1 | 5 | 10 | 15 | 20 | 25 | 30 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| JS heap used (MB) | 11.5 | 12.8 | 13.3 | 14.1 | 14.1 | 14.5 | 14.6 | 14.7 |
| DOM nodes | 1,019 | 1,028 | 1,038 | 1,153 | 1,134 | 1,036 | 1,036 | 1,036 |
| Event listeners | 730 | 696 | 702 | 712 | 708 | 737 | 737 | 737 |
| Raids finished | 0 | 1 | 1 | 2 | 3 | 3 | 3 | 3 |

**No leak was seen.** DOM nodes and listeners return to their idle values after every raid. The heap grew 3.2 MB over
three raids, about 1 MB a raid (the company's records), and stays flat while idle (+0.045 MB/min over the second half).

**Limit:** the 20 h frontier raids are long (the battle alone is about 290 s at 1×), so three raids filled the first
20 minutes. After that Auto-continue stopped on the Dungeons screen with Defend disabled; the 20 h company asks for a
collect first. The probe does not yet tap that gate, so minutes 20–30 are idle. A longer run on 3 h, or a probe that
collects, is next (§11).

## 5. Main-thread share of the music (doc 77)

20 h save on Auto-continue, Sound and Music on, 4× CPU, 90 s, sampled CPU profile (`q3-probe.mjs music`). The music's lazy
chunk (`director-*.js`: the scheduler, procedural synths and stingers) loaded after the first tap, as designed.

| | Music on | Sound and Music off |
|---|---:|---:|
| Time in the music chunk's JS | **103 ms** | 0 |
| Share of busy main thread | **0.36%** | 0 |
| Share of wall time | 0.11% | 0 |
| Total task time over 90 s | 29.0 s | 26.2 s |

**The music's own JavaScript costs almost nothing.** The biggest items are two minified synth functions (23 ms and 20 ms),
`tick` (14 ms) and `schedule` (9 ms). Total task time rose 2.8 s (+11%), but that comparison turns off all sound effects
too and is two separate sessions at different points of the raid. Most of it is the sound effects, the Web Audio graph
calls and run-to-run variance, not the music. The music's audio thread is off the main thread.

## 6. Reduced-motion coverage

**How it works.** Settings › Motion defaults to the OS setting. It writes `<html data-motion="reduced">` (feel.ts), and
`system.css` §2 cuts every animation and transition to 1 ms: `*, ::before, ::after`, all `!important`. On top of that, 47 CSS files carry
their own `prefers-reduced-motion` or `data-motion` rules, and the JS motion (board camera, juice, battle scene) checks
`reducedMotion()`.

**Measured** with `q3-probe.mjs motion` on fresh and 20 h, in the Town, Dungeons, Crew, Gear, HQ, Company and 30 s of a
raid. It counted CSS and Web animations still running for more than 50 ms, and elements whose transform, opacity or sprite
frame changed on 6 or more of 45 frames.

| | Reduced | Full motion (control) |
|---|---|---|
| Animations running > 50 ms | **0 everywhere** | 1–20 per screen: the ember band, odometers, breathing staff, the battle |
| Continuous JS motion | **0 everywhere** | 1–10 movers per screen in the battle: fighters, breathing, floats, shots, the event timer |
| One-off jumps (a step moves the camera or swaps a pose) | 10–17 per raid sample | similar |

**Coverage is complete for every screen sampled.** The Hire room was not reached because the probe's route is stale (the
Tavern opens from Crew now).

## 7. Text contrast and tap targets

**Tap targets.** `q3-probe.mjs targets` checked every visible control (buttons, links, ARIA widgets, inputs) on the Town,
Dungeons, Crew, Gear, HQ, Company and the raid board, fresh and 20 h: **0 controls under 44 px**, from 18 to 90 controls a
screen. The smallest are the HUD rank, Menu and Close buttons at exactly 44×44.

**Axe.** WCAG 2.2 A/AA rules, run by `tests/e2e/a11y-probe.mjs`, found none on Dungeons, Crew or Gear. The gate
`a11y.e2e.mjs` already fails on any serious or critical rule.

**Contrast** (a11y-probe's `lowContrast`, text on solid colour):

| Where | Text | Ratio | Owner |
|---|---|---|---|
| Dungeons (fresh) | "Projects / D6 clear", the locked Projects chip: white on #8b7d96 | 3.84 and 3.16 | S2 |
| Raid board (20 h) | "Priority" stamp, #d25232 on #fffef9 | 4.17 | S2 |
| Crew (fresh 6, 20 h 60) | `.ds-sr` text | 2.5–2.8 | none: false positives, visually hidden screen-reader text |

The locked chip shows a locked state but does not mark it `aria-disabled`, so it is not exempt.

## 8. Findings for the owners

| Id | Finding | Severity | Owner |
|---|---|---|---|
| **P-1** | The Defend tap on 20 h runs a 286–299 ms main-thread task at DPR 3 (143 ms at DPR 2) and takes 298 ms to the frame. It is the slowest thing a player does every raid. | medium | S2 (RaidView mount), lead (V04App) |
| **P-2** | The first open of Dungeons on fresh is a 211 ms task (388 ms to the frame); Gear on 20 h is 188 ms. | low | S2, S4 |
| **P-3** | The entry JS is 1.65 MB raw (533 KB gzip). New v1.0 features must arrive lazy (§1). | watch | every feature stream |
| **A-1** | The locked Projects chip's text is 3.84:1 and 3.16:1. | low | S2 |
| **A-2** | The "Priority" stamp is 4.17:1. | low | S2 |
| **T-1** | `tests/e2e/a11y-probe.mjs` stops at its "Hire" room: there is no Hire tab in the bar now. | low | Q1 |

## 9. Budget tests (fail on regression)

| Test | Budget | v0.31.0 |
|---|---|---|
| `tests/perf-budget-bundle.test.ts`: builds in memory, real config plugins minus the service worker | entry JS ≤ 575,000 B gzip · entry CSS ≤ 108,000 · all JS ≤ 800,000 · all CSS ≤ 128,000 · largest lazy chunk ≤ 80,000; the music, Crew, Gear, Company, Tavern, Site Visit, Handbook and Franchise modules stay out of the entry | v0.31.0: 532,885 · 92,628 · 703,182 · 110,402 · 62,542. **v0.32.0:** 537,623 · **100,799** · 707,712 · 118,875 · 62,488. All lazy at both |
| `tests/perf-budget-renders.test.tsx`: RaidView through 33–40 engine steps on `raid-roll` and `3h` | per raid-screen commit ≤ 70 (median) · per engine step ≤ 160 median and ≤ 200 p90 · one commit ≤ 35% of the screen | v0.31.0: 55/53 · 118/121 and 163/146 · 28%/30%. v0.32.0: 53/51 · 114/117 and 157/140 |
| `tests/e2e/perf-budget.e2e.mjs`: phone smoke, 4× CPU, full motion, 60 s of Auto-continue from fresh and 20 h | no main-thread task over 200 ms that begins in a raid step | 94 ms / 79 ms longest |

**On raising a budget.** Do it only on purpose, in the commit that explains why, and update this table.

**The CSS budgets were raised once, on purpose.** v0.32.0, with the first Redesign v2 rooms and the kit's `v2-*.css`,
took the entry CSS from 92.6 to 100.8 KB gzip (+8.8%). The CSS budgets are now v0.32.0 plus about 7%. The remaining rooms
must replace their old rules, not add new ones beside them.

**The lead re-ruled the totals (2026-12-26).**
- The entry budgets are what matter for first load, and they stay put. `claude/v1-demo` 13a09a68 measures entry JS
  567,929 against 575,000, and entry CSS 106,385 against 108,000.
- The all-JS and all-CSS totals count every lazy chunk, and they grow with each feature by design. From v1-demo's
  879,461 and 141,913, they are now **all JS ≤ 950,000** and **all CSS ≤ 156,000**, about 10% headroom.
- Entry CSS has only 1.5% headroom left.

**The lead split the JS total (2026-12-27, K1 k1-055): the budget is what a player can download.**
- **`liveJs` ≤ 950,000** counts every chunk the live build can load: the entry and every lazy chunk, except chunks made only
  of code behind a switch that is off live (`PREVIEW_ONLY` in the test maps each switch to its paths). A preview-only
  chunk that a counted chunk imports statically still counts, because it downloads with it. A switch that goes live
  brings its chunks back into the count.
- **`allJs` ≤ 1,100,000** is a second ceiling on everything, preview chunks included, so preview code can't grow unchecked.
- The live and preview bundles stay one build; the live build does not fold the switches.
- After K1's total-size pass (k1-054): `liveJs` 816,930 · `allJs` 922,676 · 59 chunks, 13 of them preview-only (Bestiary,
  StoryBeat, EventsHub, lazyCore, SeasonRoom, SeasonPreviewLink, register, EndlessScreen, IntroLayer, names2, SideGauge,
  leapfrogGo, leapfrogView).

The JS budget has about 8% headroom. The render budget is the C10 level plus about 25%; the
regression it guards against roughly doubles it.

## 10. How to re-measure

```sh
npm ci && npm run build && npx vite preview --port 4865 --strictPort                  # terminal 1
cd tests/e2e && npm ci
PW_CHROMIUM=/opt/pw-browsers/chromium RUNS=3 RAID_S=300 node perf-v1-probe.mjs http://localhost:4865/ fresh 20h   # §3
npx vite --port 4866 --strictPort                                                        # §2, dev build
PW_CHROMIUM=/opt/pw-browsers/chromium RENDERS=1 RAID_S=90 ONLY=raid node perf-v1-probe.mjs http://localhost:4866/ fresh 20h
cd ../..
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/q3-probe.mjs http://localhost:4865/ memory 20h        # §4
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/q3-probe.mjs http://localhost:4865/ music 20h         # §5
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/q3-probe.mjs http://localhost:4865/ motion fresh 20h  # §6
PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/q3-probe.mjs http://localhost:4865/ targets fresh 20h # §7
npx vitest run tests/perf-budget-bundle.test.ts tests/perf-budget-renders.test.tsx                                 # §9
cd tests/e2e && npx playwright test perf-budget --trace off                                                        # §9
```

In this container Playwright's own browser download is missing, so the phone smoke needs a local, uncommitted config with
`launchOptions.executablePath: '/opt/pw-browsers/chromium'`, as earlier work logs did.

## 11. Next

- Re-measure each room as it lands in `claude/v1-ui` and `claude/v1-build`. The Redesign v2 prototype audit went to the
  orchestrator, see [rv2-prototype-audit.md](rv2-prototype-audit.md).
- Make the memory probe tap through the collect gate, and run 30 minutes on 3 h and 20 h.
- A low-end Android profile (6× CPU, Slow 4G) at the native-packaging gate.

## 12. Re-measure: v0.32.0 (`8242518`, the first Redesign v2 rooms)

Same machine and method as §3, measured right after the v0.31.0 runs. Medians of 3 runs, at 4× CPU.

| | fresh: v0.31.0 → v0.32.0 | 20 h: v0.31.0 → v0.32.0 |
|---|---|---|
| First contentful paint | 184 → 172 ms | 160 → 196 ms |
| **Defend ready** | 620 → 620 ms | **744 → 917 ms (+23%)** |
| Longest start-up task | 217 → 305 ms | 339 → 409 ms |
| **Defend tap: task (frame)** | 145 (198) → 144 (197) | **143 (298) → 214 (407)**, runs 206, 245, 214 |
| Dungeons, first open | 211 → 172 | 0 → 0 |
| Crew | 53 → 0 | 88 → 104 |
| Gear | 0 → 0 | 188 → 115 |
| Company HQ | 0 → 0 | 53 → 74 |
| Back to the Town | 62 → 0 | 99 → 123 |
| Raid: long tasks · longest | 4 · 154 → 10 · **235 ms** (one battle task) | **31 · 86 → 61 · 132 ms** |
| Raid board step: fps · p95 frame | 58 · 16.8 → 56 · 33.2 | **49 · 33.4 → 45 · 49.9** |

**The e2e budget passes on v0.32.0**, twice, at DPR 3. The longest raid-step task was 86 and 75 ms (fresh) and 86 and
68 ms (20 h). The 20 h Defend tap's task before the raid opens rose to **240–400 ms**.

**Regressions, for the owners**
- **R-1, S2 (raid HUD) and K1 (shell).** On 20 h, the Defend tap and the raid board are slower: Defend task +50%, board
  long tasks ×2, board p95 frame 33 → 50 ms. The raid HUD (`raidHud.css`, new) and the v2 shell are the changed code on
  that path. Profile the 20 h Defend tap and board.
- **R-2, K1 and S7.** Defend ready on 20 h is +170 ms and the longest start-up task +70 ms. The v2 kit CSS is in the entry
  (+8.2 KB gzip, §9), and the Town A4 loads first.
- **R-3, S2.** A single 235 ms battle task in the fresh raid, in one run only. The e2e budget's 60 s window from fresh
  ends before the battle, so it would not catch this. Watch it.
- **Better:** first opens of Crew, Gear (20 h) and Dungeons (fresh).

## 13. Bisect: is there a raid regression from v0.30.0 to v0.31.0? (E7's 37 long tasks)

**Question.** E7 saw 37 long tasks, the longest 205 ms, in a raid on `3afb784` with Music off, against 7–11 on v0.30. Did
v0.31.0 make raids slower?

**Method.** Four builds, served side by side, ran the same 4× CPU raid profile (perf-v1-probe.mjs, `ONLY=raid`,
`RAID_S=200`), with runs interleaved:
- v0.30.0 `7e901f9`;
- the hotfix merge `85790d1b`;
- the music merge `c05a0b09`;
- v0.31.0 `b968a8d`.

Raw counts depend on how much of the 200 s window is battle, so the rate below is long tasks per 1,000 frames of board,
dice, hop and fork.

| 20 h raid | v0.30.0 | hotfix | music | v0.31.0 |
|---|---|---|---|---|
| Sound off | 3.9, 4.6 | | | 3.5, 3.9 |
| Sound on, Music off (batch 1) | 2.6, 11.1 | | | 5.3, 34.0 (lean) |
| Sound on, Music off (batch 2) | 19.1, 23.9 (lean) | 26.3, 7.1 | 18.4 | 21.3 (lean) |

Fresh, by raw count, was the same on every build: 3–6 long tasks, longest 137–187 ms, nothing over 200 ms.

**Result: no regression from v0.30.0 to v0.31.0.**
- With Sound off, v0.30.0 and v0.31.0 match: 3.5–4.6 per 1,000 frames.
- With Sound on, *every* build swings from 2.6 to 34 per 1,000, v0.30.0 included.
- A CPU profile of 120 s on the 20 h raid (dev build, `q3-probe.mjs profile`) has the same files and the same totals with
  Sound on and off: 44.6 s against 44.0 s busy. `sound.ts` and the audio code are under 1%.
- The swing is in native work (`(program)`, 63–64%). That is most likely headless Chromium's audio service in this
  container, not game code.

E7's 37 (Sound on) against 7–11 is consistent with this spread, and with a different save or window.

**Proposal: change the method, not the code.**
- Compare builds with Sound off, or with the same Sound setting on both builds.
- Interleave the builds, run at least 3 times, and compare rates per 1,000 frames of board steps, not raw counts.
- The perf budget and every Q3 probe default to Sound off.

**Optional, low value:** since v0.31, `music/index.ts` `noteGesture` creates the AudioContext on the first tap even with
Music off. Before that, the first sound effect created it. Nothing in this data shows a cost.

## 14. The 20 h raid over 200 ms: the whole-raid odds read (H1 h1-016)

`claude/v1-build` `ef1c1323`, `tests/e2e/perf-budget.e2e.mjs -g "20h"`, phone project, run alone, Sound off, 3 runs per
side, the sides taking turns.

| | Longest raid-step task | Result |
|---|---|---|
| As is | 189, 210, 206 ms | **fails 2 of 3** |
| The same tree, `nextRaidOdds` and `raidOddsLive` returning null | 128, 119, 149 ms | passes 3 of 3 |

Tasks of 143–210 ms appear only with the odds read, at the same moments in every run: intro (about 4.9 s), dice
(10.5 s), board (53 s), dice (54 s) and hop (63.5 s). Each is a `raidOddsLive` call from `ui/raid/odds.ts` (`withLiveOdds`
via `nextGateRead`).

**Cost.** In Node, unthrottled, on 20 h (D13):
- `raidOddsLive` is 38–46 ms for each new raid state (4 scratch raids); `nextRaidOdds` is 60 ms.
- At 4× CPU that is about 150–240 ms a read.
- The live cache is keyed on the `RaidState` object, so every step that reads the gate simulates again.

**Not the odds:** the "outcome" task at raid start (229–273 ms) and the "outside" tasks are the same with or without it.
That is P-1.

**Proposed fixes** (sent to I1 for S2 and H1):
1. Read the odds after paint, one scratch raid per task, and show the last band until the new one arrives.
2. Key the live cache on raid seed, boss gates done and party HP, so it runs once per gate.
3. Use fewer sims for the HUD, or stop each scratch raid at the next gate.

`advice.ts` (around line 329) reads the odds for each candidate fix, up to 7 reads. That is about 420 ms unthrottled on
20 h. It needs fix 1 too.

## 15. The long-task gate is now median-of-3 (the lead's ruling) and the 20 h result is real

**Measured** on `claude/v1-q3` (contains `claude/v1-build` 01cb9284). Single runs (`PERF_BUDGET_RUNS=1`,
`--repeat-each=5 --workers=1`), Sound off, 4× CPU, a 45 s window.

| Longest raid-step task | Runs (ms) | Median | Max |
|---|---|---|---|
| fresh, phone | 96, 88, 83, 89, 121 | **89** | 121 |
| 20 h, phone | 188, 184, 191, 204, 233 | **191** | 233 |
| fresh, small | 100, 106 (2 runs*) | **103** | 106 |
| 20 h, small | 211, 255 (2 runs*) | **233** | 255 |

\* The other three small runs did not start: I moved the local Playwright config away mid-run. They were not test
failures. The two earlier 3-run passes on phone 20 h gave 222 and 203 ms.

**Reading the numbers.**
- Fresh is far under the budget.
- 20 h sits **on** the line in a narrow band (184–233). It is not noisy spikes.
- Its tasks over 150 ms are at the same moments every run: intro at about 4.9 s (203–222 ms) and dice at about 10.6 s
  (173 ms). These are the whole-raid odds read (§14, H1 h1-016 through S2's `ui/raid/odds.ts`), and they are not fixed on
  `claude/v1-build` yet.

**The gate (`tests/e2e/perf-budget.e2e.mjs`, change 20261226-claude-v1-q3-009).**
- Each test makes 3 runs, each in a fresh browser context, of 45 s each.
- It fails when the **median** of the 3 runs' longest raid-step task is over **200 ms**, or when **any** run is over
  **300 ms**.
- Each run's task list goes into the report as an annotation.
- Container noise no longer fails it alone. The 20 h test will still fail when its median goes over 200, which is right
  until the odds read moves off the render.

**Real long tasks over 150 ms, with owners:**
- **intro and dice, 20 h** (173–222 ms): the odds read. Owners H1 (`engine/odds.ts`) and S2 (`ui/raid/odds.ts`). The fixes
  are in §14.
- **"outcome" at raid start, 20 h** (241–283 ms, not gated: before the raid step): S2 is cutting it (P-1).
- **"outside" Defend tap, 20 h** (151–175 ms, not gated): S2 and the lead (P-1).

