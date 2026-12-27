/**
 * v1.0 Q2: the rival ladder (E9, behind `rivalLadder`) played by the realistic player for the lead's four guards
 * (2026-12-27). The driver rule is the lead's ruling: whenever an agent is free (Auto on) a trip at the highest matched
 * level: the best cleared level, or best + 1 when rivalPower(best + 1) ≤ agent power × 1.1. Auto makes the choices.
 * About 4 minutes of player time a trip at 4×. "Free" is a cadence here: one trip every `everyMin` minutes of active
 * play (the trip itself is unlimited: no voucher is spent).
 * Intel (lead, 2026-12-27): every capped sink is bought greedily, cheapest first (Head Office's two bonuses, the
 * Blacksmith's legendary forge, the Mixer's rare recruit; the item and the monster are not modelled). The player saves
 * toward the cheapest capped buy and sells only the surplus above it at Head Office ("Sell market intel", E9's
 * `sellIntel` at `intelSellRate`), when the engine has it.
 */
import { drive, POLICIES, type DriverOptions } from './marcus';
import type { CompanyState } from '../../src/v04/engine/company';
import { isEarned } from '../../src/v04/engine/unlocks';
import { setFeature } from '../../src/v04/engine/features';
import { HQ_BONUSES, intelPrice, forgeLegendary, intelRecruit, agentPower, buyHqBonus, classOf, hqBonusCost, intelHeld, intelSinks, ladderIntel, matchedLevel, marketSharePct, rivalPower, LADDER } from '../../src/v04/engine/rivalLadder';
import { playTrip } from '../../src/v04/engine/rivalLadderPlay';
import * as RL from '../../src/v04/engine/rivalLadder';
import { frontierN } from '../../src/v04/engine/siteVisit';
import { raidPot } from '../../src/v04/engine/data05';
import { mainRaid } from './siteVisit';

export const TRIP_SECONDS = 240; // lead: about 4 min of player time a trip at 4×
const AGENT = 'ladder-mage';

export interface LadderCheckpoint {
  /** power: the agent's ladder power (E9's agentPower, the same units as rivalPower). */
  h: number; best: number; matched: number; power: number; attempted: number; share: number; ledger: number; fieldwork: number;
  intel: number; intelEarned: number; cheapest: number; trips: number; wins: number;
  /** The cheapest capped buy that can still be made (a maxed bonus is skipped), in Intel. */
  nextCapped: number;
}
/** vsRaid: the trip's gold per minute (TRIP_SECONDS) over a frontier raid's at 4× (doc 54 §8: slot 4, 70% wins, 1.25 min). */
/** sellPct: the trip's whole Intel at the sell rate, as a percent of the trip's gold (lead: ≤ 20); null without the sink. */
export interface LadderTrip { h: number; level: number; won: boolean; gold: number; intel: number; matched: number; n: number; vsRaid: number; sellPct: number | null }
export interface LadderStudy {
  seed: string; hours: number; everyMin: number; trips: LadderTrip[]; checkpoints: LadderCheckpoint[];
  /** The first hour each classification's first level was cleared (index = class). */
  classH: (number | null)[];
  /** The largest (attempted level − matched level) seen, and the largest (matched − best cleared). */
  maxAhead: number; maxBehind: number;
  /** Lead's re-ruled pace (2026-12-27): hours of play from the first trip to clearing level 100 (null: not cleared). */
  class1H: number | null;
  /** Hours per 100 levels past level 100 (null: fewer than 10 levels past 100 cleared). */
  laterPerClassH: number | null;
  /** Everything earned in 40 h spent on one sink alone, through E9's own spend functions (lead: ≤ 8 forges, ≤ 25 recruits). */
  forges: number; recruits: number;
  /** The most trips in a row with a capped buy affordable but no buy and no sale (lead: ≤ 15), and the Intel sold in all. */
  maxQuietTrips: number; sold: number; canSell: boolean;
  /** The Head Office ledger's all-gold bonus if all the Intel earned were spent there, in percent (lead: ≤ 15 by 40 h). */
  ledgerPct: number;
}
/** How many buys `buy` makes with `intel` Intel before it refuses (capped at 10,000). */
function buys(c: CompanyState, intel: number, buy: (c: CompanyState) => CompanyState): number {
  let x: CompanyState = { ...c, siteVisits: { ...c.siteVisits!, intelPoints: intel } }, k = 0;
  for (; k < 10_000; k++) { try { x = buy(x); } catch { break; } }
  return k;
}

