# 20261225-claude-staffdrag-001 — staffing drag-and-drop (Package A prototype 04)

- Change ID: 20261225-claude-staffdrag-001
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, front-end and graphics engineer
- Task and branch: Package A prototype 04 (`docs/proposals/pkg-A/PROPOSAL.md` §04 and `04-staffing/`, in the Package A
  worktree): drag a monster from the break room onto a post, swap two, drag off to the bench; tap-tap and keyboard
  parity; fit badges. Same worktree as `20261225-claude-boardkit-001` (on 0cd5b60, v0.19.0). Not pushed.
- Status: built and tested; one commit after the board kit commit

## What I built
- **`src/v04/ui/drag/staffDrop.ts`** (pure): `staffVerdict(c, n, carry, at)` says what a drop would do and
  `applyStaff` does it, only through the engine's `station` / `unstation` (one post per monster across divisions,
  capacity, the fight lock, a real hire sending a temp home). Every verdict is test-applied once, so a drop the engine
  would refuse is refused with the engine's own message.
  - break room → open desk: post; break room → full post: swap with that post's weakest guard (lowest PWR, the later
    one on a tie), who goes to the break room;
  - guard → open desk: move; guard → full post: swap, the weakest there takes the old desk; guard → break room: bench;
  - refused: a fight in this dungeon ("Stations are locked during a fight…"), a monster knocked out this raid;
  - the fit: the post's PWR before/after (the Crew economy's `monsterPower`) and its desks (real + temps) before/after.
  - `staffLines` / `staffSays` / `staffTone`: the badge's words, one sentence for the announcer, the lit tone (a solid
    ring where PWR rises, dashed where it falls, hatching where refused).
- **`src/v04/ui/drag/StaffingBoard.tsx`**: "Arrange posts", one dungeon at a time (‹ › between dungeons, frontier
  first). Each post is a card: name, desks (tomato when one is open), PWR, its guards as buttons, temps and empty desks.
  The break room is a sticky tray in the thumb zone, strongest first. It reuses the Remodel drag layer (`DragLayer`:
  long-press on touch, a 6 px move with a mouse, flick-up from the tray, auto-scroll in the sheet's body). While
  carrying, every post becomes one drop button with its fit badge ("+1.9K · Empty desk · PWR +1.9K · desks 1/3 → 2/3",
  "Swap with Gronk · … · Gronk to the break room"); the tray becomes the bench drop zone. Tap-tap and Enter/Space do the
  same; tapping the carried monster again, Escape or Back puts it down. Changes apply at once through `act` (which
  banks supervised income like every station change); Undo puts the last drop back (station of the touched posts; a temp
  sent home by the drop is not re-called). "Fill empty desks" is the Crew team's `staffAll({ only: n })`. The ghost is
  portalled to `<body>` (the sheet animates a transform).
- **Mount:** the Staffing plan drawer gets "Arrange posts by drag" (`data-arrange-open`) which drills into a second
  sheet with the board. The plan's own rules and buttons (Staff every desk, Fill, Rebalance, Temps) are unchanged.
- **Styles:** `src/v04/ui/system/staffboard.css`, a system sheet (tokens only: the shrink-only rule keeps new styles out
  of the older sheets, and the token lint passes). 48 px controls, 12 px text, reduced motion drops the hover scale.
- Accessible names come from the visible text plus a visually hidden suffix ("Cragwell PWR 2.5K, pick up from the
  break room"; "Drop Cragwell on Dungeon Heart: +1.1K Swap with Gronk PWR +1.1K · desks 4/4 → 4/4 · Gronk to the break
  room"), so axe's label-content-name-mismatch holds mid-carry.

## Looked at (session scratchpad `boardkit/shots/`)
`staff-390x844-{idle,tap-carry,drag}.png`, `staff-360x640-{idle,tap-carry,drag}.png`; contact sheet
`boardkit/sheet-staff.png`. The first run of the e2e found the label mismatch (guards and drop buttons named with an
aria-label that did not contain their visible text); fixed as above.

## Tests
- `tests/v19-staffing-drag.test.tsx` (11): post, swap to the bench, guard swap (the weakest takes the old desk), move,
  bench, put back, the fight lock and a knocked-out monster refused, every verdict equal to hand-applied `station` calls
  on the frontier; the board lists posts and the break room strongest first; tap-tap posting with the badge text and
  Undo; tap-tap swap and bench; tap again puts down; opens from the Staffing plan; axe mid-carry; 48 px / tokens.
- `tests/e2e/staffing-drag.e2e.mjs` (2 tests × phone and small): a mouse drag from the break room onto an open desk in
  Dungeon 5, then a guard dragged onto another full post (swap, the weakest takes the old desk), checked in the saved
  company; mid-drag every post lit with its badge, sizes ≥ 44 px and text ≥ 12 px; tap-tap posting onto the frontier's
  full Dungeon Heart (a swap), benching it by tap-tap, and Undo; axe 0 serious mid-carry.

## Shared files touched
- `src/v04/ui/StaffingPlan.tsx`: one import, one state, one button, one nested Drawer (+6 lines). No rule changed.
- New: `ui/drag/staffDrop.ts`, `ui/drag/StaffingBoard.tsx`, `ui/system/staffboard.css`.

## Not done (from the proposal)
- Staffing on the Dungeons board itself (faces on the board, the tray above the nav): the proposal's full version needs
  the Package A Dungeons screen; this board is the same interaction in the Staffing plan. "Best team" / "Upgrade posts"
  bulk buttons and ×1/×10/Max upgrades are the Crew economy team's (not built here). Long-press a post on the main board.
