# 20261223-claude-v08-unlocks-001

- Change ID: 20261223-claude-v08-unlocks-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); worktree-agent-a5b6a3c2025957aa1 (off v08-int)
- Base commit: 362e9b1
- Status: see ledger entry

## Work performed
- `src/v04/engine/unlocks.ts`: `FEATURE_UNLOCKS`, the one ordered schedule. Rule kinds are always, dungeon cleared (optional rank), raids run, three-of-a-kind duplicates, and buyouts. The module also has `isUnlocked`, `isEarned`, `newlyUnlocked`, `usedBefore` (grandfathering), `baselineUnlocks`, `pendingAnnouncements`, `announceUnlocks`, `setShowAllFeatures`, `opensAtLabel`, `nextLocked` and `mergeNudge`. State lives in the existing `seen` (`unlock:<id>`, `unlocks:baseline`) and an optional `prefs.showAllFeatures`, which save repair preserves only when true.
- UI: `Unlocks.tsx` (LockedChip, Gate, UnlockCard) and `unlocks.css`, which defines every colour once in an `--unlock-*` token block with friendly paper-craft defaults. Screens now gate their departments:
  - Company: Strategy Board, Case Files, Buyout, Directors.
  - Home: Temp Agency, Director's Chair, one coming-up chip.
  - Goals strip: the Today cell, and Case Files long goals.
  - Gear: Forge and Treasury subtabs, Auto-merge, forge actions in the item file, Salvage, the Audit button, contracts.
  - Crew: Careers and Merger panels.
  - Hire: contracts.
  - Manage drawer: trap building, and the room-level pitch, now after D4.
  - Raid statement: Director join lines.
  - Wallet rows and red dots.
- V04App: on first look, silently marks what is already open (setState, no buzz). The memo appears at calm moments only, files on Got it or Show me, and Show me routes to the tab or Gear section. The Settings switch is "Show all features".
- seen.ts: explainers wait for their department and for its memo (`EXPLAINER_FEATURE`).
- docs/35_FEATURE_ROLLOUT.md: the schedule table, rationale for each change to the proposal, memo copy, the grandfathering table and open questions.
- Test fixtures that check explainer triggers or full screens opt into "Show all features": v06-help, v07-help, v08-first-session (calm), v06-gear-ui (treasury), v07-roster-ui (contracts), v08-away-goals (three cells). tests/e2e/tabs.e2e.mjs records a coverage skip when Gear has no Treasury tab yet.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 72 files, 1013 passed and 2 skipped. tests/v08-unlocks.test.tsx passed 36/36: schedule order, tiers, grandfathering ×14, merge trigger, announce-once, baseline, explainer gating, settings override, save round trip, and SSR of Home, Company, Gear, the Manage drawer and the memo.
- `npm run build`: OK.
- Playwright at 390×844 (`npm run build && npx vite preview --port 4203`), screenshots in the session scratchpad `unlocks/`:
  - The fresh Home has two goal cells and one chip, "Trap building · Opens after Dungeon 1", with no Temp Agency, Today cell or Director's Chair.
  - The D4 save memo lists Remodelling and the Board of Directors, each with a 90×44 "Show me". "Show me" opens Company, and after a reload the memo does not return; the Directors explainer then fires.
  - On the D1 save, "Show me" for the Treasury opens Gear › Treasury, with the "The Forge · Opens after Dungeon 2" chip.
  - The only console error is the pre-existing vibrate-before-tap error that the e2e README documents.
- tests/e2e phone smoke (`npx playwright test` with a temporary config on port 4183, because 4173 was in use) had 10 passed and 30 failed. Baseline v08-int had the same set: phone 5 passed and 15 failed. The failures are pre-existing: the PLAY button is never "stable", and the Away sheet scrim intercepts "Back to the dungeon" on saved forks.

## Outstanding decisions / defects / handoff
- Tommy: should careers open at D5 instead of post-buyout? Should the rank 1 Forge Upgrade bones sink (WP-14) stay visible from minute one?
- The e2e smoke failures above predate this change (an animation-stability and Away-sheet handling issue in the smoke script).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-unlocks-001 -->`
