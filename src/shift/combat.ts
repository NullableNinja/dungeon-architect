/**
 * M1 (docs/99): the Defense shift's combat port over production `simulateBattle`, the one combat core (Decide 4).
 * - Crew: production monsters (MONSTERS, `buildCrew` → `monsterStats`) at the crew member's level, on a plain new
 *   company (no gear, rank 1), with the HP the shift carries. The shift keeps its own HP numbers, so carried HP
 *   goes in as a share of the production maximum and comes back as a share of the shift's (`crewMaxHp` gives the
 *   production maximum if the UI wants the two equal).
 * - Heroes: CLASS_IDS at the invasion level: production class stats × the shift's curve (`heroBase × heroGrowth^(L−1)`),
 *   then production raid parties' HP and size multipliers (square-rooted on hits); no gear or personality. `boss`
 *   multiplies by `SHIFT_COMBAT.bossMult`.
 * - Mutations come from the shared table (engine/mutations.ts MUTATION_RULES: each names a BattleMods field and its
 *   value). lifesteal, thorns, shieldStart and doubleStrike are production BattleMods. Two are the adapter's own, since
 *   production has neither and src/v04 is not changed: `startEnergy` adds to each crew member's energy at the start;
 *   `regenPct` heals survivors `value`% of max HP per round they took (their actions), after the fight, shown as heal
 *   events before the end. That's an approximation: it can't keep a monster standing mid-fight.
 * - Trap charges: each puts one status (poison, burn, bleed, in turn) on every hero at the start of the fight.
 * - Energy (shift-only): each crew member gains `energyPerAction` per action it took, up to 100.
 * - Returns the FightOutcome plus S5's stage contract (src/shift/ui/stage/types.ts), `stage: StageBattle` = { units,
 *   events, winner }. Units carry `look` (the puppet art). Every event carries `energy` (0–100 per unit, after it). The
 *   events a mutation caused carry `mutation` { id, text }, text as shown: "Retaliate −12", "Siphon +9", "Frenzy ×2",
 *   "Regrow +7", and the start-of-fight "Thick hide shield 24" and "Live wire +40 energy" as their own events.
 * Deterministic for a seed: no clock, no Math.random.
 */
import { simulateBattle, type BattleEvent, type BattleMods, type BattleResult, type Combatant } from '../v04/engine/battle';
import { newCompany, type CompanyState } from '../v04/engine/company';
import { CLASSES } from '../v04/engine/data';
import { RAID } from '../v04/engine/data05';
import { heroResist } from '../v04/engine/heroes';
import { pickAppearance } from '../v04/engine/appearances';
import { pickMonsterLook } from '../v04/engine/monsterLooks';
import { buildCrew } from '../v04/engine/shift';
import { applyStatMods, type ModsOf, type StatMods } from '../roster/api';
import { monsterStats } from '../v04/engine/stats';
import type { ClassId, MonsterId, MonsterInstance, Stats, StatusId } from '../v04/engine/types';
import { MUTATION_RULES } from './engine/mutations';
import type { CombatPort, CrewMember, FightOutcome, InvasionDef, MutationId } from './engine/types';

/** The adapter's tunables (M1 balance, with the lead). */
export const SHIFT_COMBAT = {
  /** A boss hero's stat multiplier. */
  bossMult: 2.0,
  /**
   * Hero strength at invasion level L: `heroBase × heroGrowth^(L−1)`, then production's HP and party-size multipliers.
   * (Production's `heroScale(n)` is a per-dungeon curve for a growing company: 1.9, 3.8, 8.7, 23, 30 over n = 1–5, far
   * too steep for a shift's five laps.)
   */
  heroBase: 0.35, heroGrowth: 1.3,
  /** Production monster levels per shift level: shift levels run 1–10, production's grow 3% a level over hundreds. */
  levelStride: 5,
  /** Energy a crew member gains per action it takes (shift-only; production has none). */
  energyPerAction: 10,
  /** Statuses trap charges put on every hero, in turn. */
  trapStatuses: ['poison', 'burn', 'bleed'] as StatusId[],
};

