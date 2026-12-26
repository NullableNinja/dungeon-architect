# 20261226-claude-endless-002

- Change ID: 20261226-claude-endless-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Endless Dungeon follow-up → `claude/endless-pvp`
- Base commit / target branch: da8cf0e / `claude/endless-pvp`
- Scope / owned paths: `docs/71_ENDLESS_AND_PVP.md` §2.2, `docs/proposals/redesign-v2/endless/overtime/index.html` (notes), PROJECT_LEDGER.md, this log
- Status: done (proposal)

## Work performed
- Folded in Lane 5's [Tommy] proposal, relayed by the orchestrator, that the Takeover raider's HP should scale to three laps.
  - Lane 5's 20 h audit (`claude/redesign-v2-lane5` @ e8951ec, `lane5/_audit/special-projects/FINDINGS.md` #4) shows the raider (489.7K HP) beaten to 100% in lap 1 after about 8 rolls.
  - In the Endless Dungeon he now walks one lap with 3 × today's HP × `floorMult(f)`.
  - Proposed balance guard: a full-power crew reaches 100% on fewer than 1 in 4 raider floors.
- Outcome: **folded in, as a draft number for the balance runner.**

## Evidence & reproducible steps
- Docs only. `python3 scripts/check_ledger.py --staged` passes. The prototype room still opens; only its notes text changed.

## Risks / open
- The multiplier is unsimulated; the balance runner should set it.
