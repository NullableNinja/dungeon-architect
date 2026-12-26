# 20261226-claude-redesign-l3-009

- Change ID: 20261226-claude-redesign-l3-009
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3, Partners offer consistency; branch claude/redesign-v2-lane3
- Base commit / target branch: 093b34c / claude/redesign-v2-lane3
- Scope / owned paths: docs/proposals/redesign-v2/lane3/shared/l3.js, lane3/wallet/index.html, PROJECT_LEDGER.md, this log
- Status: ready for review

## Work performed
- The Partners offer now uses the deepest cleared dungeon (the engine's rule, as Lane 4 shows it), not the frontier.
  - 20h has cleared D12: ⌊9^2.2⌋ = 125 (+375%), chip "Partners 0 · offer +125".
  - The row opens at 5 cleared dungeons.

## Evidence & reproducible steps
- The wallet#20h Partners row reads "Partners 0 · offer +125", and K.prestige reads "Sell now: +125 partners · +375% more · worth it now".
- `node docs/proposals/redesign-v2/lane3/tools/check.cjs wallet`: no failures.

## Outstanding decisions / defects / handoff
- Draft numbers pending Tommy.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-009 -->`
