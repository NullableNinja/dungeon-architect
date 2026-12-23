# 20261223-claude-v07-review-fixes-001

- Change ID: 20261223-claude-v07-review-fixes-001
- Date/time (timezone): 2026-12-22 18:52 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 3e25167
- Status: see ledger entry

## Work performed
- Engine: cap auto-sale skips the audited and mastered items; Director tenure only from deeper HQ clears (tenureN, repaired in saves); divisions don't re-pay first-clear gems; clock-back never re-rolls an earlier briefing; careers locked mid-raid; contract recruits count as hires; old saves re-place monsters that no longer fit shrunken desks into free desks; buyout collects every supervisor first; Leave refused mid-battle. UI: the audit drawer closes; Skip→Cash out and contract double-taps guarded; Auto-continue countdown pauses under drawers; Home plan keeps 300 px and scrolls at 360; desk and rank-unlock copy corrected; one v0.7 explainer per screen per session; 'No thanks' also skips the guided raid; Directors/Audit buttons get their own class (CSS collision).

## Evidence & reproducible steps
- Full suite 60 files / 716 tests (--maxWorkers=2); new tests/v07-review-fixes.test.ts; tsc clean.

## Outstanding decisions / defects / handoff
- Tommy's approval to publish v0.7.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v07-review-fixes-001 -->`
