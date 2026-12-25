import { createRng } from '../../engine/rng';
import { TUNING } from './data';
import type { BattleSkillId, ClassId, ChampionId, MonsterId, Role, Stats, StatusId } from './types';
import { HOLD_MUSIC, MARK, SKILLS, STATUS, isEvolved, skillLevelMult, type Element } from './skills';
import { HEALER_SPECIALS, INCIDENT_EVERY, INCIDENT_MAX, INCIDENT_STREAM, INCIDENT_TEXT, INCIDENT_TUNING, STANCES, drawIncident, type IncidentId, type StanceId } from './battleControls'; // v0.10 battle controls

/** One fighter in a team battle. Crew stats are already effective (company, gear, cards applied). */
export interface Combatant {
  id: string; side: 'crew' | 'enemy'; name: string; kind: MonsterId | ClassId | ChampionId; slot: number;
  role: Role; attack: 'physical' | 'magic'; special: string; taunt?: boolean; targetsBack?: boolean;
  stats: Stats; hp: number; boss?: boolean; personality?: string;
  /** v0.5: statuses carried in from the board (traps), percent resistances by element, and the art look id. */
  statuses?: StatusId[]; resist?: Partial<Record<Element, number>>; look?: string;
  /** v0.7 Strategy Board (Operations node 10): carried-in statuses hit this many times as hard (default 1). */
  statusPower?: number;
  /** CA rest (docs/58 §5.5): this crew member fires no run skills (the Site Visit's Chaperone, which has its own skill). */
  noSkills?: boolean;
}
/** Run-card effects that act inside a battle (crew side only). */
/**
 * A run skill a crew member fires. v2 P7 (docs/58 §6.3), optional: `every` overrides the skill's cadence and `offset`
 * shifts it (it fires when the actor's action count plus `offset` is a multiple of `every`). Absent, it is v0.5's rule.
 */
export interface SkillMod { id: BattleSkillId; level: number; every?: number; offset?: number;
  /**
   * CA rest, the Merger hooks (docs/58 §6.3), optional and inert when absent: `burnStacks` lets this skill's Burn stack
   * up to that many times its own (Burnout); `all` hits every foe (Policy Update's memo); `crit` always crits
   * (Restructuring's meteor).
   */
  burnStacks?: number; all?: boolean; crit?: boolean }
export interface BattleMods { lifesteal: number; thorns: number; doubleStrike: number; shieldStart: number; executeBelow: number; reviveCharges: number; reviveHpPct: number; skills?: SkillMod[];
  /** v0.7 Strategy Board (R&D): skill damage multiplier (default 1) and the skill level that counts as evolved (default 5). */
  skillPower?: number; evolveAt?: number;
  /** v0.7b divisions (Hell's Kitchen heat): the action count at which Overtime begins (default TUNING.overtimeAt; 0 = from the first action). */
  overtimeFrom?: number;
  /** v0.8 WP-01: a minion-room ambush, so every crew member acts once before the party in round 1. */
  ambush?: boolean;
  // v0.10 battle controls (docs/40): the post's stance, Workplace Incidents, and heroes served a Red Tape complaint.
  stance?: StanceId; incidents?: boolean; stunAtStart?: string[];
  /** v0.10 R-006 board fatigue: statuses the heroes carried in from the board (and the Sewer Lord's opening poison) can't take them below this % of max HP. */
  fatigueFloorPct?: number;
  /** v1.0 readiness #4: this fight plays sudden death (TUNING.suddenDeathAt); the raid sets it from TUNING.suddenDeathFromDungeon. */
  suddenDeath?: boolean;
  /**
   * CA rest, the Merger hooks (docs/58 §6.3), optional and inert when absent or 0. Crew side only. `frozenTakenPct`:
   * a Frozen foe takes this % more from every hit (Cold Shoulder). `thornsShock`: thorns also Shock the attacker
   * (Static Office). `poisonLeechPct`: each poison tick on a foe heals the crew member who poisoned it this % of their
   * max HP (Toxic Positivity). `critBleedPct`: every crit adds a Bleed stack of this % of the striker's power (Paper Trail).
   */
  frozenTakenPct?: number; thornsShock?: boolean; poisonLeechPct?: number; critBleedPct?: number }
export type BattleEventKind = 'start' | 'action' | 'damage' | 'heal' | 'miss' | 'shield' | 'status' | 'ko' | 'end'
  | 'incident'; // v0.10: a Workplace Incident (phase 'warn' one turn ahead, then 'fire')
export interface BattleEvent {
  i: number; kind: BattleEventKind; actor?: string; target?: string; amount?: number; crit?: boolean; special?: string; text: string;
  /** HP of every unit (order of BattleResult.units) after this event. */
  hp: number[];
  /** v0.10: the Workplace Incident this event announces or fires. */
  incident?: IncidentId; phase?: 'warn' | 'fire';
}
export interface BattleResult {
  units: { id: string; side: 'crew' | 'enemy'; name: string; kind: string; maxHp: number; boss?: boolean; slot: number; look?: string }[];
  events: BattleEvent[]; winner: 'crew' | 'enemy'; retreat: boolean; actions: number;
  crewHp: Record<string, number>; kills: number; revivesUsed: number; bonusGold: number;
  /** HP of every unit at the end (v0.5 carries both sides' HP across a raid). */
  finalHp: Record<string, number>;
  /** v0.10: the crew's stance (absent = balanced) and the incidents that fired, with the action count they fired at. */
  stance?: StanceId; incidents?: { at: number; id: IncidentId }[];
}

// v0.7 directors — the seated Director's aura and ability (design v0.7 §3). Optional: without it nothing changes.
export type DirectorAura = 'goblin_attack' | 'dot_boost' | 'pot_bonus' | 'start_poison' | 'trap_damage' | 'freeze_chance'
  // Doc 57 (change 20261225-claude-lords-001): the seven new Lords' own auras, in THEME_IDS order (parking … executive).
  | 'zero_tolerance' | 'please_hold' | 'firewall' | 'mandatory_training' | 'brand_awareness' | 'binding_terms' | 'synergy';
export type DirectorAbility = 'mob_rule' | 'late_fees' | 'compound_interest' | 'backflow' | 'overtime' | 'bureaucracy'
  // Doc 57: the seven new Lords' own abilities, in the same order.
  | 'clamped' | 'transfer' | 'reboot' | 'disciplinary' | 'rebrand' | 'fine_print' | 'delegation';
/** `unit` is the crew Combatant id of the Director when it fights in this battle (the final boss); the aura applies regardless. */
export interface DirectorConfig { aura: DirectorAura; ability: DirectorAbility; unit?: string;
  /** v0.10 R-081: aura multiplier (level, and ×2 against a party it counters); absent = 1. */
  power?: number }
/**
 * Doc 57 (change 20261225-claude-lords-001): the seven new Lords' numbers. Every effect is scaled by the Director's
 * aura power (R-081) where it says `× power`, and none applies unless that Lord's aura or ability is the one in force.
 * - Zero Tolerance (parking): statuses a hero carries in from a trap tile hit `1 + zeroTolerancePct% × power` times as
 *   hard (the Operations-node `statusPower` rule: DoT damage, and freeze and shock turns).
 * - Please Hold (callcentre): every hero starts the fight with its turn gauge set back `holdGauge × power` (a turn is
 *   1000), at most `holdGaugeMax`.
 * - Firewall (servers), Brand Awareness (marketing): their monster types +`typeAttackPct% × power` attack and magic.
 * - Mandatory Training (hr): its monster types +`trainingDefPct% × power` defence and resistance.
 * - Binding Terms (legal): heals on heroes −`bindingHealPct% × power`, at most −`bindingHealMax`%.
 * - Synergy (executive): with two or more of its types in the crew, each adds `synergySharePct% × power` (at most
 *   `synergyShareMax`%) of the others' attack and magic to its own.
 * - Clamped: hits the hardest-hitting hero and stuns it for `clampTurns` turns (every special). Disciplinary Hearing:
 *   once a fight, the hardest-hitting hero is stunned for `suspendTurns` turns. Transferring You Now: the hero next to
 *   act goes to the back of the line and its turn gauge restarts. Turned Off and On Again: every hero loses its shield
 *   and its turn progress. Rebrand: a hero's shield becomes Shock; a hero without one is Weakened. Fine Print: each
 *   hero's next heal hurts it instead. Delegation: repeats the last special a crew member used (a plain hit if none).
 */