const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];
let base: CompanyState | null = null;
/** A plain company for production monster stats (rank 1, no bonuses or gear); built once. */
const company = (): CompanyState => (base ??= { ...newCompany('shift-combat'), monsters: [], inventory: [] });
/** A shift level as a production monster level (`levelStride` production levels per shift level). */
export const productionLevel = (level: number): number => 1 + (Math.max(1, level) - 1) * SHIFT_COMBAT.levelStride;
/** A crew member as a production monster; its look is stable per crew id (the puppet art). */
const asMonster = (c: Pick<CrewMember, 'id' | 'kind' | 'level'>): MonsterInstance => ({ uid: c.id, type: c.kind as MonsterId, level: productionLevel(c.level), xp: 0, gear: {}, look: pickMonsterLook(c.kind as MonsterId, c.id) });

/** Production max HP for a monster kind at a level (what a shift crew member's `maxHp` would be if the two matched). */
export function crewMaxHp(kind: string, level: number, mods?: StatMods): number {
  const m = asMonster({ id: 'probe', kind, level });
  return Math.max(1, Math.round(applyStatMods(monsterStats({ ...company(), monsters: [m] }, m), mods).hp));
}

/** The crew as production Combatants, with carried HP as a share of the production maximum. */
function crewCombatants(crew: CrewMember[], modsOf?: ModsOf): { units: Combatant[]; prodMax: Map<string, number> } {
  const live = crew.filter(c => !c.down && c.hp > 0);
  const monsters = live.map(asMonster);
  const co = { ...company(), monsters };
  const prodMax = new Map(live.map(c => [c.id, crewMaxHp(c.kind, c.level, modsOf?.(c.id))]));
  const carried = Object.fromEntries(live.map(c => [c.id, Math.max(1, Math.round((c.hp / Math.max(1, c.maxHp)) * prodMax.get(c.id)!))]));
  const units = buildCrew(co, live.map(c => c.id), [], carried, 1);
  if (!modsOf) return { units, prodMax };
  // M5 (H1 fh-h1-025): the roster's training, form, gear and rarity on top of production's stats; HP on the modded scale.
  return { units: units.map(u => ({ ...u, stats: applyStatMods(u.stats, modsOf(u.id)), hp: carried[u.id] ?? u.hp })), prodMax };
}

/** Heroes at the invasion level: production class stats scaled as a production raid party at dungeon n = level. */
export function heroCombatants(enemies: InvasionDef['enemies'], traps: number, seed = 'shift'): Combatant[] {
  const size = Math.max(1, Math.min(4, enemies.length));
  const sizeMult = RAID.sizeMult[size] ?? 1;
  const statuses = Array.from({ length: Math.max(0, traps) }, (_, i) => SHIFT_COMBAT.trapStatuses[i % SHIFT_COMBAT.trapStatuses.length]!);
  return enemies.map((e, slot) => {
    const classId = (e.kind in CLASSES ? e.kind : 'knight') as ClassId;
    const spec = CLASSES[classId];
    const level = Math.max(1, e.level);
    const scale = SHIFT_COMBAT.heroBase * SHIFT_COMBAT.heroGrowth ** (level - 1) * (e.boss ? SHIFT_COMBAT.bossMult : 1);
    const stats = { ...spec.base } as Stats;
    for (const k of SCALED) stats[k] *= k === 'atk' || k === 'mag' ? scale * Math.sqrt(sizeMult) : scale * RAID.heroHpMult * sizeMult;
    stats.spd *= Math.min(2, 1 + 0.04 * (level - 1));
    for (const k of Object.keys(stats) as (keyof Stats)[]) stats[k] = Math.round(stats[k] * 10) / 10;
    return { id: `h:${slot}`, side: 'enemy' as const, name: classId.charAt(0).toUpperCase() + classId.slice(1), kind: classId, slot, role: spec.role, attack: spec.attack, special: spec.special,
      taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: Math.round(stats.hp), boss: !!e.boss, resist: heroResist(classId), look: pickAppearance(classId, `${seed}:${slot}`),
      ...(statuses.length ? { statuses: [...statuses] } : {}) };
  });
}

