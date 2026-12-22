# 20261222-claude-v07-roster-careers-001

- Change ID: 20261222-claude-v07-roster-careers-001
- Date/time (timezone): 2026-12-22 16:45 (America/Chicago)
- Actor / role: Claude (sub-agent, roster and careers owner) for the lead developer / integrator
- Task ID and branch: v0.7a §12 Employee careers, §13 Expanded Roster, plus Tommy's per-monster rarity scope addition; worktree-agent-ae8bdce6e3bbcbd55
- Base commit: a35c8dd (claude/focused-ptolemy-0g8hln; the worktree was cut from stale main and was moved to this tip before any work)
- Status: see ledger entry

## Work performed
- Roster (§13): 24 new types as data (data07.ts) with roles, specials and unlock ranks; placeholder text in the monsters.json schema (roster07Text.ts); the monsters.json contract now requires only the common eight, so ChatGPT's 8-entry file still loads and new entries fall back one by one.
- Twelve new specials in battle.ts (charm, raise, regrow, gaze, howl, scream, cleanse, hoard, trapcraft, counter, drain, multi), all additive and fenced `// v0.7 roster`; the v0.5 switch is untouched (one dispatch line before it).
- Tavern: tier rolled by rank (rank 6 = 50/30/15/5), then a type of that tier; rank 1 draws exactly as before. Hire price × rarity (1/2/4/8).
- Ranked monsters (Tommy): `MonsterInstance.rarity` (common…mythic) with one stat multiplier 1.0/1.15/1.32/1.52/1.75/2.05 on hp/atk/def/mag/res; a type's tier is its starting rarity; tavern bump one tier up (3/5/8% at ranks 2/4/6; to legendary only for epic types at rank 8+, a quarter as likely); promoteMonster (3 of a type and rarity, up to epic, gold fee, raid and pin rules); Hiring Contract (150 gems, legendary) and Mythic Contract (600 gems) with new-type pity on the third; grantMythic hook.
- Careers (§12): grades from level (+2% per grade), level cap 25 × rank + 25 × renewals (per monster), three paths per type expressed in a 23-kind effect vocabulary (careers.ts) wired into stats, buildCrew, battle, raid (traps, vault, memo, gold, XP, loot rarity, post heal, bones) and dungeon upgrade cost; respec 30 gems; Career Renewal (souls round(50 × 2^stars), +10% stats, keeps everything else).
- Saves: repair `rarity`, `career`, `renewals`, `contractPity`, `mythicPity`, `tavern.rarities`; version stays 2.
- UI: CareerPanel/GradeBadge/RenewalStars (CareerPanel.tsx); RarityBadge, rarityFrameClass, HiringContractCard, PromotePanel (RosterUi.tsx); v07.css; TavernScreen shows rarity badges, per-candidate prices and the contract card; legacy placeholder figures for the new types (art.tsx).
- Simulator: hires the highest-rarity affordable candidate, picks careers at Associate, merges duplicates, signs Hiring Contracts from rank 6.
- Existing tests touched: v05-art (iterate types with art; new types assert the fallback) and v05-raid (stale clock-skew assertion that already failed on a35c8dd after the v0.6.1 "lastClaim never moves backwards" change).

## Evidence & reproducible steps
- `npx tsc --noEmit` clean; `npx vitest run` 41 files / 473 tests passed (new: v07-roster 33, v07-careers 13, v07-roster-ui 10).
- tests/v05-economy.test.ts green. Pacing probe (simulatePacing, seeds pace-a/pace-b), before → after: pace-a 8 h first win 0.06 → 0.06, dungeon 1 0.78 → 0.78, rank 3 3.05 → 2.96, dungeon 2 1.87 → 1.67, rank 4 7.08 → 6.74; 30 h pace-a 19 → 26 dungeons, rank 8 → rank 10; pace-b 23 → 25 dungeons, rank 10 at 29.5 → 26.7 h.

## Outstanding decisions / defects / handoff
- Mount: CareerPanel and PromotePanel in the Crew personnel file, rarityFrameClass on MonsterCard, HiringContractCard in the Treasury; CrewScreen's `MONSTER_LEVEL_CAP(rank)` should pass the monster's renewals; Home/Dungeons build prices should use `tileUpgradeCost` (Foreman discount).
- Tommy: late-game pacing is faster (contracts, merges, careers); bands unchanged.
- ChatGPT: real text for 24 types and 72 career paths, looks (D8/D9).

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v07-roster-careers-001 -->`
