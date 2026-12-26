# 20261226-claude-redesign-l2-004

- Change ID: 20261226-claude-redesign-l2-004
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 2 designer
- Task ID and branch: Redesign v2 Lane 2 prototypes (tavern, staffing, temp-agency), PERF.md; `claude/redesign-v2-lane2`
- Base commit / target branch: 20261226-claude-redesign-l2-003 on the same branch
- Scope / owned paths: `docs/proposals/redesign-v2/lane2/`
- Status: ready for the orchestrator's consistency review

## Work performed
- `tavern/`: candidates first; "76 gold a hire" + "Why this price?"; ×1/×10/Max with averages; Max = posts that pay (P-L2-1); free-hire counter; reveal ceremony with where the hire went.
- `staffing/`: one Staff screen (three verbs), per-dungeon rows that say what filling does, the drag board (pointer drag + tap fallback, swap with weakest, Undo, fill here), the Dungeons-board hand-off state (`?d=n`, "Back to D3").
- `temp-agency/`: locked, open, temps on duty (dashed cut-outs in posts, total cost per raid), acting supervisor (progress to permanent).
- Shared: chip text 12 px, seg selection style, title-bar body offset; `tools/proto-snap.cjs`, `tools/proto-perf.cjs`; PERF.md; README.md.

## Evidence & reproducible steps
- `node docs/proposals/redesign-v2/lane2/tools/proto-snap.cjs <room>/index.html <state>`: every state of all five rooms; kit live checks pass (1 tomato where a primary exists, ≤ 2 currencies, HUD 52 px, ≤ 1 notice, text ≥ 12 px, targets ≥ 44 px, DOM within budget). Soft "check": words in view on Crew, Staffing and Temp Agency.
- `node docs/proposals/redesign-v2/lane2/tools/proto-perf.cjs` (CPU ×4): Crew 306 crew 554 nodes, 0 ms long task (live 1,304 / 298 ms); drag board 186 nodes (live 1,132 / 112 ms). Table in PERF.md, with the caveat that static HTML is not the React runtime.
- Link check (Playwright over every state): 0 missing lane-2 targets; other-lane targets are the ROOMS.md paths.

## Outstanding decisions / defects / handoff
- Glossary rows asked of the orchestrator: "Acting supervisor" (interim), "posts that pay".
- Lane 1 hand-off: awaiting confirmation of the Staff sheet deep link.
- Tommy: P-L2-1, P-L2-2 (marked in the prototypes), P-L2-3 (sort Weakest, no rule change).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l2-004 -->`
