# 20261226-claude-redesign-l2-002

- Change ID: 20261226-claude-redesign-l2-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2 prototype data; `claude/redesign-v2-lane2`
- Base commit / target branch: 20261226-claude-redesign-l2-001 on the same branch
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/tools/`, `docs/proposals/redesign-v2/lane2/shared/`
- Status: data ready; prototypes wait for the kit

## Work performed
- `tools/lane2.data.ts` (vitest, imports the v0.30.0 engine read-only) writes `shared/lane2-data.js`: fresh, 3h, 20h, state-temps and 20h-306 (20h after the engine's own `staffEveryDesk`). Per monster: power, stats, gear, post, copies, the file's merge verdict; per dungeon: desks, posts and occupants, temps, temp salary; the Tavern's candidates and prices, the ×1/×10/Max plans, Staff every desk, and the auto-merge ledger.
- Real art: 201 monster looks (idle half of each strip, 128 px) and 36 gear icons (96 px) copied from `src/v04/art/v05/`.

## Evidence & reproducible steps
- `npx vitest run --config docs/proposals/redesign-v2/lane2/tools/vitest.config.ts`: 1 passed; "looks 200 gear 36".
- Cross-checks against the live screens (AUDIT.md): 3h Staff every desk 836 gold for 11 posted + 11 hired; a common hire 76; auto-merge power 9,920 → 6,031 (−39%); 20h Staff every desk 350,326 gold for 276.
- New finding: on 20h-306 the auto-merge ledger runs 104 Mergers, power 2.01M → 0.95M, fees 467K gold.
- Gold is set to what the v0.30.0 screens show after the away sheet's Collect all (3h 7,834; 20h 911.9K); everything else is the engine's.

## Outstanding decisions / defects / handoff
- None new. Prototypes follow once `claude/redesign-v2` publishes the kit.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-002 -->`
