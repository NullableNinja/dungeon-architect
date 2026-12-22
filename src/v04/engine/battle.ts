import { createRng } from '../../engine/rng';
import { TUNING } from './data';
import type { ClassId, ChampionId, MonsterId, Role, Stats } from './types';

/** One fighter in a team battle. Crew stats are already effective (company, gear, cards applied). */
export interface Combatant {
  id: string; side: 'crew' | 'enemy'; name: string; kind: MonsterId | ClassId | ChampionId; slot: number;
  role: Role; attack: 'physical' | 'magic'; special: string; taunt?: boolean; targetsBack?: boolean;
  stats: Stats; hp: number; boss?: boolean; personality?: string;
}
/** Run-card effects that act inside a battle (crew side only). */
export interface BattleMods { lifesteal: number; thorns: number; doubleStrike: number; shieldStart: number; executeBelow: number; reviveCharges: number; reviveHpPct: number }
export type BattleEventKind = 'start' | 'action' | 'damage' | 'heal' | 'miss' | 'shield' | 'status' | 'ko' | 'end';
export interface BattleEvent {
  i: number; kind: BattleEventKind; actor?: string; target?: string; amount?: number; crit?: boolean; special?: string; text: string;
  /** HP of every unit (order of BattleResult.units) after this event. */
  hp: number[];
}
export interface BattleResult {
  units: { id: string; side: 'crew' | 'enemy'; name: string; kind: string; maxHp: number; boss?: boolean; slot: number }[];
  events: BattleEvent[]; winner: 'crew' | 'enemy'; retreat: boolean; actions: number;
  crewHp: Record<string, number>; kills: number; revivesUsed: number; bonusGold: number;
}

interface Live extends Combatant { gauge: number; actions: number; shield: number; stunned: number; poison: { ticks: number; damage: number; from: string } | null; weakened: number; openedCrit: boolean; maxHp: number }