export const LORD_TUNING = {
  zeroTolerancePct: 50, holdGauge: 300, holdGaugeMax: 1000, typeAttackPct: 20, trainingDefPct: 30,
  bindingHealPct: 30, bindingHealMax: 60, synergySharePct: 15, synergyShareMax: 50, clampTurns: 1, suspendTurns: 3,
};
/** Doc 57: the monster types each type aura lifts (doc 57 §2.3, §2.4, §2.5, §2.7; existing types only). */
export const LORD_KINDS: Record<'firewall' | 'mandatory_training' | 'brand_awareness' | 'synergy', readonly MonsterId[]> = {
  firewall: ['gremlin_it', 'kobold_trap_technician'], mandatory_training: ['spider_hr', 'cultist_compliance_officer'],
  brand_awareness: ['imp_marketing', 'succubus_sales_rep'], synergy: ['archdemon_vp', 'dragon_cfo', 'hydra_board_member'],
};
// end v0.7 directors
// v0.7 roster: extra combatant fields (declaration merging keeps the v0.5 interface untouched).
/** In-battle part of a monster's career path (v0.7, built by shift.ts careerBattle). */
export interface CareerBattle {
  shieldStartPct?: number; ignoreDefPct?: number; skillLevel?: number; healPct?: number; lifesteal?: number; weakenOnHit?: number;
  splashPct?: number; poisonStack?: boolean; cleanseOnce?: boolean;
  /** Percent change to the opposing side's stats while this unit is in the fight (negative values). */
  enemyPct?: Partial<Record<'atk' | 'mag' | 'def' | 'res' | 'spd', number>>;
}
export interface Combatant {
  /** v0.7 Hoard special: damage bonus percent from banked gold (already capped). */
  hoardPct?: number;
  career?: CareerBattle;
}
// end v0.7 roster

interface Dot { ticks: number; damage: number; from: string }
interface Live extends Combatant { gauge: number; actions: number; shield: number; stunned: number; poison: Dot | null; weakened: number; openedCrit: boolean; maxHp: number;
  burn: Dot | null; bleed: Dot | null; shock: number; frozen: number; glacier: boolean }
// v0.7 roster: per-fight state for the new specials (optional, so the v0.5 initialiser stays as it is).
interface Live { charmed?: number; howl?: number; raiseUsed?: boolean; cleanseUsed?: boolean }
// v0.10 incidents: turns left without crits (Power cut) and at reduced damage (Mandatory fun), and a turn to sit out.
interface Live { noCrit?: number; fun?: number; drill?: number }
// v2 P7 (docs/58 §6.2): Audit Trail's mark, actions left (the marked unit takes MARK.damageTakenPct% more damage).
interface Live { marked?: number }
// Doc 57 Lords: a place in the line after a transfer (higher = further back) and a Fine Print clause on the next heal.
interface Live { line?: number; finePrint?: boolean }
/** v0.7 roster tuning (design §13). */
export const ROSTER_TUNING = { raiseHpPct: 30, regrowPct: 6, howlPct: 20, howlActions: 2, screamChance: 40, cleanseHealMag: 1.6, hoardCapPct: 50,
  counterPct: 50, drainPct: 50, multiHits: 3, multiScale: 0.5, enemyPctCap: 30 };
// end v0.7 roster

