# 20261225-claude-popups-003

- Change ID: 20261225-claude-popups-003
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (pop-up family, cloud sub-agent of the lead)
- Task ID and branch: Package D prototype 07, the pop-up family across the game; branch claude/v1-popups
- Base commit / target branch: 291ba53 (the Package D prototypes on top of the unreviewed "WIP popups" snapshot 1e82361) / claude/v1-popups (the lead merges; no PR)
- Scope / owned paths: src/v04/ui/shell/Popup.tsx (Popover), src/v04/ui/system/system.css (one rule)
- Status: done (family 3 of 4: pop-overs)

## Work performed
- Prototype 07's pop-overs carry the chip's name as a small caption over the options; the game's `Popover` now does too (aria-hidden: the menu is already named by aria-label).
- From the WIP and kept: Package C's bulk-buy chip (`empire/BulkControl.tsx`) and the Branch Offices chips (`ChipMenu`) on `Popover`/`PopoverOption` (one queue turn; Back, Escape and a tap outside close it; the current option checked and focused); `.em-pop` rules deleted.
- The HUD Menu stays the shell's own pop-over (shell-003).

## Evidence
- tsc 0; tests/v1-popup-family.test.tsx green. Screenshots: bulk-popover, menu-popover (before/after).
