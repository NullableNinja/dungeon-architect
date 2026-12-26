# 20261226-claude-hotfix-006

- Change ID: 20261226-claude-hotfix-006
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 6 → claude/hotfix-v031
- Base commit / target branch: 0dbd37a / claude/hotfix-v031
- Scope / owned paths: src/v04/engine/firstSession.ts, src/v04/ui/V04App.tsx, tests/hotfix-v031.test.tsx, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- It was the clock, not the rate. `pendingIncome` returns 0 while `interimWaiting` (no `since` stamp), and only `stampInterim` inside the app's `act` sets it, on the next action. The audit's own note says so (redesign-v2 lane 2 AUDIT.md A4: "the clock starts on the next action").
- An interim seated outside `act` was not clocked in by any of the paths that set the company: the initial load, a backup restore, a save-code import or a tab takeover. That covers a save built by the engine (as the audit did), an import, or a restored backup. It read "Collect 0 · 0" until the player tapped something, and the time since the seat was lost.
- Played live in the built app (Playwright, the clock moved 1 h), the interim is clocked in at the win and accrues normally: the office read "Collect 104 0", and after a reload the away sheet offered +80 gold. Souls round to 0 in the first hour at 25% pay; the fraction carries over (A-04).

## Fix
- firstSession.ts: `clockInOnOpen(c, now)` clocks an unstamped interim in from `lastActive` (the last action on record: the seat came from an action no later than that, so this never pays for time before the seat), or from now when no activity is on record or it lies in the future. It does nothing once clocked in.
- V04App.tsx: applied on the initial load, a tab takeover, a backup restore and a save-code import. No rate, cap or rule change.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-006" (engine): an unstamped interim, last active 1 h ago, earns 0 before. After `clockInOnOpen`, 1.00 h is pending with gold > 0, and `claimIncome` pays exactly that. No `lastActive`, or a future one: the clock starts now. Idempotent.
- (app): mounting V04App on that save shows "Your Interim Supervisor banked N gold" with N > 0.
- Both failed before the fix and pass after. v1-polish, v08*, pkgD-first-paycheck and vera29 pass (287). tsc 0.
