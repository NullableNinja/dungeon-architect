/**
 * Farm mode (Tommy's "two sides", 2026-12-27; the lead's item 1): set any cleared ladder level to auto-replay on a
 * loop, set and forget. It runs while the player is away and is credited like the supervisors' away pay, capped at
 * 8 hours. The frontier (a new best level) is never farmed: it plays with the player making the choices
 * (`ladderAutoAllowed`). A leaf module: the credit happens when the game opens, so it stays off the Site Visit chunk.
 *
 * - `setFarm(c, level, now)`: level 1–best, or null to stop.
 * - `farmPay(c, now)`: what the absence since the last credit pays (pure, for the away sheet):
 *   - trips = ⌊hours × 6⌋ (a trip every 10 min under Auto), at the farm level's pay;
 *   - gold is never more than the supervisors' away pay over the same absence (Q2's guard);
 *   - Intel is the trips' Intel.
 * - `farmAway(c, now)`: credits it, records `rivalLadder.farmLast` for the away sheet, and restarts the clock.
 */
import type { CompanyState } from './company';
import { ladderClassesOpen } from './buildingsCore'; // H1 h1-043: the entry's part (the table stays lazy)
// S5, building levels (docs/92): the Tavern gates the ladder
import { featureOn } from './features';
import { awaySummary } from './away';
import { ladderGold, ladderIntel } from './rivalLadderPay';

export const FARM = { maxHours: 8, tripsPerHour: 6 } as const;
const HOUR = 3_600_000;

/** The HQ frontier: the deepest Headquarters dungeon not yet cleared (else the deepest). */
const frontierOf = (c: CompanyState): number => {
  const hq = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? c.dungeons;
  return (hq.filter(d => !d.cleared).at(-1) ?? hq.at(-1))?.n ?? 1;
};

/** Farm a cleared level (null stops the farm). The clock starts now. */
export function setFarm(c: CompanyState, level: number | null, now: number): CompanyState {
  const lad = c.rivalLadder ?? { best: 0, current: 1 };
  if (level === null) { const { farm: _off, ...rest } = lad; return { ...c, rivalLadder: rest }; }
  const l = Math.floor(level);
  if (!(l >= 1 && l <= lad.best)) throw new Error(lad.best ? `Farm any level you have cleared (1–${lad.best}).` : 'Clear a ladder level first, then farm it.');
  const gate = ladderGateLine(c, l); if (gate) throw new Error(gate); // building levels: the Tavern opens the classification
  return { ...c, rivalLadder: { ...lad, farm: { level: l, since: Math.max(0, now) } } };
}

/** Hours of farming since the last credit: from the later of the farm's clock and the player's last action, at most 8. */
export function farmHours(c: CompanyState, now: number): number {
  const farm = c.rivalLadder?.farm;
  if (!farm || !Number.isFinite(now)) return 0;
  const from = Math.max(farm.since, c.lastActive ?? 0);
  return Math.max(0, Math.min(FARM.maxHours, (now - from) / HOUR));
}

export interface FarmPay { hours: number; trips: number; gold: number; intel: number }
/** What the farm has earned at `now` (pure). Nothing with the switch off or no farm set. */
export function farmPay(c: CompanyState, now: number): FarmPay {
  const farm = c.rivalLadder?.farm;
  // building levels: a farm past the Tavern's gate (an old save) earns nothing; a pure read never throws
  if (!featureOn('rivalLadder') || !farm || !ladderLevelOpen(c, farm.level)) return { hours: 0, trips: 0, gold: 0, intel: 0 };
  const hours = farmHours(c, now);
  const trips = Math.floor(hours * FARM.tripsPerHour + 1e-9);
  const raw = trips * ladderGold(frontierOf(c), farm.level);
  // Q2's guard: an away hero never out-earns the away supervisors over the same absence.
  const gold = Math.min(raw, Math.max(0, awaySummary(c, now).gold));
  return { hours, trips, gold, intel: trips * ladderIntel(farm.level) };
}

/** Credit the farm: gold to the wallet, Intel to the department; the clock restarts at `now`. */
export function farmAway(c: CompanyState, now: number): { company: CompanyState } & FarmPay {
  const pay = farmPay(c, now);
  return { company: creditFarm(c, pay, now), ...pay };
}
/**
 * The game's open (V04App, which loads this module lazily, after the first screen, for the entry chunk's budget): the
 * pay is measured on the save as loaded (`loaded`, before the open stamps the player present) and credited onto the
 * company as it is now.
 */
export const farmOnOpen = (cur: CompanyState, loaded: CompanyState, openedAt: number): CompanyState => creditFarm(cur, farmPay(loaded, openedAt), openedAt);
function creditFarm(c: CompanyState, pay: FarmPay, now: number): CompanyState {
  if (!pay.trips || !c.rivalLadder?.farm) return c;
  const lad = c.rivalLadder;
  const next: CompanyState = {
    ...c, gold: c.gold + pay.gold,
    ...(c.siteVisits ? { siteVisits: { ...c.siteVisits, intelPoints: (c.siteVisits.intelPoints ?? 0) + pay.intel } } : {}),
    rivalLadder: { ...lad, farm: { ...lad.farm!, since: now }, farmLast: { at: now, hours: pay.hours, trips: pay.trips, gold: pay.gold, intel: c.siteVisits ? pay.intel : 0 } },
  };
  return next;
}

// ---------------------------------------------------------------- S5, building levels: the Tavern's ladder gate
// It lives here (not in its own module) so it rides this shared lazy chunk: the Site Visit engine, the Tavern's UI and the
// Farm all read it, and a module of its own built a 291 B chunk (I1's bundle rule). engine/ladderGate.ts re-exports it.
/** Levels per classification (engine/rivalLadder LADDER.perClass; tests/v1-ladder-gate.test.ts keeps them equal). */
export const LADDER_PER_CLASS = 100;
/** The classification (0-based) of a ladder level. */
export const classOfLevel = (level: number): number => Math.floor((Math.max(1, Math.floor(level)) - 1) / LADDER_PER_CLASS);
/** The Tavern level that opens classification `k`: Lv 2 opens 1–2, Lv 3 3–5, Lv 4 6–8, Lv 5 9–10 (H1's table). */
export const tavernLevelFor = (k: number): number => (k < 2 ? 2 : k < 5 ? 3 : k < 8 ? 4 : 5);
/**
 * Classifications open (0–10): the Tavern's (H1's ladderClassesOpen), but never fewer than the player has reached. The
 * lead's ruling (2026-12-27): earned progress is never locked, so no migration: a best in classification k (0-based)
 * keeps classes 0…k open, levels and Farm alike. A best on a class's last level (400) opens that class, not the next.
 */
export function ladderOpenClasses(c: CompanyState): number {
  const best = Math.max(0, Math.floor(c.rivalLadder?.best ?? 0));
  return Math.min(10, Math.max(ladderClassesOpen(c), best > 0 ? classOfLevel(Math.min(best, 10 * LADDER_PER_CLASS)) + 1 : 0));
}
/** Whether ladder level `level` is open (the Tavern's classes, or ones already reached). */
export const ladderLevelOpen = (c: CompanyState, level: number): boolean => classOfLevel(level) < ladderOpenClasses(c);
/** "Opens at Tavern Lv N" while the Tavern hasn't opened `level`, else null. */
export const ladderGateLine = (c: CompanyState, level: number): string | null =>
  (ladderLevelOpen(c, level) ? null : `Opens at Tavern Lv ${tavernLevelFor(classOfLevel(level))}`);
