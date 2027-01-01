/**
 * The shared roster (M5): one wallet, one curve, jobs, evolution and inheritance. Pure; every change bumps `seq`.
 * An action that can't happen returns the state it was given.
 */
import { EVOLUTIONS, JOB_IDS, ROSTER, STARTER_GEAR, STARTING, TITLES } from './content';
import type { GearItem, Hero, Monster, RosterState, TrainingState } from './types';

/** docs/103 L-09: the three tier-1 pieces a unit arrives with, equipped. */
export const starterGear = (owner: string): GearItem[] => STARTER_GEAR.map(id => ({ uid: `s-${owner}-${id}`, id, level: 1, grade: 1, owner, locked: false, from: 'recruit' }));

/** L-06: the one level curve (Defense's and the Guild's): level n needs 10·n(n−1)/2 XP. */
export const xpFor = (level: number): number => (10 * level * (level - 1)) / 2;
export const levelFromXp = (xp: number): number => { let l = 1; while (xpFor(l + 1) <= xp) l++; return l; };

const titleOf = (key: string, n: number) => { const t = TITLES[key] ?? ['Recruit']; return t[n % t.length]!; };
const training = (): TrainingState => ({ rank: 1, cycle: 0, counts: { atk: 0, def: 0, hp: 0 }, totals: { atk: 0, def: 0, hp: 0 }, boosts: 0 });

export function newRoster(seed: string): RosterState {
  const heroes = STARTING.heroes.map(([classId, job], i): Hero => ({ id: `h${i + 1}`, classId, title: titleOf(classId, i), level: 1, xp: 0, job, mastery: {}, inherit: null, rarity: 'common' }));
  const monsters = STARTING.monsters.map((kind, i): Monster => ({ id: `m${i + 1}`, kind, title: titleOf(kind, i), level: 1, xp: 0, form: null, forms: [], inherit: null, rarity: 'common' }));
  return {
    v: 1, seed, gold: 0, materials: {}, heroes, monsters,
    training: { hero: training(), monster: training() }, gear: [...heroes, ...monsters].flatMap(u => starterGear(u.id)),
    board: { refreshes: 0, slots: [0, 0, 0, 0], hires: 0 }, settled: [], seq: 0,
  };
}
export const bump = (r: RosterState, patch: Partial<RosterState>): RosterState => ({ ...r, ...patch, seq: r.seq + 1 });
const mark = (r: RosterState, key: string) => [...r.settled, key].slice(-500);

/** L-05: a mode pays its settlement into the one wallet, once per `source:id`. */
export function deposit(r: RosterState, d: { source: 'defense' | 'expedition' | 'guild'; id: string; gold: number; materials?: Record<string, number> }): RosterState {
  const key = `${d.source}:${d.id}`;
  if (r.settled.includes(key) || !(d.gold >= 0) || Object.values(d.materials ?? {}).some(v => !(v >= 0))) return r;
  const materials = { ...r.materials };
  for (const [k, v] of Object.entries(d.materials ?? {})) materials[k] = (materials[k] ?? 0) + v;
  return bump(r, { gold: r.gold + d.gold, materials, settled: mark(r, key) });
}

const unit = (r: RosterState, id: string): Hero | Monster | undefined => r.heroes.find(h => h.id === id) ?? r.monsters.find(m => m.id === id);
const withUnit = (r: RosterState, u: Hero | Monster): Partial<RosterState> =>
  ('classId' in u ? { heroes: r.heroes.map(h => (h.id === u.id ? u : h)) } : { monsters: r.monsters.map(m => (m.id === u.id ? u : m)) });

/** L-06: grant XP on the shared curve; nothing for content more than ROSTER.xpFloorGap levels below the unit. */
export function grantXp(r: RosterState, id: string, xp: number, contentLevel: number): RosterState {
  const u = unit(r, id);
  if (!u || !(xp > 0) || contentLevel < u.level - ROSTER.xpFloorGap) return r;
  const total = u.xp + xp;
  return bump(r, withUnit(r, { ...u, xp: total, level: Math.max(u.level, levelFromXp(total)) }));
}
/** Mastery XP for a hero's job (Expeditions). */
export function grantMastery(r: RosterState, id: string, job: string, xp: number): RosterState {
  const h = r.heroes.find(x => x.id === id);
  if (!h || !JOB_IDS.includes(job) || !(xp > 0)) return r;
  return bump(r, withUnit(r, { ...h, mastery: { ...h.mastery, [job]: (h.mastery[job] ?? 0) + xp } }));
}

/** DA-031: switch a hero's job freely outside runs (level and all mastery kept). */
export function switchJob(r: RosterState, id: string, job: string): RosterState {
  const h = r.heroes.find(x => x.id === id);
  if (!h || !JOB_IDS.includes(job) || h.job === job) return r;
  return bump(r, withUnit(r, { ...h, job }));
}
/** DA-031: fill the one inherit slot with a job mastered to ROSTER.inheritAtXp (null clears it). Monsters: a form unlocked. */
export function setInherit(r: RosterState, id: string, from: string | null): RosterState {
  const u = unit(r, id);
  if (!u) return r;
  if (from !== null && ('classId' in u ? (u.mastery[from] ?? 0) < ROSTER.inheritAtXp : !u.forms.includes(from))) return r;
  return bump(r, withUnit(r, { ...u, inherit: from }));
}

/** DA-030: unlock and take an evolution form when its level (and material) are met. */
export function evolve(r: RosterState, id: string, form: string): RosterState {
  const m = r.monsters.find(x => x.id === id), def = m && EVOLUTIONS[m.kind]?.find(f => f.form === form);
  if (!m || !def || m.level < def.level || m.forms.includes(form)) return r;
  const need = def.material;
  if (need && (r.materials[need.id] ?? 0) < need.count) return r;
  const materials = need ? { ...r.materials, [need.id]: r.materials[need.id]! - need.count } : r.materials;
  return bump(r, { ...withUnit(r, { ...m, form, forms: [...m.forms, form] }), materials });
}
/** Switch among unlocked forms (null = the base form) outside runs. */
export function switchForm(r: RosterState, id: string, form: string | null): RosterState {
  const m = r.monsters.find(x => x.id === id);
  if (!m || (form !== null && !m.forms.includes(form)) || m.form === form) return r;
  return bump(r, withUnit(r, { ...m, form }));
}