export function simulateBattle({ crew, enemies, seed, mods }: { crew: Combatant[]; enemies: Combatant[]; seed: string; mods: BattleMods }): BattleResult {
  const rng = createRng(seed, 'v04-battle');
  const chance = (percent: number) => percent > 0 && rng.nextFloat() * 100 < percent;
  const units: Live[] = [...crew, ...enemies].map(u => ({ ...u, stats: { ...u.stats }, gauge: 0, actions: 0, shield: 0, stunned: 0, poison: null, weakened: 0, openedCrit: false, maxHp: Math.max(1, Math.round(u.stats.hp)), hp: Math.max(0, Math.round(u.hp)) }));
  const events: BattleEvent[] = [];
  let reviveCharges = mods.reviveCharges, revivesUsed = 0, kills = 0, bonusGold = 0;
  const emit = (kind: BattleEventKind, text: string, extra: Partial<BattleEvent> = {}) =>
    events.push({ i: events.length, kind, text, ...extra, hp: units.map(u => u.hp) });
  const alive = (side: 'crew' | 'enemy') => units.filter(u => u.side === side && u.hp > 0);
  const foes = (u: Live) => alive(u.side === 'crew' ? 'enemy' : 'crew');

  if (mods.shieldStart > 0) for (const u of units) if (u.side === 'crew' && u.hp > 0) u.shield = Math.round(u.maxHp * mods.shieldStart / 100);
  emit('start', `${enemies.length > 1 ? 'A party of adventurers' : 'An adventurer'} barges in!`);

  function pickTarget(attacker: Live): Live | undefined {
    const options = foes(attacker);
    if (!options.length) return undefined;
    const taunt = options.find(o => o.taunt);
    if (taunt) return taunt;
    if (attacker.targetsBack) return options[options.length - 1];
    if (attacker.role === 'caster') return options.reduce((low, o) => (o.hp < low.hp ? o : low));
    return options[0];
  }

  function knockOut(target: Live, by: Live) {
    if (target.side === 'crew' && reviveCharges > 0) {
      reviveCharges -= 1; revivesUsed += 1;
      target.hp = Math.max(1, Math.round(target.maxHp * mods.reviveHpPct / 100));
      emit('heal', `${target.name} refuses to be fired and gets back up!`, { actor: target.id, target: target.id, amount: target.hp, special: 'revive' });
      return;
    }
    emit('ko', `${target.name} is knocked out!`, { actor: by.id, target: target.id });
    if (target.side === 'enemy') {
      kills += 1;
      if (by.special === 'opening_crit') bonusGold += 1;
    }
  }

  function hurt(target: Live, amount: number, attacker: Live, extra: Partial<BattleEvent>) {
    let damage = amount;
    if (target.shield > 0) { const absorbed = Math.min(target.shield, damage); target.shield -= absorbed; damage -= absorbed; }
    target.hp = Math.max(0, target.hp - damage);
    emit('damage', `${attacker.name} hits ${target.name} for ${amount}${extra.crit ? ' — CRITICAL!' : ''}`, { actor: attacker.id, target: target.id, amount, ...extra });
    if (target.hp === 0) { knockOut(target, attacker); return; }
    if (target.side === 'enemy' && attacker.side === 'crew' && mods.executeBelow > 0 && target.hp / target.maxHp * 100 < mods.executeBelow) {
      target.hp = 0;
      emit('status', `${target.name} is let go (Layoffs).`, { actor: attacker.id, target: target.id, special: 'execute' });
      knockOut(target, attacker);
    }
  }

  function strike(attacker: Live, target: Live, scale = 1, special?: string, forceCrit = false, ignoreDefPct = 0) {
    if (attacker.hp <= 0 || target.hp <= 0) return;
    if (chance(target.stats.dodge)) { emit('miss', `${target.name} dodges!`, { actor: attacker.id, target: target.id, special }); return; }
    const magic = attacker.attack === 'magic';
    let power = (magic ? attacker.stats.mag : attacker.stats.atk) * scale;
    if (attacker.weakened > 0) power *= 0.8;
    const defence = (magic ? target.stats.res : target.stats.def) * (1 - ignoreDefPct / 100);
    let damage = Math.max(1, Math.round(power * 100 / (100 + Math.max(0, defence))));
    const crit = forceCrit || chance(attacker.stats.crit);
    if (crit) damage = Math.round(damage * (1.5 + attacker.stats.critdmg / 100));
    hurt(target, damage, attacker, { crit, special });
    if (attacker.side === 'crew' && mods.lifesteal > 0 && attacker.hp > 0) heal(attacker, attacker, Math.round(damage * mods.lifesteal / 100), 'lifesteal', true);
    if (target.side === 'crew' && mods.thorns > 0 && target.hp > 0 && attacker.hp > 0) {
      const back = Math.max(1, Math.round(damage * mods.thorns / 100));
      attacker.hp = Math.max(0, attacker.hp - back);
      emit('damage', `${attacker.name} takes ${back} in office-politics blowback.`, { actor: target.id, target: attacker.id, amount: back, special: 'thorns' });
      if (attacker.hp === 0) knockOut(attacker, target);
    }
    if (target.special === 'stun_attacker' && target.hp > 0 && attacker.hp > 0 && chance(25)) {
      attacker.stunned = 1;
      emit('status', `${target.name} stuns ${attacker.name}!`, { actor: target.id, target: attacker.id, special: 'stun' });
    }
  }

  function heal(healer: Live, target: Live, amount: number, special: string, quiet = false) {
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + Math.max(0, Math.round(amount)));
    if (!quiet || target.hp > before) emit('heal', `${target.name} recovers ${target.hp - before} HP.`, { actor: healer.id, target: target.id, amount: target.hp - before, special });
  }

  function act(u: Live) {
    u.actions += 1;
    if (u.poison) {
      const p = u.poison; u.hp = Math.max(0, u.hp - p.damage); p.ticks -= 1;
      emit('damage', `${u.name} suffers ${p.damage} poison damage.`, { actor: p.from, target: u.id, amount: p.damage, special: 'poison' });
      if (p.ticks <= 0) u.poison = null;
      if (u.hp === 0) { knockOut(u, units.find(x => x.id === p.from) ?? u); return; }
    }
    if (u.stunned > 0) { u.stunned -= 1; emit('status', `${u.name} is stunned and loses a turn.`, { actor: u.id, target: u.id, special: 'stunned' }); return; }
    if (u.weakened > 0) u.weakened -= 1;
    const special = u.actions % TUNING.specialEvery === 0;
    const target = pickTarget(u);
    if (!target) return;
    emit('action', special ? `${u.name} uses a special!` : `${u.name} attacks.`, { actor: u.id, target: target.id, special: special ? u.special : undefined });
    if (u.special === 'opening_crit' && !u.openedCrit) { u.openedCrit = true; strike(u, target, 1, 'opening_crit', true); return; }
    if (!special) {
      strike(u, target);
      if (u.side === 'crew' && chance(mods.doubleStrike)) strike(u, pickTarget(u) ?? target, 1, 'double_strike_card');
      return;
    }
    switch (u.special) {
      case 'double_strike': strike(u, target, 1, 'double_strike'); strike(u, pickTarget(u) ?? target, 1, 'double_strike'); break;
      case 'shield_self': u.shield += Math.round(u.maxHp * 0.2); emit('shield', `${u.name} braces behind a shield.`, { actor: u.id, target: u.id, amount: Math.round(u.maxHp * 0.2), special: 'shield_self' }); strike(u, target); break;
      case 'aoe_magic': for (const f of foes(u)) strike(u, f, 0.6, 'aoe_magic'); break;
      case 'heal_ally': {
        const allies = alive(u.side);
        const neediest = allies.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
        if (neediest.hp < neediest.maxHp) heal(u, neediest, u.stats.mag * 2.2, 'heal_ally'); else strike(u, target);
        break;
      }
      case 'weaken': strike(u, target, 1, 'weaken'); if (target.hp > 0) { target.weakened = 3; emit('status', `${target.name} feels less motivated (attack down).`, { actor: u.id, target: target.id, special: 'weaken' }); } break;
      case 'poison': strike(u, target, 1, 'poison'); if (target.hp > 0) target.poison = { ticks: 3, damage: Math.max(1, Math.round(u.stats.atk * 0.25)), from: u.id }; break;
      case 'pierce': strike(u, target, 1, 'pierce', false, 50); break;
      case 'rage': strike(u, target, 1.8, 'rage'); break;
      case 'haste_party': for (const ally of alive(u.side)) if (ally !== u) ally.gauge += 300; emit('status', `${u.name} plays a power ballad. The party speeds up!`, { actor: u.id, special: 'haste_party' }); break;
      case 'self_heal': heal(u, u, u.maxHp * 0.2, 'self_heal'); strike(u, target); break;
      default: strike(u, target);
    }
  }

  let actions = 0;
  while (alive('crew').length && alive('enemy').length && actions < TUNING.maxActions) {
    const living = units.filter(u => u.hp > 0);
    let next = living[0]!, best = Infinity;
    for (const u of living) {
      const time = Math.max(0, 1000 - u.gauge) / Math.max(1, u.stats.spd);
      if (time < best - 1e-9) { best = time; next = u; }
    }
    for (const u of living) u.gauge += best * Math.max(1, u.stats.spd);
    next.gauge -= 1000;
    act(next);
    actions += 1;
  }
  const crewAlive = alive('crew').length > 0, enemiesAlive = alive('enemy').length > 0;
  // A stalemate at the action cap is a loss: the crew is exhausted (outlasting is not winning).
  const retreat = crewAlive && enemiesAlive;
  const winner: 'crew' | 'enemy' = crewAlive && !enemiesAlive ? 'crew' : 'enemy';
  emit('end', retreat ? 'Overtime! Your exhausted crew clocks out and the adventurers push through.' : winner === 'crew' ? 'Shift saved! The adventurers are out.' : 'Your crew has been cleared out.');
  return {
    units: units.map(u => ({ id: u.id, side: u.side, name: u.name, kind: u.kind, maxHp: u.maxHp, boss: u.boss, slot: u.slot })),
    events, winner, retreat, actions,
    crewHp: Object.fromEntries(units.filter(u => u.side === 'crew').map(u => [u.id, u.hp])),
    kills, revivesUsed, bonusGold,
  };
}
