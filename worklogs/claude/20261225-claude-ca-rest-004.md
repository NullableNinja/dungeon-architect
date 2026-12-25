# 20261225-claude-ca-rest-004

- Change ID: 20261225-claude-ca-rest-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, engineer (Competitor Analysis remainder, item 4)
- Task ID and branch: CA rest item 4 → claude/v1-ca-rest
- Base commit / target branch: 4c3c495 / claude/v1-ca-rest
- Scope / owned paths: tests/v2-site-visit-fight-bound.test.ts (new), PROJECT_LEDGER.md, this log. No game code.
- Status: done

## Work performed
- Tommy: "the boss was 4× my HP… neither of us could kill the other". Wave 1 added the Site Visit's mode-side sudden death (`SUDDEN`: after a stalemate at the engine's 120-action cap, another round from the HP left with both sides 25% harder a round, at most 10 rounds; sustain specials swing and lifesteal and start shields stop). A fight still standing after 10 rounds would end as a loss, so the question was whether any CEO or elite fight gets near that.
- New test, two sweeps on the shipped engine (build rules 3, after item 3):
  1. **Real visits under Auto:** every chapter × every class × 2 seeds, at each chapter's expected meta (Seniority, +7% a chapter) and at the full meta (Seniority 10 + the whole Division). Every elite, ambush and CEO fight read (each CEO phase, Overtime's CEOs included where a visit reaches day 60).
  2. **An agent who cannot be killed:** pure defence and sustain (8 survival cards maxed), level 30, 10 million HP, against every rival's elites and CEO on days 10, 20, 30 and 60, for every class, with no meta and with the full meta (512 fights).
- Asserted: no stalemate (a side is down at the end; the immortal Chaperone is not counted), sudden-death rounds ≤ 3 per phase (well inside `SUDDEN.maxRounds` 10), each round within the engine's 120-action cap.
- Seen: when the agent falls, the immortal Chaperone keeps the crew side "alive" to the 120-action cap. The screen already stops the fight at the agent's knockout (`SideScrollBattle`), so no player sees it.

## Evidence & reproducible steps
- Measured before writing the bound (scratch runs): Auto, 8 seeds, 4,124 elite / ambush / CEO fights: 0 stalls, at most 1 sudden-death round, at most 374 actions over a day's rounds. Stress build, 1,024 fights (two levels): 0 stalls, at most 2 rounds (457 fights needed 1, 30 needed 2).
- `npx vitest run tests/v2-site-visit-fight-bound.test.ts`: 2 passed (4.7 s). Part of the full suite run in -003 (2229 passed).

## Outstanding / handoff
- The main game's own sudden death (raids from D5) is outside this item. The ledger already notes a D13 champion paladin healing 205K in one beat there (v1.0 balance pass).
