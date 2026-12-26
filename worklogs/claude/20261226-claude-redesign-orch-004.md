# 20261226-claude-redesign-orch-004

- Change ID: 20261226-claude-redesign-orch-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 orchestrator
- Task ID and branch: Redesign v2 language v1.2 (Tommy's merge map) · claude/redesign-v2
- Base commit / target branch: 8501512 / claude/redesign-v2
- Scope / owned paths: docs/proposals/redesign-v2/{LANGUAGE.md,ROOMS.md,kit/kit.js,kit/tools/*.cjs}, PROJECT_LEDGER.md, this log
- Status: published to the lanes

## Work performed
- LANGUAGE §2b the merged set (doc 43 rows at 20974ae on claude/focused-ptolemy-0g8hln): side games → Endless/PvP; Briefing/Board Meetings/Market Research/Case Files → Memo from the Board; Strategy Board → Boardroom; Petty Cash/Vending/envelopes → events; Item Audit → Forge; bones → gold; five currencies (Gold, Souls, Red Tape, Partners, Gems); gems premium and purchasable (supersedes doc 51 §6 for gems only; fairness: gems never buy PvP power); shop/ owns every store surface.
- ROOMS: lane 4 drops strategy-board/case-files/daily-briefing; lane 5 drops CA/Special Projects/Board Meetings/Divisions and gains memo and a "moved" map; shop/ section.
- Kit: partners and Red Tape currency icons; review.cjs flags bones/Case Files/Daily Briefing as retired names and scans shop/; gallery has a shop section.

## Evidence & reproducible steps
- node syntax check of kit.js and both tools; python3 scripts/check_ledger.py --staged PASS.

## Outstanding decisions / defects / handoff
- Retirement of Intel and the vouchers awaits the economy designer; monetization plan (doc 73) pending.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-orch-004 -->`
