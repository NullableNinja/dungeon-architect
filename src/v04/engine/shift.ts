import { MONSTERS } from './data';
import { TEMPS } from './data05';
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

/** Temp Agency: a temp fights at the crew's median level, with no gear and `TEMPS.strength` of a hire's scaling stats. */
export function tempLevel(company: CompanyState): number {
  const levels = company.monsters.map(m => m.level).sort((a, b) => a - b);
  return levels.length ? Math.max(1, levels[Math.floor((levels.length - 1) / 2)]!) : 1;
}
export const tempId = (n: number, key: string, i: number) => `temp:${n}:${key}:${i}`;
export const isTempId = (id: string) => id.startsWith('temp:');
/** Combatants for `count` temps at one post (`key`, post index `at` picks their types), after the post's monsters. */
export function buildTemps(company: CompanyState, n: number, key: string, at: number, count: number, cards: CardEffect[], carriedHp: Record<string, number>, postMult = 1): Combatant[] {
  const level = tempLevel(company);
  const out: Combatant[] = [];
  for (let i = 0; i < count; i++) {
    const type = TEMPS.types[(at + i) % TEMPS.types.length]!;
    const id = tempId(n, key, i);
    const [unit] = buildCrew({ ...company, monsters: [{ uid: id, type, level, xp: 0, gear: {} }] }, [id], cards, {}, postMult * TEMPS.strength);
    if (!unit) continue;
    // Strength scales attack and toughness, not speed or crit: temps act as often, they just hit softer.
    const maxHp = Math.round(unit.stats.hp);
    const hp = carriedHp[id] === undefined ? maxHp : Math.min(maxHp, carriedHp[id]!);
    if (hp <= 0) continue;
    out.push({ ...unit, name: `Temp ${monsterText(type).name}`, hp });
  }
  return out;
}
