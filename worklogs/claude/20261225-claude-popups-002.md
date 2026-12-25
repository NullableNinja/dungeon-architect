# 20261225-claude-popups-002

- Change ID: 20261225-claude-popups-002
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (pop-up family, cloud sub-agent of the lead)
- Task ID and branch: Package D prototype 07, the pop-up family across the game; branch claude/v1-popups
- Base commit / target branch: 291ba53 (the Package D prototypes on top of the unreviewed "WIP popups" snapshot 1e82361) / claude/v1-popups (the lead merges; no PR)
- Scope / owned paths: src/v04/ui/FranchiseEditor.tsx (the discard ask only), src/v04/ui/system/system.css (popup and sheet body), drag.css, v05.css, v06.css, paper.css, theme09.css (deletions), tests/v13-remodel-drag-ui.test.tsx (queue id), tests/fixtures/css-baseline.json
- Status: done (family 2 of 4: popups and the two sheets)

## Work performed
- Popup layout: the WIP's popup was a four-row grid that assumed art; without art the body took the auto row and the actions fell off the bottom of a tall memo ("11 new departments opened" hid "Got it"). Now a flex column: title, body that scrolls, actions always visible.
- Sheet body: Settings moved into the shared Drawer and its Motion segment (a fieldset with a legend) was squeezed to its 48 px min-height, so its buttons overlapped the caption below. `.ds-ov-body` rows are now max-content.
- Remodel "Discard N changes?" (`FranchiseEditor.tsx`): the family's `Popup` (alertdialog, player origin, focus on Keep editing, Back keeps editing). Its `.dl-ask` rules deleted. "Keep editing" and "Discard" keep their names. The unit test now names the queue entry `popup:remodel-discard`.
- Dead rules from the memo and welcome cards of v0.5 (`.v5-welcome`, `.v5-memo-seal`, no markup since v0.6) deleted from four sheets.
- From the WIP and kept: the unlock memo, shift report and second-tab lock as `Popup`; the away sheet and Settings as the shared `Drawer`.

## Evidence
- tsc 0; `tests/v13-remodel-drag-ui.test.tsx` 17/17; lint ratchet green. Screenshots: unlock-memo, tab-lock-popup, away-sheet, away-sheet-reduced, settings-sheet (before/after).
