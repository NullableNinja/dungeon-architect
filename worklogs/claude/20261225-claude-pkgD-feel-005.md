# 20261225-claude-pkgD-feel-005

- Change ID: 20261225-claude-pkgD-feel-005
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D feel and the HQ desk, sub-agent of the lead)
- Task ID and branch: Package D feel, gate fix after step 2's e2e run; worktree branch worktree-agent-acedf2bcac5bb8a7b
- Base commit / target branch: c0b0f85 / claude/focused-ptolemy-0g8hln (the lead merges; not pushed)
- Scope / owned paths: src/v04/ui/system/{collect.ts, feel.css}; src/v04/ui/hq/hq.css
- Status: done

## Work performed
- The gate run on c8918e6 failed one e2e on the small phone (both tries): a11y.e2e.mjs "the Big Call card under Auto-continue passes axe". axe flagged `.ds-float` (the fading "+N" from the away sheet's Collect all, still on screen for 900 ms when the Big Call opened) for colour contrast mid-fade. The floating numbers and the wallet caption are decoration (aria-hidden): they are now drawn by CSS (`::before { content: attr(data-text) }`), so they are never page text for axe or a screen reader. The final values stay readable where they belong (the odometer's own text, the sheet's haul).
- The in-tray's CLAIMED row no longer fades with opacity (a contrast risk of the same kind); its label uses the secondary ink.

## Evidence & reproducible steps
- tests/v1-odometer.test.tsx and the lint 21/21. The e2e rerun is in the ledger entry.
