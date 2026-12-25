# Board attrition probe

This standalone simulation measures adventurer health and outcomes for two routing policies on the same saved company. Run it from the repository root:

```sh
npx vitest run --config tools/sim/vitest.config.ts
npx tsc --noEmit -p tools/sim/tsconfig.json
```

The runner prints a Markdown table and writes `tools/sim/out/attrition-YYYY-MM-DD.json`. The date is attached to the filename only. A repeat with the same engine and options produces identical JSON bytes. `tools/sim/baselines/e36457f.json` is the frozen default run against `e36457fab3e9d6209e5185d833e4152f7ef10530`.

The defaults simulate `probe-a` through `probe-f` at 1h and 3h. Each age/seed has six paired raids after the frontier is staffed by `arrange`. For a faster targeted run, use comma-separated seed and age lists and a positive integer trial count:

```sh
PROBE_SEEDS=probe-a,probe-b PROBE_HOURS=1 PROBE_RAIDS=2 npx vitest run --config tools/sim/vitest.config.ts
```

- **Nudge** (v0.9 WP-02) plays forks like Landing and also spends Red Tape by `bestNudge` (Auto-path's rule: nudge only when a −1/+1 landing scores strictly better). The table adds the tile share (board damage net of healing plus room damage, over that plus boss damage) and nudges per raid; the last line compares the Dungeon 3 champion (the first Red Tape can touch) with simulator nudges off and smart.
- **Random** uses `turn % options.length` at forks. **Landing** tests each route on a copy, preferring traps, staffed rooms, other tiles, then campfires and vaults. If a roll reaches another fork, the policy looks through it to the landing tile. Tied options keep their offered order. Both policies choose the first memo/build option, the first skill at card shrines where available, and the first offer on other picks.
- Each pair starts from the same arranged company and raid counter. Increasing the counter changes raid RNG. On this base, the game keys an uncleared Headquarters party to company seed, dungeon and raid number, so the party roster itself stays the same across the counter offsets.
- Gate HP uses total original party max HP as the denominator, including downed heroes. Each gate average includes only raids that reached it, with that sample count in parentheses.
- Board damage and healing sum each hero's HP decreases and increases during non-battle transitions. Room damage sums net HP lost by individual heroes in minion-room fights. Both percentages use original party max HP. The aggregate healing ratio divides summed normalized healing by summed normalized damage, with a dash whenever the denominator is zero.
- The WP-15 result uses the median champion-raid attempts from independent dungeon-1 pacing runs stopped on the first clear. A seed that has not won within the 20-hour simulation window is marked incomplete and the median is omitted.
- The WP-01 target line gives comparison thresholds. The measured baseline values are observations. Runs fail if a raid reaches an unhandled stage or exceeds 600 transitions.

# Recruiting-economy study

`recruiting.ts` and `recruiting.sim.ts` back [doc 36](../../docs/36_RECRUITING_ECONOMY.md): Mergers, hire prices and recruiting options. Every option is a simulator policy (`SimPolicy` hooks in `src/v04/engine/simulate.ts`, off by default) or a temporary patch of `PROMOTE` that is restored after each run; no engine default changes. The runner is skipped unless `RECRUIT_STUDY=1`:

```sh
RECRUIT_STUDY=1 npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts
RECRUIT_STUDY=1 RECRUIT_SEEDS=pace-a,pace-b RECRUIT_HOURS=8 RECRUIT_VARIANTS=current,merge-focus RECRUIT_OUT=/tmp/r.json \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts
```

Since v0.8 the engine ships the approved D1 (Merger fee base 150) and D2 (Exit Interview vouchers, 25% per frontier win, hold 3). The doc 36 variants therefore run on `PRE_V08` (fee base 250, `EXIT_INTERVIEW.chance` 0, both patched by `withPatch` and restored), and reproduce their pre-v0.8 results seed for seed; `v08/current`, `v08/balanced` and `v08/merge-focus` run the shipped rules. The before/after in doc 36's v0.8 note:

```sh
RECRUIT_STUDY=1 RECRUIT_SEEDS=pace-a,pace-b,pace-c RECRUIT_VARIANTS=current,v08/current RECRUIT_OUT=/tmp/r-abc.json \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts
```

Defaults: seeds `pace-a` to `pace-f`, 20 h of active play, every variant in `STUDY_VARIANTS` (about 6 minutes per 14 variants on 4 cores; sticky-crew variants are the slow ones). Doc 36 used `pace-a` to `pace-l` in four parallel shards. The runner prints the doc's tables and writes `tools/sim/out/recruiting.json` (gitignored).

## Board shapes (v0.12, docs/53 §7.2)

`boardShapes.ts` plays each board shape on the same frontier companies (`midFrontier`, REAL_PLAYER) with paired raids,
and the whole realistic run with the depth shapes against every board a ring (`BOARD_SHAPES.enabled`, a study switch).
`door` re-runs the run family with other `RUN_DOOR.leadTurns` values. About 2 minutes for paired D4/D8/D13 and 20 h of
pacing on 4 seeds.

```sh
BOARD_STUDY=1 BOARD_PARTS=paired,pacing BOARD_DEPTHS=4,8,13 BOARD_RAIDS=24 BOARD_HOURS=20 \
  npx vitest run --config tools/sim/vitest.config.ts tools/sim/boardShapes.sim.ts
BOARD_STUDY=1 BOARD_PARTS=door BOARD_LEADS=0,2,4 BOARD_DEPTHS=4,8 npx vitest run --config tools/sim/vitest.config.ts tools/sim/boardShapes.sim.ts
```

## The doc 57 Lords (change 20261225-claude-lords-001)

`lords.ts` and `lords.sim.ts`: the raid corpus (every dungeon D2–D14 with the original Directors, on current and old
six-cycle boards; fingerprinted to compare two engines), the golden-save proof, the paired-raid study of each new Lord
seated against the mechanics it borrowed (`BORROWED`, patched into `DIRECTORS` and restored), and the per-dungeon
frontier win rates of the realistic run. Skipped unless `LORDS_STUDY` is set; the modes are listed at the top of
`lords.sim.ts`. 48 seeds × 32 h take about 12 minutes per variant on 4 cores.
