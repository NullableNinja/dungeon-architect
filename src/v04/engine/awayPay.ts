import type { CompanyState } from './company';
import type { DungeonState } from './dungeon';
import { raidIncomePerHour } from './data05';
import { ECON_V2 } from './econV2';

/**
 * Q1-025 (v1 E8 for the lead; doc 70 economy v2): away pay under economy v2.
 *
 * Under v2 each dungeon is a new magnitude (×100 to ×1,000 over the last), and supervisors only ever sit in dungeons
 * the company has already cleared. So a supervisor paid at its own dungeon's magnitude earns about 1/1,000 of the
 * frontier's raid pay, and the hour away fell to 0.1–0.6% of an hour of play (Q1's 0.5 h save: +123K play, +853 away).
 *
 * The fix is a floor tied to the frontier, never to the supervisor's level, so cheap levels bought at an old dungeon's
 * magnitude cannot buy frontier-sized pay. While economy v2 is on, a supervisor that is earning at all earns at
 * least `share` × the frontier's raid gold an hour × `decay`^(frontier − its dungeon): half for the dungeon just behind
 * the frontier, a quarter for the one before, and so on. Hiring the newest supervisor is what pays, as v2 intends.
 * It runs through every existing rule after it (talents, synergies, the Interim's 25%, perks, shares, the offline
 * taper and the in-tray), so the welcome-back preview, the claim and the rate shown all agree.
 *
 * Off (no `econ: 2`, or the switch off): the floor is 0 and every caller keeps today's number exactly.
 */
export const V2_AWAY = { share: 1, decay: 0.5 };

/** The frontier of the active track: the newest dungeon not yet cleared, else the newest (as roster.frontierDungeon). */
const frontierN = (c: Pick<CompanyState, 'dungeons'>) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1))?.n ?? 1;

/** Gold an hour the v2 floor guarantees supervisor `d` before the multipliers (0 while economy v2 is off). */
export function v2AwayFloor(c: Pick<CompanyState, 'dungeons'>, d: Pick<DungeonState, 'n'>): number {
  if (!ECON_V2.enabled) return 0;
  const f = frontierN(c);
  return V2_AWAY.share * raidIncomePerHour(f) * V2_AWAY.decay ** Math.max(1, f - d.n);
}
/**
 * A supervisor's base gold rate with the v2 floor. Only a supervisor that already earns (staffed, stamped) is lifted,
 * so the staff and Interim rules still decide whether it pays. Off: `rate` itself.
 */
export function withAwayFloor(c: Pick<CompanyState, 'dungeons'>, d: Pick<DungeonState, 'n'>, rate: number): number {
  if (!(rate > 0)) return rate;
  const floor = v2AwayFloor(c, d);
  return floor > rate ? floor : rate;
}
