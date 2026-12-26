# 20261226-claude-endless-008

- Change ID: 20261226-claude-endless-008
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, game designer for the Endless Dungeon and PvP
- Task ID and branch: Redesign v2 re-skin round (orchestrator) → `claude/endless-pvp`
- Base commit / target branch: 514401c / `claude/endless-pvp`
- Scope / owned paths: `docs/proposals/redesign-v2/endless/**`; kit/, reference/ and LANGUAGE.md re-taken unchanged from `origin/claude/redesign-v2` @ 2d79bd7; doc 71 §4.4 (league names); PROJECT_LEDGER.md; this log
- Status: done

## Work performed
- Re-skinned the Endless rooms to Tommy's three ChatGPT mock-ups (kit.css §25, LANGUAGE §6b):
  - **Builder · Crew:** K.tabs, a tool row with an outlined "Crew lock" tool, K.pcard portrait cards 3 across, and K.footbar ("N empty posts here" plus one deep-red primary).
  - **Boards:** gold-framed board tiles (red frame when picked), a tool row with a count, and a footbar with the "Layout" primary. The title bar moved outside the body host so it no longer overlaps.
  - **Overtime results:** now the kit's riveted K.detail panel. It shows the wallet before → after, why the run ended, and one deep-red "Clock in", with an outlined "Fix the final room" tool.
  - **PvP:** K.tabs, outlined tools, and gold-framed opponent rows.
- The review tool flagged banned glossary words in the PvP ladder ("Manager league", "Employee of the Month"). Leagues are now Cubicle, Open Plan, Corner Office, Top Floor and Penthouse; the title is now "Dungeon of the Month". Doc 71 §4.4 matches.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/kit/tools/review.cjs` reports fails 0, banned 0 and errors 0 for every room: endless/index.html (6 states), boards (4), builder (5), entrance (5), overtime (4), pvp (5). Its review.json and review.md belong to the orchestrator and are not committed.
- Playwright 390×844 screenshots: builder crew, boards, the Overtime paid panel and PvP find each have one deep-red primary (C1) and no target under 44 px.
