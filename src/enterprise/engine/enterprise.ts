/**
 * Dungeon Enterprise engine (M3; DA-058 exponential growth, DA-059/060 investor prestige): pure and deterministic.
 * Every action takes the game time (ms), settles elapsed time first (the same rule online and away, capped at
 * ENTERPRISE.awayCapSec; a clock rewind pays nothing and never moves the checkpoint back), then acts. An action that
 * can't happen returns the state it was given, unchanged. Revenue never touches another mode.
 *   newEnterprise → tap / buy / hire … → settle … → investorOffer → restart
 */
import { BUSINESSES, BUSINESS_ORDER, ENTERPRISE, INVESTORS } from './content';
import type { BusinessState, EnterpriseState, Settlement } from './types';

const idle = (level = 0): BusinessState => ({ level, progressMs: 0, running: false, supervisor: false });

/** A new company: one level of the first business, no Revenue. */
export function newEnterprise(now: number, carry: Pick<EnterpriseState, 'earnedTotal' | 'investors' | 'restarts'> = { earnedTotal: 0, investors: 0, restarts: 0 }): EnterpriseState {
  return {
    v: 1, revenue: 0, earnedRun: 0, ...carry,
    businesses: Object.fromEntries(BUSINESS_ORDER.map((id, i) => [id, idle(i === 0 ? 1 : 0)])),
    lastSettled: now, seq: 0,
  };
}

/** The price of the level after `level` (going from `level` to `level + 1`). */
export const costOf = (id: string, level: number): number => BUSINESSES[id]!.cost * BUSINESSES[id]!.growth ** level;
/** The price of `n` levels from `level`. */
export function buyCost(id: string, level: number, n: number): number {
  const b = BUSINESSES[id]!;
  return n <= 0 ? 0 : (costOf(id, level) * (b.growth ** n - 1)) / (b.growth - 1);
}
/** How many levels the balance buys now. */
export function maxAffordable(s: EnterpriseState, id: string): number {
  const b = BUSINESSES[id]!, level = s.businesses[id]!.level;
  let n = Math.floor(Math.log(1 + (s.revenue * (b.growth - 1)) / costOf(id, level)) / Math.log(b.growth));
  while (n > 0 && buyCost(id, level, n) > s.revenue) n--;
  return Math.max(0, n);
}

/** The profit multiplier from investors. */
export const profitMult = (s: Pick<EnterpriseState, 'investors'>): number => 1 + (INVESTORS.pctEach / 100) * s.investors;
/** Milestones a level has passed. */
export const milestonesAt = (level: number): number => ENTERPRISE.milestones.filter(m => level >= m).length;
/** The business's cycle now (milestones speed it up). */
export const cycleMs = (s: EnterpriseState, id: string): number => BUSINESSES[id]!.cycleMs / ENTERPRISE.milestoneSpeed ** milestonesAt(s.businesses[id]!.level);
/** What one cycle pays now. */
export const perCycle = (s: EnterpriseState, id: string): number => BUSINESSES[id]!.revenue * s.businesses[id]!.level * profitMult(s);
/** Revenue per second from supervised businesses (what the company makes while the player is away). */
export const revenuePerSec = (s: EnterpriseState): number =>
  BUSINESS_ORDER.reduce((t, id) => (s.businesses[id]!.supervisor && s.businesses[id]!.level > 0 ? t + perCycle(s, id) / (cycleMs(s, id) / 1000) : t), 0);

/** Settle everything up to `now`. */
export function settle(s: EnterpriseState, now: number): Settlement {
  if (!(now > s.lastSettled)) return { state: s, earned: 0, seconds: 0, capped: false };
  const full = now - s.lastSettled, dt = Math.min(full, ENTERPRISE.awayCapSec * 1000);
  let earned = 0;
  const businesses: Record<string, BusinessState> = {};
  for (const id of BUSINESS_ORDER) {
    const b = s.businesses[id]!;
    if (b.level < 1 || !b.running) { businesses[id] = b; continue; }
    const c = cycleMs(s, id), pay = perCycle(s, id);
    if (b.supervisor) {
      const total = b.progressMs + dt, cycles = Math.floor(total / c);
      earned += cycles * pay;
      businesses[id] = { ...b, progressMs: total - cycles * c };
    } else if (b.progressMs + dt >= c) {
      earned += pay;
      businesses[id] = { ...b, progressMs: 0, running: false };
    } else businesses[id] = { ...b, progressMs: b.progressMs + dt };
  }
  const state: EnterpriseState = { ...s, businesses, revenue: s.revenue + earned, earnedRun: s.earnedRun + earned, earnedTotal: s.earnedTotal + earned, lastSettled: now, seq: s.seq + 1 };
  return { state, earned, seconds: dt / 1000, capped: full > dt };
}
const at = (s: EnterpriseState, now: number) => settle(s, now).state;
const withBiz = (s: EnterpriseState, id: string, b: BusinessState, patch: Partial<EnterpriseState> = {}): EnterpriseState =>
  ({ ...s, ...patch, businesses: { ...s.businesses, [id]: b }, seq: s.seq + 1 });

/** Start one cycle of an owned business that has no supervisor and isn't already running. */
export function tap(s: EnterpriseState, id: string, now: number): EnterpriseState {
  if (!BUSINESSES[id]) return s;
  const t = at(s, now), b = t.businesses[id]!;
  if (b.level < 1 || b.running || b.supervisor) return s;
  return withBiz(t, id, { ...b, running: true, progressMs: 0 });
}

/** Buy `count` levels (or as many as the balance allows). */
export function buy(s: EnterpriseState, id: string, count: number | 'max', now: number): EnterpriseState {
  if (!BUSINESSES[id]) return s;
  const t = at(s, now), b = t.businesses[id]!;
  const n = count === 'max' ? maxAffordable(t, id) : Math.floor(count);
  if (n < 1) return s;
  const price = buyCost(id, b.level, n);
  if (price > t.revenue) return s;
  return withBiz(t, id, { ...b, level: b.level + n }, { revenue: t.revenue - price });
}

/** Hire the business's supervisor: it cycles by itself from now on. */
export function hire(s: EnterpriseState, id: string, now: number): EnterpriseState {
  const def = BUSINESSES[id];
  if (!def) return s;
  const t = at(s, now), b = t.businesses[id]!;
  if (b.supervisor || b.level < 1 || def.supervisor > t.revenue) return s;
  return withBiz(t, id, { ...b, supervisor: true, running: true }, { revenue: t.revenue - def.supervisor });
}

/** Investors on offer now: from all-time earnings (spending never lowers it), less those already held. */
export function investorOffer(s: EnterpriseState): number {
  return Math.max(0, Math.floor(INVESTORS.k * Math.sqrt(Math.max(0, s.earnedTotal) / INVESTORS.unit)) - s.investors);
}

/** Accept the investors on offer: the businesses start over; investors, all-time earnings and the restart count carry. */
export function restart(s: EnterpriseState, now: number): EnterpriseState {
  const t = at(s, now), offer = investorOffer(t);
  if (offer < 1) return s;
  return { ...newEnterprise(now, { earnedTotal: t.earnedTotal, investors: t.investors + offer, restarts: t.restarts + 1 }), seq: t.seq + 1 };
}
