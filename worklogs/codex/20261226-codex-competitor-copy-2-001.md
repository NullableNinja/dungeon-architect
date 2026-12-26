# 20261226-codex-competitor-copy-2-001

- Change ID: 20261226-codex-competitor-copy-2-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Codex, copy delivery and runtime verification
- Task ID and branch: queue item 28, `codex/competitor-copy-2`
- Base / target: `1d7e376687e4eae614fd65d007e2bb6d2bd07169`, `claude/focused-ptolemy-0g8hln`
- Scope: Competitor Analysis copy data, review holds, checker, ledger and this log
- Status: ready for integrator review

## Work performed

- Reconciled the blocked round-one copy with current event ops, boardroom modifiers and exact choice counts. The fresh base reported 40 review holds, one more than Doc 64's planning count.
- Drafted four additional choices, both prize events, 53 outcome lines, 52 card effects and 12 evolved flavours. Added six policy sets, eight rival and CEO detail sets, 64 signs and 16 gossip lines, 22 elite and ambush traits, the Nemesis and Acting CEO text, all 15 premises labels and seven pre-reveal door lines.
- Verified each new section against the live runtime IDs. The Chairman opens with both aides from the configured aide array. Slagworks restarts at 60% HP, and Undertow's aide returns at half HP.
- Left copy integration with Claude. The approved scope is copy data, hold decisions and the checker. Running the stock applier in check mode shows the proposed runtime differences without writing them.

## Verification

- `npx tsc --noEmit` exited 0. `npm run build` exited 0.
- `vitest` content, system and Site Visit suites passed 162/162 across four files.
- `node tools/copy/check-competitor-copy.mjs` exited 0: PASS: 495 entries (224 original, 271 additions)
- `python3 scripts/check_ledger.py --staged` and the whitespace checks passed.
- `node tools/copy/apply-competitor-copy.mjs --check --verbose` reported zero kept lines and exited 1 because 108 proposed copy changes are pending in two runtime files. The same applier run in a scratch copy, followed by the identical check command, exited 0 with 988 matched lines and zero kept. Doc 67 §1.4 requires a zero gate exit on the submitted branch, so the PR is left open for Claude.

## Integration

The current applier covers Part A. Claude extends its mappings for Part B and uses the room-neutral variant pool for Bullseye's pre-entry Walk past option. The protected runtime and the existing apply script are outside this delivery.

## Commit record

- PROJECT_LEDGER.md marker `<!-- change: 20261226-codex-competitor-copy-2-001 -->`.
