# 20261222-claude-v04-company-001

- Change ID: 20261222-claude-v04-company-001
- Date/time (timezone): 2026-12-21 21:30 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: HERO-ROUTE (DEC-036); claude/focused-ptolemy-0g8hln
- Base commit: b3c438c
- Status: see ledger entry

## Work performed
- actions.ts: buy attributes (rank cap, gold), promote (all five at cap), souls fine-tuning (rank 2+), tavern candidates and hiring (rising cost, fills crew slots), lineup by rank slots, XP levels to the rank cap, gear grant/equip/unequip/sell/lock, blacksmith level-up and 3-to-1 merges keeping the highest level (rank 3+, Absurd at rank 9+), shift start/resolve/pick/end with pre-simulated battles (reload-safe, pays once), wave gold/souls/XP, drops with luck-shifted rarity, between-wave healing and KO recovery, floor unlocks. save.ts: versioned v0.4 save under its own key with sanity checks.

## Evidence & reproducible steps
- tests/v04-company.test.ts 16/16; full suite green; tsc clean.

## Outstanding decisions / defects / handoff
- Plan task 4: economy simulator and tuning.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v04-company-001 -->`
