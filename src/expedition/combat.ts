/**
 * Hero Expedition combat port over production `simulateBattle`, the one combat core (docs/99 Decide 4), as the Defense
 * shift's adapter does (src/shift/combat.ts) but with the sides turned round: the traveler is the production `crew`
 * side (so run skills and BattleMods, which act for the crew, are the traveler's gifts), and monsters are the `enemy`.
 * - Traveler: a production hero class's base stats × `travelerBase × travelerGrowth^(level−1)`, HP × `travelerHpMult`
 *   (one traveler meets groups), then the job's stats, +`MASTERY.statPctPerRank`% per mastery rank, and the gifts' stats.
 *   `travelerMaxHp` is that max HP: the trip keeps HP on this one scale (no conversion).
 * - Foes: production monsters (`buildCrew`/`monsterStats` on a plain company) at `levelStride` production levels per trip
 *   level, × `foeMult` (a boss × `bossMult`), turned to the enemy side.
 * - Gifts → production rules: 'skill' → a run skill (SkillMod: cadence, offset; levels capped at 5), 'skillUp' → that
 *   skill's level, `all`, `crit`, `burnStacks` or cadence; 'mod'/'flag' → BattleMods. The free resurrection is production's
 *   revive (`reviveCharges` at TRIP.rescueHpPct): the same battle continues, the foes keep their wounds (DA-041).
 * - Energy (trip-only, DA-039): carried in, + Express Delivery, +`energyPerAction` per action; 0 after a resurrection.
 * - Returns the TripFightOutcome plus the stage (units, events with energy, and the gift behind an event: a skill's
 *   strike, a lifesteal heal, a thorns hit, the extra strike, the resurrection).
 * Deterministic for a seed.
 */
import { simulateBattle, type BattleEvent, type BattleMods, type BattleResult, type Combatant, type SkillMod } from '../v04/engine/battle';
import { newCompany, type CompanyState } from '../v04/engine/company';
import { CLASSES } from '../v04/engine/data';
import { heroResist } from '../v04/engine/heroes';
import { pickAppearance } from '../v04/engine/appearances';
import { pickMonsterLook } from '../v04/engine/monsterLooks';
import { buildCrew } from '../v04/engine/shift';
import { SKILL_MAX_LEVEL } from '../v04/engine/skills';
import type { BattleSkillId, ClassId, MonsterId, MonsterInstance, Stats } from '../v04/engine/types';
import { JOBS, MASTERY, TRIP, ULTIMATES } from './engine/content';
import { applyStatMods, type ModsOf, type StatMods } from '../roster/api';
import { GIFTS, effectsOf, tripValue } from './engine/gifts';
import { StatusTracker } from '../combat/carry';
import type { Foe, TravelerState, TripCombatPort, TripFightOutcome } from './engine/types';

/** The adapter's tunables (M2 balance; the sim in src/expedition/sim reads them). */
export const EXPEDITION_COMBAT = {
  travelerBase: 1, travelerGrowth: 1.08, travelerHpMult: 3,
  foeMult: 0.38, bossMult: 1.8, levelStride: 2, // fh-h1-014: 0.35 → 0.38 with the ultimates and forks
  energyPerAction: 10,
};

const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];
type StatKey = keyof Stats;

/** The traveler's stats for a build (before HP carried in). */
export function travelerStats(t: Pick<TravelerState, 'classId' | 'level' | 'job' | 'rank'>, gifts: readonly string[]): Stats {
  const classId = (t.classId in CLASSES ? t.classId : 'knight') as ClassId;
  const stats = { ...CLASSES[classId].base } as Stats;
  const grow = EXPEDITION_COMBAT.travelerBase * EXPEDITION_COMBAT.travelerGrowth ** (Math.max(1, t.level) - 1);
  for (const k of SCALED) stats[k] *= grow * (k === 'hp' ? EXPEDITION_COMBAT.travelerHpMult : 1);
  const pct: Partial<Record<StatKey, number>> = {}, add: Partial<Record<StatKey, number>> = {};
  const bump = (k: StatKey, v: number, points: boolean) => { const into = points ? add : pct; into[k] = (into[k] ?? 0) + v; };
  for (const [k, v] of Object.entries(JOBS[t.job]?.stats ?? {})) bump(k as StatKey, v!, k === 'crit' || k === 'dodge');
  for (const k of SCALED) bump(k, MASTERY.statPctPerRank * Math.max(0, t.rank), false);
  for (const e of effectsOf(gifts)) if (e.t === 'stat') { if (e.pct) bump(e.stat, e.pct, false); if (e.add) bump(e.stat, e.add, true); }
  for (const [k, v] of Object.entries(pct)) stats[k as StatKey] *= 1 + v! / 100;
  for (const [k, v] of Object.entries(add)) stats[k as StatKey] += v!;
  stats.crit = Math.min(100, stats.crit); stats.dodge = Math.min(60, stats.dodge);
  for (const k of Object.keys(stats) as StatKey[]) stats[k] = Math.round(stats[k] * 10) / 10;
  return stats;
}
/** The traveler's max HP for a build (the trip's one HP scale; pass as the engine's `maxHpOf`). */
export const travelerMaxHp = (t: Pick<TravelerState, 'classId' | 'level' | 'job' | 'rank'>, gifts: readonly string[], mods?: StatMods): number =>
  Math.max(1, Math.round(applyStatMods(travelerStats(t, gifts), mods).hp));

