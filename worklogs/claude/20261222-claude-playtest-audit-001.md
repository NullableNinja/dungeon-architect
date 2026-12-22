# 20261222-claude-playtest-audit-001

- Change ID: 20261222-claude-playtest-audit-001
- Date/time (timezone): 2026-12-22 23:10 (America/Chicago)
- Actor / role: Claude, QA playtester-engineer (sub-agent of the lead integrator)
- Task ID and branch: V05-RAID-BOARD (DEC-038); worktree-agent-a92cc8393bee562cf (reset from the v0.5 main base to v0.6.1 1ed798b before starting, no local changes lost)
- Base commit: 1ed798b
- Status: see ledger entry

## Work performed
- Played v0.6.1 on phone viewports (360×640, 390×844) with Playwright: guided first raid, every raid stage, Quarterly Statement, 12 min Auto-continue at 4× from a new company, 4 min at 4× on a dungeon 7 save, dungeon 1 clear → dungeon 2, every HQ tab, Back/Escape/pill/reload at every stage, double-taps on purchases, perf sampling. Later-game saves came from the engine's `simulatePacing` (1 h, 4 h, 10 h) via a temporary test file that was deleted.
- Fixed (UI only, no rules or numbers): Auto-continue stalled at every Incident Report; Home floor plan clipped (mini-boss room and lower rooms unreachable, or covered by OPEN FOR RAIDS); raid Roll bar below the fold at 360×640 during the guided raid and 4× cut off; Hire double-tap hired the unseen replacement; chest double-tap bought two chests; Back from Settings/promotion ceremony left the app (and no Escape); tabs kept the previous tab's scroll; build sheet sign-off below the fold; staff-picker portraits over names; Fill-with-best enabled with nobody to add; rename charged for the same name; Home hint during a raid; "Final boss ·" dangling separator; Settings version text; "1 items".
- Report with repro steps, severities and product decisions: docs/28_PLAYTEST_REPORT.md.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; `npx vitest run` 40 files / 426 tests (new tests/playtest-audit.test.tsx 6/6).
- Browser retests on the rebuilt bundle: hire double-tap 3→4 monsters; chest double-tap chestsOpened 9→10; Back from Settings stays on the app; 0/12 and 0/24 home tiles unreachable at 360 and 390; Gear opens at scrollTop 0 after a scrolled Crew; build sign-off at y 580–628 of 640; Roll at y 548–624 of 640 with the coach showing. Zero page errors in all sessions; heap flat at 10 MB over 4 min at 4×.
- Scripts: /tmp/pt/s04–s19.js (not in the repo); screenshots /tmp/playtest-shots/.

## Outstanding decisions / defects / handoff
- Product: Auto-continue replays a losing raid indefinitely (gold and items stolen); unattended play never hires; Fill-with-best never moves monsters (new dungeon staffing is all manual); room badge meaning (alive/staffed vs filled/capacity) and room names instead of tile numbers.
- Not fixed (minor): hire feedback, explainer copy under Auto-continue, Handbook Back, Incident Report party truncation.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-playtest-audit-001 -->`
