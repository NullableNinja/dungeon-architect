# 20261226-claude-monetize-004

- Change ID: 20261226-claude-monetize-004
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: doc 73 accept_save plausibility check · `claude/monetization`
- Base commit / target branch: 2905830 (monetize-003) · hand-back to the lead; no PR
- Scope / owned paths: `docs/73_MONETIZATION_AND_PLATFORM.md`, PROJECT_LEDGER.md, this log
- Status: ready for Tommy's decisions (doc 73 §0, T1–T19)

## Work performed
- Mirrored doc 71's correction (claude/endless-pvp @ ddcc557 §6.6, as reported by its designer). A cloud save closes the edited-save gap only if the server checks each upload. Doc 73 §4.2 names the server function `accept_save`. It refuses or quarantines from PvP any save that progresses faster than play time plus purchases allow, holds more bought gems than gem_ledger granted, or carries an unpinned rules version. §4.3 step 5 and the P1 row in §3.2 now point to it.

## Evidence & reproducible steps
- Docs-only change; `python3 scripts/check_ledger.py --staged` PASS (see commit). Doc 71's text itself was not read here.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-004 -->`
