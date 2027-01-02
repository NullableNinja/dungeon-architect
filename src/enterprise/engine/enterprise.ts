/**
 * Dungeon Enterprise engine (M3; DA-058 exponential growth, DA-059/060 investor prestige that restarts only Enterprise).
 * The rules and numbers are Q2's economy (src/enterprise/sim/economy.ts): catalog, prices, batches, supervisors, the
 * offline rule, investors and `formatRevenue`, with its own tests and pacing guards. This is the layer the game needs
 * over it, pure and deterministic:
 * - Every action takes the game time (ms) and settles elapsed time first.
 * - One rule online and away (Q2's `advance`), counting at most ENTERPRISE.offlineCapHours per settlement; the
 *   checkpoint moves once even when time is capped; a clock rewind pays nothing and never moves it back; reopening at
 *   the same instant adds nothing.
 * - An action that can't happen returns the same state object and Q2's reason.
 * - M7: every settle and every action ends with Q2's `overtake`, opening each region whose rival the supervised rate has
 *   passed (its businesses join at level 0). Nothing is ever acquired here: that is src/regions, on the player's confirm.
 * Revenue never touches another mode (no Gold; no import outside Enterprise).
 */
import { ENTERPRISE, advance, buyLevels, freshEnterprise, hireSupervisor, investorOffer as offerOf, maxAffordable, overtake, restartWithInvestors, startBatch, type EnterpriseState as Economy, type Result } from '../sim/economy';
import type { Act, Enterprise, Settlement } from './types';

export { formatRevenue, businessName, businessIds } from '../sim/economy';

/** A new company at game time `now`. */
export const newEnterprise = (now: number): Enterprise => ({ v: 1, econ: freshEnterprise(), lastSettled: now, seq: 0 });

/** Settle everything up to `now`. */
export function settle(s: Enterprise, now: number): Settlement {
  if (!(now > s.lastSettled)) return { state: s, earned: 0, seconds: 0, capped: false };
  const full = (now - s.lastSettled) / 1000, cap = ENTERPRISE.offlineCapHours * 3600, seconds = Math.min(full, cap);
  const { state: ran, earned } = advance(s.econ, seconds);
  return { state: { ...s, econ: overtake(ran), lastSettled: now, seq: s.seq + 1 }, earned, seconds, capped: full > cap };
}

/** A region opening at the same instant (a save from before M7, or a catalog change). */
const overtakeNow = (t: Enterprise): Enterprise => { const econ = overtake(t.econ); return econ === t.econ ? t : { ...t, econ, seq: t.seq + 1 }; };

/** Settle, then apply an economy action; a refusal returns the state given, unchanged. */
function act(s: Enterprise, now: number, f: (e: Economy) => Result): Act {
  const t = overtakeNow(settle(s, now).state), r = f(t.econ);
  return r.ok ? { ok: true, state: { ...t, econ: overtake(r.state), seq: t.seq + 1 } } : { ok: false, state: s, reason: r.reason };
}

/** Start one batch of a business that has no supervisor (a tap). */
export const tap = (s: Enterprise, id: string, now: number): Act => act(s, now, e => (e.ops[id] ? startBatch(e, id) : { ok: false, reason: 'No such business.' }));

/** Buy `count` levels, or as many as the balance allows. */
export const buy = (s: Enterprise, id: string, count: number | 'max', now: number): Act => act(s, now, e => {
  if (!e.ops[id]) return { ok: false, reason: 'No such business.' };
  const n = count === 'max' ? maxAffordable(e, id).levels : count;
  return n < 1 && count === 'max' ? { ok: false, reason: 'Not enough Revenue for a level.' } : buyLevels(e, id, n);
});

/** Hire the business's supervisor: it runs every batch by itself from now on. */
export const hire = (s: Enterprise, id: string, now: number): Act => act(s, now, e => (e.ops[id] ? hireSupervisor(e, id) : { ok: false, reason: 'No such business.' }));

/** The investor offer at `now` (after settling): Q2's `{ total, gain, multNow, multAfter, nextAt }`. */
export const investorOffer = (s: Enterprise, now: number) => offerOf(settle(s, now).state.econ);

/** Accept the investors on offer: only the businesses start over (DA-060). */
export const restart = (s: Enterprise, now: number): Act => act(s, now, restartWithInvestors);
