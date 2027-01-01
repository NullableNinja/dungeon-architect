# 20270101-claude-fh-shift-006

- Change ID: 20270101-claude-fh-shift-006
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked S5 2860e80b (stage sizing, short flashes), H1 e7cc9c25 / 9ad2c4fb / 8e92e15b (raids bite, full stage contract, one HP scale, level-1 lap 5 at 60%), K1 8db7640d5 (one name source, acceptance e2e, crew strip of three).
- One HP scale in prep: roster crewFor sets maxHp from crewMaxHp(kind, level) (production HP); the shell test follows.
- Engine: a fork whose paths all land on the same tile no longer pauses (nothing to choose; passing tiles never resolve). New test. This also removed React duplicate-key warnings (two fork cards keyed by the same landing); the fork card key is now its index.
- Evidence: tsc clean (src/shift); vitest src/shift 36 passed, 1 skipped; shift e2e one-shift + acceptance at 320/390/430: 6/6, no duplicate-key warnings.
