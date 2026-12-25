// Competitor Analysis v2 P7 (docs/58 §16): the battle engine gains three optional additions (four new skill ids, a
// `marked` status and a per-skill cadence override). This corpus proves they are additive: a few hundred battles built
// from every kind of input the existing game uses (both sides' specials, the eight v1 run skills at every level, mods,
// stances, incidents, Directors, careers, carried statuses, sudden death) are fingerprinted, and the fingerprints were
// written on the engine BEFORE the additions (tests/fixtures/battle-replay.json). Not a test file: the test imports it.
import { createRng } from '../src/engine/rng';
import { simulateBattle, type BattleMods, type CareerBattle, type Combatant, type DirectorAbility, type DirectorAura } from '../src/v04/engine/battle';
import { STANCE_IDS } from '../src/v04/engine/battleControls';
import { CLASSES, MONSTERS } from '../src/v04/engine/data';
import { CLASS_IDS, MONSTER_IDS, type SkillId, type StatusId } from '../src/v04/engine/types';

/** The v1 run skills only: the corpus must describe battles that existed before P7. */
const V1_SKILLS: SkillId[] = ['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo'];
const V1_STATUSES: StatusId[] = ['burn', 'freeze', 'shock', 'poison', 'bleed'];
const AURAS: DirectorAura[] = ['goblin_attack', 'dot_boost', 'pot_bonus', 'start_poison', 'trap_damage', 'freeze_chance'];
const ABILITIES: DirectorAbility[] = ['mob_rule', 'late_fees', 'compound_interest', 'backflow', 'overtime', 'bureaucracy'];

/** FNV-1a over the JSON of a result: a stable fingerprint. */
export function fingerprint(x: unknown): string {
  const s = JSON.stringify(x);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `${(h >>> 0).toString(16)}:${s.length}`;
}

export interface CorpusCase { seed: string; crew: Combatant[]; enemies: Combatant[]; mods: BattleMods; director?: Parameters<typeof simulateBattle>[0]['director'] }
/** Case `n` of the corpus (deterministic from `n` alone). */
export function corpusCase(n: number): CorpusCase {
  const rng = createRng(`replay-corpus-${n}`, 'build');
  const f = () => rng.nextFloat();
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(f() * xs.length)]!;
  const scale = 0.6 + f() * 6;
  const monster = (side: 'crew' | 'enemy', slot: number): Combatant => {
    const type = pick(MONSTER_IDS), spec = MONSTERS[type];
    const stats = { ...spec.base };
    for (const k of ['hp', 'atk', 'def', 'mag', 'res'] as const) stats[k] *= scale * (0.7 + f() * 0.6);
    const career: CareerBattle | undefined = f() < 0.25 ? { ...(f() < 0.4 ? { shieldStartPct: 10 } : {}), ...(f() < 0.3 ? { skillLevel: 1 } : {}), ...(f() < 0.3 ? { lifesteal: 8 } : {}),
      ...(f() < 0.3 ? { weakenOnHit: 20 } : {}), ...(f() < 0.3 ? { splashPct: 30 } : {}), ...(f() < 0.3 ? { cleanseOnce: true } : {}), ...(f() < 0.3 ? { poisonStack: true } : {}),
      ...(f() < 0.3 ? { enemyPct: { atk: -10, spd: -5 } } : {}) } : undefined;
    return { id: `${side[0]}${slot}`, side, name: type, kind: type, slot, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack,
      stats, hp: Math.round(stats.hp * (f() < 0.2 ? 0.5 + f() * 0.5 : 1)), ...(f() < 0.15 ? { boss: true } : {}), ...(f() < 0.2 ? { statuses: [pick(V1_STATUSES)] } : {}),
      ...(f() < 0.1 ? { statusPower: 2 } : {}), ...(spec.special === 'hoard' ? { hoardPct: Math.round(f() * 60) } : {}), ...(career ? { career } : {}) };
  };
  const hero = (side: 'crew' | 'enemy', slot: number): Combatant => {
    const cls = pick(CLASS_IDS), spec = CLASSES[cls];
    const stats = { ...spec.base };
    for (const k of ['hp', 'atk', 'def', 'mag', 'res'] as const) stats[k] *= scale * (0.7 + f() * 0.8);
    return { id: `${side[0]}${slot}`, side, name: cls, kind: cls, slot, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack,
      stats, hp: Math.round(stats.hp), resist: { fire: 10 }, ...(f() < 0.2 ? { statuses: [pick(V1_STATUSES)] } : {}) };
  };
  const crewHeroes = f() < 0.4; // a Site Visit puts a hero on the crew side
  const crew = Array.from({ length: 1 + Math.floor(f() * 4) }, (_, i) => (crewHeroes ? hero('crew', i) : monster('crew', i)));
  const enemies = Array.from({ length: 1 + Math.floor(f() * 4) }, (_, i) => (crewHeroes ? monster('enemy', i) : hero('enemy', i)));
  const skills = Array.from({ length: Math.floor(f() * 5) }, () => ({ id: pick(V1_SKILLS), level: 1 + Math.floor(f() * 5) }));
  const mods: BattleMods = {
    lifesteal: f() < 0.3 ? Math.round(f() * 20) : 0, thorns: f() < 0.3 ? Math.round(f() * 30) : 0, doubleStrike: f() < 0.3 ? Math.round(f() * 20) : 0,
    shieldStart: f() < 0.3 ? Math.round(f() * 30) : 0, executeBelow: f() < 0.2 ? 12 : 0, reviveCharges: f() < 0.2 ? 1 : 0, reviveHpPct: 40,
    ...(skills.length ? { skills } : {}), ...(f() < 0.3 ? { skillPower: 1 + f() * 0.5 } : {}), ...(f() < 0.1 ? { evolveAt: 4 } : {}),
    ...(f() < 0.15 ? { overtimeFrom: Math.floor(f() * 3) * 30 } : {}), ...(f() < 0.15 ? { ambush: true } : {}),
    ...(f() < 0.3 ? { stance: pick(STANCE_IDS) } : {}), ...(f() < 0.25 ? { incidents: true } : {}), ...(f() < 0.15 ? { stunAtStart: [enemies[0]!.id] } : {}),
    ...(f() < 0.15 ? { fatigueFloorPct: 25 } : {}), ...(f() < 0.25 ? { suddenDeath: true } : {}),
  };
  const director = f() < 0.2 ? { aura: pick(AURAS), ability: pick(ABILITIES), ...(f() < 0.6 ? { unit: crew[0]!.id } : {}), ...(f() < 0.4 ? { power: 1 + f() } : {}) } : undefined;
  return { seed: `replay-${n}`, crew, enemies, mods, ...(director ? { director } : {}) };
}
export const CORPUS_SIZE = 600;
export const corpusFingerprints = (): string[] => Array.from({ length: CORPUS_SIZE }, (_, n) => fingerprint(simulateBattle(corpusCase(n))));
