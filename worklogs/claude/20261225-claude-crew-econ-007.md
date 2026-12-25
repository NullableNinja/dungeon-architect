# 20261225-claude-crew-econ-007

- Change ID: 20261225-claude-crew-econ-007
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude sub-agent, game systems engineer (Crew economy)
- Task ID and branch: merge origin/claude/focused-ptolemy-0g8hln at ef7461a (v0.17.0) on top of 91c16c6 (-006); gates and the 4-seed re-run on the merged tree
- Status: merged, gates green, not pushed

## Merge
- Conflict: PROJECT_LEDGER.md only (both sides kept). Auto-merged: docs/43, tests/fixtures/css-baseline.json (UPDATE_CSS_BASELINE=1 shows no change).

## 4-seed table (pace-a…pace-d; runner tools/sim/econ.sim.ts, JSON in the session scratchpad crew-build/econ/)
| Guard / band | Rule | Flag off (shipped) | Flag on (Lite + R6) |
|---|---|---|---|
| Roaming continuous: frontier win 8–12 h | 55–70% | 65.2 ✓ | 68.2 ✓ |
| Roaming continuous: frontier win 30–40 h | ≤ 80% | 68.1 ✓ | 67.8 ✓ |
| Roaming continuous: clears/h 30–40 ÷ 8–12 | ≤ 1.2× | 0.96 ✓ | 0.93 ✓ |
| Roaming continuous: depth at 40 h (median) | report | 26.5 | 28 |
| Roaming idle: frontier win 30–40 h | ≤ 80% | 66.8 ✓ | 66.7 ✓ |
| Roaming idle: depth 40 h ÷ continuous | ≤ 1.5× | 1.45 ✓ | 1.41 ✓ |
| Roaming idle: most gold by day 35 (max of 4) | < 1e12 | 1.9e+10 ✓ | 1e+10 ✓ |
| Roaming idle: real days (min) | ≥ 30 | 34 ✓ | 34.3 ✓ |
| Dedicated continuous: frontier win 8–12 h | report | 64.3 ✓ | 66.7 ✓ |
| Dedicated continuous: frontier win 30–40 h | ≤ 80% | 54.5 ✓ | 66.7 ✓ |
| Dedicated continuous: clears/h ratio | report | 0.67 ✓ | 1.04 ✓ |
| Dedicated continuous: depth 40 h ÷ roaming | ≤ 1.2× | 0.89 ✓ | 0.98 ✓ |
| Dedicated idle: frontier win 30–40 h | ≤ 80% | 66.4 ✓ | 63.4 ✓ |
| Dedicated idle: depth 40 h ÷ continuous (doc 44 player) | ≤ 1.5× | 1.38 ✓ | 1.48 ✓ |
| Dedicated idle: depth 40 h ÷ dedicated continuous (info) | info | 1.55 | 1.51 |
| Dedicated idle: real days (min) | ≥ 30 | 34.7 ✓ | 34.3 ✓ |
| Dedicated idle: most gold by day 35 (max of 4) | < 1e12 | 4.5e+09 ✓ | 1.6e+10 ✓ |
| Dedicated 20 h: longest starved (max of 4, min) | ≤ 90 min | 867.1 ✗ | 39 ✓ |
| Dedicated 20 h: desks filled at 8 h (min of 4) | ≥ 90% | 83.9 ✗ | 100 ✓ |
| Dedicated 20 h: desks filled at 20 h (min of 4) | ≥ 90% | 37.5 ✗ | 94.3 ✓ |
| Dedicated 20 h: gold at 20 h (max of 4) | < 1e9 | 1.2e+05 ✓ | 2e+05 ✓ |
real off 812 65.2 3040 68.1 ratio 0.96 h40 [28, 26, 25, 27] peak35 8.7e+07 sec 305

## Gates
- tsc 0; vitest 2,031 passed / 77 skipped / 0 failed (137 files); LONG_GUARDS v10-balance 54 passed (534 s); build OK; art-source validators 13 PASS; processor test and bake check OK; phone suite on :4825 with --retries=1: 73 passed, 0 flaky.

## Prices with the flag on
- 3 h save 172 → 76; 8 h 315 → 107 (60 commons 256,922 → 6,420); 20 h 244 (60 more 198,686 → 28,550).
