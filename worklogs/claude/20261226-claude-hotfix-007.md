# 20261226-claude-hotfix-007

- Change ID: 20261226-claude-hotfix-007
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, hotfix engineer (sent by the lead developer)
- Task ID and branch: v0.31 hotfix bug 7 → claude/hotfix-v031
- Base commit / target branch: 744df76 / claude/hotfix-v031
- Scope / owned paths: src/v04/engine/firstSession.ts, src/v04/engine/raid.ts (comment), tests/hotfix-v031.test.tsx, tests/v1-line-pools.test.ts, PROJECT_LEDGER.md, this log
- Status: done

## Cause
- Not a recent regression: no rule ever guaranteed the win. The first raid's heroes run at the tutorial's 0.45 (`RAID.tutorialMult`), and the v0.8 first session measured about 59/60 wins. The losses are the Heart's two starter monsters losing the turn-12 final-boss fight narrowly (the hero left on 35–55 HP).
- Measured on 200 seeds, today: Auto (bestFork, skill-first picks, build 0, memo 0) lost 6%; hand play lost 31% with random choices and 43% always taking the last option. Always the first option never lost, which is why the first-session e2e never caught it.
- The same rates hold on e56f132 (before sudden death), e0aa039 (sudden death), 582bb89 (gentler sudden-death heals) and the v0.8 first-session commit: 44/100 last, 28/100 random on each. Neither the seed nor the sudden-death heals changed it.

## Fix
- `FIRST_COMPANY.soft` (the existing first-company softening, v1.0 readiness #2) gains Dungeon 1 raid 1 at 40% HP and 50% attack/magic. It uses the same rule as the raid-3 entries: HQ only, no replay, a company that has never sold, so it is exactly a company's first raid (a lost first raid's retry too). Raid 2's spike, every other raid, replays, divisions and sold companies are unchanged.
- Sweep (1,500 seeds × Auto + last/second/random×3 hand policies = 9,000 raids per setting): 100/100 lost 215/500 last; 70/80 lost 16/500; 50/60 lost 2/9,000; 45/55, 40/50 and 35/45 lost 0. 40/50 is one step past the first clean value.
- tests/v1-line-pools.test.ts compared raid 1's heroes field-for-field with `generateRaidParty`. Its company now has `buyouts: 1` (not softened), so it still checks that only the quote fields change.

## Evidence & reproducible steps
- tests/hotfix-v031.test.tsx "hotfix-007": 50 seeds × Auto, first, last and random hand play: every first raid won, and each win seats the Interim Supervisor. The scope test passes: not after a buyout, a replay, a division, raid 2 or D2 raid 1. Before the fix 41/200 were lost and the scope test failed; after, both pass.
- Full vitest after the fix: only v1-line-pools failed (fixed as above). tsc 0. LONG_GUARDS balance: see the hand-back gates.
- Not covered by automation: in-battle stance choices and Red Tape nudges by hand (Red Tape is not open on the first raid).
