# 20261225-claude-crew-econ-001

- Change ID: 20261225-claude-crew-econ-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy, Package B step 1)
- Task ID and branch: Package B build order step 1, UI only; worktree reset to origin/claude/focused-ptolemy-0g8hln at f6cfd0c, rebased onto 5f8967a (v0.11.2)
- Status: built, not pushed (the lead merges)

## Scope
Package B §10 step 1 ([proposal](../../docs/proposals/pkg-B/PROPOSAL.md) §6–§8, lives in the design worktree, commit b56c50d): the merge preview with totals, the Forge "Optimise and upgrade" Max with the per-item list folded, Treasury ×10 with a reveal grid, one shared bulk control. No rule changes.

## Decisions
- ×1 / ×10 / Max in the Forge go round the worn items one level a pass in Forge order (the prototype's plan), checking bones and gold (the engine's `levelItem` charges both). All is +1 on every worn item below 100 or nothing, with the shortfall shown ("try Max").
- Only Max optimises (auto-equip) first: it is the one labelled "Optimise and upgrade"; ×1 and ×10 never swap gear. A raid skips the optimise step (auto-equip refuses during raids).
- Treasury bulk is on the Supply Crate only (gold). Gem chests keep one Open. Max is capped at 20 crates (40 items) so the 200-item stockroom does not auto-sell the crates' own commons; a ×1 still plays the existing chest reveal, ×N plays the new grid.
- The bulk size is remembered per room for the session (module memory), not in the save: no new save field.
- The merge preview reads `autoMergeMonsters` itself (no parallel model), with per-merge PWR recorded inside the loop so chained merges are right.

## Files
- `src/v04/engine/bulk.ts` (new), `src/v04/engine/staffing.ts` (AutoMerge fields, mergeLedger, filledDesks, crewPower)
- `src/v04/ui/bulk/BulkControl.tsx`, `src/v04/ui/bulk/bulk.css` (new)
- `src/v04/ui/GearScreen.tsx` (Forge, Treasury, RevealGrid), `src/v04/ui/StaffingPlan.tsx` (AutoMergeButton)
- `tests/pkgB-bulk.test.tsx` (new, 10 tests)

## Evidence
- `npx tsc --noEmit`: 0.
- `npx vitest run --maxWorkers=2`: 108 files passed, 11 skipped; 1,694 passed, 75 skipped at f6cfd0c (baseline 107 files / 1,684 tests); after the rebase onto 5f8967a 110 files, 1,715 passed, 75 skipped; phone smoke 54 passed again. One run had a transient `v08-threat-advice` 30 ms timing failure under load; passed alone and in the full rerun.
- `npm run build` OK (inside the smoke's web server); `art-source/*/validate.py` 12 PASS; `tests/test_art_processor.py` OK; `tools/bake-paper-outline.py --check` OK.
- Phone smoke: 54 passed (local config importing tests/e2e/playwright.config.mjs, `/opt/pw-browsers/chromium`, `--trace off`, port 4793).
- Screenshots (390×844, DSF 2), session scratchpad `crew-build/step1/`: 01-forge-max, 02-forge-all, 03-forge-folded-open, 04-forge-after-max, 05-treasury, 06-treasury-max, 07-treasury-reveal, 08-merge-preview, 09-merge-rows, 10-merge-confirm. Each looked at; fixed: merge rows too tall (text restructured into short lines), pink ink unreadable on cream (tomato/green ink), reveal backdrop let the HUD show through (opaque cream), the confirm's second line sat beside the label (stacked), a glossary PWR button inside each row was a 29×16 target (plain text now). Measured on every shot: 0 text under 12 px, 0 controls under 44 px.

## Numbers (8 h golden save, gold raised to 10^7)
- Merge ledger today: 6 Mergers, 33 → 21 staff, 24 → 18 desks, 48,682 → 29,337 PWR (−40%), 2,574 gold, next hire 315 → 141, 5 of 6 with a stronger donor.
- Forge Max: +32 levels on 31 items for 754 bones and 980 gold after 20 auto-equip swaps.