function travelerCombatant(t: TravelerState, gifts: readonly string[], mods?: StatMods): Combatant {
  const classId = (t.classId in CLASSES ? t.classId : 'knight') as ClassId;
  const spec = CLASSES[classId], stats = applyStatMods(travelerStats(t, gifts), mods); // M5: the roster's mods on top
  return { id: t.id, side: 'crew', name: classId.charAt(0).toUpperCase() + classId.slice(1), kind: classId, slot: 0, role: spec.role, attack: spec.attack,
    special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: Math.max(1, Math.min(Math.round(stats.hp), t.hp)), resist: heroResist(classId),
    look: pickAppearance(classId, t.id) };
}

let base: CompanyState | null = null;
const company = (): CompanyState => (base ??= { ...newCompany('expedition-combat'), monsters: [], inventory: [] });
/** Foes as production monsters on the enemy side, at the trip's level scale. */
export function foeCombatants(foes: readonly Foe[]): Combatant[] {
  const monsters: MonsterInstance[] = foes.map((f, i) => ({ uid: `m:${i}`, type: f.kind as MonsterId, level: 1 + (Math.max(1, f.level) - 1) * EXPEDITION_COMBAT.levelStride, xp: 0, gear: {}, look: pickMonsterLook(f.kind as MonsterId, `foe:${f.kind}:${i}`) }));
  const units = buildCrew({ ...company(), monsters }, monsters.map(m => m.uid), [], {}, 1);
  return units.map((u, i) => {
    const mult = EXPEDITION_COMBAT.foeMult * (foes[i]?.boss ? EXPEDITION_COMBAT.bossMult : 1) * (foes[i]?.scale ?? 1);
    const stats = { ...u.stats };
    for (const k of SCALED) stats[k] *= mult;
    return { ...u, side: 'enemy' as const, stats, hp: Math.round(stats.hp), boss: !!foes[i]?.boss };
  });
}

/** A build's production battle rules: BattleMods and run skills (the free resurrection too, while one is left). */
export function giftMods(gifts: readonly string[], rescues: number): BattleMods {
  const mods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: rescues > 0 ? 1 : 0, reviveHpPct: TRIP.rescueHpPct };
  const skills = new Map<string, SkillMod>();
  for (const e of effectsOf(gifts)) {
    if (e.t === 'mod') (mods as unknown as Record<string, number>)[e.mod] = ((mods as unknown as Record<string, number>)[e.mod] ?? 0) + e.value;
    else if (e.t === 'flag') (mods as unknown as Record<string, boolean>)[e.flag] = true;
    else if (e.t === 'skill') {
      const had = skills.get(e.id);
      skills.set(e.id, { ...(had ?? {}), id: e.id as BattleSkillId, level: Math.min(SKILL_MAX_LEVEL, (had?.level ?? 0) + e.level), ...(e.every ? { every: e.every } : {}), ...(e.offset !== undefined ? { offset: e.offset } : {}) });
    } else if (e.t === 'skillUp') {
      const had = skills.get(e.id);
      if (!had) continue; // an upgrade without its skill does nothing (the offer never deals it: prerequisites)
      skills.set(e.id, { ...had, level: Math.min(SKILL_MAX_LEVEL, had.level + (e.levels ?? 0)), ...(e.all ? { all: true } : {}), ...(e.crit ? { crit: true } : {}),
        ...(e.burnStacks ? { burnStacks: Math.max(had.burnStacks ?? 0, e.burnStacks) } : {}), ...(e.every ? { every: e.every } : {}) });
    }
  }
  return { ...mods, ...(skills.size ? { skills: [...skills.values()] } : {}) };
}