type Sink = 'ledger' | 'fieldwork' | 'forge' | 'rare';
const SINKS: Sink[] = ['ledger', 'fieldwork', 'forge', 'rare'];
const price = (c: CompanyState, k: Sink): number => (k === 'ledger' || k === 'fieldwork' ? hqBonusCost(c, k) : intelPrice(c, k));
const buy = (c: CompanyState, k: Sink): CompanyState =>
  k === 'ledger' || k === 'fieldwork' ? buyHqBonus(c, k) : k === 'forge' ? forgeLegendary(c, x => x) : intelRecruit(c, 'rare', x => x);
/** A capped sink that refuses no more: Head Office's bonuses stop at their max. */
const maxed = (c: CompanyState, k: Sink): boolean => {
  const max = k === 'ledger' || k === 'fieldwork' ? (HQ_BONUSES[k] as { max?: number }).max : undefined;
  return max !== undefined && (c.rivalLadder?.hq?.[k] ?? 0) >= max;
};
const nextCapped = (c: CompanyState): number => Math.min(...SINKS.filter(k => !maxed(c, k)).map(k => price(c, k)));
type Sell = { sellIntel?: (c: CompanyState, amount: number) => CompanyState; intelSellRate?: (c: CompanyState) => number };
const SELL = RL as unknown as Sell;
const days = (c: CompanyState) => c.siteVisits?.agents?.[AGENT]?.days ?? 0;

