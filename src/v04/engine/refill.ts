/**
 * S3 (the lead, 2026-12-28; behind `flatHires`): "Refill desks · Free". One tap fills every empty desk in a dungeon: its
 * idle crew first (the Post idle rule), then free commons, the strongest the board offers, then the strongest common type
 * hired straight onto the payroll when the board runs out of free ones. Commons are free with the switch on, so open
 * desks are their only limit; a temp's desk counts as empty (a real hire takes it).
 */
import type { CompanyState } from './company';
import { hireUnplaced, tavernOffers, tavernRarities } from './actions';
import { dungeonOf, stationedIn } from './dungeon';
import { featureOn } from './features';
import { hireCostFor, recruitLevel } from './roster';
import { deskCount, monsterPower, staffAll } from './staffing';
import { COMMON_MONSTER_IDS, type MonsterId } from './types';

/** Desks in dungeon `n` with no real monster on them. */
export function emptyDesksIn(c: CompanyState, n: number): number {
  const d = dungeonOf(c, n), owned = new Set(c.monsters.map(m => m.uid));
  return Math.max(0, deskCount(d, c) - stationedIn(d).filter(uid => owned.has(uid)).length);
}

/** The free board seat whose recruit is strongest, or -1. */
function bestFreeSeat(c: CompanyState): number {
  const r = tavernRarities(c);
  let best = -1, power = -1;
  c.tavern.candidates.forEach((type, i) => {
    if (hireCostFor(c, type, r[i]) !== 0) return;
    try { const next = hireUnplaced(c, i), p = monsterPower(next, next.monsters.at(-1)!); if (p > power) { power = p; best = i; } } catch { /* no desk, or not hireable */ }
  });
  return best;
}

/** Hire one common of `type` without touching the board: today's hire through a one-seat board, then the board restored. */
function hireCommon(c: CompanyState, type: MonsterId): CompanyState {
  const hired = hireUnplaced({ ...c, tavern: { ...c.tavern, candidates: [type], offers: undefined, rarities: ['common'] } }, 0);
  return { ...hired, tavern: c.tavern };
}
/** The strongest common type to hire now (COMMON_MONSTER_IDS, at today's recruit level). */
function bestCommonType(c: CompanyState): MonsterId | null {
  let best: MonsterId | null = null, power = -1;
  for (const type of COMMON_MONSTER_IDS) {
    try { const next = hireCommon(c, type), p = monsterPower(next, next.monsters.at(-1)!); if (p > power) { power = p; best = type; } } catch { /* refused */ }
  }
  return best;
}

export interface RefillPlan { posted: number; hires: number }
/** What "Refill desks" would do in dungeon `n`, cheaply: idle crew it posts, then free hires for the rest. */
export function planRefill(c: CompanyState, n: number): RefillPlan {
  const empty = emptyDesksIn(c, n);
  if (!featureOn('flatHires') || !empty) return { posted: 0, hires: 0 };
  const posted = Math.min(empty, staffAll(c, { only: n }).moves.length);
  return { posted, hires: empty - posted };
}

/** Fill every empty desk in dungeon `n`: idle crew, then free commons (the board's strongest, then the strongest type). */
export function refillDesks(c: CompanyState, n: number): { company: CompanyState; posted: number; hired: string[] } {
  if (!featureOn('flatHires')) return { company: c, posted: 0, hired: [] };
  const staffed = staffAll(c, { only: n });
  let next = staffed.company;
  const hired: string[] = [];
  for (let guard = 0; guard < 200 && emptyDesksIn(next, n) > 0; guard++) {
    const seat = bestFreeSeat(next);
    let after: CompanyState;
    try {
      if (seat >= 0) after = hireUnplaced(next, seat);
      else { const type = bestCommonType(next); if (!type) break; after = hireCommon(next, type); }
    } catch { break; }
    const uid = after.monsters.at(-1)!.uid;
    const placed = staffAll(after, { uids: [uid], only: n }).company;
    if (placed === after) break; // nowhere it would go (a fight, or no desk it fits)
    next = placed; hired.push(uid);
  }
  return { company: next, posted: staffed.moves.length, hired };
}


/**
 * H1's "Bring your stars" hook (`registerStarRefill`, engine/staffing.ts; main.tsx registers it while `flatHires` is
 * on): the desks the stars left, deepest dungeon first, fill with free commons the way "Refill desks" does.
 */
export function refillStarDesks(c: CompanyState, dungeons: number[]): CompanyState {
  let next = c;
  for (const n of [...dungeons].sort((a, b) => b - a)) next = refillDesks(next, n).company;
  return next;
}

/**
 * The strongest free common's power right now: the board's free recruits and every common type, at today's recruit
 * level, without hiring (so no desk is needed). 0 with flatHires off. The lead's ruling for H1's bringStars: a star
 * must beat this. Lazy like the rest of this file, so H1 reaches it through a registered hook.
 */
export function freeCommonPower(c: CompanyState): number {
  if (!featureOn('flatHires')) return 0;
  const level = recruitLevel(c, 'tavern'), r = tavernRarities(c), offers = tavernOffers(c);
  const probe = (m: CompanyState['monsters'][number]) => monsterPower({ ...c, monsters: [...c.monsters, m] }, m);
  const base = { uid: 'm:probe', level, xp: 0, gear: {} };
  let best = 0;
  c.tavern.candidates.forEach((type, i) => { if (hireCostFor(c, type, r[i]) === 0) best = Math.max(best, probe({ ...base, ...offers[i], type, rarity: r[i] })); });
  for (const type of COMMON_MONSTER_IDS) best = Math.max(best, probe({ ...base, type, rarity: 'common' }));
  return best;
}
