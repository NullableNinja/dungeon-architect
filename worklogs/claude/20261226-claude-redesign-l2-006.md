# 20261226-claude-redesign-l2-006

- Change ID: 20261226-claude-redesign-l2-006
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2: the decided hand-off and the tap counts; `claude/redesign-v2-lane2`
- Base commit / target branch: 20261226-claude-redesign-l2-005
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/`
- Status: ready for review round 1

## Work performed
- Staffing: the ROOMS.md hand-off. `#d=<n>` opens the Posts sheet over the Dungeons board with D<n> highlighted and a "‹ Dungeon n" back. A note covers on-board staffing during a raid.
- Recounted taps from Home and fixed the cases where the design didn't yet save a tap:
  - The Crew dock acts in one tap when the step is free (posting idle, free hires). Gold spends keep the confirmation sheet.
  - A ✓-badged tile opens the file on its Merge tab (`&tab=merge`).
  - The file's primary posts an idle monster straight to the most important empty post, and the chip opens the chooser.
  - "Equip best (one monster)" is recorded honestly as 4 → 4.
- Crew after "Fill every paying post": the idle show as on duty, the dock becomes "All caught up", and the ✓ merge badges drop. With 24 crew on 35 posts every Merger would empty a post (P-L2-2).

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: 24 states, fails 0, banned 0, errors 0 (generated review files not committed).
- `#d=2` → URL becomes `#handoff`, highlighted row D2, back label "Dungeon 2" (Playwright).

## Outstanding decisions / defects / handoff
- Tommy: P-L2-1, P-L2-2, P-L2-3.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-006 -->`