/** Optional hooks for studies built on this one (Q2's leapfrog study): read after every raid, act after every trip. */
export interface LadderHooks {
  /** After every raid, and after every trip (read-only). */
  sample?: (c: CompanyState, h: number) => void;
  /** After a trip is filed and its Intel spent: may change the company (e.g. hero training and gear). */
  afterTrip?: (c: CompanyState, h: number, trip: LadderTrip) => CompanyState;
}
export function ladderStudy(seed: string, hours: number, everyMin = 30, player: Omit<DriverOptions, 'activeHours'> = POLICIES.real!.o, hooks: LadderHooks = {}): LadderStudy {
  setFeature('rivalLadder', true);
  const trips: LadderTrip[] = [], checkpoints: LadderCheckpoint[] = [];
  const classH: (number | null)[] = Array(LADDER.classes).fill(null);
  let quiet = 0, maxQuietTrips = 0, sold = 0;
  let next = 0, intelEarned = 0, maxAhead = -Infinity, maxBehind = -Infinity, wins = 0, mark = 1;
  const snap = (c: CompanyState, h: number, attempted: number) => {
    const L = c.rivalLadder ?? { best: 0, current: 1 };
    const s = intelSinks(c);
    checkpoints.push({
      h, best: L.best, matched: matchedLevel(c, days(c)), power: agentPower(c, days(c)), attempted, share: L.marketShare ?? 0, ledger: L.hq?.ledger ?? 0,
      fieldwork: L.hq?.fieldwork ?? 0, intel: intelHeld(c), intelEarned, cheapest: Math.min(s.headOffice, s.mixer, s.blacksmith),
      trips: trips.length, wins, nextCapped: nextCapped(c),
    });
  };
  try {
    let last: CompanyState | null = null, lastH = 0;
    drive(seed, {
      ...player, activeHours: hours,
      between: (c0, at) => {
        last = c0; lastH = at.h;
        hooks.sample?.(c0, at.h);
        while (at.h >= mark) { snap(c0, mark, trips.at(-1)?.level ?? 0); mark += 1; }
        if (!isEarned(c0, 'site_visits') || at.h * 60 < next) return;
        next = at.h * 60 + everyMin;
        const best = c0.rivalLadder?.best ?? 0, power = agentPower(c0, days(c0));
        const matched = matchedLevel(c0, days(c0));
        const level = Math.max(1, best + 1 <= LADDER.top && rivalPower(best + 1) <= power * 1.1 ? best + 1 : best);
        maxAhead = Math.max(maxAhead, level - matched);
        maxBehind = Math.max(maxBehind, matched - best);
        const r = playTrip(c0, level, `${seed}:${trips.length}`);
        let c = r.company;
        intelEarned += r.intel;
        const n = frontierN(c0), raidPerMin = mainRaid(n, 70).rePerMin[4] * raidPot(n, 1, false);
        const rate = SELL.intelSellRate?.(c0);
        trips.push({ h: at.h, level, won: r.won, gold: r.gold, intel: r.intel, matched, n, vsRaid: r.gold / (TRIP_SECONDS / 60) / raidPerMin,
          sellPct: rate === undefined ? null : (r.gold > 0 ? 100 * r.intel * rate / r.gold : r.intel > 0 ? Infinity : 0) });
        if (r.won) { wins += 1; const k = classOf(level); if (classH[k] === null) classH[k] = at.h; }
        // Spend Intel greedily in every sink, cheapest first (E9's intelPrice): Head Office's two bonuses, the Blacksmith's
        // legendary forge and the Mixer's rare recruit (the item and the monster are not modelled: the grant is a no-op).
        // A sink that refuses (a bonus at its max) is dropped for this trip.
        const open = new Set<Sink>(SINKS);
        let acted = false;
        // Lead, 2026-12-27 (option (a)): a trip is "quiet" only when a capped buy is affordable and nothing is bought or
        // sold (stuck Intel); saving toward a dearer buy is not quiet.
        const couldBuy = intelHeld(c) >= nextCapped(c);
        for (let g = 0; g < 1000 && open.size; g++) {
          const id = [...open].sort((a, b) => price(c, a) - price(c, b))[0]!;
          if (intelHeld(c) < price(c, id)) break;
          try { c = buy(c, id); acted = true; } catch { open.delete(id); }
        }
        // Save toward the cheapest capped buy; sell only the surplus above it.
        const surplus = intelHeld(c) - nextCapped(c);
        if (SELL.sellIntel && surplus > 0 && Number.isFinite(surplus)) { c = SELL.sellIntel(c, Math.floor(surplus)); sold += Math.floor(surplus); acted = true; }
        if (acted || !couldBuy) quiet = 0; else { quiet += 1; maxQuietTrips = Math.max(maxQuietTrips, quiet); }
        if (hooks.afterTrip) c = hooks.afterTrip(c, at.h, trips.at(-1)!);
        hooks.sample?.(c, at.h + TRIP_SECONDS / 3600);
        last = c;
        return { company: c, seconds: TRIP_SECONDS };
      },
    });
    if (last) snap(last, lastH, trips.at(-1)?.level ?? 0);
    const end = last as CompanyState | null;
    const first = trips[0]?.h ?? hours;
    const t100 = trips.find(t => t.won && t.level >= 100)?.h;
    const best = end?.rivalLadder?.best ?? 0;
    const laterPerClassH = t100 !== undefined && best - 100 >= 10 ? (hours - t100) / (best - 100) * 100 : null;
    // Every Intel earned spent in one sink alone, from no purchases (the run's own buys reset).
    const zero = end ? { ...end, rivalLadder: { ...(end.rivalLadder ?? { best: 0, current: 1 }), forged: 0, recruited: 0 } } as CompanyState : null;
    const forges = zero?.siteVisits ? buys(zero, intelEarned, x => forgeLegendary(x, y => y)) : 0;
    const recruits = zero?.siteVisits ? buys(zero, intelEarned, x => intelRecruit(x, 'rare', y => y)) : 0;
    // The ledger if every Intel earned went there, from level 0 (lead: ≤ +15% by 40 h).
    const fresh = end ? { ...end, rivalLadder: { ...(end.rivalLadder ?? { best: 0, current: 1 }), hq: { ...end.rivalLadder?.hq, ledger: 0 } } } : null;
    const ledgerPct = fresh?.siteVisits ? HQ_BONUSES.ledger.pct * buys(fresh, intelEarned, x => buyHqBonus(x, 'ledger')) : 0;
    return { seed, hours, everyMin, trips, checkpoints, classH, maxAhead, maxBehind, maxQuietTrips, sold, canSell: !!SELL.sellIntel, class1H: t100 === undefined ? null : t100 - first, laterPerClassH, forges, recruits, ledgerPct };
  } finally { setFeature('rivalLadder', null); }
}
export { ladderIntel, marketSharePct };
