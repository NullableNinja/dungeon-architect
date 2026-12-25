# Soak bots

Two bots that play the game for a long time and write down what broke: crashes, stuck screens, save loss and broken numbers. They report; they never change a game rule. The lead assigns the fixes.

| Layer | File | What it does |
|---|---|---|
| Engine | `tools/soak/engineSoak.ts`, entry `tests/soak/engineSoak.test.ts` (skipped unless `SOAK=1`), launcher `tools/soak/engine.mjs` | Plays companies for simulated days through the engine's own actions, each wrapped like the app's `act` (staff banking, interim stamp, presence, Board Meeting tick), under seven player policies, from fresh companies and from every golden save. Checks the whole state at checkpoints and round-trips the save. |
| Browser | `tests/soak/browserSoak.mjs` | Builds the game, serves it with Vite Preview on port 4803 and taps around a 390×844 touch phone in headless Chromium with Auto-continue at 4×, loading golden saves one episode at a time. |
| Report | `tools/soak/report.mjs` | Merges both outputs into `docs/audits/soak/<date>-<sha>.md`, with findings ranked by severity and a repro for each. It copies the repro files and screenshots it cites into `docs/audits/soak/<date>-<sha>/`. |

## Run

From the repository root. The browser bot needs the e2e package (`cd tests/e2e && npm ci`) and uses `/opt/pw-browsers/chromium`.

```sh
npm run soak:engine     # 3–4 parallel shards; defaults: 7 policies × 4 seeds × 60 days + golden saves × 4 policies × 7 days
npm run soak:browser    # build, serve on 4803, 20 minutes
npm run soak:report     # → docs/audits/soak/<date>-<sha>.md
npm run soak            # all three, in order
```

The run behind the committed report used these settings (about 40 minutes for the engine on 3 shards, while the browser bot ran alongside):

```sh
SOAK_SHARDS=3 SOAK_DAYS=60 SOAK_SAVE_DAYS=3 SOAK_RUN_BUDGET_S=200 npm run soak:engine
SOAK_MINUTES=30 npm run soak:browser
npm run soak:report
```

### Another branch or worktree

Every script takes `APP_DIR` (the tree to test; default the current directory). The browser bot also takes `PORT` (default 4803; 4173 is refused because the e2e suite owns it) or `URL` with `SOAK_SKIP_BUILD=1 SOAK_SKIP_SERVE=1` for a server that is already running. Output goes to `$APP_DIR/tools/soak/out/` (gitignored) unless `SOAK_OUT` says otherwise.

```sh
APP_DIR=../other-worktree npm run soak:engine     # the engine and fixtures of that tree; it needs its own npm ci
APP_DIR=../other-worktree PORT=4810 SOAK_MINUTES=120 npm run soak:browser
APP_DIR=../other-worktree npm run soak:report
```

The engine bot runs inside `APP_DIR`, so that tree must contain `tools/soak/` and `tests/soak/`. For a branch from before these files existed, copy the two folders in, or check out the branch in a worktree and merge this commit.

### Engine settings

| Variable | Default | Meaning |
|---|---|---|
| `SOAK_POLICIES` | all seven | Comma list of `idle, casual, real, dedicated, buyall, random, chaos` |
| `SOAK_SEEDS` | `soak-a,soak-b,soak-c,soak-d` | Fresh companies (`newPlayerCompany`, as the app makes them) |
| `SOAK_DAYS` | 60 | Simulated real days per fresh run |
| `SOAK_SAVES` | every `tests/fixtures/saves/*.json` | Comma list, or `none` |
| `SOAK_SAVE_POLICIES` | `idle,buyall,random,chaos` | Policies that also start from every golden save |
| `SOAK_SAVE_DAYS` | 7 | Days per golden-save run |
| `SOAK_ROUNDTRIP_EVERY` | 25 | Save → load → compare every K checkpoints (also at every app open and at the end) |
| `SOAK_RUN_BUDGET_S` | 240 | Wall-clock cap per run; a capped run is marked "(cap)" with the days it reached |
| `SOAK_RECOMMEND_P` | 0.3 | Share of Auto-continue fights that re-simulate every stance first (`applyRecommendedStance`: 15 scratch battles a fight, so it is sampled) |
| `SOAK_STRICT` | off | `1`: full invariants after every action (slow), so the repro names the exact tap |
| `SOAK_SHARD` / `SOAK_SHARDS` | — / CPUs (max 4) | Matrix slice for one process / number of processes the launcher starts |
| `SOAK_ONLY` | — | `policy\|start` entries separated by `;`, e.g. `chaos\|save:state-division.json` or `real\|fresh:soak-b` |

**Policies.** `idle`: 4 × 3 minutes a day: Collect All, the Daily Briefing, then Defend under Auto-continue; buys nothing by hand. `casual`: the docs/44 idle schedule (3 × 20 minutes a day) with the simulator's realistic player (`REAL_PLAYER` `spend`) between Auto-continue raids. `real`: 4 hours a day, `REAL_PLAYER` with smart forks and nudges, Remodel and greedy Board Meeting directives. `dedicated`: 4 hours a day, dedicated crews in every dungeon plus the Temp Agency. `buyall`: 2 × 1 hour a day, every purchase the UI offers until nothing is affordable, then a raid. `random`: 2 × 1 hour a day, random taps from the UI action menu (unlocked departments only) and raids with random choices. `chaos`: 6 × 10 minutes a day, random taps plus buyouts, division switches, Remodel plans, Item Audits, Site Visits, reloads and abandons mid-raid, and the device clock set back up to 2 hours or jumped ahead up to 3 days.

