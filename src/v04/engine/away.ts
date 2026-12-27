import { ladderGoldMult } from './rivalLadderGold'; // the rival ladder's Market Share
import { addXp } from './actions';
import { shareMult } from './buyout';
import type { CompanyState } from './company';
import { OFFLINE, offlineCapHours, offlinePayHours } from './data05';
import { claimIncome, pendingIncome } from './dungeon';

/**
 * v0.8 WP-05 "While you were away" (designer brief §5): one preview of everything the supervisors have banked, and
 * one Collect all that pays it out through `claimIncome`, dungeon by dungeon, so the A-04 / A-07 / A-08 banking rules
 * apply exactly as they do for a single Collect.
 */

/** The haul sheet (and the Home "Collect all" goal and red dot) wait for at least this much time away. */
export const AWAY_MIN_HOURS = 0.25;

export interface AwayLine { n: number; hours: number; gold: number; souls: number; xp: number; items: number }
export interface AwaySummary {
  /** Longest time any supervisor has been working since its last Collect (uncapped), in hours. */
  awayHours: number;
  /** Longest banked period (capped at the offline cap), in hours. */
  hours: number;
  capHours: number;
  /** True when some supervisor has hit the offline cap and stopped earning. */
  capped: boolean;
  /** One line per supervised dungeon with something banked, in company order. */
  dungeons: AwayLine[];
  /** What Collect all banks: gold after share bonus, souls, whole gems (with the carried gem dust) and gear. */
  gold: number; souls: number; gems: number; items: number;
  /** Worth a sheet: at least `AWAY_MIN_HOURS` away and something to bank. */
  meaningful: boolean;
}

/** Preview of Collect all at `now`. Pure and deterministic. */
export function awaySummary(c: CompanyState, now: number): AwaySummary {
  const capHours = offlineCapHours(c.rank);
  const dungeons: AwayLine[] = [];
  let awayHours = 0, hours = 0, gold = 0, souls = 0, items = 0, gems = 0;
  let dust = c.gemDust ?? 0;
  for (const d of c.dungeons) {
    const inc = pendingIncome(c, d, now);
    if (!inc.hours) continue;
    awayHours = Math.max(awayHours, Math.max(0, (now - d.lastClaim) / 3_600_000));
    hours = Math.max(hours, inc.hours);
    const line = { n: d.n, hours: inc.hours, gold: Math.round(inc.gold * shareMult(c) * ladderGoldMult(c)), souls: inc.souls, xp: inc.xp, items: inc.items };
    dungeons.push(line);
    gold += line.gold; souls += line.souls; items += line.items;
    // Gem dust carries from one claim to the next exactly as claimIncome banks it.
    dust += inc.gemDust;
    const whole = Math.floor(dust + 1e-9);
    gems += whole; dust = Math.max(0, dust - whole);
  }
  return {
    awayHours, hours, capHours, capped: awayHours >= capHours && dungeons.length > 0, dungeons, gold, souls, gems, items,
    meaningful: hours >= AWAY_MIN_HOURS && gold + souls + gems + items > 0,
  };
}

const hoursText = (h: number) => (h < 1 ? `${Math.round(h * 60)} minutes` : `${Math.round(h * 10) / 10} hour${h === 1 ? '' : 's'}`);
/**
 * v1.0 readiness #1 (docs/44 §6): the honest line about the offline taper and the cap, for the away sheet: shown once
 * a supervisor's stretch is past full pay (null before that).
 */
export function awayPayLine(s: Pick<AwaySummary, 'awayHours' | 'capHours'>): string | null {
  if (s.awayHours <= OFFLINE.fullHours) return null;
  return `Supervisors earn full pay while you play and for ${hoursText(OFFLINE.fullHours)} after you leave, then less and less (half pay ${hoursText(OFFLINE.fullHours + OFFLINE.halfLifeHours)} after you leave): a night away banks about ${hoursText(offlinePayHours(s.capHours))} of pay. They stop at ${s.capHours} hours.`;
}
/** v1.0 readiness #1: the player did something at `now` (the app calls this after every action): the taper waits. */
export const markPresent = (c: CompanyState, now: number): CompanyState => (Number.isFinite(now) && now >= 0 && c.lastActive !== now ? { ...c, lastActive: now } : c);
/** Bank every supervised dungeon at once (company order). Returns `c` itself when nothing has accrued. */
export function collectAll(c: CompanyState, now: number): CompanyState {
  let next = c;
  for (const d of c.dungeons) {
    if (!pendingIncome(next, next.dungeons.find(x => x.n === d.n)!, now).hours) continue;
    next = claimIncome(next, d.n, now, addXp);
  }
  return next;
}


/**
 * v0.9.2 R-080 (REX-03): after the device clock is corrected backwards, a supervisor stamped in the "future" earns
 * nothing until real time catches up, and nothing in the UI re-stamps it (Collect all skips 0-hour dungeons). Re-stamp
 * every such supervisor to `now` through `claimIncome`, which pays 0 and records the X-08 clock debt, so later accrual
 * pays off only the hours already paid. Returns `c` itself when nothing is ahead of the clock.
 */
export function restampRewound(c: CompanyState, now: number): CompanyState {
  if (!Number.isFinite(now)) return c;
  let next = c;
  for (const d of c.dungeons) if (d.manager && d.lastClaim > now) next = claimIncome(next, d.n, now, addXp);
  return next;
}
