import type { CompanyState } from '../../company';
import { dayOfWeek, finaleDay, seasonOfDay, seasonStartDay, themeOf, weekIndex } from './calendar';
import { EXECUTIVE_AVAILABLE, PASS, payrollReward, type PassReward } from './content';
import { albumOf, stickersHeld } from './album';
import { payReward, type Paid } from './rewards';
import { emptySeason, getSeason, withSeason, type FinaleSummary, type SeasonState } from './state';

/**
 * E3c · the season pass (doc 73 §11) and the season clock (doc 72 §8.4, §10).
 * - 30 tiers of 100 Merit. Merit comes from claimed weekly-track steps (40 each), doubled while the player is below
 *   the pace line of 6 tiers a week. The Payroll Track is free; the Executive Track is shown and locked until the app.
 * - The clock guard: the season remembers the latest local day it saw. If the device clock goes back, nothing new is
 *   granted (and nothing is lost) until the date catches up.
 * - The finale: on the season's last Sunday (or the first open after) every reached, unclaimed Payroll tier pays by
 *   itself and The Year in Review waits to be shown. On the next season's Monday the pass starts again from tier 0.
 */
export const tierOf = (merit: number): number => Math.min(PASS.tiers, Math.floor(Math.max(0, merit) / PASS.meritPerTier));
/** Season week 1..7 for a day of season `season` (clamped). */
export const seasonWeekOf = (season: number, localDay: number): number => Math.max(1, Math.min(7, weekIndex(localDay) - weekIndex(seasonStartDay(season)) + 1));
/** The pace line: 6 tiers per finished week. */
export const paceTier = (season: number, localDay: number): number => Math.min(PASS.tiers, PASS.paceTiersPerWeek * (seasonWeekOf(season, localDay) - 1));
export const behindPace = (s: SeasonState, localDay: number): boolean => tierOf(s.merit) < paceTier(s.season, localDay);
/** Is the season frozen on `localDay` (the clock went back)? */
export const isFrozen = (c: CompanyState, localDay: number): boolean => { const s = getSeason(c); return !!s && localDay < s.maxLocalDay; };
/** Tiers reached and not yet claimed on the Payroll Track. */
export const unclaimedTiers = (s: SeasonState): number[] => Array.from({ length: tierOf(s.merit) }, (_, i) => i + 1).filter(t => !s.claimed.includes(t));

/** Claim one reached Payroll tier. Throws if it isn't reached or was claimed. */
export function claimTier(c: CompanyState, tier: number, now: number): { company: CompanyState; paid: Paid } {
  const s = getSeason(c);
  if (!s) throw new Error('No season yet.');
  if (!Number.isInteger(tier) || tier < 1 || tier > tierOf(s.merit)) throw new Error('That tier is not reached yet.');
  if (s.claimed.includes(tier)) throw new Error('Already claimed.');
  const marked = withSeason(c, { ...s, claimed: [...s.claimed, tier].sort((a, b) => a - b) });
  return payReward(marked, payrollReward(tier), s.season, now);
}
/** Claim every reached Payroll tier at once. */
export function claimAllTiers(c: CompanyState, now: number): { company: CompanyState; paid: Paid[] } {
  const s = getSeason(c);
  if (!s) return { company: c, paid: [] };
  let company = c; const paid: Paid[] = [];
  for (const t of unclaimedTiers(s)) { const r = claimTier(company, t, now); company = r.company; paid.push(r.paid); }
  return { company, paid };
}
/** The Executive Track is locked until the app ships (doc 78 §0); this never sells anything. */
export function claimExecutiveTier(_c: CompanyState, _tier: number): never {
  void EXECUTIVE_AVAILABLE;
  throw new Error('The Executive Track arrives with the app.');
}

function runFinale(c: CompanyState, now: number): CompanyState {
  const s0 = getSeason(c)!;
  const tiers = unclaimedTiers(s0);
  const swept = claimAllTiers(c, now).company;
  const s = getSeason(swept)!;
  const theme = themeOf(s.season);
  const album = albumOf(s, theme.id);
  const summary: FinaleSummary = {
    season: s.season, seasonId: theme.id, merit: s.merit, tier: tierOf(s.merit), pagesFiled: album.filed.length, stickers: stickersHeld(album), autoClaimed: tiers, frame: !!album.done,
  };
  return withSeason(swept, { ...s, finales: [...s.finales, s.season], pendingFinale: summary });
}

/**
 * The season clock: call on app open, on a new local day and before any season grant. Starts the slice once Season 1
 * has begun, runs the finale and the next season's reset. Returns `c` itself when frozen or before Season 1.
 */
export function seasonTick(c: CompanyState, localDay: number, now: number): CompanyState {
  if (!Number.isFinite(localDay)) return c;
  const current = seasonOfDay(localDay);
  if (!c.liveEvents || current < 1) return c;
  let s = getSeason(c);
  if (!s) { s = emptySeason(localDay, current); c = withSeason(c, s); }
  if (localDay < s.maxLocalDay) return c; // clock guard
  if (s.maxLocalDay !== localDay) { s = { ...s, maxLocalDay: localDay }; c = withSeason(c, s); }
  if (localDay >= finaleDay(s.season) && !s.finales.includes(s.season)) { c = runFinale(c, now); s = getSeason(c)!; }
  if (current > s.season) {
    // Anything reached after the finale (late Sunday steps) still pays by itself.
    c = claimAllTiers(c, now).company; s = getSeason(c)!;
    c = withSeason(c, { ...s, season: current, merit: 0, claimed: [], executive: false, claimedExec: [] });
  }
  return c;
}

/** Merit for an amount earned on `localDay` (doubled behind the pace line). Frozen or before Season 1: nothing. */
export function seasonAddMerit(c: CompanyState, localDay: number, merit: number, now: number): CompanyState {
  if (!(merit > 0)) return c;
  c = seasonTick(c, localDay, now);
  const s = getSeason(c);
  if (!s || localDay < s.maxLocalDay || seasonOfDay(localDay) < 1) return c;
  const mult = behindPace(s, localDay) ? PASS.catchUpMult : 1;
  return withSeason(c, { ...s, merit: Math.min(PASS.tiers * PASS.meritPerTier, s.merit + Math.round(merit * mult)) });
}
/** E3's hook: the player claimed `steps` weekly-track steps (40 Merit each, doc 73 §11). */
export const seasonOnTrackStep = (c: CompanyState, localDay: number, steps = 1, now = 0): CompanyState =>
  seasonAddMerit(c, localDay, Math.max(0, Math.floor(steps)) * PASS.meritPerStep, now);
/** Close The Year in Review. */
export function ackFinale(c: CompanyState): CompanyState {
  const s = getSeason(c);
  if (!s?.pendingFinale) return c;
  const { pendingFinale: _done, ...rest } = s;
  return withSeason(c, rest);
}
/** Days left in the season on `localDay` (0 on the finale Sunday). */
export const daysLeft = (season: number, localDay: number): number => Math.max(0, finaleDay(season) - localDay);
export { dayOfWeek };
export type { PassReward };
