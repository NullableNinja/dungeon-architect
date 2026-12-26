# 20261226-claude-final-qa-012

- Change ID: 20261226-claude-final-qa-012
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead)
- Task ID and branch: REX29-02 follow-up (the tap shield was too wide) · `claude/v1-final-qa`
- Base commit / target branch: 9b13fea · hand-back to the lead
- Scope: `src/v04/ui/shell/overlay.ts` (the arm removed), `src/v04/ui/results/Projects.tsx` (File the report and the Overtime File arm it), `src/v04/ui/shell/tapShield.ts` (a new surface takes its tap; header); test `tests/v029-tap-shield.test.tsx` (rewritten around the Takeover's File).
- Status: ready for review.

## Cause
`-008` armed the shield on every pop-up or takeover close in `overlays.release`. The full phone e2e on 9b13fea failed 6 tests on the small phone (360×640): qa-v011 autopilot, three raid-room tests, and tabs on raid-build and raid-roll. In each, closing the away sheet (tier 2.5) armed the shield. The raid's "Open the doors" pop-up was already rendered underneath at the same spot, so the test's next tap on it was swallowed. A quick player would see the same thing. Timing cannot tell that flow from Rex's tap train, so a generic hook in the queue is not clean. The lead allowed this ("if that's clean").

## Fix
- The overlay queue no longer arms the shield.
- The Special Projects commit buttons that close their overlay arm it: the Takeover's "File the report" (the REX29-02 path) and the Overtime lobby's File. These sit alongside the loss fix's "Do it" (REX29-03, `-009`).
- The shield also lets a tap through when it lands in a dialog that opened after the shield armed, because the next surface is not what was under the finger.

## Evidence
- `tests/v029-tap-shield.test.tsx`:
  - "closing a pop-up by itself does not swallow the next tap" failed on 9b13fea and passes after;
  - "a triple tap on the Takeover's File the report …" renders the real `TakeoverView` on the 20 h save with a finished run. It fails with the `Projects.tsx` arm removed and passes with it;
  - "a pop-up that opens after the shield arms takes the tap" failed before the surface rule and passes after.
- `tests/v029-rex29-03.test.tsx` still passes.
- e2e `qa-v011`, `raid-room`, `tabs`, `pkga` and `results`: 90/90 on the rebuilt dist (local config, `vite preview --port 4873`). Full gates are in `-013`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-012 -->`
