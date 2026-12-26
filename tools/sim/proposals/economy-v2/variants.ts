import type { Variant } from './econv2';
import { ECON_V2 } from '../../../../src/v04/engine/econV2';
const ECON_V2_CURVE = { ...ECON_V2.curve };

/**
 * Economy v2 options (docs/70 §3). "today" is the shipped game. Every option is a patch of exported tuning objects,
 * applied for one run (econv2.ts `withVariant`). Screens (s-*) isolate one lever; A, B and C are the doc's options.
 */
export const VARIANTS: Record<string, Variant> = {
  today: { note: 'shipped values' },
  /** E1b: economy v2 as built (option C, option 2 wiring): the switch on, nothing else patched. */
  v2: { note: 'E1b economy v2 as built', tune: { ECON_V2: { enabled: true } } },
  'v2-h153': { note: 'v2, late hero step ×1.53 / ×1.56', tune: { ECON_V2: { enabled: true, hero: { early: [1, 1.35, 1.3, 1.15], lateDungeonPower: 1.53, lateHpPower: 1.56 } } } },
  'v2-h156': { note: 'v2, late hero step ×1.56 / ×1.59', tune: { ECON_V2: { enabled: true, hero: { early: [1, 1.35, 1.3, 1.15], lateDungeonPower: 1.56, lateHpPower: 1.59 } } } },
  'v2-rp10': { note: 'v2, raidPower 0.10 (later raids in a dungeon tougher)', tune: { ECON_V2: { enabled: true }, RAID: { raidPower: 0.1 } } },
  'v2-rp11': { note: 'v2, raidPower 0.11', tune: { ECON_V2: { enabled: true }, RAID: { raidPower: 0.11 } } },
  'v2-lg113': { note: 'v2, level growth ×1.13', tune: { ECON_V2: { enabled: true, curve: { ...ECON_V2_CURVE, levelGrowth: 1.13 } } } },
  'v2-lg112': { note: 'v2, level growth ×1.12', tune: { ECON_V2: { enabled: true, curve: { ...ECON_V2_CURVE, levelGrowth: 1.12 } } } },
  'v2-next': { note: 'v2, level growth ×1.13 and ranks 8+ at D(r + 4)', tune: { ECON_V2: { enabled: true, curve: { ...ECON_V2_CURVE, levelGrowth: 1.13, rankLateFrom: 7 } } } },
  'v2-r22': { note: 'v2, rank lags more', tune: { ECON_V2: { enabled: true, curve: { ...ECON_V2_CURVE, rankDungeons: 2.2 } } } },
  'v2-h145': { note: 'v2, hero step ×1.45 past D4', tune: { ECON_V2: { enabled: true }, RAID: { lateDungeonPower: 1.45, lateHpPower: 1.48 } } },
  // ---- one-lever screens ----
  's-pot16': { tune: { RAID: { potDungeonGrowth: 1.6 } } },
  's-pot19': { tune: { RAID: { potDungeonGrowth: 1.9 } } },
  's-pot22': { tune: { RAID: { potDungeonGrowth: 2.2 } } },
  's-sup16': { tune: { SUPERVISOR_INCOME: { dungeonGrowth: 1.6, lateGrowth: 1.6 } } },
  's-br': { tune: { EMPIRE_RULES: { branches: true } } },
  's-br19': { tune: { EMPIRE_RULES: { branches: true }, BRANCH: { growth: 1.9 } } },
  's-pot19-br19': { tune: { RAID: { potDungeonGrowth: 1.9 }, EMPIRE_RULES: { branches: true }, BRANCH: { growth: 1.9 } } },
  's-pot22-br22': { tune: { RAID: { potDungeonGrowth: 2.2 }, EMPIRE_RULES: { branches: true }, BRANCH: { growth: 2.2 } } },
  // ---- paired with the hero step (first guesses) ----
  'h-pot16-h134': { tune: { RAID: { potDungeonGrowth: 1.6, lateDungeonPower: 1.34, lateHpPower: 1.37 }, SUPERVISOR_INCOME: { lateGrowth: 1.6, dungeonGrowth: 1.6 } } },
  'h-pot19-h145': { tune: { RAID: { potDungeonGrowth: 1.9, lateDungeonPower: 1.45, lateHpPower: 1.48 }, EMPIRE_RULES: { branches: true }, BRANCH: { growth: 1.9 } } },
  'h-pot19-h155': { tune: { RAID: { potDungeonGrowth: 1.9, lateDungeonPower: 1.55, lateHpPower: 1.58 }, EMPIRE_RULES: { branches: true }, BRANCH: { growth: 1.9 } } },
  'h-pot22-h165': { tune: { RAID: { potDungeonGrowth: 2.2, lateDungeonPower: 1.65, lateHpPower: 1.68 }, EMPIRE_RULES: { branches: true }, BRANCH: { growth: 2.2 } } },
  // ---- split at D4 (ECON_V2 on: D1–D4 keep today's growth) ----
  'x16': { tune: { ECON_V2: { enabled: true, potLateGrowth: 1.6 }, SUPERVISOR_INCOME: { lateGrowth: 1.6 } } },
  'x16-h135': { tune: { ECON_V2: { enabled: true, potLateGrowth: 1.6 }, SUPERVISOR_INCOME: { lateGrowth: 1.6 }, RAID: { lateDungeonPower: 1.35, lateHpPower: 1.38 } } },
  'x19-h145': { tune: { ECON_V2: { enabled: true, potLateGrowth: 1.9, branchLateGrowth: 1.9 }, EMPIRE_RULES: { branches: true }, RAID: { lateDungeonPower: 1.45, lateHpPower: 1.48 } } },
  'x19-h150': { tune: { ECON_V2: { enabled: true, potLateGrowth: 1.9, branchLateGrowth: 1.9 }, EMPIRE_RULES: { branches: true }, RAID: { lateDungeonPower: 1.5, lateHpPower: 1.53 } } },
  'x22-h160': { tune: { ECON_V2: { enabled: true, potLateGrowth: 2.2, branchLateGrowth: 2.2 }, EMPIRE_RULES: { branches: true }, RAID: { lateDungeonPower: 1.6, lateHpPower: 1.63 } } },
  // ---- the doc's options (docs/70 §3) ----
  /** A, "Raises": raids and supervisors ×1.6 a dungeon past D4 (from ×1.42 / ×1.3); bigger, visible partner offers. */
  A: { note: 'A Raises', tune: {
    ECON_V2: { enabled: true, potLateGrowth: 1.6 }, SUPERVISOR_INCOME: { lateGrowth: 1.6 },
    BUYOUT: { base: 3, power: 2.0, sharePct: 2 } } },
  /** B, "Branch ladder": Package C's Branch Offices on, each branch and raid ×1.9 a dungeon past D4, ladder levels ×1.10; hero step ×1.5. */
  B: { note: 'B Branch ladder', tune: {
    ECON_V2: { enabled: true, potLateGrowth: 1.9, branchLateGrowth: 1.9 }, EMPIRE_RULES: { branches: true }, BRANCH: { levelGrowth: 1.10 },
    RAID: { lateDungeonPower: 1.5, lateHpPower: 1.53 }, BUYOUT: { base: 3, power: 2.2, sharePct: 3 } } },
  /** C, "Full tycoon": ×2.2 a dungeon past D4, the ladder as built (×1.06), hero step ×1.6; partners worth +4% each. */
  C: { note: 'C Full tycoon', tune: {
    ECON_V2: { enabled: true, potLateGrowth: 2.2, branchLateGrowth: 2.2 }, EMPIRE_RULES: { branches: true },
    RAID: { lateDungeonPower: 1.6, lateHpPower: 1.63 }, BUYOUT: { base: 3, power: 2.5, sharePct: 4 } } },
  /** B2: B with Package C's ladder as built (levels ×1.06), so the branches carry a real share of the gold. */
  B2: { note: 'B2 Branch ladder, as-built levels', tune: {
    ECON_V2: { enabled: true, potLateGrowth: 1.9, branchLateGrowth: 1.9 }, EMPIRE_RULES: { branches: true },
    RAID: { lateDungeonPower: 1.5, lateHpPower: 1.53 }, BUYOUT: { base: 3, power: 2.2, sharePct: 3 } } },
};
