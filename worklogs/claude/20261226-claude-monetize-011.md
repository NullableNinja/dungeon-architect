# 20261226-claude-monetize-011

- Change ID: 20261226-claude-monetize-011
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (monetization and platform planner, for the lead)
- Task ID and branch: economy v2 agreement recorded · `claude/monetization`
- Base commit / target branch: a40935c (monetize-010) · no PR
- Scope / owned paths: `docs/73_MONETIZATION_AND_PLATFORM.md` §1.3 and §9, PROJECT_LEDGER.md, this log
- Status: ready for Tommy's decisions

## Work performed
- The economy designer agreed with all three points:
  - ~50 gems a week earned fits, and the ladder needs no gems;
  - gem dust goes to 0;
  - for T2, chests are priced in earned gold (20 / 60 frontier raids) and contracts in souls (150× / 600× frontier souls per win; Mythic from D11), with drops capped at the frontier grade.
- Recorded in §9, and the §1.3 table's T2 rows now carry those prices.

## Evidence & reproducible steps
- Docs only; `check_ledger.py --staged` PASS (see commit). Numbers come from the economy designer's message; doc 70 is not on the remote yet.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-monetize-011 -->`
