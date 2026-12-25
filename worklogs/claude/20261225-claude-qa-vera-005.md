# 20261225-claude-qa-vera-005

- Change ID: 20261225-claude-qa-vera-005
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, QA engineer (Vera's half of doc 65 B2)
- Task ID and branch: doc 65 B2, round 2 at the lead's request → `claude/v1-qa-vera` (no PR)
- Base commit / target branch: d6396b0 (20261225-claude-qa-vera-004) merged with origin/claude/v1-next at f272692 (the Crew screens: Org Chart and the monster file) / claude/focused-ptolemy-0g8hln
- Scope / owned paths: the merge; PROJECT_LEDGER.md (one conflict, append-only: v1-next's entries first, then qa-vera-001…004), this log
- Status: done

## Work performed
- The lead asked for a second round on Package A (Petty Cash, stars, Projects), Package D (the HQ in-tray and Claim all, the reward ladder), Hostile Takeover and Overtime, and the new loot pools on old saves, on the tree with `origin/claude/v1-next` merged in (merge, not rebase). This commit is the merge alone; the fix and the audit follow in -006 and -007.
- Only the ledger conflicted; both histories kept. No source file needed a hand edit.

## Evidence (on the merge, before -006)
- `npx tsc --noEmit`: 0.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts`: 54/54.
- The full suite, the build, the e2e and the 4-seed econ run are recorded at the tip (-007).
