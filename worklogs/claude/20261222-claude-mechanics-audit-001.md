# 20261222-claude-mechanics-audit-001

- Change ID: 20261222-claude-mechanics-audit-001
- Date/time (timezone): 2026-12-22 23:30 (America/Chicago)
- Actor / role: Claude, QA / game-systems auditor (sub-agent of the lead developer)
- Task ID and branch: V05-RAID-BOARD (DEC-038) mechanics audit; worktree branch worktree-agent-a8f03ccb12f721fe9, rebased onto claude/focused-ptolemy-0g8hln at 7f8afc2
- Base commit: 1ed798b (v0.6.1), rebased onto b41e869 (v0.7 + v0.7b merged during the audit), then 7f8afc2
- Status: see ledger entry

## Work performed
- Audited the interactions between the raid, staffing, supervisor, inventory, Forge, Treasury, auto-equip, save and v0.7 systems. Findings, repros, root causes and recommendations are in docs/27_MECHANICS_AUDIT.md.
- **tests/audit-invariants.test.ts:**
  - **seeded action fuzzer:** random action sequences over the engine API (v0.6 and v0.7 actions). After every step it checks structural invariants, transition invariants and an identical save round trip;
  - a determinism check and a coverage check;
  - **seeded save fuzzer:** mutates real saves and v1 saves, and truncates saves.
  - AUDIT_SEEDS, AUDIT_STEPS and AUDIT_MUTATIONS deepen the soak.
- **Fixes, each test-first in tests/audit-regressions.test.ts:**
  - **A-01:** the new src/v04/engine/saveGuard.ts shape-checks loaded saves before repair. It covers NaN/overflow stats, uid collisions, a crash resuming a fight without its post, broken floor plans and impossible affixes.
  - **A-02:** raid loot goes through grantItem (the 200-item cap).
  - **A-03:** the cap's auto-sale sells the least valuable junk.
  - **A-04:** supervisor gold, souls and XP fractions carry between collects (DungeonState.incomeDust, Income.dust).
  - **A-17:** the outcome reports XP only when someone trained.
  - **A-19:** promoteMonster frees donors' posts in parked division tracks.
- **Rebase conflicts** (dungeon.ts pendingIncome, raid.ts finishRaid xp/outcome, save.ts imports; then save.ts imports and the ledger tail) were resolved keeping both the v0.7 multipliers and fields and the audit fixes. The save guard was then made v0.7-aware: division tiles, renewal-scaled level cap, buyout share bounds, outcome defaults.

## Evidence & reproducible steps
- `npx tsc --noEmit`: exit 0.
- `npx vitest run` on 7f8afc2: 57 files / 699 tests green.
  - On b41e869, tests/board.test.ts "samples full board games…" timed out intermittently at 5 s under load, with or without the audit files. 7f8afc2 gives it 30 s.
- Soak on v0.6.1: `AUDIT_SEEDS=200 AUDIT_STEPS=500 AUDIT_MUTATIONS=40000 npx vitest run tests/audit-invariants.test.ts` gave 206/206 in 225 s.
- Soak on b41e869 with the v0.7 actions: `AUDIT_SEEDS=150 AUDIT_STEPS=400 AUDIT_MUTATIONS=40000` gave 156/156 in 209 s.
- Soak on 7f8afc2: `AUDIT_SEEDS=60 AUDIT_STEPS=400 AUDIT_MUTATIONS=10000` gave 84/84 across both audit files.
- A-01's regression tests failed on the original save.ts (checked by restoring HEAD's file); A-02, A-03, A-04, A-17 and A-19 failed before their fixes.

## Outstanding decisions / defects / handoff
- **For Tommy:**
  - A-05 (Critical): Leave on turn 0 farms identical gear and re-rolls the tavern;
  - A-06: Leave dominates losing;
  - A-07: staffing a supervised dungeon right before Collect;
  - A-08: device clock cycles (previously decided; recommend a monotonic gear salt);
  - A-18: an item out for audit can be sold, merged or stolen;
  - A-20: buyouts re-earn first-clear and promotion gems.
- **For the UI owner:**
  - A-10: a Heart emptied mid-raid, and the "is empty" text for a knocked-out Heart;
  - A-14: dead BlacksmithScreen.tsx with v0.5 pricing.
- **Notes:** A-09, A-11, A-12, A-13, A-15, A-16.
- **Contract additions:** `DungeonState.incomeDust?`, `Income.dust?`, `src/v04/engine/saveGuard.ts` (`sanitizeCompany`, `sanitizeWorld`).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-mechanics-audit-001 -->`
