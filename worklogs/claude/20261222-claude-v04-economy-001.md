# 20261222-claude-v04-economy-001

- Change ID: 20261222-claude-v04-economy-001
- Date/time (timezone): 2026-12-21 21:35 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: b928de4
- Status: see ledger entry

## Work performed
- simulate.ts: sensible-player policy (promote, hire, cheapest attribute vs gear level-up, souls, merges, best-in-slot equip, card preference, farm-then-retry). Tuning: core attribute levels and monster levels now compound (4%/3%); attribute base 36, ×1.10 per level, ×2.0 per rank; adventurers ×1.07 per floor; gold ×1.065 per floor; promotion adds a performance-review floor; an action-cap stalemate is now a loss (outlasting exploit). Design updated to match; rulings in the work log.

## Evidence & reproducible steps
- tests/v04-economy.test.ts (45 simulated hours, 2 seeds) asserts rank bands; 4-seed 60 h sims: R2 0.43 h, R3 1.22 h, R4 3.2-3.5 h, R5 5.7-6.8 h, R6 9.9-12.5 h, R8 30-35 h; floors ~16 @1h, ~55 @5h, ~66 @10h, ~78 @20h, ~87 @60h. Full suite green; tsc clean.

## Outstanding decisions / defects / handoff
- Plan task 5: mobile UI. Known: late floors slow to ~1 per 5 h after hour 40; offline Overtime and businesses (later ranks) are meant to supply that income.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v04-economy-001 -->`
