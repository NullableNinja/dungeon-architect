# 20261226-claude-endless-003

- Change ID: 20261226-claude-endless-003
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Endless Dungeon follow-up → `claude/endless-pvp`
- Base commit / target branch: c1eaa41 / `claude/endless-pvp`
- Scope / owned paths: `docs/71_ENDLESS_AND_PVP.md` §6.6, PROJECT_LEDGER.md, this log
- Status: done (proposal)

## Work performed
- The monetization planner (doc 73 @ 2905830) merged the schemas: players.account_id references accounts.id. Doc 73 now builds PvP snapshots from the server's copy of the cloud save.
- Corrected doc 71's claim that the cloud save is "the real fix" for edited saves. It closes the gap only if the server checks each upload against the previous save: progress plausible for the play time and purchases, and gems only from the server ledger.

## Evidence & reproducible steps
- Docs only; `python3 scripts/check_ledger.py --staged` passes.
