import { MONSTERS } from './data';
import { monsterText } from './content';
import { monsterStats } from './stats';
import type { CompanyState } from './company';
import type { Combatant } from './battle';
import type { CardEffect, Stats } from './types';
import { STAT_KEYS } from './types';

/** Crew combatants in lineup order, with run-card stat bonuses and HP carried between waves. */
export function buildCrew(company: CompanyState, cards: CardEffect[], carriedHp: Record<string, number>): Combatant[] {
  const pct = Object.fromEntries(STAT_KEYS.map(k => [k, 0])) as Stats;
  for (const card of cards) if (card.type === 'stat_pct' && card.stat) pct[card.stat] += card.value;
  return company.lineup.flatMap((uid, slot) => {
    const monster = company.monsters.find(m => m.uid === uid);
    if (!monster) return [];
    const base = monsterStats(company, monster);
    const stats = { ...base } as Stats;
    for (const key of STAT_KEYS) stats[key] = key === 'crit' || key === 'dodge' || key === 'critdmg' ? base[key] + pct[key] : base[key] * (1 + pct[key] / 100);
    stats.crit = Math.min(100, stats.crit); stats.dodge = Math.min(60, stats.dodge);
    const spec = MONSTERS[monster.type];
    const maxHp = Math.round(stats.hp);
    const hp = carriedHp[uid] === undefined ? maxHp : Math.min(maxHp, carriedHp[uid]!);
    return [{ id: uid, side: 'crew' as const, name: monsterText(monster.type).name, kind: monster.type, slot, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt, stats, hp }];
  });
}
