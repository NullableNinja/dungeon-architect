# 20261226-codex-bottom-bar-001

- Change ID: 20261226-codex-bottom-bar-001
- Date: 2026-12-26 UTC
- Actor: Codex
- Branch: `codex/bottom-bar-gear-facilities`
- Base and review target: `3651abe6` / `claude/focused-ptolemy-0g8hln`
- Status: ready for review

## Work performed

- Put Gear and Facilities directly on the persistent bottom bar. Gear starts on Inventory. Its existing Town and HQ entrances retain their drill-in Back behavior. Facilities is a tab root for the current division's cleared dungeons.
- Reused the Branch Offices shift bars, supervisor hiring and upgrades, and payback planner. Facilities totals, collection, and bulk purchases cover the listed cleared dungeons. The existing Company Branch Offices entry retains its broader early-game view.
- Kept the existing Town, Dungeons, Crew and HQ shortcuts and the central Defend action. The shell retains one row at 390 px and gives Defend its own row at narrow widths. Large text allows additional rows and wrapping.

## Evidence

- TypeScript and production build passed. Navigation, empire, lazy-loading, content and system suites passed 162/162. Updated the existing mobile smoke's expected bar counts for seven targets.
- Scratch Facilities interaction smoke checked five golden saves, signed-off pre-clear behavior, collection against the existing claims and unchanged frontier state after bulk upgrading.
- Headless Chromium checked both bar buttons, Inventory as Gear's opening section, and cleared rows 1 and 2 for the 3h save. The bar stayed at the bottom, labels fit, and targets met 44 px at 390 × 844, 360 × 640, 320 × 568, and 390 × 844 with large text.
- Staged ledger and whitespace checks passed.

## Handoff

Review against the live integration branch. The changes live in the presentation layer and use the existing supervisor and takings rules.

- Ledger marker: `<!-- change: 20261226-codex-bottom-bar-001 -->`
