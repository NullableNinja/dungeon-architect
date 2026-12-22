# 20261222-claude-v04-review-fixes-001

- Change ID: 20261222-claude-v04-review-fixes-001
- Date/time (timezone): 2026-12-22 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: v0.4 final review fixes; claude/v04-integrate-content
- Status: verified

## Work performed
- Fixed review findings C1, I1, I2, I3, I4 and the re-graded M2 (4× banner/number timing) and M5 (souls past caps), each with a failing test or probe first.

## Evidence & reproducible steps
- npm test 275/275; tsc clean; build OK. Playwright: 4× probe shortest banner 550 ms, ≤4 numbers in the page; rewriting a saved offer to unknown ids and reloading shows 3 valid cards with no errors.

## Outstanding decisions / defects / handoff (deferred minors)
- XP goes to the current lineup if the crew is changed mid-battle.
- Champion name/HP bar clipped ~3 px on 360–375 px screens.
- Mythic merge button enabled below rank 9 (engine refuses with a toast).
- Vanished gear ids fall back to a weapon-slot definition (placeholder ids still resolve).
- Leaving the Floor tab mid-battle restarts the replay.
- Sounds/toasts run inside the state updater (doubled only in dev StrictMode).
- Long rank titles truncate at 360 px with large balances.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v04-review-fixes-001 -->`
