# 20261226-claude-redesign-l4-002

- Change ID: 20261226-claude-redesign-l4-002
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 4 designer
- Task ID and branch: Redesign v2 Lane 4 → claude/redesign-v2-lane4
- Base commit / target branch: 20261226-claude-redesign-l4-001 / claude/redesign-v2-lane4
- Scope / owned paths: docs/proposals/redesign-v2/lane4/data/**, lane4/shared/data.js, lane4/AUDIT.md (S5, T4 wording), PROJECT_LEDGER.md, this log
- Status: done; prototypes still wait for the kit

## Work performed
- `data/extract.ts` (a vitest file with its own config, outside the main suite) reads fresh, 3h, 8h, 20h and v022-40h through the v0.30.0 engine (careerView, promotionGains, branchRows, levelAllPlan, recommendDirector, talents, partnersView, album pages, franchise permits/synergies) and writes data/<save>.json; shared/data.js bundles them for the static prototypes.
- Audit: S5 (partnersView hard-codes "Directors N of 6"; 13 Lords exist) and T4 wording (duplicates can be shredded).

## Evidence & reproducible steps
- `npx vitest run --config docs/proposals/redesign-v2/lane4/data/vitest.config.ts` → 1 passed.
- 20h: rank 7, training 0/50, review 139/30; Level all (1 h window) 9 levels + 3 hires for 146,217 gold; next Strategy node 165 souls; frontier D13 party paladin+rogue, pick basement (no counter); Buyout +52 shares, "sell" advice; Remodel D13 16/16 permits, 7 synergies, +6% income.

## Risks / open
- Numbers are as of the save; the extraction uses a fixed `now` (2026-12-26 18:00 UTC) for timers.

## Handoff
- Next: kit → prototypes.
