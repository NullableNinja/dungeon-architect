# 20261222-claude-v07-directors-001

- Change ID: 20261222-claude-v07-directors-001
- Date/time (timezone): 2026-12-22 16:30 (America/Chicago)
- Actor / role: Claude, feature agent (v0.7 Directors and Item Audits), in its own worktree; the lead integrator merges
- Task ID and branch: V05-RAID-BOARD (DEC-038), v0.7a design 2026-12-23 §3, §4, §10; worktree-agent-af05e863cf7f6533c
- Base commit: a35c8dd (claude/focused-ptolemy-0g8hln, v0.6.1 engine)
- Status: see ledger entry

## Work performed
- Directors (`src/v04/engine/directors.ts`): six theme Lords (names from `dungeons.json` `lordName`) join on the first clear of a dungeon of their theme; later first clears of that theme add +1 tenure (+10% stats). `RaidOutcome.director` reports the join or the tenure. Stats are 3 × goblin_grunt base on hp/atk/def/mag/res × 1.12^(level−1) × (1 + 0.1 × tenure) × 1.15^(rank−1); levels cost round(20 × 1.18^(level−1)) souls, max 25 × rank. `DungeonState.director` is the Director's Chair: one Director per chair, one chair per Director, locked during a fight in that dungeon.
- Battle hook (`battle.ts`, fenced `// v0.7 directors`): optional `director?: DirectorConfig` on `simulateBattle`. Auras: goblins +20% atk/mag, hero DoT ticks ×1.5, heroes start poisoned, Ice Shard freeze +15 points. Abilities on the Director's special action (every 3rd): Mob Rule, Late Fees, Compound Interest, Backflow, Overtime (once), Bureaucracy (once). Raid-level auras in `raid.ts`: pot +25%, traps +40% damage, ice-trap freeze +15 points. The Director fronts the final-boss battle (unit id `dir:<theme>`, boss) and defends an unstaffed Heart alone.
- Item Audits (`src/v04/engine/audit.ts`): `ItemInstance.mastery`/`auditDepth`; `itemStats` uses level + mastery (affix scaled the same way); merges keep the max of both. A run is persisted on `CompanyState.audit`; floors are single battles against Internal Auditors; +1 mastery per floor applied to the item at once, Senior Auditor every 10th floor (+3 and bones); HP carries with a 30% heal; cash out any time between floors; entry fee round(20 × RARITY_COST × (1 + mastery/10)) bones.
- Save repair: directors, chairs, mastery, auditDepth, audit run and `auditsRun`; format version stays 2.
- UI: `Directors.tsx` (`DirectorsScreen`, `DirectorChair`, `DungeonPicker`, `DirectorPortrait`), `AuditView.tsx` (setup, floor card, battle via BattleView, Audit Report), `v07.css`; BattleView crowns `dir:` units and names their ability.
- Fixed a stale pre-existing assertion in tests/v05-raid.test.ts (v0.6.1 M2: lastClaim never moves backwards); it failed on the base commit.

## Judgment calls
- Audits never run beside a raid: no start while a raid is in progress, floors pause until it ends, cash out always allowed. The raid is never touched.
- Auditor baseline: a generated dungeon-1 party scaled by rarityMult × (1 + 0.15 × floor) × effectiveLevel/20, the effective level read live (so mastery gained makes later floors harder). Anchoring on the deepest cleared dungeon was tried and rejected: raid heroes are tuned for a whole board (traps, rooms, cards), so a 4-monster crew lost even at 5% of a dungeon-9 party.
- Director art placeholder: the theme's monster type (basement goblin_grunt, crypt skeleton_clerk, vault mimic_accountant, sewer slime_intern, foundry ogre_bouncer, tower goblin_shaman) with a CSS crown.
- Director speed, crit and dodge are not tripled (×3 speed would triple its turns). Compound Interest compounds (1.2 × 1.2^uses). Overtime and Bureaucracy fire once per fight, then the special is a normal hit. Directors are not auto-seated.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean. `npx vitest run`: 41 files / 472 tests passed (new: v07-directors 26, v07-audit 18, v07-dir-audit-ui 11).
- tests/v05-economy.test.ts passes; pacing unchanged because the simulator never seats Directors or audits (pace-a 8 h: first win 0.06 h, dungeon 1 0.78 h, rank 3 3.05 h, dungeon 2 1.87 h). Scratch policy variant, pace-a 20 h: no Directors cleared 11 dungeons (d10 at 18.45 h); seating the strongest Director in the raided dungeon cleared 13 (d10 at 16.93 h); also spending souls on Director levels cleared 11 (souls taken from soul tuning).
- Audit depth on simulated saves (best 4 monsters, their highest and lowest worn item, 3 consecutive runs): 2 h 1–7 floors; 10 h 2–9; 18 h 1–22; 28 h 9–28. Runs get shorter as mastery accumulates.

## Outstanding decisions / defects / handoff
- Mount: DirectorsScreen in the Company tab; DirectorChair on the dungeon home; AuditView in a Drawer from a Gear item (and reopen it on load when `company.audit` is set); show `RaidOutcome.director` on the Quarterly Statement and `auditLabel(item)` and mastery on item cards.
- Selling, merging or salvaging the audited item mid-run is not blocked: floors then refuse with a readable error and cash out still works.
- For the simulator owner: the §10 policy (level Directors, audit at level 100) is not added to simulate.ts.
- Director portraits and full-body art are pending (resource list D1).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-directors-001 -->`
