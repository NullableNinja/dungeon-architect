# 20261226-claude-endless-004

- Change ID: 20261226-claude-endless-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Endless Dungeon follow-up → `claude/endless-pvp`
- Base commit / target branch: ddcc557 / `claude/endless-pvp`
- Scope / owned paths: `docs/71_ENDLESS_AND_PVP.md` §2.3, PROJECT_LEDGER.md, this log
- Status: done

## Work performed
- The orchestrator added Endless Dungeon, Overtime (Clock in / Clock out), Field Trip, Notice and Tier to the LANGUAGE §2 glossary (f53e656). It asked that "Tier" always read "Tier D12", never "Tier 12", so it cannot be mistaken for "Dungeon 12".
- Checked every prototype room: all already write "Tier D{k}".
- Changed the two doc 71 examples from "tier 12" / "tier 5" to "Tier D12" / "Tier D5".

## Evidence & reproducible steps
- `grep -rnE "Tier [0-9]|tier [0-9]" docs/71_ENDLESS_AND_PVP.md docs/proposals/redesign-v2/endless` finds no matches. The ledger guard passes.
