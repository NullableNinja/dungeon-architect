# 20261222-claude-v07b-divisions-001

- Change ID: 20261222-claude-v07b-divisions-001
- Date/time (timezone): 2026-12-22 23:05 (America/Chicago)
- Actor / role: Claude, engineer (v0.7b Expansion Divisions, parallel worktree)
- Task ID and branch: V05-RAID-BOARD (DEC-038), design 2026-12-23 v0.7 §9; worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: 2155031
- Status: see ledger entry

## Work performed
- New `src/v04/engine/divisions.ts` (rules, tuning, repair) and `divisionsText.ts` (placeholder copy). Fenced (`// v0.7b divisions`) additive edits: types.ts (DIVISION_TILE_IDS; TileId widened, TILE_IDS unchanged), company.ts (division, divisions), dungeon.ts (station strips parked tracks), raid.ts (party, raid fields, heat tick, skipped turns, tile landings, Overtime mod, parcel gems, next division dungeon, no Case Files from divisions), battle.ts (optional BattleMods.overtimeFrom; default unchanged), buyout.ts (HQ-only shares; divisions restart), save.ts (repairDivisions at the end of repair), content05.ts (tileText fallback), art05.tsx (DivisionTileIcon; BoardTileIcon routes division tiles to it).
- Model: `dungeons` = active division's track; others parked in `divisions`; switch refused during a raid.
- Tuning (Claude calls): Postal difficulty offset +1, Kitchen +2 (party at HQ dungeon n + offset; pot and hero gear follow); 2 of each division tile per board, +1 each per 8 tiles over 24, converted from corridors, then spare memos, card shrines, build sites, shrines, campfires (never rooms, traps, vaults, START); parcels 3 (+1 per 3 dungeons, max 6, replays 1), 1 gem per stolen parcel; heat +5 per turn, Overtime at 100; grill 5% scorch plus burn.
- UI: `src/v04/ui/Divisions.tsx` (DivisionSwitcher, ParcelCounter, HeatMeter) and `v07b.css`.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run`: 52 files / 601 tests passed (baseline 50 / 576 at 2155031). New: tests/v07b-divisions.test.ts (19: unlock, switching, raid lock, cross-division posting, stale-post cleanup, board mixes, difficulty, each tile, parcels to gems, heat cap, heat to Overtime, battle mod, division clear, buyout, deterministic autoplay, save round trip, save repair) and tests/v07b-divisions-ui.test.tsx (6, renderToStaticMarkup, no emoji).

## Outstanding decisions / defects / handoff
- Mount points (integrator): `<DivisionSwitcher company act />` at the top of HomeScreen; `<ParcelCounter raid={company.raid} />` and `<HeatMeter raid={company.raid} />` in the RaidView status strip (each renders nothing outside its division). Crew screens should use `divisionPostOf` (postOf sees the active division only). Home dungeon names still come from the HQ theme; prefix with DIVISION_TEXT[activeDivision(c)].name if wanted.
- Not built: Postal "delivery tiles score parcels" (§9 first bullet); division-specific party types; dedicated tile art.
- Known interactions: Director first-clear tenure also accrues from division first clears; chest frontier and auto-equip frontier follow the active track; merged-away monsters linger in parked tracks until the next switch or load (cleaned then); parked supervisors accrue to their cap and are collected after switching back.
- Simulator to check parcel gems (could rival dailies for active players) and the difficulty offsets; three tracks sharing one crew raises staffing pressure (economy package/Temp Agency).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07b-divisions-001 -->`
