import type { CardEffect, CoreId, MonsterId, Role, StatKey, SubId } from '../engine/types';
import { CORE_EFFECTS, MONSTERS } from '../engine/data';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { abbreviate } from '../engine/format';
import { HOARD, hoardCapGold } from '../engine/shift';

export const STAT_NAMES: Record<StatKey | SubId, string> = {
  hp: 'HP', atk: 'attack', def: 'defence', mag: 'magic', res: 'resistance', spd: 'speed', crit: 'crit chance', critdmg: 'crit damage', dodge: 'dodge', goldfind: 'gold find',
};
export const STAT_SHORT: Record<StatKey | SubId, string> = {
  hp: 'HP', atk: 'ATK', def: 'DEF', mag: 'MAG', res: 'RES', spd: 'SPD', crit: 'CRIT', critdmg: 'CRIT DMG', dodge: 'DODGE', goldfind: 'GOLD',
};
export const ROLE_NAMES: Record<Role, string> = { tank: 'Tank', bruiser: 'Bruiser', caster: 'Caster', support: 'Support' };

export function cardText(effect: CardEffect): string {
  const v = effect.value;
  switch (effect.type) {
    case 'stat_pct': return effect.stat === 'crit' || effect.stat === 'dodge' ? `+${v} ${STAT_NAMES[effect.stat]}` : `+${v}% ${STAT_NAMES[effect.stat ?? 'atk']}`;
    case 'heal_after_wave': return `Heal ${v}% HP after each wave`;
    case 'revive_once': return `Revive one fallen monster at ${v}% HP`;
    case 'lifesteal': return `Heal for ${v}% of damage dealt`;
    case 'thorns': return `Reflect ${v}% of damage taken`;
    case 'gold_pct': return `+${v}% gold this shift`;
    case 'souls_pct': return `+${v}% souls this shift`;
    case 'double_strike_chance': return `${v}% chance to strike twice`;
    case 'shield_start': return `Start each wave with a ${v}% HP shield`;
    case 'execute_below': return `Knock out adventurers below ${v}% HP`;
  }
}

export function coreText(core: CoreId): string {
  return Object.entries(CORE_EFFECTS[core]).map(([sub, per]) =>
    sub === 'crit' || sub === 'critdmg' || sub === 'dodge' ? `+${per} ${STAT_NAMES[sub as SubId]}` : sub === 'goldfind' ? `+${per}% gold find` : `×${(1 + (per as number) / 100).toFixed(2)} ${STAT_NAMES[sub as SubId]}`,
  ).join(' · ') + ' per level';
}

/**
 * v0.9 (docs/38): a monster's special as the Tavern and personnel file explain it. Hoard's cap scales with the frontier
 * dungeon, so its line names today's number (2 hours of the newest dungeon's raid income).
 */
export function specialFlavorFor(c: Pick<CompanyState, 'dungeons'>, type: MonsterId): string {
  const text = monsterText(type).specialFlavor;
  if (MONSTERS[type]?.special !== 'hoard') return text;
  return `${text} Full +${HOARD.maxPct}% at ${abbreviate(hoardCapGold(c))} gold banked (${HOARD.capHours} h of your newest dungeon's raid income).`;
}
