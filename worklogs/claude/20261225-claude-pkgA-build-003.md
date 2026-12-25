# 20261225-claude-pkgA-build-003

- Change ID: 20261225-claude-pkgA-build-003
- Date/time (timezone): 2026-12-25, UTC
- Actor / role: Claude (game systems engineer sub-agent, Package A)
- Task ID and branch: Package A 07 Special Projects (build order step 3); worktree branch from `claude/focused-ptolemy-0g8hln`
- Base commit / target branch: on top of `20261225-claude-pkgA-build-002`; target `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: new `src/v04/engine/projects.ts`, `src/v04/ui/results/Projects.tsx`, `projects.css`, `tests/pkgA-projects.test.ts`; the Projects chip in `results/DungeonsStrip.tsx`; repair in `engine/outcomeHooks.ts`; the sim player in `engine/simulate.ts` (`settleProjects`); a Handbook page; UI and e2e tests extended
- Status: ready for review (not pushed; version unchanged)

## Work performed
- **Hostile Takeover** (`projects.ts`): a Board approval sends a corporate raider (the strongest member of the dungeon's champion party, his HP that whole party's) into the deepest staffed HQ dungeon for 3 laps. Each roll walks the real floor plan (`board.walk`, forks by turn); traps hit for their trap damage on a normal hero, minion rooms and the boss rooms fight with the real crew builder (`shift.buildCrew`) and `battle.simulateBattle` unchanged; crew HP carries within the run. Every point is banked; milestones at 10 / 25 / 50 / 75 / 100% open supply, supply, supply, rare and rare crates as they are reached (doc 44 tuning; the mock had a legendary at 100%). No loss path; a 90-turn ceiling ends a stuck walk. `company.raid` is never used.
- **Overtime:** a shift ticket opens the lobby on floor 1. Each floor: one shift-long party (3+ heroes with a tank or healer) from 4 dungeons back, 8% stronger a floor, reaching the boss rooms at 50% HP (it walked the traps), fights mini, mid and the Heart with the crew's stamina carried. A won floor banks souls and bones (and a Supply Crate every 8th; doc 44 tuning, the mock had every 4th); Clock out pays the bank; the floor the crew cannot hold ends the shift and pays it too.
- **Tickets:** Board approvals and Overtime shifts, one of each to start (doc 44 tuning), 3 at most, +1 a real day, a clock wound back neither adds nor takes; bests per dungeon; runs and payouts counted for the balance runner. Optional save field `company.projects`, repaired; a run in progress survives a reload.
- **UI** (`Projects.tsx`): the Projects chip on the Dungeons strip (tickets at a glance; "D4 clear" before it opens), the hub drawer with both cards, the Takeover HUD (raider stand-in, banked damage and %, the damage bar with five crates and your best dashed, the lap, FloorPlan read-only with his token, big floating numbers, the milestone crate pop, Roll dice and Finish it, the result and File the report), the Overtime lobby (bank, stamina, a floor ladder, the stop cue from floor 5, Clock in · floor N and Clock out · bank it all). Stand-in art from `artSlots.ts`; both views ask the overlay seam for a takeover turn.
- **Simulator:** `spend` spends every ticket on a whole run (time not charged: an upper bound for the guards).

## Evidence & reproducible steps
- Calibration (scratch runs of the realistic player, 4 seeds × 8 / 14 / 24 h): Takeover damage 6–100%, median ~21%; Overtime floors (4 back, 50% arrival) 0–36, median 6. See the ledger entry and the hand-back for the gates.

## Outstanding decisions / defects / handoff
- The raider and tickets are stand-ins (queue item 20, docs/60 §1); his token on the board uses a hero look until the strip lands.
- Overtime has a wide spread across companies (party lottery against crew shape); a shift-start forecast or a floor chooser would help: Tommy's call.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-pkgA-build-003 -->`
- Commit message contains the change ID; hash recorded externally.
