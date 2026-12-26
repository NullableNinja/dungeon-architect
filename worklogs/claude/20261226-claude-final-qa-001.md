# 20261226-claude-final-qa-001

- Change ID: 20261226-claude-final-qa-001
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead, final frozen-build re-check, doc 65 wave 3)
- Task ID and branch: VQ29-04 (Vera v0.29 re-check) · `claude/v1-final-qa`
- Base commit / target branch: `claude/v1-next` 6800d7e (v0.29.0) · hand-back to the lead
- Scope: `src/v04/ui/dungeons/BoardStaff.tsx`; test `tests/v20-dungeons-first.test.tsx`.
- Status: ready for review.

## Cause
On the Dungeons board, Best team and Upgrade posts committed a copy of the company planned at render time (`act(() => plan.company)`). Any action that landed between that render and the commit (a Collect, a staffing change, a raid step) was silently undone. Vera's probe `tests/audit-probes/vera29/board-staff.test.ts` BS2 reverted a +45,935 gold Collect on the 8 h save; the takings stayed pending, so nothing was lost for good. It was the only UI commit on the new screens that bypassed `act(c => …)` on the live company. Severity Low; fixed because it is trivial.

## Fix
Both commits re-plan inside the updater on the live company: `planBestTeam(c, d.n)` (a refused plan leaves the company as it is) and `planUpgradePosts(c, size)` (the sheet now passes the chosen size to `onCommit`). The Undo snapshot and the toast still come from the plan that was shown. No rule or value change.

## Evidence
- New test `VQ29-04 Best team and Upgrade posts commit on the live company…` (a host whose `act` adds +777 gold before the armed commit runs): failed before (`expected 1167 to be 1944`), and failed again with only the Upgrade half reverted; passes after. `tests/v20-dungeons-first.test.tsx` 12/12.
- `npx tsc --noEmit` 0. Full gates are recorded in `20261226-claude-final-qa-00N` (the gate entry).

## Outstanding
- None for this item.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-001 -->`
