import { shareMult } from './buyout';
import { CORE_EFFECTS, MONSTERS, POINT_STATS, SOUL_EFFECT, STAT_CAPS, TUNING } from './data';
import { RARITY_STAT_MULT } from './data07';
import { monsterRarity } from './recruit';
import { careerEffects, careerMultiplier } from './careers';
import { itemStats } from './forge';
import type { CompanyState } from './company';
import type { MonsterInstance, Stats, SubId } from './types';
import { CONTENT } from './content';
import { applyPersonality } from './party';
import { CORES, SLOTS, STAT_KEYS } from './types';

export type FullStats = Stats & { goldfind: number };
const SCALES_WITH_RANK = new Set(['hp', 'atk', 'def', 'mag', 'res']);

/** Additive company bonus: souls percent for scaling stats, points for crit/critdmg/dodge (cores and souls), core goldfind percent. */
export function companyBonus(company: Pick<CompanyState, 'attributes' | 'soulLevels'>): Record<SubId, number> {
  const bonus = { atk: 0, critdmg: 0, hp: 0, def: 0, spd: 0, dodge: 0, crit: 0, goldfind: 0, mag: 0, res: 0 } as Record<SubId, number>;
  for (const core of CORES) for (const [sub, per] of Object.entries(CORE_EFFECTS[core]) as [SubId, number][]) {
    if (POINT_STATS.has(sub) || sub === 'goldfind') bonus[sub] += per * company.attributes[core];
  }
  for (const [sub, level] of Object.entries(company.soulLevels) as [SubId, number][]) bonus[sub] += SOUL_EFFECT[sub] * level;
  return bonus;
}
/** Compounding multiplier from core levels for scaling stats (atk/hp/def/spd/mag/res). */
export function coreMultiplier(company: Pick<CompanyState, 'attributes'>): Record<SubId, number> {
  const mult = { atk: 1, critdmg: 1, hp: 1, def: 1, spd: 1, dodge: 1, crit: 1, goldfind: 1, mag: 1, res: 1 } as Record<SubId, number>;
  for (const core of CORES) for (const [sub, per] of Object.entries(CORE_EFFECTS[core]) as [SubId, number][]) {
    if (!POINT_STATS.has(sub) && sub !== 'goldfind') mult[sub] *= (1 + per / 100) ** company.attributes[core];
  }
  return mult;
}

/** Effective stats for one monster: (base × level + gear) × (1 + company %) × rank, with point stats added and capped. */
export function monsterStats(company: CompanyState, monster: MonsterInstance): FullStats {
  const base = MONSTERS[monster.type].base;
  const levelMult = (1 + TUNING.monsterLevelGrowth) ** (monster.level - 1);
  const gear: Partial<Record<SubId, number>> = {};
  for (const slot of SLOTS) {
    const uid = monster.gear[slot];
    const item = uid ? company.inventory.find(i => i.uid === uid) : undefined;
    if (!item) continue;
    for (const [stat, value] of Object.entries(itemStats(item, slot)) as [SubId, number][]) gear[stat] = (gear[stat] ?? 0) + value;
  }
  const bonus = companyBonus(company);
  const core = coreMultiplier(company);
  const rankMult = TUNING.rankStatMult ** (company.rank - 1);
  const out = { goldfind: (gear.goldfind ?? 0) } as FullStats;
  for (const key of STAT_KEYS) {
    if (POINT_STATS.has(key)) {
      out[key] = base[key] + (gear[key] ?? 0) + bonus[key];
      continue;
    }
    const raw = (key === 'spd' ? base[key] : base[key] * levelMult) + (gear[key] ?? 0);
    out[key] = raw * core[key] * (1 + bonus[key] / 100) * (SCALES_WITH_RANK.has(key) ? rankMult * TUNING.crewStatMult : 1);
  }
  // v0.7 roster and careers: the monster's rarity, career grade and renewal stars multiply the scaling stats; a career path adds its own.
  const v07 = RARITY_STAT_MULT[monsterRarity(monster)] * careerMultiplier(monster) * shareMult(company);
  for (const key of SCALES_WITH_RANK) out[key as keyof Stats] *= v07;
  for (const e of careerEffects(monster)) {
    if (e.kind !== 'stat_pct') continue;
    for (const key of e.stat === 'all' ? [...SCALES_WITH_RANK] : [e.stat]) {
      if (POINT_STATS.has(key)) out[key as keyof Stats] += e.value;
      else out[key as keyof Stats] *= 1 + e.value / 100;
    }
  }
  // Personality quirk (the same small effects heroes have), e.g. Hearty +15% HP or Reckless glass cannon.
  if (monster.personality) applyPersonality(out, CONTENT.adventurers.personalities.find(p => p.id === monster.personality)?.statEffect);
  out.crit = Math.min(STAT_CAPS.crit, out.crit);
  out.dodge = Math.min(STAT_CAPS.dodge, out.dodge);
  for (const key of STAT_KEYS) out[key] = Math.round(out[key] * 10) / 10;
  return out;
}