/** The stage: the production battle plus energy per unit after each event and the gift behind an event. */
export interface TripStageEvent extends BattleEvent { energy?: number[]; gift?: { id: string; text: string };
  /** The job ultimate fires on this event (the first of its burst; S5's big beat). Docs/103 M2 §3. */
  ultimate?: { job: string; name: string; text: string } }
export interface TripStage { units: BattleResult['units']; events: TripStageEvent[]; winner: 'crew' | 'enemy' }
export interface TripFight extends TripFightOutcome { stage: TripStage }

/** The gift that caused an event (by its special), with its on-screen text, or null. */
function giftTag(e: BattleEvent, gifts: readonly string[]): TripStageEvent['gift'] | null {
  const by = (pred: (id: string) => boolean) => gifts.find(pred) ?? null;
  const tag = (id: string | null, text: string) => (id ? { id, text: `${GIFTS[id]!.name} ${text}` } : null);
  const hasMod = (mod: string) => (id: string) => GIFTS[id]!.effects.some(x => x.t === 'mod' && x.mod === mod);
  if (e.kind === 'heal' && e.special === 'lifesteal') return tag(by(hasMod('lifesteal')), `+${e.amount ?? 0}`);
  if (e.kind === 'heal' && e.special === 'revive') return { id: 'rescue', text: `Back on your feet · ${e.amount ?? 0} HP` };
  if (e.kind === 'damage' && e.special === 'thorns') return tag(by(hasMod('thorns')), `−${e.amount ?? 0}`);
  if (e.kind === 'damage' && e.special === 'double_strike_card') return tag(by(hasMod('doubleStrike')), '×2');
  if (e.kind === 'damage' && e.special) { const id = by(g => GIFTS[g]!.effects.some(x => x.t === 'skill' && x.id === e.special)); if (id) return tag(id, `−${e.amount ?? 0}`); }
  return null;
}

/** Most stretches a fight is cut into by ultimates (the last one always runs to the end). */
const MAX_STRETCHES = 6;

/**
 * H1 fh-h1-014 (docs/103 M2 §3): the fight, with the job's ultimate. Production `simulateBattle` runs the fight; when
 * the traveler's energy reaches 100 (after the action that filled it, or at the start if it came in full) the adapter
 * stops the stream there, strikes (ULTIMATES: one foe or all, a heal, a shield), sets energy to 0 and runs the rest as a
 * new production battle from everyone's current HP (seed `${seed}:u${n}`). M8: the statuses each unit still has carry
 * into the next stretch (src/combat/carry.ts); shields and skill cadences start afresh (the ultimate's shield is the next stretch's `shieldStart`); the ambush and the gifts' start
 * shield are the first stretch's only. One `start` and one `end` event; event `i` renumbered in order.
 */