**Invariants.** After every action: currencies finite and non-negative, gem dust a fraction, vouchers 0–3, gold under 10^12 by real day 35 (the docs/44 guard in `tests/v10-balance.test.ts`), gold, souls and bones under 2^53. At checkpoints (raid end, session end, after structural moves): everything in `tests/audit-probes/rex-helpers.ts` (capacity, double posts, ghosts, duplicate items, worn-missing and worn-twice gear, non-finite numbers anywhere), duplicate monster uids, `nextUid` above every uid, unknown gear defs, monster types, item levels and rarities, gear in the wrong slot, levels, XP, rank, attributes and soul levels within their caps, Director chairs (a known Director, one chair across every division), the audit's item and crew, the raid's dungeon, temps and stances on real posts, timers (`lastClaim`, `lastActive`, Board Meeting and Travel Voucher clocks within one interval, directive raids left), and progress never going backwards (raids won, clears, track length and counters within a buyout epoch; lifetime stats and milestones always). Liveness: a raid must finish within 600 taps, a Site Visit within 20,000 Auto steps. Every action: a thrown `TypeError` or other non-`Error` is a crash, an action that takes over 2 s on the engine is slow, and every 97th action is checked for mutating the state it was given. A rule refusal (a plain `Error`, the toast) is counted, and is a finding only where the bot offered the tap as available.

**Repro.** Each distinct finding (deduplicated by kind and message with numbers and uids abstracted) writes `tools/soak/out/repro/<id>.json`: kind, severity, run, policy, seed, step, simulated day, the action, the last 40 actions, `rerun` (the exact command; the bot is deterministic per run id), `lastGoodSave` (the last save that round-tripped), `saveNow`, and for crashes and `SOAK_STRICT` invariant failures `stateBefore` (the state the failing tap was given: `decodeSave(stateBefore)` then the action reproduces it in one call).

### Browser settings

| Variable | Default | Meaning |
|---|---|---|
| `SOAK_MINUTES` | 20 | Total duration (hours are fine) |
| `SOAK_EPISODE_MIN` | 4 | Minutes per episode; each episode is a fresh phone with the next save |
| `SOAK_SAVES` | `fresh` then every fixture, shuffled | Comma list; `fresh` is a brand-new company |
| `SOAK_SEED` | `browser-soak` | Seeds the tap choices |
| `PORT`, `URL`, `APP_DIR`, `SOAK_SKIP_BUILD`, `SOAK_SKIP_SERVE`, `SOAK_OUT` | | See above |

**Moves**, chosen at random each 0.25–1 s: a random reachable control (anything that wipes, replaces, exports or sells the company, renames, or leaves a raid is never tapped), the bar rooms, an HQ directory row, the named departments (Hire, Mergers, the Forge, the Treasury, Competitor Analysis when its row is open), closing the top sheet, Defend, watching Auto-continue play, a reload (more often mid-raid), and going offline for about 15 s (sometimes reloading offline) and back.

**Detects**, each with a screenshot: page and console errors (console errors while offline are logged separately, low), a tab crash, two or more stacked overlays that Escape and Close cannot clear within 8 s, no reachable control for 20 s (then it recovers: close, or reload), sideways document scroll at 390 px, the fallback "That didn’t work" toast, a raid under Auto-continue that does not move for 90 s, a reload that loses the save or data (monsters, raids, dungeons or lifetime stats drop without a buyout), a save that shrinks over 10% across a reload, a raid in progress that disappears on a reload, and heap growth over 40 MB in one episode (after `gc()`, `performance.memory`, still rising at the end). **Warnings and counts** (not findings): text under 12 px and controls under 44 px, once per new screen; long tasks over 200 ms; toasts seen; every screen visited.

It reuses `tests/audit-probes/rex-pw/lib.cjs` (`launch` with `executablePath: '/opt/pw-browsers/chromium'`, precise memory and `--expose-gc`; `seed`) and `tests/e2e/session.mjs` (`dismissAway`, `dismissTip`, `barItem`, `defendButton`). It uses the Playwright library directly, not the test runner, so there is no trace (the equivalent of `--trace off`), and it is not part of `npx playwright test` (its name does not match `*.e2e.mjs`).

## Known limits

- The engine bot plays engine calls, not React. A crash that only a component can produce is the browser bot's job.
- Play seconds per tap are estimates (roll 2.5 s, fight 8 s, choice 4 s, other taps 2 s), so gold per day is indicative, not a pacing measurement.
- `casual`, `real` and `dedicated` call the simulator's `spend()` as a single tap. A refusal inside it does not say which call refused. The bot hides an Interim Supervisor from `spend()`, which refuses a new player's company until the supervisor is made permanent; it reports that once per run as a simulator finding.
- The round trip compares canonical JSON with sorted keys. A loader that drops a zero or an empty object is "roundtrip-drift" (low). A monster look that load re-picks is "roundtrip-look" (low). A dungeon that the v0.13 reshape-on-load migration reshapes is "roundtrip-migration" (info). The migration waits while that dungeon is being raided, so an old save shows it once, on the first load after that raid. Anything else is "roundtrip" (high).
- The browser bot shares a 4-core container with the engine bot, so its long-task and heap numbers are noisy and only counted.
