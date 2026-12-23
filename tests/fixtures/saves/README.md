# Golden company saves

These synthetic fixtures are raw version 2 `encodeSave` strings for the localStorage key `dungeon-architect:v04:company`. The generator ran against `e36457fab3e9d6209e5185d833e4152f7ef10530` using seed `golden-a`. All files in the table share that base and seed.

| Fixture | Bytes | Provenance |
|---|---:|---|
| `fresh.json` | 2,661 | `newCompany('golden-a')` at simulated time zero |
| `0.5h.json` | 9,018 | `simulatePacing('golden-a', 0.5)` |
| `1h.json` | 10,702 | `simulatePacing('golden-a', 1)` |
| `3h.json` | 22,883 | `simulatePacing('golden-a', 3)` |
| `8h.json` | 33,934 | `simulatePacing('golden-a', 8)` |
| `20h.json` | 54,312 | `simulatePacing('golden-a', 20)` |
| `raid-roll.json` | 10,217 | Half-hour frontier dungeon 2, raid seed suffix 6, turn 0 |
| `raid-fork.json` | 10,422 | Same raid paused at first fork, turn 1 |
| `raid-battle.json` | 12,373 | Same raid paused with a battle result, turn 1 |
| `raid-pick.json` | 11,054 | Same raid paused for an offer, turn 3 |
| `raid-build.json` | 11,594 | Same raid paused at a build tile, turn 7 |
| `raid-memo.json` | 25,638 | Three-hour frontier dungeon 3, raid seed suffix 38, turn 4 |
| `state-outcome.json` | 9,199 | Half-hour company played through a frontier raid and left the outcome waiting |
| `state-item-audit.json` | 9,192 | Half-hour company opened an audit for item `i:4` with its default audit crew |
| `state-temps.json` | 2,757 | Fresh company hired temps for dungeon 1 through the Temp Agency |
| `state-director.json` | 9,040 | Half-hour company seated its joined Basement Director in dungeon 2 |
| `state-buyout.json` | 34,222 | Twenty-hour company completed an Investor Buyout |
| `state-division.json` | 37,157 | Bought-out company switched to Postal, staffed dungeon 1 and started a raid |

**Never regenerate or edit an existing golden file.** Fix incompatible saves in the repair or migration path. To cover a new state, add a new fixture with its own source revision, seed and reproduction notes. The generator preserves existing files. It searches the recorded checkpoints for raid stages and can report a state it could not reach. This corpus reached every current raid stage, the audit and the Division raid.

```sh
npx vitest run --config tools/saves/vitest.config.ts
npx vitest run tests/save-corpus.test.ts
```

Run both commands from the repository root. The second command checks that every fixture loads, preserves its recorded state, round-trips, respects post capacity and completes a raid through the public simulation APIs. The fixture files can also seed the phone smoke tests.
