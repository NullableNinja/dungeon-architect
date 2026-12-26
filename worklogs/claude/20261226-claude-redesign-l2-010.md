# 20261226-claude-redesign-l2-010

- Change ID: 20261226-claude-redesign-l2-010
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2: re-skin to Tommy's mock-ups (LANGUAGE §6b, kit §25); `claude/redesign-v2-lane2`
- Base commit / target branch: fast-forward to `origin/claude/redesign-v2` 2d79bd7 (orch-033, the v2 skin), which already contains lane 2 through -009
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/`
- Status: ready for the orchestrator

## Work performed
- Crew matches `reference/tommy-chatgpt-crew.png`:
  - Head: the display title, then the teal subtitle "30 crew · 30 on duty · 0 idle", a cream Hire button with the Tavern icon, and a round menu ("How the Crew works" moved into it).
  - Tool row: a "≡ All 30 ▾" chip, a "Power ▾" chip and "✓ Select".
  - A 3-across `K.pcard` grid: tinted by rarity (`color-mix` of the `--r-*` tokens), with a D-tag, name, "Lv 26 · Tank", "30K Power" and the post (or Idle) as the foot.
  - `K.footbar` reads "72 empty posts" with ONE deep-red "Fill every paying post" (or "11 idle · Post 11 idle"), and Defend is the dark tab.
  - Page size is 18 cards, to stay under the list DOM budget.
- New `shared/busts/`: head-and-shoulders crops (180×150) of the 200 looks, cut from the 512×256 strips, for the cards.
- Tavern: the candidates are `K.pcard`s (tap = hire, the price in the foot), with a footer bar of "76 gold a hire" plus "Hire 1".
- Monster file: the panes sit in the riveted `.k-detail` panel under `.k-hero--row`. Gear shows a `.k-statrow` "Power 30K → 46.9K" for Equip best.
- Posts and Temp Agency: the v2 paper panel (no ruled paper), gold-framed posts and rows, outlined tool buttons, and the deep-red primary.
- Defend is no longer compact anywhere (it is the dark tab now).
- `after/`: six after shots (crew 20h and 3h, monster-file 20h, tavern 3h, staffing 3h, temp-agency hired) for the hand-back.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs`: monster-file, staffing, tavern and temp-agency have 0 fails, 0 banned and 0 errors. On that run crew had a JS syntax error (an apostrophe in a quoted note). I fixed it and checked crew state by state with `tools/proto-snap.cjs`: 5 states with no fails, DOM 290–569 (budget 600).
- review.json/review.md are tracked on the orchestrator's branch. The run rewrote them; I restored them and did not commit them.

## Outstanding decisions / defects / handoff
- [Tommy] art: the mock-ups have no white die-cut edge, but our sprites have it baked in (LANGUAGE §6b).
- Tommy: P-L2-1, P-L2-2, P-L2-3.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-010 -->`
