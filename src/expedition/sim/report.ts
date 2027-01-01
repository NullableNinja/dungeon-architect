/**
 * Hero Expedition sim (M2 groundwork, for tuning): one traveler plays full 30-day trips on Auto through the production
 * combat adapter, over many seeds, by job and mastery rank. Pure and deterministic (seeds `sim-0…`).
 * Runner: src/expedition/sim/report.test.ts (`npm run sim:expedition`).
 * Auto's choices: the first option of every offer (the gift that plays with the build, when one does), unless a policy
 * says otherwise (the design's day-12 test forces one gift).
 */
import { JOBS } from '../engine/content';
import { fight, newTrip, pick, resolve, roll } from '../engine/trip';
import type { TripState } from '../engine/types';
import { expeditionCombat, travelerMaxHp } from '../combat';

export const SIM_TRAVELER = { id: 'traveler', classId: 'knight', level: 1 };
/** Which option to take at an offer (index). */
export type Policy = (s: TripState) => number;
export const firstOption: Policy = () => 0;

export interface TripRun { result: 'clear' | 'loss' | 'leave'; day: number; rescueUsed: boolean; gifts: string[]; gold: number }
export function playTrip(seed: string, job: string, rank: number, policy: Policy = firstOption, classId = SIM_TRAVELER.classId, level = SIM_TRAVELER.level): TripRun {
  let s = newTrip({ destination: 'road', traveler: { ...SIM_TRAVELER, classId, level }, job, rank, seed, maxHpOf: travelerMaxHp });
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    s = s.phase.t === 'ready' ? roll(s) : s.phase.t === 'travel' ? resolve(s) : s.phase.t === 'offer' ? pick(s, policy(s), { maxHpOf: travelerMaxHp })
      : s.phase.t === 'battle' ? fight(s, expeditionCombat) : s;
  }
  const result = s.phase.t === 'report' ? s.phase.result : 'loss';
  return { result, day: s.day, rescueUsed: s.rescues === 0, gifts: s.gifts, gold: s.earned.gold };
}

export interface SimRow { job: string; rank: number; trips: number; clears: number; avgDay: number; rescues: number; lostBy: [number, number, number]; lostBefore30: number; losses: number }
export function expeditionSim(opts: { seeds?: number; jobs?: readonly string[]; ranks?: readonly number[] } = {}): SimRow[] {
  const seeds = opts.seeds ?? 100, jobs = opts.jobs ?? Object.keys(JOBS), ranks = opts.ranks ?? [0, 3, 5];
  return jobs.flatMap(job => ranks.map(rank => {
    const runs = Array.from({ length: seeds }, (_, k) => playTrip(`sim-${k}`, job, rank));
    const lost = runs.filter(r => r.result === 'loss');
    return { job, rank, trips: seeds, clears: runs.filter(r => r.result === 'clear').length, avgDay: runs.reduce((t, r) => t + r.day, 0) / seeds,
      rescues: runs.filter(r => r.rescueUsed).length, losses: lost.length, lostBefore30: lost.filter(r => r.day < 30).length, lostBy: [lost.filter(r => r.day <= 10).length, lost.filter(r => r.day > 10 && r.day <= 20).length, lost.filter(r => r.day > 20).length] as [number, number, number] };
  }));
}

const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–');
export function simTable(rows: readonly SimRow[]): string {
  return ['| job | mastery rank | cleared | avg day reached | rescue used | lost on days 1–10 / 11–20 / 21–30 | losses before day 30 |', '|---|---|---|---|---|---|---|',
    ...rows.map(r => `| ${r.job} | ${r.rank} | ${pct(r.clears, r.trips)} | ${r.avgDay.toFixed(1)} | ${pct(r.rescues, r.trips)} | ${r.lostBy.join(' / ')} | ${pct(r.lostBefore30, r.losses)} |`)].join('\n');
}

/**
 * The design's example (GAMEPLAY_AND_ECONOMY, Hero Expeditions): a traveler who opens with lightning chooses, on day 12,
 * between a bounce to every foe (Arc Jump) and healing on hits (Vampiric Grip). Both are forced at day 12 when offered
 * (else the first option), over the same seeds, so the rest of the trip is the same draw.
 */
export function day12Test(seeds = 100): { choice: string; trips: number; offered: number; clears: number; avgDay: number }[] {
  return ['arc_jump', 'vampiric_grip'].map(choice => {
    let offered = 0;
    const policy: Policy = s => {
      if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift') return 0;
      const i = s.phase.offer.options.indexOf(choice);
      if (s.day === 12 && i >= 0) { offered++; return i; }
      // Before day 12 take neither test gift (so day 12's scripted offer stands); after it, never the other one.
      const avoid = s.day < 12 ? ['arc_jump', 'vampiric_grip'] : [choice === 'arc_jump' ? 'vampiric_grip' : 'arc_jump'];
      return Math.max(0, s.phase.offer.options.findIndex(o => !avoid.includes(o)));
    };
    const runs = Array.from({ length: seeds }, (_, k) => playTrip(`sim-${k}`, 'stormcaller', 0, policy));
    return { choice, trips: seeds, offered, clears: runs.filter(r => r.result === 'clear').length, avgDay: runs.reduce((t, r) => t + r.day, 0) / seeds };
  });
}
