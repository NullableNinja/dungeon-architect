# 20261225-claude-pkgD-feel-004

- Change ID: 20261225-claude-pkgD-feel-004
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D feel and the HQ desk, sub-agent of the lead)
- Task ID and branch: Package D feel step 3, dice roll to landing (docs/proposals/pkg-D §8, prototype 06); worktree branch worktree-agent-acedf2bcac5bb8a7b
- Base commit / target branch: ce2c550 / claude/focused-ptolemy-0g8hln (the lead merges; not pushed)
- Scope / owned paths: new src/v04/ui/dice/{RaidDie.tsx, dice.css}; tests/v1-dice.test.tsx. Shared-file touch: RaidView.tsx (the die component, the hand-roll flag, the hop delay, the fork roll's tumble, the hold handlers on the existing Roll button). BoardStage and ui/board are untouched; the speed group ("Speed", 1× 2× 4×) is untouched.
- Status: done

## Work performed
- **RaidDie** (own component): a 3D paper cube (six faces with pips, preserve-3d) thrown from the controls to the board's centre (280 ms arc), tumbling (600 ms) onto the seeded face; the thunk at +880 ms (`dice_land`, the medium haptic for a hand roll), the number pops, and the first hop starts 120 ms later (`rollTiming`). The parts divide by speed with floors; a hand roll always tumbles, even at ×4; autopilot at ×4 lands at once. Fallback: where `transform-style: preserve-3d` is not supported, and under reduced motion, the flat face swap with its flash and the same sounds. Keeps the older hooks (`.v5-dice-stage`, `data-settled`, `data-tumble-ms`, `.v5-dice-result`).
- **Fork rolls tumble** (D2-06): a roll whose log entry has no path (it stops at a fork or goes nowhere) now shows the die before its landing card.
- **Hold to roll** (`useHoldToRoll`): pointer-down on the Roll button lifts and rattles its die and fills a 600 ms charge ring; the roll stays on the button's click, so a tap, a click and Enter roll at once, and its name ("Roll dice") is unchanged for raid-actions.mjs.
- The old `DiceTumble` stays in juice/RaidJuice.tsx for its tests; the raid no longer mounts it.

## Evidence & reproducible steps
- `npx vitest run tests/v1-dice.test.tsx` 9/9; with every file that renders the raid (18 files): 332 passed.
- Frame times (Playwright, Chromium /opt/pw-browsers/chromium, 390 × 844, DSF 2, the raid-roll save, 4× CPU throttle, a 500 ms hold then release, 3.5 s window; load average 11–17): idle floor median 16.7 ms (p95 16.8); the roll median 16.7 ms, p95 83–100 ms, 18–22 frames over 33 ms, worst 250–483 ms. The same probe on the step-1 build (the old flat die): median 16.7, p95 67–100, 14–17 frames over 33 ms, worst 250–533 ms. The long frames are the engine's roll and the board's re-render, present either way; the cube adds a few.
- Screenshots: scratchpad pkgD-feel/06-*.png (the raid, the hold, the cube mid-throw at playback ×0.1, the landing) at 390 × 844 and 360 × 640. The four autopilot buttons at 36 px are the raid HUD's (Package A), not this change.

## Open
- One camera move per roll, board tiles with stable keys and the landing stamp's S-tier payout float are BoardStage's and the board team's; the raid HUD rebuild (Autopilot chip, speed pill) is Package A's.