export function simulateBattle({ crew, enemies, seed, mods, director }: { crew: Combatant[]; enemies: Combatant[]; seed: string; mods: BattleMods; director?: DirectorConfig }): BattleResult {
  const rng = createRng(seed, 'v04-battle');
  const chance = (percent: number) => percent > 0 && rng.nextFloat() * 100 < percent;
  const units: Live[] = [...crew, ...enemies].map(u => ({ ...u, stats: { ...u.stats }, gauge: 0, actions: 0, shield: 0, stunned: 0, poison: null, weakened: 0, openedCrit: false, maxHp: Math.max(1, Math.round(u.stats.hp)), hp: Math.max(0, Math.round(u.hp)),
    burn: null, bleed: null, shock: 0, frozen: 0, glacier: false }));
  const events: BattleEvent[] = [];
  let reviveCharges = mods.reviveCharges, revivesUsed = 0, kills = 0, bonusGold = 0;
  const emit = (kind: BattleEventKind, text: string, extra: Partial<BattleEvent> = {}) =>
    events.push({ i: events.length, kind, text, ...extra, hp: units.map(u => u.hp) });
  let lineSeq = 0; // doc 57 Lords: transfers so far (0 = nobody moved, so the line is the units' own order)
  const alive = (side: 'crew' | 'enemy') => { const list = units.filter(u => u.side === side && u.hp > 0); return lineSeq ? list.sort((a, b) => (a.line ?? 0) - (b.line ?? 0)) : list; };
  const foes = (u: Live) => alive(u.side === 'crew' ? 'enemy' : 'crew');
  const overtimeAt = Math.max(0, mods.overtimeFrom ?? TUNING.overtimeAt); // v0.7b divisions
  // v1.0 readiness #4: sudden death (both sides): from `suddenAt` the fight's clock runs `suddenDeathSpeed`× faster.
  const suddenAt = mods.suddenDeath ? TUNING.suddenDeathAt : 0, speed = suddenAt > 0 ? Math.max(1, TUNING.suddenDeathSpeed) : 1;
  /** The fight's clock after `a` actions: actions up to sudden death, then `speed` a turn. */
  const clock = (a: number) => (suddenAt > 0 && a > suddenAt ? suddenAt + (a - suddenAt) * speed : a);
  const sudden = () => (suddenAt > 0 && actions >= suddenAt ? speed : 1);
  const overtime = () => clock(actions) >= overtimeAt;
  // Sudden death scales heals by speed^suddenDeathHealExp (6^0.75 ≈ 3.8×), between damage over time (√6) and hits (6×): ×6 heals let a healer party out-heal
  // the clock (Vera VQ recommended √6; 0.75 keeps the dedicated-player guard, 2026-12-25; Tommy's "neither of us could kill the other").
  const healScale = () => (overtime() ? TUNING.overtimeHeal : 1) * sudden() ** TUNING.suddenDeathHealExp;

  if (mods.ambush) for (const u of units) if (u.side === 'crew') u.gauge = 1000; // v0.8 WP-01: ambush
  if (mods.shieldStart > 0) for (const u of units) if (u.side === 'crew' && u.hp > 0) u.shield = Math.round(u.maxHp * mods.shieldStart / 100);
  // v0.7 roster: career shields and career auras that lower the other side's stats (each stat capped at −30%).
  for (const u of units) if (u.hp > 0 && u.career?.shieldStartPct) u.shield += Math.round(u.maxHp * u.career.shieldStartPct / 100);
  for (const side of ['crew', 'enemy'] as const) {
    const pct: Record<string, number> = {};
    for (const u of units) if (u.side === side && u.hp > 0) for (const [k, value] of Object.entries(u.career?.enemyPct ?? {})) pct[k] = (pct[k] ?? 0) + value!;
    for (const [k, value] of Object.entries(pct)) for (const o of units) if (o.side !== side) o.stats[k as keyof Stats] *= 1 + Math.max(-ROSTER_TUNING.enemyPctCap, value) / 100;
  }
  // end v0.7 roster
  // v0.10 stances: the crew's attack and defence, the boss Protect guards, and Focus healer's targeting.
  const stance = STANCES[mods.stance ?? 'balanced'] ?? STANCES.balanced;
  // ATK scales attack and magic. DEF scales the damage a hit does to the crew (÷ 1 + DEF%), as if it were the whole
  // defence: the stat itself sits inside 100 / (100 + DEF), where ±20% was worth only 3–6% at the frontier (docs/40 §3).
  if (stance.atkPct) for (const u of units) if (u.side === 'crew') { u.stats.atk *= 1 + stance.atkPct / 100; u.stats.mag *= 1 + stance.atkPct / 100; }
  const guardMult = 1 / (1 + stance.defPct / 100);
  const crewUnits = units.filter(u => u.side === 'crew');
  const ward = stance.guardPct ? crewUnits.find(u => u.boss) ?? crewUnits[0] : undefined;
  for (const id of mods.stunAtStart ?? []) { const u = units.find(x => x.id === id && x.side === 'enemy' && x.hp > 0); if (u) u.stunned = Math.max(u.stunned, 1); }
  // end v0.10 stances
  // Doc 57 Lords: Zero Tolerance makes a hero's carried trap statuses hit harder (the statusPower rule).
  const fined = director?.aura === 'zero_tolerance' ? 1 + LORD_TUNING.zeroTolerancePct / 100 * (director.power ?? 1) : 1;
  for (const u of units) for (const status of u.statuses ?? []) if (u.hp > 0) {
    const power = (u.statusPower ?? 1) * (u.side === 'enemy' ? fined : 1);
    applyStatus(u, u, status, Math.round(u.maxHp * ((STATUS as Record<string, { pctMaxHp?: number }>)[status]?.pctMaxHp ?? 0) / 100 * power), true);
    if (power > 1 && status === 'freeze') u.frozen = Math.round(u.frozen * power);
    if (power > 1 && status === 'shock') u.shock = Math.round(u.shock * power);
  }
  // v0.7 directors — aura setup, ability state and hooks. Every hook is a no-op when `director` is undefined.
  let crewOvertime = false, bureaucracyDone = false, compoundUses = 0;
  const hasted = new Map<Live, number>();
  const auraPow = director?.power ?? 1; // v0.10 R-081: Directors scale with level and counter parties
  const freezeBonus = director?.aura === 'freeze_chance' ? 15 * auraPow : 0;
  const dotMult = (u: Live) => (director?.aura === 'dot_boost' && u.side === 'enemy' ? 1 + 0.5 * auraPow : 1);
  if (director?.aura === 'goblin_attack') for (const u of units) if (u.side === 'crew' && String(u.kind).includes('goblin')) { u.stats.atk *= 1 + 0.2 * auraPow; u.stats.mag *= 1 + 0.2 * auraPow; }
  // v0.10 R-081: the Sewer Lord's opening poison scales too, and (self-applied) it stops at the fatigue floor like a trap.
  if (director?.aura === 'start_poison') for (const u of units) if (u.side === 'enemy' && u.hp > 0) applyStatus(u, u, 'poison', Math.round(u.maxHp * STATUS.poison.pctMaxHp / 100 * auraPow), true);
  // ---------- doc 57 Lords: the seven new auras (each a no-op unless it is the aura in force) ----------
  if (fined > 1) for (const u of units) if (u.side === 'enemy' && u.hp > 0 && u.statuses?.length) emit('status', `${u.name} is ticketed. The trap's ${u.statuses.join(' and ')} hits harder.`, { target: u.id, special: 'fined' });
  if (director?.aura === 'please_hold') for (const u of units) if (u.side === 'enemy' && u.hp > 0) {
    u.gauge -= Math.min(LORD_TUNING.holdGaugeMax, Math.round(LORD_TUNING.holdGauge * auraPow));
    emit('status', `${u.name} is on hold.`, { target: u.id, special: 'on_hold' });
  }
  const typeAura = director?.aura === 'firewall' || director?.aura === 'brand_awareness' ? LORD_KINDS[director.aura] : null;
  if (typeAura) for (const u of units) if (u.side === 'crew' && typeAura.includes(u.kind as MonsterId)) { u.stats.atk *= 1 + LORD_TUNING.typeAttackPct / 100 * auraPow; u.stats.mag *= 1 + LORD_TUNING.typeAttackPct / 100 * auraPow; }
  if (director?.aura === 'mandatory_training') for (const u of units) if (u.side === 'crew' && LORD_KINDS.mandatory_training.includes(u.kind as MonsterId)) { u.stats.def *= 1 + LORD_TUNING.trainingDefPct / 100 * auraPow; u.stats.res *= 1 + LORD_TUNING.trainingDefPct / 100 * auraPow; }
  if (director?.aura === 'synergy') {
    const board = units.filter(u => u.side === 'crew' && u.hp > 0 && LORD_KINDS.synergy.includes(u.kind as MonsterId));
    const share = Math.min(LORD_TUNING.synergyShareMax, LORD_TUNING.synergySharePct * auraPow) / 100;
    const atk = board.reduce((t, u) => t + u.stats.atk, 0), mag = board.reduce((t, u) => t + u.stats.mag, 0);
    if (board.length >= 2) for (const u of board) { const own = { atk: u.stats.atk, mag: u.stats.mag }; u.stats.atk += share * (atk - own.atk); u.stats.mag += share * (mag - own.mag); }
  }
  /** Binding Terms: what a heal on hero `u` is worth (1 = the whole heal). */
  const healTerms = (u: Live) => (director?.aura === 'binding_terms' && u.side === 'enemy' ? 1 - Math.min(LORD_TUNING.bindingHealMax, LORD_TUNING.bindingHealPct * auraPow) / 100 : 1);
  let suspended = false, lastCrewSpecial: string | null = null;
  /** The foe who hits hardest (attack or magic), as Audit Trail and the Audit incident read it. */
  const hardestHitter = (list: Live[]) => list.reduce<Live | undefined>((a, b) => (!a || Math.max(b.stats.atk, b.stats.mag) > Math.max(a.stats.atk, a.stats.mag) ? b : a), undefined);
  // end doc 57 Lords
  /** Mob Rule wears off after the hasted unit's next two actions. */
  function directorTick(u: Live) {
    const left = hasted.get(u);
    if (left === undefined) return;
    if (left <= 1) { hasted.delete(u); u.stats.spd /= 1.3; } else hasted.set(u, left - 1);
  }
  /** The Director's ability on its special action; false = no ability this turn (fall back to a normal special). */
  function directorTurn(u: Live, target: Live): boolean {
    if (!director || u.id !== director.unit) return false;
    const heroes = foes(u);
    switch (director.ability) {
      case 'mob_rule':
        for (const ally of alive(u.side)) { if (!hasted.has(ally)) ally.stats.spd *= 1.3; hasted.set(ally, 2); }
        emit('status', `${u.name} declares Mob Rule! The crew speeds up.`, { actor: u.id, special: 'mob_rule' });
        return true;
      case 'late_fees': {
        let drained = 0;
        for (const h of heroes) { const fee = Math.max(1, Math.round(h.maxHp * 0.08)); drained += fee; hurt(h, fee, u, { special: 'late_fees' }); }
        heal(u, u, drained, 'late_fees');
        return true;
      }
      case 'compound_interest':
        strike(u, target, 1.2 * 1.2 ** compoundUses, 'compound_interest');
        compoundUses += 1;
        return true;
      case 'backflow': {
        const base = Math.max(1, Math.round(u.stats.atk * 0.25));
        for (const h of heroes) applyStatus(u, h, 'poison', h.poison ? base * 2 : base);
        return true;
      }
      case 'overtime':
        if (crewOvertime) return false;
        crewOvertime = true;
        emit('status', `${u.name} calls Overtime early! The crew hits harder for the rest of the fight.`, { actor: u.id, special: 'overtime' });
        return true;
      case 'bureaucracy':
        if (bureaucracyDone) return false;
        bureaucracyDone = true;
        for (const h of heroes) applyStatus(u, h, 'freeze', 0);
        return true;
      // ---------- doc 57 Lords: the seven new abilities ----------
      case 'clamped': {
        const who = hardestHitter(heroes);
        if (!who) return false;
        strike(u, who, 1, 'clamped');
        if (who.hp > 0) { who.stunned = Math.max(who.stunned, LORD_TUNING.clampTurns); emit('status', `${who.name} is clamped and can't move.`, { actor: u.id, target: who.id, special: 'clamped' }); }
        return true;
      }
      case 'disciplinary': {
        const who = hardestHitter(heroes);
        if (suspended || !who) return false;
        suspended = true;
        who.stunned = Math.max(who.stunned, LORD_TUNING.suspendTurns);
        emit('status', `${who.name} is suspended pending a hearing.`, { actor: u.id, target: who.id, special: 'suspended' });
        return true;
      }
      case 'transfer': {
        const next = heroes.reduce<Live | undefined>((a, b) => (!a || b.gauge > a.gauge ? b : a), undefined);
        if (!next) return false;
        next.line = ++lineSeq; next.gauge = Math.min(next.gauge, 0);
        emit('status', `${next.name} is transferred to the back of the line.`, { actor: u.id, target: next.id, special: 'transferred' });
        return true;
      }
      case 'reboot':
        for (const h of heroes) { h.shield = 0; h.gauge = Math.min(h.gauge, 0); emit('status', `${h.name} is switched off and on again.`, { actor: u.id, target: h.id, special: 'rebooted' }); }
        return true;
      case 'rebrand':
        for (const h of heroes) {
          if (h.shield > 0) { h.shield = 0; applyStatus(u, h, 'shock', 0); }
          else { h.weakened = Math.max(h.weakened, 3); emit('status', `${h.name} has been rebranded (attack down).`, { actor: u.id, target: h.id, special: 'weaken' }); }
        }
        return true;
      case 'fine_print':
        for (const h of heroes) { h.finePrint = true; emit('status', `${h.name} signs the Fine Print. Their next heal will hurt.`, { actor: u.id, target: h.id, special: 'fine_print' }); }
        return true;
      case 'delegation': {
        if (!lastCrewSpecial) return false;
        const own = u.special;
        u.special = lastCrewSpecial;
        emit('status', `${u.name} delegates the last move to himself.`, { actor: u.id, special: 'delegation' });
        try { attackStep(u, target, true); } finally { u.special = own; }
        return true;
      }
    }
    return false;
  }
  // end v0.7 directors
  emit('start', `${enemies.length > 1 ? 'A party of adventurers' : 'An adventurer'} barges in!`);
  for (const id of mods.stunAtStart ?? []) { const u = units.find(x => x.id === id && x.stunned > 0); if (u) emit('status', `Red Tape! ${u.name} is served a complaint and must respond in writing.`, { target: u.id, special: 'stun' }); } // v0.10
  if (overtimeAt === 0) emit('status', 'OVERTIME from the first swing! Everyone hits harder and heals less.', { special: 'overtime' }); // v0.7b divisions

  function pickTarget(attacker: Live): Live | undefined {
    const options = foes(attacker);
    if (!options.length) return undefined;
    // v0.10 Focus healer: a hero healer first, else the most wounded hero, past any taunt.
    if (stance.focusHealer && attacker.side === 'crew') return options.find(o => HEALER_SPECIALS.includes(o.special)) ?? options.reduce((low, o) => (o.hp < low.hp ? o : low));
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
    if (target.marked && jumpMark) markStrongest(by, target.side); // v2 P7: Full Audit, the mark jumps on a KO
    if (target.side === 'enemy') {
      kills += 1;
      if (by.special === 'opening_crit') bonusGold += 1;
    }
  }

  function hurt(target: Live, raw: number, attacker: Live, extra: Partial<BattleEvent>) {
    // v0.10 Protect: the healthiest other crew member takes a share of each hero hit aimed at the boss.
    if (ward && target === ward && attacker.side === 'enemy' && extra.special !== 'protect') {
      const guard = alive('crew').filter(u => u !== ward).reduce<Live | undefined>((best, u) => (!best || u.hp > best.hp ? u : best), undefined);
      const part = guard ? Math.round(raw * stance.guardPct! / 100) : 0;
      if (guard && part > 0) { raw -= part; hurt(guard, part, attacker, { special: 'protect' }); if (target.hp <= 0) return; }
    }
    if (guardMult !== 1 && target.side === 'crew') raw = Math.max(1, Math.round(raw * guardMult)); // v0.10 stance DEF
    if (mods.frozenTakenPct && target.side === 'enemy' && target.frozen > 0 && attacker.side === 'crew') raw = Math.max(1, Math.round(raw * (1 + mods.frozenTakenPct / 100))); // CA rest: Cold Shoulder
    const shocked0 = target.shock > 0 ? Math.round(raw * (1 + STATUS.shock.damageTakenPct / 100)) : raw;
    const shocked = target.marked ? Math.round(shocked0 * (1 + MARK.damageTakenPct / 100)) : shocked0; // v2 P7: Audit Trail's mark
    const amount = Math.round((overtime() || (crewOvertime && attacker.side === 'crew') ? shocked * TUNING.overtimeDamage : shocked) * sudden()); // v0.7 directors: early Overtime; v1.0 sudden death
    let damage = amount;
    if (target.shield > 0) { const absorbed = Math.min(target.shield, damage); target.shield -= absorbed; damage -= absorbed; }
    target.hp = Math.max(0, target.hp - damage);
    emit('damage', extra.special === 'protect' ? `${target.name} steps in and takes ${amount} for the boss.` : `${attacker.name} hits ${target.name} for ${amount}${extra.crit ? ' — CRITICAL!' : ''}`, { actor: attacker.id, target: target.id, amount, ...extra }); // v0.10 Protect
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
    if (attacker.fun) power *= 1 + INCIDENT_TUNING.funAtkPct / 100; // v0.10 Mandatory fun
    power *= rosterPower(attacker); // v0.7 roster: Howl, Hoard
    const defence = (magic ? target.stats.res : target.stats.def) * (1 - Math.min(100, ignoreDefPct + (attacker.career?.ignoreDefPct ?? 0)) / 100);
    let damage = resisted(target, magic ? 'magic' : 'physical', Math.max(1, Math.round(power * 100 / (100 + Math.max(0, defence)))));
    const crit = forceCrit || (!attacker.noCrit && chance(attacker.stats.crit)); // v0.10 Power cut
    if (crit) damage = Math.round(damage * (1.5 + attacker.stats.critdmg / 100));
    hurt(target, damage, attacker, { crit, special });
    if (crit) critBleed(attacker, target); // CA rest: Paper Trail
    if (attacker.side === 'crew' && mods.lifesteal > 0 && attacker.hp > 0) heal(attacker, attacker, Math.round(damage * mods.lifesteal / 100), 'lifesteal', true);
    if (target.side === 'crew' && mods.thorns > 0 && target.hp > 0 && attacker.hp > 0) {
      const back = Math.max(1, Math.round(damage * mods.thorns / 100));
      attacker.hp = Math.max(0, attacker.hp - back);
      emit('damage', `${attacker.name} takes ${back} in office-politics blowback.`, { actor: target.id, target: attacker.id, amount: back, special: 'thorns' });
      if (attacker.hp === 0) knockOut(attacker, target);
      else if (mods.thornsShock) applyStatus(target, attacker, 'shock', 0); // CA rest: Static Office
    }
    if (target.special === 'stun_attacker' && target.hp > 0 && attacker.hp > 0 && chance(25)) {
      attacker.stunned = 1;
      emit('status', `${target.name} stuns ${attacker.name}!`, { actor: target.id, target: attacker.id, special: 'stun' });
    }
    rosterAfterHit(attacker, target, damage); // v0.7 roster: Drain, Counter, career lifesteal and weaken
  }

  function resisted(target: Live, element: Element, damage: number): number {
    const pct = target.resist?.[element] ?? 0;
    return pct ? Math.max(1, Math.round(damage * (1 - pct / 100))) : damage;
  }

  function applyStatus(source: Live, target: Live, status: StatusId, damage: number, quiet = false, stack = false) {
    if (target.hp <= 0) return;
    const dot = (key: 'burn' | 'poison' | 'bleed', ticks: number, stack = false) => {
      const d = Math.max(1, damage);
      const old = target[key];
      target[key] = stack && old ? { ticks: Math.max(old.ticks, ticks), damage: old.damage + d, from: source.id } : { ticks, damage: Math.max(d, old?.damage ?? 0), from: source.id };
    };
    if (status === 'burn') dot('burn', STATUS.burn.ticks);
    if (status === 'poison') dot('poison', STATUS.poison.ticks, stack);
    if (status === 'bleed') dot('bleed', STATUS.bleed.ticks, stack);
    if (status === 'shock') target.shock = STATUS.shock.ticks;
    if (status === 'freeze') target.frozen = Math.max(target.frozen, STATUS.freeze.skips);
    if (!quiet) emit('status', `${target.name} is afflicted: ${status}!`, { actor: source.id, target: target.id, special: status });
    else emit('status', `${target.name} arrives with ${status}.`, { target: target.id, special: status });
  }

  /** Skill damage: never dodged, may crit, uses the better of attack and magic. */
  function skillHit(u: Live, target: Live, scale: number, element: Element, skill: BattleSkillId, opts: { ignoreDefPct?: number; ignoreResist?: boolean; crit?: boolean } = {}): number {
    if (target.hp <= 0 || u.hp <= 0) return 0;
    const power = Math.max(u.stats.atk, u.stats.mag) * scale * (u.weakened > 0 ? 0.8 : 1) * (mods.skillPower ?? 1) * (u.fun ? 1 + INCIDENT_TUNING.funAtkPct / 100 : 1); // v0.10 Mandatory fun
    const defence = (element === 'physical' ? target.stats.def : target.stats.res) * (1 - (opts.ignoreDefPct ?? 0) / 100);
    let damage = Math.max(1, Math.round(power * 100 / (100 + Math.max(0, defence))));
    if (!opts.ignoreResist) damage = resisted(target, element, damage);
    const crit = opts.crit || (!u.noCrit && chance(u.stats.crit)); // v0.10 Power cut; CA rest: Restructuring always crits
    if (crit) { damage = Math.round(damage * (1.5 + u.stats.critdmg / 100)); if (target.bleed) target.bleed.damage *= 2; }
    hurt(target, damage, u, { crit, special: skill });
    if (crit) critBleed(u, target); // CA rest: Paper Trail
    return damage;
  }
  /** CA rest (docs/58 §6.3, Paper Trail): a crew crit adds a Bleed stack. Inert without `critBleedPct`. */
  function critBleed(u: Live, target: Live) {
    if (!mods.critBleedPct || u.side !== 'crew' || u.hp <= 0 || target.hp <= 0) return;
    applyStatus(u, target, 'bleed', Math.round(Math.max(u.stats.atk, u.stats.mag) * (mods.skillPower ?? 1) * mods.critBleedPct / 100), false, true);
  }

  // v2 P7 (docs/58 §6.2): Audit Trail marks the strongest foe on `side`; evolved (Full Audit), the mark jumps on a KO.
  let jumpMark = false;
  function markStrongest(by: Live, side: 'crew' | 'enemy') {
    const list = alive(side);
    const who = list.reduce<Live | undefined>((a, b) => (!a || Math.max(b.stats.atk, b.stats.mag) > Math.max(a.stats.atk, a.stats.mag) ? b : a), undefined);
    if (!who) return;
    who.marked = MARK.actions;
    emit('status', `${who.name} is marked for audit (takes more damage).`, { actor: by.id, target: who.id, special: 'marked' });
  }
  function fireSkill(u: Live, id: BattleSkillId, level: number, hook: Pick<SkillMod, 'burnStacks' | 'all' | 'crit'> = {}) {
    if (u.career?.skillLevel) level += u.career.skillLevel; // v0.7 careers
    const spec = SKILLS[id], mult = skillLevelMult(level), evo = mods.evolveAt ? level >= mods.evolveAt : isEvolved(level);
    const power = Math.max(u.stats.atk, u.stats.mag) * (mods.skillPower ?? 1);
    const others = () => foes(u);
    const first = () => pickTarget(u);
    const random = () => { const list = others(); return list[Math.floor(rng.nextFloat() * list.length)]; };
    if (!others().length) return;
    switch (id) {
      case 'throwing_stars':
        for (let i = 0; i < 2 + (Math.min(level, 5) - 1); i++) { const t = random(); if (!t) break; skillHit(u, t, spec.scale * (evo ? 1.2 : 1), spec.element, id); if (evo) applyStatus(u, t, 'bleed', Math.round(power * 0.1)); }
        break;
      case 'fireball': {
        const t = first(); if (!t) break;
        skillHit(u, t, spec.scale * mult, spec.element, id);
        const burn = Math.round(power * 0.2 * mult);
        // CA rest (Burnout): the Burn stacks, up to `burnStacks` times one Inferno's.
        if (hook.burnStacks && t.hp > 0 && t.burn) { t.burn = { ticks: STATUS.burn.ticks, damage: Math.min(t.burn.damage + Math.max(1, burn), Math.max(1, burn) * hook.burnStacks), from: u.id }; emit('status', `${t.name}'s burn stacks!`, { actor: u.id, target: t.id, special: 'burn' }); }
        else applyStatus(u, t, 'burn', burn);
        if (evo) for (const o of others()) if (o !== t) skillHit(u, o, spec.scale * mult * 0.4, spec.element, id);
        break;
      }
      case 'chain_lightning': {
        const start = first(); if (!start) break;
        const jumps = 2 + (Math.min(level, 5) - 1) + (start.poison || start.frozen ? 1 : 0);
        const list = others(); const begin = Math.max(0, list.indexOf(start));
        for (let i = 0; i < jumps; i++) {
          const live = others(); if (!live.length) break;
          const t = live[(begin + i) % live.length]!;
          skillHit(u, t, spec.scale * mult, spec.element, id, { ignoreDefPct: evo ? 100 : 0 }); applyStatus(u, t, 'shock', 0);
        }
        break;
      }
      case 'ice_shard': {
        if (evo && !u.glacier) { u.glacier = true; for (const o of others()) applyStatus(u, o, 'freeze', 0); emit('status', `${u.name} unleashes a Glacier!`, { actor: u.id, special: 'glacier' }); }
        const t = first(); if (!t) break;
        const burning = !!t.burn;
        const hit = skillHit(u, t, spec.scale * mult, spec.element, id);
        if (burning && t.hp > 0) { t.burn = null; emit('status', `Shatter! Fire and ice collide on ${t.name}.`, { actor: u.id, target: t.id, special: 'shatter' }); hurt(t, Math.max(1, Math.round(hit * 0.5)), u, { special: 'shatter' }); }
        if (t.hp > 0 && chance(25 + 8 * (Math.min(level, 5) - 1) + freezeBonus)) applyStatus(u, t, 'freeze', 0); // v0.7 directors: freezeBonus
        break;
      }
      case 'poison_cloud':
        for (const o of others()) applyStatus(u, o, 'poison', Math.round(power * spec.scale * mult), false, evo);
        break;
      case 'meteor':
        for (const o of others()) { skillHit(u, o, spec.scale * mult, spec.element, id, { crit: hook.crit }); if (evo) applyStatus(u, o, 'freeze', 0); }
        break;
      case 'paper_cut':
        for (let i = 0; i < 4 + (evo ? 3 : 0); i++) { const t = random(); if (!t) break; skillHit(u, t, spec.scale * mult, spec.element, id); applyStatus(u, t, 'bleed', Math.round(power * 0.08 * mult)); }
        break;
      case 'arcane_memo': {
        const t = first(); if (!t) break;
        // CA rest (Policy Update): the memo goes to every foe, the first target first.
        for (const o of hook.all ? [t, ...others().filter(x => x !== t)] : [t]) {
          skillHit(u, o, spec.scale * mult, spec.element, id, { ignoreDefPct: 30, ignoreResist: true });
          if (evo && o.hp > 0) { o.weakened = 3; emit('status', `${o.name} must read the memo (attack down).`, { actor: u.id, target: o.id, special: 'weaken' }); }
        }
        break;
      }
      // ---------- v2 P7 (docs/58 §6.2): the Site Visit's four new actives
      case 'shredder': // six shreds at random, each may Bleed; evolved (Cross-Cut), every shred hits every foe
        for (let i = 0; i < 6; i++) {
          const targets = evo ? others() : [random()].filter((t): t is Live => !!t);
          if (!targets.length) break;
          for (const t of targets) { skillHit(u, t, spec.scale * mult, spec.element, id); if (t.hp > 0 && chance(20)) applyStatus(u, t, 'bleed', Math.round(power * 0.08 * mult)); }
        }
        break;
      case 'coffee_spill': { // the front foe, Burn; on a Frozen foe it Shatters; evolved (Scalding Rebrew), the Burn stacks
        const t = first(); if (!t) break;
        const frozen = t.frozen > 0;
        const hit = skillHit(u, t, spec.scale * mult, spec.element, id);
        if (frozen && t.hp > 0) { t.frozen = 0; emit('status', `Shatter! Hot coffee meets ice on ${t.name}.`, { actor: u.id, target: t.id, special: 'shatter' }); hurt(t, Math.max(1, Math.round(hit * 0.5)), u, { special: 'shatter' }); }
        if (t.hp > 0) {
          const d = Math.max(1, Math.round(power * 0.2 * mult));
          if (evo && t.burn) { t.burn = { ticks: Math.max(t.burn.ticks, STATUS.burn.ticks), damage: t.burn.damage + d, from: u.id }; emit('status', `${t.name}'s burn gets worse!`, { actor: u.id, target: t.id, special: 'burn' }); }
          else applyStatus(u, t, 'burn', d);
        }
        break;
      }
      case 'hold_music': // every foe's turn gauge goes back; evolved (On Hold Forever), they are Weakened too
        for (const o of others()) {
          skillHit(u, o, spec.scale * mult, spec.element, id);
          if (o.hp <= 0) continue;
          o.gauge -= HOLD_MUSIC.gauge;
          if (evo) o.weakened = Math.max(o.weakened, HOLD_MUSIC.weaken);
        }
        emit('status', evo ? 'On hold forever. The rival\'s staff wait, and lose heart.' : 'Please hold. The rival\'s staff wait their turn.', { actor: u.id, special: 'hold_music' });
        break;
      case 'audit_trail': { // marks the strongest foe; evolved (Full Audit), the mark jumps on a KO
        const t = first(); if (!t) break;
        if (evo) jumpMark = true;
        markStrongest(u, t.side);
        skillHit(u, t, spec.scale * mult, spec.element, id);
        break;
      }
    }
  }

  function heal(healer: Live, target: Live, amount: number, special: string, quiet = false) {
    if (healer.career?.healPct) amount *= 1 + healer.career.healPct / 100; // v0.7 careers
    if (director && finePrinted(target, amount * healTerms(target))) return; // doc 57 Lords: Fine Print
    if (director) amount *= healTerms(target); // doc 57 Lords: Binding Terms
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + Math.max(0, Math.round(amount * healScale()))); // v1.0 readiness #4
    if (!quiet || target.hp > before) emit('heal', `${target.name} recovers ${target.hp - before} HP.`, { actor: healer.id, target: target.id, amount: target.hp - before, special });
  }

  /** Doc 57 Lords: Fine Print turns this heal into damage (true = the heal was spent that way). */
  function finePrinted(target: Live, amount: number): boolean {
    if (!target.finePrint || target.hp <= 0) return false;
    const damage = Math.max(0, Math.round(amount * healScale()));
    if (damage <= 0) return false;
    target.finePrint = false;
    const lord = units.find(x => x.id === director?.unit) ?? target;
    target.hp = Math.max(0, target.hp - damage);
    emit('damage', `The Fine Print! ${target.name}'s heal hurts for ${damage}.`, { actor: lord.id, target: target.id, amount: damage, special: 'fine_print' });
    if (target.hp === 0) knockOut(target, lord);
    return true;
  }

  function tick(u: Live, key: 'poison' | 'burn' | 'bleed', label: string): boolean {
    const p = u[key];
    if (!p) return false;
    let damage = Math.round(p.damage * dotMult(u) * sudden() ** TUNING.suddenDeathTickExp); // v0.7 directors: dotMult; v1.0 sudden death (ticks scale by speed^exp)
    // v0.10 R-006: a board status (self-applied at the start of the fight) only softens, like the trap that caused it.
    if (mods.fatigueFloorPct && u.side === 'enemy' && p.from === u.id) { const floor = Math.max(1, Math.ceil(u.maxHp * mods.fatigueFloorPct / 100)); damage = u.hp <= floor ? 0 : Math.min(damage, u.hp - floor); }
    u.hp = Math.max(0, u.hp - damage); p.ticks -= 1;
    emit('damage', `${u.name} suffers ${damage} ${label} damage.`, { actor: p.from, target: u.id, amount: damage, special: key });
    if (mods.poisonLeechPct && key === 'poison' && u.side === 'enemy') { const src = units.find(x => x.id === p.from); if (src && src.side === 'crew' && src.hp > 0) heal(src, src, src.maxHp * mods.poisonLeechPct / 100, 'toxic_positivity', true); } // CA rest: Toxic Positivity
    if (p.ticks <= 0) u[key] = null;
    if (u.hp === 0) { knockOut(u, units.find(x => x.id === p.from) ?? u); return true; }
    return false;
  }

  function act(u: Live) {
    sitOut = false; // v0.10
    u.actions += 1;
    directorTick(u); // v0.7 directors
    if (tick(u, 'poison', 'poison') || tick(u, 'burn', 'burn') || tick(u, 'bleed', 'bleed')) return;
    if (u.shock > 0) u.shock -= 1;
    if (u.marked) u.marked -= 1; // v2 P7
    if (u.special === 'regrow' && u.hp > 0) heal(u, u, u.maxHp * ROSTER_TUNING.regrowPct / 100 * (u.hp < u.maxHp / 2 ? 2 : 1), 'regrow', true); // v0.7 roster
    if (u.frozen > 0) { u.frozen -= 1; emit('status', `${u.name} is frozen solid and loses a turn.`, { actor: u.id, target: u.id, special: 'frozen' }); return; }
    if (u.stunned > 0) { u.stunned -= 1; emit('status', `${u.name} is stunned and loses a turn.`, { actor: u.id, target: u.id, special: 'stunned' }); return; }
    if (u.drill) { u.drill -= 1; emit('status', `${u.name} is standing in the car park.`, { actor: u.id, target: u.id, special: 'drill' }); sitOut = true; return; } // v0.10 incidents
    if (u.weakened > 0) u.weakened -= 1;
    if (rosterTurn(u)) return; // v0.7 roster: a charmed unit hits its own side; careers cleanse once
    const special = u.actions % TUNING.specialEvery === 0;
    const target = pickTarget(u);
    if (!target) return;
    emit('action', special ? `${u.name} uses a special!` : `${u.name} attacks.`, { actor: u.id, target: target.id, special: special ? u.special : undefined });
    if (special && director?.ability === 'delegation' && u.side === 'crew' && u.id !== director.unit) lastCrewSpecial = u.special; // doc 57 Lords: Delegation
    try { if (!(special && directorTurn(u, target))) attackStep(u, target, special); } finally { if (u.side === 'crew' && u.hp > 0 && !u.noSkills) for (const skill of mods.skills ?? []) if ((u.actions + (skill.offset ?? 0)) % (skill.every ?? SKILLS[skill.id].every) === 0) fireSkill(u, skill.id, skill.level, skill); } // v2 P7: the cadence override; CA rest: the Chaperone fires none
    // v0.7 roster: career splash on specials; Howl lasts a number of the unit's own actions.
    if (special && u.career?.splashPct && u.hp > 0) for (const f of foes(u)) if (f !== target) strike(u, f, u.career.splashPct / 100, 'splash');
    if (u.howl) u.howl -= 1;
  }

  function attackStep(u: Live, target: Live, special: boolean) {
    if (u.special === 'opening_crit' && !u.openedCrit) { u.openedCrit = true; strike(u, target, 1, 'opening_crit', true); return; }
    if (special && rosterSpecial(u, target)) return; // v0.7 roster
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
      case 'haste_party': { const bards = Math.max(1, alive(u.side).filter(a => a.special === 'haste_party').length); for (const ally of alive(u.side)) if (ally !== u) ally.gauge += Math.round(300 / bards); } emit('status', `${u.name} plays a power ballad. The party speeds up!`, { actor: u.id, special: 'haste_party' }); break;
      case 'self_heal': heal(u, u, u.maxHp * 0.2, 'self_heal'); strike(u, target); break;
      default: strike(u, target);
    }
  }

  // ---------- v0.7 roster: the twelve new specials and career hooks ----------
  function rosterPower(u: Live): number {
    let mult = 1;
    if (u.howl) mult *= 1 + ROSTER_TUNING.howlPct / 100;
    if (u.special === 'hoard' && u.hoardPct) mult *= 1 + Math.min(ROSTER_TUNING.hoardCapPct, u.hoardPct) / 100;
    return mult;
  }
  function rosterAfterHit(attacker: Live, target: Live, damage: number) {
    if (attacker.special === 'drain' && attacker.hp > 0) heal(attacker, attacker, damage * ROSTER_TUNING.drainPct / 100, 'drain', true);
    if (attacker.career?.lifesteal && attacker.hp > 0) heal(attacker, attacker, damage * attacker.career.lifesteal / 100, 'lifesteal', true);
    if (target.special === 'counter' && target.hp > 0 && attacker.hp > 0) hurt(attacker, Math.max(1, Math.round(damage * ROSTER_TUNING.counterPct / 100)), target, { special: 'counter' });
    if (attacker.career?.weakenOnHit && target.hp > 0 && attacker.hp > 0 && chance(attacker.career.weakenOnHit)) {
      target.weakened = 3;
      emit('status', `${target.name} is put on a performance plan (attack down).`, { actor: attacker.id, target: target.id, special: 'weaken' });
    }
  }
  const afflicted = (u: Live) => !!(u.poison || u.burn || u.bleed || u.shock > 0 || u.frozen > 0 || u.stunned > 0 || u.weakened > 0 || u.charmed);
  function clearStatuses(u: Live) { u.poison = null; u.burn = null; u.bleed = null; u.shock = 0; u.frozen = 0; u.stunned = 0; u.weakened = 0; u.charmed = 0; }
  const neediest = (list: Live[]) => list.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
  /** Start-of-action effects; true when the action is used up. */
  function rosterTurn(u: Live): boolean {
    if (u.career?.cleanseOnce && !u.cleanseUsed) {
      const sick = alive(u.side).filter(afflicted);
      if (sick.length) {
        const who = neediest(sick);
        u.cleanseUsed = true; clearStatuses(who);
        emit('status', `${u.name} files the paperwork: ${who.name} is cured.`, { actor: u.id, target: who.id, special: 'cleanse' });
      }
    }
    if (!u.charmed) return false;
    u.charmed = 0;
    const victims = alive(u.side).filter(a => a !== u);
    if (!victims.length) { emit('status', `${u.name} is charmed and forgets what they were doing.`, { actor: u.id, target: u.id, special: 'charmed' }); return true; }
    const victim = victims[0]!;
    emit('action', `${u.name} is charmed and turns on ${victim.name}!`, { actor: u.id, target: victim.id, special: 'charmed' });
    strike(u, victim, 1, 'charmed');
    return true;
  }
  /** The new specials; false lets the v0.5 switch handle it (passives fall through to a plain hit). */
  function rosterSpecial(u: Live, target: Live): boolean {
    switch (u.special) {
      case 'charm':
        strike(u, target, 1, 'charm');
        if (target.hp > 0) { target.charmed = 1; emit('status', `${target.name} is charmed!`, { actor: u.id, target: target.id, special: 'charm' }); }
        return true;
      case 'raise': {
        const fallen = units.filter(x => x.side === u.side && x !== u && x.hp <= 0);
        if (!u.raiseUsed && fallen.length) {
          const who = fallen[0]!;
          u.raiseUsed = true; clearStatuses(who); who.gauge = 0;
          who.hp = Math.max(1, Math.round(who.maxHp * ROSTER_TUNING.raiseHpPct / 100));
          emit('heal', `${u.name} raises ${who.name} back onto the payroll!`, { actor: u.id, target: who.id, amount: who.hp, special: 'raise' });
          return true;
        }
        const hurtAlly = neediest(alive(u.side));
        if (hurtAlly.hp < hurtAlly.maxHp) { heal(u, hurtAlly, u.stats.mag * 2.2, 'heal_ally'); return true; }
        return false;
      }
      case 'gaze': {
        const options = foes(u);
        const strongest = options.reduce((a, b) => (Math.max(b.stats.atk, b.stats.mag) > Math.max(a.stats.atk, a.stats.mag) ? b : a));
        applyStatus(u, strongest, 'freeze', 0);
        strike(u, target, 1, 'gaze');
        return true;
      }
      case 'howl':
        for (const ally of alive(u.side)) ally.howl = ROSTER_TUNING.howlActions;
        emit('status', `${u.name} howls. The whole crew hits harder!`, { actor: u.id, special: 'howl' });
        strike(u, target, 1, 'howl');
        return true;
      case 'scream': {
        let stunned = 0;
        for (const f of foes(u)) if (chance(ROSTER_TUNING.screamChance)) { f.stunned = Math.max(f.stunned, 1); stunned += 1; emit('status', `${f.name} is stunned by the scream!`, { actor: u.id, target: f.id, special: 'scream' }); }
        if (!stunned) emit('status', `${u.name} screams. Nobody flinches.`, { actor: u.id, special: 'scream' });
        return true;
      }
      case 'cleanse': {
        const allies = alive(u.side);
        const sick = allies.filter(afflicted);
        const who = sick.length ? neediest(sick) : neediest(allies);
        if (!sick.length && who.hp >= who.maxHp) return false;
        if (sick.length) { clearStatuses(who); emit('status', `${u.name} cleanses ${who.name}.`, { actor: u.id, target: who.id, special: 'cleanse' }); }
        heal(u, who, u.stats.mag * ROSTER_TUNING.cleanseHealMag, 'cleanse');
        return true;
      }
      case 'multi':
        for (let i = 0; i < ROSTER_TUNING.multiHits; i++) {
          const list = foes(u); if (!list.length) break;
          strike(u, list[Math.floor(rng.nextFloat() * list.length)]!, ROSTER_TUNING.multiScale, 'multi');
        }
        return true;
      case 'poison':
        if (!u.career?.poisonStack) return false;
        strike(u, target, 1, 'poison');
        if (target.hp > 0) { const d = Math.max(1, Math.round(u.stats.atk * 0.25)); target.poison = { ticks: 3, damage: (target.poison?.damage ?? 0) + d, from: u.id }; }
        return true;
      default: return false;
    }
  }
  // end v0.7 roster

  // ---------- v0.10 Workplace Incidents ----------
  const incidentRng = mods.incidents ? createRng(seed, INCIDENT_STREAM) : null;
  const fired: { at: number; id: IncidentId }[] = [];
  let pending: IncidentId | null = null;
  /** The last action was a turn sat out for an incident: it costs that fighter a turn, not the battle an action. */
  let sitOut = false;
  const strongest = (list: Live[]) => list.reduce<Live | undefined>((a, b) => (!a || Math.max(b.stats.atk, b.stats.mag) > Math.max(a.stats.atk, a.stats.mag) ? b : a), undefined);
  function incidentHeal(list: Live[], id: IncidentId, pct: number) {
    for (const u of list) {
      const before = u.hp;
      if (director && finePrinted(u, u.maxHp * pct / 100 * healTerms(u))) continue; // doc 57 Lords: Fine Print
      u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * pct / 100 * healScale() * (director ? healTerms(u) : 1))); // v1.0 readiness #4; doc 57 Binding Terms
      if (u.hp > before) emit('heal', `${u.name} recovers ${u.hp - before} HP.`, { target: u.id, amount: u.hp - before, special: id });
    }
  }
  function fireIncident(id: IncidentId) {
    emit('incident', INCIDENT_TEXT[id].fire, { special: id, incident: id, phase: 'fire' });
    fired.push({ at: actions, id });
    const crew = alive('crew'), heroes = alive('enemy'), everyone = [...crew, ...heroes];
    switch (id) {
      case 'fire_drill': for (const u of everyone) u.drill = 1; break;
      case 'coffee_break': incidentHeal(crew, id, INCIDENT_TUNING.healPct); break;
      case 'team_building': incidentHeal(heroes, id, INCIDENT_TUNING.heroHealPct); break;
      case 'hr_complaint': for (const u of heroes) { u.shield = 0; u.gauge = Math.min(u.gauge, 0); } break;
      case 'double_shift': for (const u of crew) u.gauge += 1000; break;
      case 'walkout': for (const u of crew) u.gauge = Math.min(u.gauge, 0); break;
      case 'audit': case 'performance_review': {
        const who = strongest(id === 'audit' ? heroes : crew);
        if (who) { who.stunned = Math.max(who.stunned, 1); emit('status', `${who.name} is stunned (${INCIDENT_TEXT[id].name}).`, { target: who.id, special: 'stun' }); }
        break;
      }
      case 'power_cut': for (const u of everyone) u.noCrit = INCIDENT_TUNING.durationTurns; break;
      case 'mandatory_fun': for (const u of everyone) u.fun = INCIDENT_TUNING.durationTurns; break;
    }
  }
  // end v0.10 Workplace Incidents

  let actions = 0;
  while (alive('crew').length && alive('enemy').length && clock(actions) < TUNING.maxActions) { // v1.0 readiness #4: on the fight's clock
    const living = units.filter(u => u.hp > 0);
    let next = living[0]!, best = Infinity;
    for (const u of living) {
      const time = Math.max(0, 1000 - u.gauge) / Math.max(1, u.stats.spd);
      if (time < best - 1e-9) { best = time; next = u; }
    }
    for (const u of living) u.gauge += best * Math.max(1, u.stats.spd);
    next.gauge -= 1000;
    const timed = { noCrit: next.noCrit ?? 0, fun: next.fun ?? 0 }; // v0.10: turns left before this action
    act(next);
    if (timed.noCrit && next.noCrit) next.noCrit -= 1;
    if (timed.fun && next.fun) next.fun -= 1;
    if (sitOut) { next.actions -= 1; continue; } // v0.10: no action, no Overtime step, no incident step
    actions += 1;
    // v0.10 incidents: drawn and telegraphed one turn ahead, then fired (only while both sides still stand).
    if (incidentRng && fired.length < INCIDENT_MAX && alive('crew').length && alive('enemy').length && clock(actions) < TUNING.maxActions) {
      if (actions % INCIDENT_EVERY === INCIDENT_EVERY - 1) { pending = drawIncident(incidentRng); emit('incident', INCIDENT_TEXT[pending].warn, { special: pending, incident: pending, phase: 'warn' }); }
      else if (actions % INCIDENT_EVERY === 0 && pending) { const id = pending; pending = null; fireIncident(id); }
    }
    if (overtimeAt > 0 && clock(actions) >= overtimeAt && clock(actions - 1) < overtimeAt && alive('crew').length && alive('enemy').length) emit('status', 'OVERTIME! Everyone hits harder and heals less.', { special: 'overtime' });
    if (actions === suddenAt && suddenAt > 0 && alive('crew').length && alive('enemy').length) emit('status', `SUDDEN DEATH! Every hit counts ${speed}× and heals ${+(speed ** TUNING.suddenDeathHealExp).toFixed(1)}× until the shift ends.`, { special: 'sudden_death' }); // v1.0 readiness #4
  }
  const crewAlive = alive('crew').length > 0, enemiesAlive = alive('enemy').length > 0;
  // A stalemate at the action cap is a loss: the crew is exhausted (outlasting is not winning).
  const retreat = crewAlive && enemiesAlive;
  const winner: 'crew' | 'enemy' = crewAlive && !enemiesAlive ? 'crew' : 'enemy';
  emit('end', retreat ? 'Overtime! Your exhausted crew clocks out and the adventurers push through.' : winner === 'crew' ? 'Shift saved! The adventurers are out.' : 'Your crew has been cleared out.');
  return {
    units: units.map(u => ({ id: u.id, side: u.side, name: u.name, kind: u.kind, maxHp: u.maxHp, boss: u.boss, slot: u.slot, ...(u.look ? { look: u.look } : {}) })),
    events, winner, retreat, actions,
    ...(mods.stance && mods.stance !== 'balanced' ? { stance: mods.stance } : {}), ...(incidentRng ? { incidents: fired } : {}), // v0.10
    crewHp: Object.fromEntries(units.filter(u => u.side === 'crew').map(u => [u.id, u.hp])),
    kills, revivesUsed, bonusGold,
    finalHp: Object.fromEntries(units.map(u => [u.id, u.hp])),
  };
}
