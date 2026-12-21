import { CONTENT, type Stats } from './content';
import type { BattleKind } from './combat';
import type { RunState } from './state';

/** Read authored stat effects only. Historical immediate-action upgrades do not reapply. */
function sum(run: RunState, kind: string, targetId?: string): number {
  return (run.upgradeIds ?? []).reduce((total, id) => {
    const effect = CONTENT.upgrades.find(upgrade => upgrade.id === id)?.effect;
    return effect?.kind === kind && (targetId === undefined || effect.targetId === targetId)
      ? total + effect.amount
      : total;
  }, 0);
}

export function monsterStats(run: RunState, definitionId: string): Stats {
  const definition = CONTENT.monsters.find(monster => monster.id === definitionId);
  if (!definition) throw new Error('Unknown monster.');
  return {
    hp: definition.hp + sum(run, 'all-monster-max-hp') + (run.companyBonuses?.guardHp??0),
    attack: definition.attack + sum(run, 'monster-attack', definitionId),
    defense: definition.defense,
  };
}

export function lordAttack(run: RunState): number {
  return CONTENT.lord.attack + sum(run, 'lord-attack') + (run.companyBonuses?.lordAttack??0);
}

export function entryDamage(run: RunState, base: number): number {
  return Math.max(0, base + sum(run, 'entry-trap-damage') + (run.companyBonuses?.trapDamage??0));
}

export function poisonDamage(run: RunState, base: number): number {
  return Math.max(0, base + sum(run, 'poison-tick'));
}

export function battleReward(run: RunState, kind: BattleKind): number {
  return CONTENT.rules.rewards[kind] + (kind === 'champion' ? 0 : sum(run, 'regular-elite-reward')) + (run.contractTier===undefined?0:(run.contractTier-1)*(kind==='champion'?10:4));
}

export function trapCost(run: RunState, trapId: string): number {
  const trap = CONTENT.traps.find(entry => entry.id === trapId);
  if (!trap) throw new Error('Unknown trap.');
  return Math.max(1, trap.cost + sum(run, 'trap-cost'));
}

/** Legal to offer, including persistent bonuses for future rooms, traps or recruits. */
export function eligibleUpgrade(run: RunState, id: string): boolean {
  const upgrade = CONTENT.upgrades.find(entry => entry.id === id);
  if (!upgrade || (!upgrade.repeatable && (run.upgradeIds ?? []).includes(id))) return false;
  const effect = upgrade.effect;
  if (effect.kind === 'repair-core') return run.core.hp < run.core.maxHp;
  if (effect.kind === 'recruit') {
    return run.roster.length + effect.amount <= CONTENT.rules.rosterCapacity
      && CONTENT.monsters.some(monster => monster.id === effect.targetId);
  }
  return true;
}
