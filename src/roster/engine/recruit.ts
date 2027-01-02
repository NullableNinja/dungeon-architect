/** Recruitment (DESIGN §10.2; docs/103 q11): a seeded hiring board of procedural recruits with role titles, no names. */
import { int, seedFrom } from '../../shift/engine/rng';
import { HERO_CLASSES, MONSTER_KINDS, RARITY, ROSTER, TITLES, type Rarity } from './content';
import { bump, starterGear } from './roster';
import type { Hero, Monster, RosterState } from './types';

export interface Candidate { faction: 'hero' | 'monster'; key: string; title: string; rarity: Rarity; price: number }
function draw(r: RosterState, slot: number): Candidate {
  let rng = seedFrom(`${r.seed}:board:${r.board.refreshes}:${slot}:${r.board.slots[slot] ?? 0}`);
  const [f, r1] = int(rng, 3); rng = r1; // two heroes for every monster
  const pool = f < 2 ? HERO_CLASSES : MONSTER_KINDS;
  const [k, r2] = int(rng, pool.length); rng = r2;
  const key = pool[k]!, titles = TITLES[key] ?? ['Recruit'];
  const [t, r3] = int(rng, titles.length); rng = r3;
  const total = Object.values(RARITY).reduce((s, x) => s + x.weight, 0);
  let [roll] = int(rng, total), rarity: Rarity = 'common';
  for (const [k, x] of Object.entries(RARITY) as [Rarity, (typeof RARITY)[Rarity]][]) { if (roll < x.weight) { rarity = k; break; } roll -= x.weight; }
  return { faction: f < 2 ? 'hero' : 'monster', key, title: titles[t]!, rarity, price: RARITY[rarity].fee };
}
const NUMERALS = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
/**
 * The board now (pure: the same state shows the same candidates). M8 (K1's walk): no title repeats one on the roster or
 * on the board. Each slot keeps its drawn title when it's free, else takes the kind's next free title, else the drawn
 * title with a numeral ("Night runner II"). Slots are settled oldest draw first, so a hire or a redraw leaves the other
 * candidates' titles as they were.
 */
export function hiringBoard(r: RosterState): Candidate[] {
  const raw = Array.from({ length: ROSTER.boardSize }, (_, i) => draw(r, i));
  const taken = new Set([...r.heroes, ...r.monsters].map(u => u.title));
  const order = raw.map((_, i) => i).sort((a, b) => (r.board.slots[a] ?? 0) - (r.board.slots[b] ?? 0) || a - b);
  for (const i of order) {
    const c = raw[i]!, pool = TITLES[c.key] ?? ['Recruit'], start = Math.max(0, pool.indexOf(c.title));
    const free = [...pool.slice(start), ...pool.slice(0, start)].find(t => !taken.has(t));
    const title = free ?? [...NUMERALS.map(n => `${c.title} ${n}`), `${c.title} ${taken.size + 2}`].find(t => !taken.has(t))!;
    raw[i] = { ...c, title };
    taken.add(title);
  }
  return raw;
}
/** L-15: whether a faction is at the roster cap. */
export const isFull = (r: RosterState, f: Candidate['faction']): boolean => (f === 'hero' ? r.heroes.length >= ROSTER.maxHeroes : r.monsters.length >= ROSTER.maxMonsters);
/** Whether any candidate on the board can be hired now (affordable, and its faction not full). */
export const canHireAny = (r: RosterState): boolean => hiringBoard(r).some(c => r.gold >= c.price && !isFull(r, c.faction));

/** Hire a candidate (refused when its faction is full, L-15): it joins at level 1 with the faction's training already applied (DA-029); its slot redraws. */
export function hire(r: RosterState, slot: number): RosterState {
  if (slot < 0 || slot >= ROSTER.boardSize) return r;
  const c = hiringBoard(r)[slot]!;
  if (r.gold < c.price || isFull(r, c.faction)) return r;
  const slots = r.board.slots.map((n, i) => (i === slot ? n + 1 : n)), board = { ...r.board, slots, hires: r.board.hires + 1 };
  if (c.faction === 'hero') {
    const h: Hero = { id: `h${r.heroes.length + r.board.hires + 1}`, classId: c.key, title: c.title, level: 1, xp: 0, job: 'vanguard', mastery: {}, inherit: null, rarity: c.rarity };
    return bump(r, { gold: r.gold - c.price, heroes: [...r.heroes, h], board, gear: [...r.gear, ...starterGear(h.id)] });
  }
  const m: Monster = { id: `m${r.monsters.length + r.board.hires + 1}`, kind: c.key, title: c.title, level: 1, xp: 0, form: null, forms: [], inherit: null, rarity: c.rarity };
  return bump(r, { gold: r.gold - c.price, monsters: [...r.monsters, m], board, gear: [...r.gear, ...starterGear(m.id)] });
}
const DAY_MS = 86_400_000;
/**
 * L-15: what the next refresh costs at `now` (real time, ms): ROSTER.refreshPrice Gold, or free once a UTC day when
 * nothing on the board can be hired. Without a time it is always paid. A clock set back never frees a second one.
 */
export function boardRefresh(r: RosterState, now?: number): { price: number; free: boolean } {
  const free = now !== undefined && Number.isFinite(now) && Math.floor(now / DAY_MS) > (r.board.freeDay ?? -Infinity) && !canHireAny(r);
  return free ? { price: 0, free: true } : { price: ROSTER.refreshPrice, free: false };
}
/** Draw a new board: paid, or the day's free refresh (L-15); refused (the same state) without the Gold. */
export function refreshBoard(r: RosterState, now?: number): RosterState {
  const { price, free } = boardRefresh(r, now);
  if (r.gold < price) return r;
  return bump(r, { gold: r.gold - price, board: { ...r.board, refreshes: r.board.refreshes + 1, ...(free ? { freeDay: Math.floor(now! / DAY_MS) } : {}) } });
}
