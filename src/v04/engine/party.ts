import { createRng } from '../../engine/rng';
import { CHAMPION_CLASS, CLASSES, TUNING } from './data';
import { CONTENT, type PersonalityEffect } from './content';
import { names2 } from './names2Hook'; // names2 (its own chunk)
import type { Combatant } from './battle';
import { CHAMPION_IDS, CLASS_IDS, type ClassId, type ChampionId, type Stats } from './types';

const ROLE_ORDER = { tank: 0, bruiser: 1, caster: 2, support: 3 } as const;
const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];

export function partySize(floor: number, wave: number): number {
  return Math.min(4, Math.max(1, 1 + Math.floor((floor - 1) / 2) + (wave >= 4 ? 1 : 0)));
}
export const waveKind = (wave: number) => wave === 10 ? 'champion' : wave === 5 ? 'elite' : 'normal';
export const championFor = (floor: number): ChampionId => CHAMPION_IDS[(floor - 1) % CHAMPION_IDS.length]!;

export function applyPersonality(stats: Stats, effect: PersonalityEffect | undefined) {
  const pct = (k: keyof Stats, p: number) => { stats[k] = stats[k] * (1 + p / 100); };
  switch (effect) {
    case 'ATK_UP': pct('atk', 10); break; case 'DEF_UP': pct('def', 15); break; case 'HP_UP': pct('hp', 15); break;
    case 'SPD_UP': pct('spd', 10); break; case 'CRIT_UP': stats.crit += 8; break; case 'DODGE_UP': stats.dodge += 6; break;
    case 'MAG_UP': pct('mag', 15); break; case 'RES_UP': pct('res', 15); break;
    case 'ATK_DOWN_HP_UP': pct('atk', -10); pct('hp', 20); break; case 'SPD_DOWN_DEF_UP': pct('spd', -10); pct('def', 15); break;
    case 'GLASS_CANNON': pct('atk', 20); pct('hp', -20); break; case 'LUCKY': stats.crit += 5; stats.dodge += 5; break;
  }
}

/** The adventurer party for one wave; deterministic per seed, floor and wave. */
export function generateParty(seed: string, floor: number, wave: number): Combatant[] {
  const rng = createRng(seed, `v04-party:${floor}:${wave}`);
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng.nextFloat() * list.length)]!;
  const kind = waveKind(wave);
  const scale = TUNING.enemyFloorGrowth ** (floor - 1) * (1 + TUNING.enemyWaveGrowth * (wave - 1)) * (kind === 'elite' ? TUNING.eliteMult : 1);
  const speed = Math.min(2, 1 + 0.01 * (floor - 1));
  const size = partySize(floor, wave);
  const party: Combatant[] = [];
  const { classes, personalities, firstNames, champions } = CONTENT.adventurers;
  for (let i = 0; i < size; i++) {
    const champion = kind === 'champion' && i === 0;
    const championId = championFor(floor);
    const classId: ClassId = champion ? CHAMPION_CLASS[championId]! : pick(CLASS_IDS);
    const spec = CLASSES[classId];
    const personality = pick(personalities);
    const stats = { ...spec.base };
    for (const key of SCALED) stats[key] = stats[key] * scale * (champion ? TUNING.championMult : 1);
    stats.spd *= speed;
    applyPersonality(stats, personality.statEffect);
    for (const key of Object.keys(stats) as (keyof Stats)[]) stats[key] = Math.round(stats[key] * 10) / 10;
    const title = pick(classes.find(c => c.id === classId)?.titles ?? ['']);
    // Today's draws, exactly as before: a champion draws nothing here (Q2). names2 renames from its own stream.
    let name: string;
    if (champion) name = champions.find(c => c.id === championId)?.name ?? 'The Champion';
    else {
      const short = rng.nextFloat() < 0.15;
      const old = short ? pick(firstNames) : `${title} ${pick(firstNames)} ${pick(personality.surnames)}`.trim();
      const fresh = names2()?.heroName2(`${seed}:${floor}:${wave}:${i}`, classId, personality.id) ?? null; // names2
      name = !fresh ? old : short ? fresh.short : `${fresh.full} ${fresh.surname}`;
    }
    party.push({
      id: `enemy:${i}`, side: 'enemy', name, kind: champion ? championId : classId, slot: i, role: spec.role, attack: spec.attack,
      special: spec.special, taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: stats.hp, boss: champion, personality: personality.id,
    });
  }
  return party
    .sort((a, b) => (a.boss === b.boss ? ROLE_ORDER[a.role] - ROLE_ORDER[b.role] : a.boss ? 1 : -1))
    .map((u, slot) => ({ ...u, id: `enemy:${slot}`, slot }));
}