export const expeditionCombat: { fight: (...a: Parameters<TripCombatPort['fight']>) => TripFight } = { fight: (...a) => expeditionFight(undefined, ...a) };
/** M5: the same port with the roster's stat mods for the traveler (`statModsOf`); without them it is `expeditionCombat`. */
export const expeditionCombatWith = (modsOf: ModsOf): { fight: (...a: Parameters<TripCombatPort['fight']>) => TripFight } => ({ fight: (...a) => expeditionFight(modsOf, ...a) });
function expeditionFight(modsOf: ModsOf | undefined, ...[traveler, foes, seed, gifts, rescues]: Parameters<TripCombatPort['fight']>): TripFight {
  {
    const mods = modsOf?.(traveler.id);
    const me = travelerCombatant(traveler, gifts, mods), enemies = foeCombatants(foes);
    const ult = ULTIMATES[traveler.job], stats = applyStatMods(travelerStats(traveler, gifts), mods);
    const baseMods = giftMods(gifts, rescues);
    let hp = [traveler.hp, ...enemies.map(e => e.hp)];
    let revivesLeft = baseMods.reviveCharges, revivesUsed = 0, actions = 0, shieldNext = 0;
    let units: BattleResult['units'] = [];
    const events: TripStageEvent[] = [];
    // M8: the statuses each unit has now, read from the events kept (carried across a cut into the next stretch).
    const live = new StatusTracker();
    const keep = (e: TripStageEvent) => { events.push(e); live.push(e); };
    let energy: number[] = [];
    let winner: 'crew' | 'enemy' = 'enemy', finalHp = traveler.hp;
    for (let n = 0; n < MAX_STRETCHES; n++) {
      const mods: BattleMods = n === 0 ? baseMods : { ...baseMods, ambush: false, shieldStart: shieldNext, reviveCharges: revivesLeft };
      const carried = (c: Combatant) => { const s = live.statusesOf(c.id); return s ? { statuses: s } : {}; };
      const battle = simulateBattle({ crew: [{ ...me, hp: hp[0]!, ...carried(me) }], enemies: enemies.map((e, k) => ({ ...e, hp: hp[k + 1]!, ...carried(e) })), seed: n === 0 ? seed : `${seed}:u${n}`, mods });
      if (n === 0) { units = battle.units; energy = units.map((_, k) => (k === 0 ? Math.min(100, traveler.energy + tripValue(gifts, 'startEnergy')) : 0)); }
      const canCut = !!ult && n < MAX_STRETCHES - 1;
      let armed = canCut && energy[0]! >= 100, cut = false;
      for (const e of battle.events) {
        if (n > 0 && e.kind === 'start') continue;
        if (armed && e.kind === 'action') { cut = true; break; }
        if (e.kind === 'action' && e.actor === me.id) { energy[0] = Math.min(100, energy[0]! + EXPEDITION_COMBAT.energyPerAction); actions++; }
        else if (e.kind === 'action') actions++;
        if (e.kind === 'heal' && e.special === 'revive' && e.target === me.id) { energy[0] = 0; revivesUsed++; revivesLeft = Math.max(0, revivesLeft - 1); }
        const g = giftTag(e, gifts);
        keep({ ...e, energy: [...energy], ...(g ? { gift: g } : {}) });
        if (canCut && energy[0]! >= 100 && e.kind !== 'end') armed = true;
      }
      if (!cut) { winner = battle.winner; finalHp = battle.finalHp[me.id] ?? 0; break; }
      // The ultimate, between two stretches.
      hp = [...events.at(-1)!.hp];
      energy[0] = 0;
      const tag = (text: string) => ({ id: ult!.id, text: `${ult!.name} ${text}` });
      let first = true;
      const push = (e: Omit<TripStageEvent, 'i' | 'hp' | 'energy'>) => {
        keep({ i: 0, ...e, hp: [...hp], energy: [...energy], ...(first ? { ultimate: { job: traveler.job, name: ult!.name, text: e.gift?.text ?? ult!.name } } : {}) } as TripStageEvent);
        first = false;
      };
      const alive = units.map((u, k) => k).filter(k => units[k]!.side === 'enemy' && hp[k]! > 0);
      const targets = ult!.hit === 'all' ? alive : alive.length ? [alive.reduce((a, b) => (hp[b]! < hp[a]! ? b : a))] : [];
      const amount = Math.max(1, Math.round(Math.max(stats.atk, stats.mag) * ult!.power));
      for (const k of targets) {
        hp[k] = Math.max(0, hp[k]! - amount);
        push({ kind: 'damage', actor: me.id, target: units[k]!.id, amount, special: 'ultimate', text: `${ult!.name}!`, gift: tag(`−${amount}`) });
        if (hp[k] === 0) push({ kind: 'ko', actor: me.id, target: units[k]!.id, special: 'ultimate', text: `${units[k]!.name} is down.`, gift: tag('') });
      }
      if (ult!.healPct) {
        const max = units[0]!.maxHp, heal = Math.min(max - hp[0]!, Math.round((max * ult!.healPct) / 100));
        hp[0] = hp[0]! + heal;
        push({ kind: 'heal', actor: me.id, target: me.id, amount: heal, special: 'ultimate', text: `${ult!.name}: +${heal} HP`, gift: tag(`+${heal}`) });
      }
      shieldNext = ult!.shieldPct ?? 0;
      if (shieldNext) push({ kind: 'shield', actor: me.id, target: me.id, amount: Math.round((units[0]!.maxHp * shieldNext) / 100), special: 'ultimate', text: `${ult!.name}: a shield`, gift: tag('shield') });
      if (!units.some((u, k) => u.side === 'enemy' && hp[k]! > 0)) {
        push({ kind: 'end', text: 'Shift saved! The adventurers are out.' });
        winner = 'crew'; finalHp = hp[0]!; break;
      }
    }
    const stageEvents = events.map((e, i) => ({ ...e, i }));
    const won = winner === 'crew';
    const out = Math.max(0, Math.min(traveler.maxHp, Math.round(finalHp)));
    const log = [won ? `Won in ${actions} actions` : `Fell after ${actions} actions`, ...(revivesUsed ? ['Back on your feet'] : []), ...(stageEvents.some(e => e.special === 'ultimate') ? [`${ult!.name}!`] : [])];
    return { won, traveler: { hp: out, energy: energy[0]! }, rescuesUsed: revivesUsed, log, stage: { units, events: stageEvents, winner } };
  }
}
/** The same function, typed as the engine's combat port. */
export const expeditionCombatPort: TripCombatPort = expeditionCombat;
