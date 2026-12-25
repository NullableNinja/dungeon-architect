# 20261225-claude-qa-vera-001

- Change ID: 20261225-claude-qa-vera-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2: the v1.0 exploit and economy pass)
- Task ID and branch: doc 65 B2 → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: 3e7a5a2 (v0.22.0) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/engine/siteVisit.ts (`dealHand`, `settle`, the counter path in `chooseEvent`, `shredOffer`, `rerollOffer`), src/v04/engine/siteVisitSave.ts (pick-stage repair), tests/v022-qa-vera-01.test.ts, PROJECT_LEDGER.md, this log
- Area owner touched: Competitor Analysis engine (the team tuning CA Auto-pick works in the UI and the presets; no preset or value changed here)
- Status: done

## Finding VQ-01 (High): an empty hand locks Competitor Analysis for good
- `offerPool` drops every passive while an Exclusivity Deal (`noPassives`) holds. With four actives at Lv 5 (all slots full) nothing can be dealt, `drawOffer` returns `[]` and the visit sits at `pick`: Choose fails, Reroll redeals nothing, Clock out needs morning or dusk, `autoStep` throws, and `startBlock` refuses any new visit. Save repair dealt the same empty hand on load, so a reload kept the lock.
- Reachability: 1 of 24 Auto visits with the full Division reached four maxed actives (day 50); a manual player then signs M22 and the next pick within 5 days locks.

## Fix (no value changed)
- `dealHand(v)`: deal; an empty hand lets the owed picks lapse (a note says so) and returns false. `settle`, the counter (Procurement) path, `shredOffer` and `rerollOffer` use it, so an empty hand ends the pick (back to the counter if there is one, else dusk with the day's pay).
- Save repair: a pick stage with nothing to offer waits at dusk (or at its counter).

## Evidence
- tests/v022-qa-vera-01.test.ts: 3 tests, all 3 failed before the fix (`expected 'pick' to be 'dusk'`, `'pick'` after reload, an empty hand after a Shred), pass after.
- tsc 0 (after the probe files' two type fixes in commit 003's files, which are not in this commit); `v1-site-visit`, `v2-site-visit-*`, `site-visit-*`, `v1-site-visit-ui`: 11 files, 186 tests pass.
- Full gates on the branch tip are in `20261225-claude-qa-vera-003`.
