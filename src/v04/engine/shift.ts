import { MONSTERS } from './data';
import { monsterText } from './content';
import { monsterStats } from './stats';
import type { CompanyState } from './company';
import type { Combatant } from './battle';
import type { CardEffect, Stats } from './types';
import { STAT_KEYS } from './types';

const SCALING = new Set(['hp', 'atk', 'def', 'mag', 'res']);

/**
 * Combatants for the given monsters in order, with run-card stat bonuses, a post multiplier (room level, boss
 * fortification) on scaling stats, and HP carried over within a raid (0 = knocked out, skipped).
 */
export function buildCrew(company: CompanyState, uids: string[], cards: CardEffect[], carriedHp: Record<string, number>, postMult = 1): Combatant[] {
  const pct = Object.fromEntries(STAT_KEYS.map(k => [k, 0])) as Stats;
  for (const card of cards) if (card.type === 'stat_pct' && card.stat) pct[card.stat] += card.value;
  return uids.flatMap((uid, slot) => {
    const monster = company.monsters.find(m => m.uid === uid);
    if (!monster) return [];
    const base = monsterStats(company, monster);
    const stats = { ...base } as Stats;
    for (const key of STAT_KEYS) {
      stats[key] = key === 'crit' || key === 'dodge' || key === 'critdmg' ? base[key] + pct[key] : base[key] * (1 + pct[key] / 100);
      if (SCALING.has(key)) stats[key] *= postMult;
    }
    stats.crit = Math.min(100, stats.crit); stats.dodge = Math.min(60, stats.dodge);
    const spec = MONSTERS[monster.type];
    const maxHp = Math.round(stats.hp);
    const hp = carriedHp[uid] === undefined ? maxHp : Math.min(maxHp, carriedHp[uid]!);
    if (hp <= 0) return [];
    return [{ id: uid, side: 'crew' as const, name: monster.name ?? monsterText(monster.type).name, kind: monster.type, slot, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt, stats, hp, ...(monster.look ? { look: monster.look } : {}) }];
  }).map((u, slot) => ({ ...u, slot }));
}