/** The value a mutation's rule gives a mod (0 when no active mutation sets it). */
const modValue = (mutations: readonly MutationId[], mod: string) => mutations.reduce((t, m) => (MUTATION_RULES[m]?.mod === mod ? t + MUTATION_RULES[m].value : t), 0);
/** The shift's mutations as production battle mods (the production fields of MUTATION_RULES). */
export function mutationMods(mutations: readonly MutationId[]): BattleMods {
  return {
    lifesteal: modValue(mutations, 'lifesteal'), thorns: modValue(mutations, 'thorns'),
    doubleStrike: modValue(mutations, 'doubleStrike'), shieldStart: modValue(mutations, 'shieldStart'),
    executeBelow: 0, reviveCharges: 0, reviveHpPct: 0,
  };
}

/** S5's stage contract: the battle to play, with energy per unit after each event and the mutation behind an event. */
export interface StageEvent extends BattleEvent { energy?: number[]; mutation?: { id: MutationId; text: string } }
export interface StageBattle { units: BattleResult['units']; events: StageEvent[]; winner: 'crew' | 'enemy' }
/** What `shiftCombat.fight` returns: the engine's FightOutcome, plus the stage. */
export interface ShiftFight extends FightOutcome { stage: StageBattle }

/** The mutation behind a production event, with its on-screen text (S5's banner), or null. */
function tagFor(e: BattleEvent, mutations: readonly MutationId[]): StageEvent['mutation'] | null {
  const by = (mod: string) => mutations.find(m => MUTATION_RULES[m]?.mod === mod) ?? null;
  const tag = (m: MutationId | null, text: string) => (m ? { id: m, text: `${MUTATION_RULES[m].name} ${text}` } : null);
  if (e.kind === 'heal' && e.special === 'lifesteal') return tag(by('lifesteal'), `+${e.amount ?? 0}`);
  if (e.kind === 'damage' && e.special === 'thorns') return tag(by('thorns'), `−${e.amount ?? 0}`);
  if (e.kind === 'damage' && e.special === 'double_strike_card') return tag(by('doubleStrike'), '×2');
  return null;
}

