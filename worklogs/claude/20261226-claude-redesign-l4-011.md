# 20261226-claude-redesign-l4-011

- Change ID: 20261226-claude-redesign-l4-011
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 4 designer
- Task ID and branch: Redesign v2, the economy ladder table in Lane 4 (draft numbers) → claude/redesign-v2-lane4; kit/ and LANGUAGE.md re-taken from origin/claude/redesign-v2 10e978a (folder checkout)
- Base commit / target branch: 66f78e12 / claude/redesign-v2-lane4
- Scope / owned paths: docs/proposals/redesign-v2/lane4/{shared/lane4.js,hq,branch-offices,shots/after}; docs/proposals/redesign-v2/{kit,LANGUAGE.md} (orchestrator copies); PROJECT_LEDGER.md; this log
- Status: done; draft numbers pending Tommy

## Work performed
- The ladder table replaces B2's ×1.9 income: takings per hour D1 150, D2 15K, then 1.5 × 10^(3n−3) (D12 1.5Dc, D13 1.5aa); Branch Offices switch renamed "Today / Draft ladder".
- Rank cap 1 + ⌈n/2⌉ at the frontier: the 20 h rank card reads "Rank cap 8 · rises at Dungeon 15" (fresh: 2 · D3; 3 h: 3 · D5).
- Partners rules unchanged (+3%, ⌊(D−3)^2.2⌋ at the deepest cleared dungeon, doubling rule; 20 h 125, confirmed by the orchestrator).

## Evidence & reproducible steps
- review.cjs: every Lane 4 room 0 fails, 0 errors (superseded case-files/daily-briefing: 1 banned name each). HQ hub shows 0 deep-red buttons by design (its action is the Next card; Defend no longer counts).
