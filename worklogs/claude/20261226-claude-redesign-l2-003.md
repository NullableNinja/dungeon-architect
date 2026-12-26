# 20261226-claude-redesign-l2-003

- Change ID: 20261226-claude-redesign-l2-003
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2 prototypes (crew, monster-file); `claude/redesign-v2-lane2`
- Base commit / target branch: merges `origin/claude/redesign-v2` 1b333f9 (the kit, LANGUAGE.md v1) into the lane branch
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/` (crew/, monster-file/, shared/, DESIGN.md, tools/)
- Status: in progress (3 rooms to go)

## Work performed
- Merged the orchestrator's kit; PROJECT_LEDGER.md conflict resolved by keeping both histories (orch-001/002 then l2-001/002).
- `shared/lane2-model.js` (pure: formats, merge advice P-L2-2, staff plan P-L2-1, sorts), `shared/lane2-ui.js` (tile, Staff sheet, deltas), `shared/lane2.css` (kit tokens only).
- `crew/index.html`: states fresh, 3h, 20h, 306 crew, select. Labelled power, merge-worth badge, one dock step, filter/sort/paging, select → merge 3, the Staff sheet.
- `monster-file/index.html`: states fresh, 3h hold, 3h worth, 3h idle, 20h gear; Overview first with the advice line; Gear with Equip best (engine `gearOptionsFor`); Merge with the two deciding numbers; Post sorted by need.
- Extractor: real stockroom suggestions (Rivet 20h: +11,715 / +6,904 / +5,153, as in the live file); souls as shown live (26, 211); DESIGN.md P-L2-1 numbers (72 hires, 94.8K gold at 20h).

## Evidence & reproducible steps
- Playwright on file:// (snap script in the work log's session scratch): kit live checks for every state. Crew: 1 tomato, 2 currencies, HUD 52 px, 0 notices, text ≥ 12 px, DOM 275–546 (budget 600). Monster file: DOM 169–241 (budget 400), words 57–66 (budget 70).
- `npx vitest run --config docs/proposals/redesign-v2/lane2/tools/vitest.config.ts`: 1 passed.
- Words in view on the Crew grid read 142 against the list budget 80 ("check", not a fail): each tile carries a name and a labelled power.

## Outstanding decisions / defects / handoff
- Glossary: "Interim Supervisor" has no allowed word (LANGUAGE bans "interim"); asking the orchestrator.
- Next: tavern, staffing, temp-agency; then PERF.md and the orchestrator hand-off.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-003 -->`
