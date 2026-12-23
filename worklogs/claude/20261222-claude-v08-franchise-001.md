# 20261222-claude-v08-franchise-001

- Change ID: 20261222-claude-v08-franchise-001
- Date/time (timezone): 2026-12-22 23:40 (America/Chicago)
- Actor / role: Claude, engineer (v0.8 Franchise Builder foundation, parallel worktree)
- Task ID and branch: V05-RAID-BOARD (DEC-038) follow-on; v0.8 proposal 2026-12-23; worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: b41e869
- Status: see ledger entry

## Work performed
- New `src/v04/engine/franchise.ts`:
  - layout record, permits allowance and gold overflow, components;
  - `swapTiles`, `placeTile`, `buyComponent`, `removeTile`, `fitOut`, `resetLayout`;
  - `validateLayout(d, layout?)`, `synergiesOf`, and raid hooks;
  - layout codes: `exportLayout`, `importLayout`, `planLayout`, `applyLayout`;
  - `repairFranchise`.
- New `franchiseText.ts`: placeholder copy for the three special rooms.
- Fenced `// v0.8 franchise` additive edits:
  - types.ts: FRANCHISE_TILE_IDS; TileId widened; TILE_IDS unchanged.
  - dungeon.ts: BoardTile `paid`/`fit`; DungeonState `franchise`; supervisor income × synergyIncomeMult.
  - raid.ts: Rested Staff in fight(), Warm Shift after battles, special-room landings, Chain Reaction / Forge-heated trap multiplier and log text, Rigged Shrine, Foundry Floor, Research Library, Security Detail theft, franchise fee (0 by default) with an optional `RaidOutcome.franchiseFee`.
  - save.ts: repairFranchise on active and parked tracks.
  - content05.ts: tileText fallback.
  - art05.tsx: FranchiseTileIcon, and BoardTileIcon routes to it.
  - FloorPlan.tsx: optional `edit` prop with selection, glow, synergy lines and problem marks. No behaviour change without it.
- New UI: `src/v04/ui/FranchiseEditor.tsx` (full-screen editor) and `v08.css` (Corporate Hell tokens, CSS icons, 44 px targets).
- Design doc: docs/superpowers/specs/2026-12-23-v08-franchise-builder-design.md (calls F1–F18, synergy table, pacing table).

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 55 files / 669 tests passed (baseline 54 / 625 at b41e869).
  - New: tests/v08-franchise.test.ts (35) and tests/v08-franchise-ui.test.tsx (10).
  - With default workers on this shared host (load average about 20 on 4 cores), two old v0.3 tests (board.test.ts, quarter.test.ts) hit the 5 s timeout. They pass alone and with 2 workers, and they do not import v04 code.
- Pacing: `simulatePacing` seeds pace-a and pace-b, 8 h, before and after.
  - The first hour is unchanged.
  - D3–D5 clears come 3–10% sooner (pace-a D5 7.25 → 6.54 h; pace-b 6.25 → 5.75 h).
  - The cause is synergies already present on generated boards (1.9 per board average over 1,000 boards).
  - tests/v05-economy.test.ts passes.
- Browser check at 375×812 with a throwaway Vite page (not committed): the plan renders whole; tap-swap, remove and buy (Records Room) work; no horizontal overflow; every editor button and input is at least 44 px.

## Outstanding decisions / defects / handoff
- Mount (integrator): in HomeScreen, add a "Remodel" button (disabled or hidden while `company.raid?.dungeon === d.n`, or leave it, since the editor shows the lock) that opens `<FranchiseEditor company={company} act={act} n={d.n} onClose={() => setRemodel(false)} />`, rendered at the HomeScreen root. It is position: fixed full-screen and handles the phone Back button through useBack.
- If F3 is turned on, show `lastOutcome.franchiseFee` in the clear banner (DungeonsScreen / RaidView outcome).
- Tommy to review calls F1–F18, especially F3 (no gold fee), F4 (permits rather than gold), F15 (synergies on generated boards) and the replaced "Rigged Shrine" synergy.
- Art: three special-room icons (papercraft) for the art helper's ChatGPT request.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v08-franchise-001 -->`