/** The combat port: one production battle per shift fight. */
export const shiftCombat: { fight: (...a: Parameters<CombatPort['fight']>) => ShiftFight } = { fight: (...a) => shiftFight(undefined, ...a) };
/** M5: the same port with the roster's stat mods for the crew (`statModsOf`); without them it is `shiftCombat`. */
export const shiftCombatWith = (modsOf: ModsOf): { fight: (...a: Parameters<CombatPort['fight']>) => ShiftFight } => ({ fight: (...a) => shiftFight(modsOf, ...a) });
function shiftFight(modsOf: ModsOf | undefined, ...[crew, enemies, seed, mutations, trapCharges]: Parameters<CombatPort['fight']>): ShiftFight {
  {
    const { units: crewUnits, prodMax } = crewCombatants(crew, modsOf);
    const heroes = heroCombatants(enemies, trapCharges, seed);
    if (!crewUnits.length) return { won: false, crew: crew.map(c => ({ id: c.id, hp: 0, energy: c.energy })), log: ['Nobody could fight.'], stage: { units: [], events: [], winner: 'enemy' } };
    const battle = simulateBattle({ crew: crewUnits, enemies: heroes, seed, mods: mutationMods(mutations) });
    const won = battle.winner === 'crew';
    // Energy (shift-only): carried in, plus startEnergy, plus energyPerAction for each action, at most 100.
    const startEnergy = modValue(mutations, 'startEnergy');
    const byId = new Map(crew.map(c => [c.id, c]));
    const energy = battle.units.map(u => (u.side === 'crew' ? Math.min(100, (byId.get(u.id)?.energy ?? 0) + startEnergy) : 0));
    const index = new Map(battle.units.map((u, i) => [u.id, i]));
    const acted = new Map<string, number>();
    const stage: StageEvent[] = [];
    const push = (e: Omit<StageEvent, 'i'>) => stage.push({ ...e, i: stage.length, energy: [...energy] } as StageEvent);
    const crewIdx = battle.units.flatMap((u, i) => (u.side === 'crew' ? [i] : []));
    for (const e of battle.events) {
      if (e.kind === 'action' && e.actor) {
        acted.set(e.actor, (acted.get(e.actor) ?? 0) + 1);
        const i = index.get(e.actor);
        if (i !== undefined) energy[i] = Math.min(100, energy[i]! + SHIFT_COMBAT.energyPerAction);
      }
      if (e.kind === 'end') break; // the adapter's own after-fight events go before the end
      const tag = tagFor(e, mutations);
      push({ ...e, ...(tag ? { mutation: tag } : {}) });
      if (e.kind === 'start') { // the start-of-fight mutations, one event each (S5: on the fight's first events)
        const shield = modValue(mutations, 'shieldStart'), thick = mutations.find(m => MUTATION_RULES[m]?.mod === 'shieldStart');
        if (thick && shield > 0) {
          const total = crewIdx.reduce((t, i) => t + Math.round(battle.units[i]!.maxHp * shield / 100), 0);
          push({ kind: 'shield', text: `The crew braces: a shield worth ${shield}% of max HP.`, special: 'thickhide', hp: e.hp, mutation: { id: thick, text: `${MUTATION_RULES[thick].name} shield ${total}` } });
        }
        const live = mutations.find(m => MUTATION_RULES[m]?.mod === 'startEnergy');
        if (live && startEnergy > 0) push({ kind: 'status', text: `The crew starts charged: +${startEnergy} energy.`, special: 'livewire', hp: e.hp, mutation: { id: live, text: `${MUTATION_RULES[live].name} +${startEnergy} energy` } });
      }
    }
    // regenPct (the adapter's own): survivors heal value% of max HP per action they took, shown as heals before the end.
    const regen = modValue(mutations, 'regenPct') / 100, regrow = mutations.find(m => MUTATION_RULES[m]?.mod === 'regenPct');
    const hpNow = battle.units.map(u => battle.finalHp[u.id] ?? 0);
    if (regrow && regen > 0) for (const i of crewIdx) {
      const u = battle.units[i]!;
      if (hpNow[i]! <= 0) continue;
      const gain = Math.min(u.maxHp - hpNow[i]!, Math.round(u.maxHp * regen * Math.max(1, acted.get(u.id) ?? 0)));
      if (gain <= 0) continue;
      hpNow[i] = hpNow[i]! + gain;
      push({ kind: 'heal', actor: u.id, target: u.id, amount: gain, special: 'regrow', text: `${u.name} regrows ${gain} HP.`, hp: [...hpNow], mutation: { id: regrow, text: `${MUTATION_RULES[regrow].name} +${gain}` } });
    }
    const end = battle.events.at(-1);
    if (end?.kind === 'end') push({ ...end, hp: [...hpNow] });
    const out = crew.map(c => {
      const pm = prodMax.get(c.id), i = index.get(c.id);
      if (pm === undefined || i === undefined) return { id: c.id, hp: c.hp, energy: c.energy }; // down before the fight: unchanged
      return { id: c.id, hp: Math.max(0, Math.round((hpNow[i]! / pm) * c.maxHp)), energy: energy[i]! };
    });
    const log = [won ? `The crew won in ${battle.actions} actions` : `The crew fell after ${battle.actions} actions`, ...(battle.kills ? [`${battle.kills} heroes down`] : [])];
    return { won, crew: out, log, stage: { units: battle.units, events: stage, winner: battle.winner } };
  }
}
/** It is the engine's combat port (a ShiftFight is a FightOutcome). */
export const shiftCombatPort: CombatPort = shiftCombat;
