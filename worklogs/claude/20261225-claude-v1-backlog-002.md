# 20261225-claude-v1-backlog-002

- Change ID: 20261225-claude-v1-backlog-002
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: docs/43 W7 R-057 "Staff it" on threat rows; v1-backlog
- Status: built, in review

## What changed
- `src/v04/ui/staffIt.ts` (new, pure) provides `staffGatePlan(c, n, gate)` and `staffGate(n, gate)` for the button's `act`. It is built only from engine helpers: `station`, `capacity`, `monsterPower`, `idleMonsters` and the Crew team's `staffAll`.
  - Open seats at the gate take the strongest break-room monsters.
  - A full but weak gate swaps its weakest seat for a stronger free monster, for as long as one is stronger.
  - A monster that gets swapped out goes to the dungeon's next open desk (`staffAll(…, { only: n, uids })`), or else back to the break room.
  - It only reads monsters that are posted nowhere. It never moves a monster out of another dungeon and never changes another dungeon's posts.
  - When nothing can move, it says why: "Nobody stronger is free. Hire at the Tavern or train your crew." or "Stations are locked during a fight."
- `Threat08.tsx`: `ThreatList` takes an optional `act`. Each row that reads Unstaffed or Risky shows a "Staff it" button: the system `Button` (48 px), accessible name "Staff it: Mini-boss", disabled with its reason. No CSS added; the row grid is unchanged and the button stacks in the name column.
- `RaidView.tsx` (raid team): passes `act` to the Incident Report's `ThreatList` (one prop).
- The raid header's one-line threat chip has no button. Its row height would change the header layout, which the C3 papercuts just settled.

## Evidence
- `tests/v1-staff-it.test.tsx` (4 tests):
  - Fills an empty gate strongest-first and leaves dungeon 1, with its level-30 guard, byte-identical.
  - Swaps a weak seat. The benched monster takes dungeon 2's next desk, and a second tap reports "Nobody stronger is free".
  - Never pulls from another dungeon, and is locked in a fight.
  - The Incident Report rows show the button only with `act` and only on empty or Risky gates.
- tsc 0. `v1-a11y` passes. `v08-threat-advice` passes; its 5 s cache test timed out under load and passed alone with `--testTimeout=120000`.

## Shared files touched
- `src/v04/ui/RaidView.tsx`: one prop.
- `src/v04/ui/Threat08.tsx`: rows and a small component.

## Left
- A visual check at 390×844 happens with the hand-back e2e run.
