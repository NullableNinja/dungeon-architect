# 20261226-claude-final-qa-009

- Change ID: 20261226-claude-final-qa-009
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead; the lead asked for the open Mediums fixed before the cut)
- Task ID and branch: REX29-03 · `claude/v1-final-qa`
- Base commit / target branch: 4653336 · hand-back to the lead
- Scope: `src/v04/ui/results/Statement.tsx` (WhyFix), `src/v04/ui/ux2/LossPause.tsx`; test `tests/v029-rex29-03.test.tsx`.
- Status: ready for review.

## Cause
The loss fix's "Do it · 2.3K gold" applies one fix and re-renders at once with the next fix (and its new price) in the same place. A double tap therefore bought the fix shown and then the next one: −4,912 gold for "2.3K"; a triple tap −7,742 (Rex, `tests/audit-probes/v029-pw/staffit.cjs`, 8h).

## Fix
Both "Do it" buttons (the Statement's WhyFix and the LossPause card) arm the tap shield from `-008` after the buy. The rest of that tap train at the same spot is swallowed for 400 ms. A deliberate tap after that buys the next fix, as before. No rule or price change.

## Evidence
- New `tests/v029-rex29-03.test.tsx` (8h save, a lost raid at the frontier):
  - failed before on the Statement (`expected 309 to be 738`);
  - failed again on the pause card with only `LossPause.tsx` reverted;
  - passes after, including "a later tap buys the next fix".
- `tests/v1-ux2.test.tsx` 17/17.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-009 -->`
