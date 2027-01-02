/**
 * Q2 (M3): a simulated active Enterprise player, for the economy study. Deterministic.
 *
 * The player looks in every `attention` seconds. Each look, they tap every idle manual business, then buy by payback:
 * the affordable purchase (a level, opening a business, or a supervisor) that recovers its price soonest at the rate it
 * adds, as long as it is within `patience` × the best payback of any option. Otherwise they save for the better one.
 * A manual business effectively runs one batch per whole number of looks. A supervisor is valued at the larger of the gap
 * between its nonstop rate and that, and `supervisorValue` × its nonstop rate (it also earns offline and frees taps).
 */
import {
  ENTERPRISE, advance, batchPay, businessIds, cycleAt, def, freshEnterprise, hireSupervisor, investorOffer, levelsPrice,
  restartWithInvestors, runRate, startBatch, buyLevels, type EnterpriseState, type Result,
  ENTERPRISE as E, acquireRival, overtake, regionOf,
} from './economy';

/**
 * How the player's choices and the passing of time reach the game. The default is the economy itself; a test can pass
 * the engine's wall-clock layer instead (src/enterprise/sim/engine-pacing.test.ts), so the same player drives both.
 */
export interface Driver {
  tap(s: EnterpriseState, id: string): Result;
  buyOne(s: EnterpriseState, id: string): Result;
  hire(s: EnterpriseState, id: string): Result;
  advance(s: EnterpriseState, seconds: number): EnterpriseState;
  /** M7 (optional: an engine without regions leaves them out). */
  overtake?(s: EnterpriseState): EnterpriseState;
  acquire?(s: EnterpriseState, regionId: string, choice?: 'absorb' | 'brand'): Result;
}
export const ECONOMY: Driver = {
  tap: startBatch, buyOne: (s, id) => buyLevels(s, id, 1), hire: hireSupervisor, advance: (s, seconds) => advance(s, seconds).state,
  overtake, acquire: acquireRival,
};

export interface PlayerStyle {
  attention: number; patience: number;
  /**
   * A supervisor is worth at least this share of the business's nonstop rate to the player (it earns while they're away
   * and frees them from tapping), even where looking in often already keeps the business busy.
   */
  supervisorValue: number;
  /** M7 (DA-054): what this player chooses at an acquisition (default absorb). */
  acquire?: 'absorb' | 'brand';
}
export const ACTIVE: PlayerStyle = { attention: 3, patience: 1.5, supervisorValue: 0.5 };

/** Revenue per second a business really makes for this player (manual: one batch per whole number of looks). */
export function effectiveRate(s: EnterpriseState, id: string, p: PlayerStyle, level = s.ops[id]!.level, auto = s.ops[id]!.auto): number {
  if (level <= 0) return 0;
  if (auto) return runRate(s, id, level);
  const c = cycleAt(id, level), period = Math.ceil(c / p.attention - 1e-9) * p.attention;
  return batchPay(s, id, level) / period;
}
export const totalRate = (s: EnterpriseState, p: PlayerStyle) => businessIds(s).reduce((t, id) => t + effectiveRate(s, id, p), 0);

type Option = { kind: 'level' | 'supervisor' | 'acquire'; id: string; price: number; gain: number };
function options(s: EnterpriseState, p: PlayerStyle): Option[] {
  const out: Option[] = [];
  const ids = businessIds(s);
  ids.forEach((id, i) => {
    const o = s.ops[id]!;
    // Opening needs the previous business of the same district open (each street opens left to right).
    if (o.level === 0 && i > 0 && regionOf(ids[i - 1]!) === regionOf(id) && s.ops[ids[i - 1]!]!.level === 0) return;
    if (o.level < ENTERPRISE.maxLevel) {
      const price = levelsPrice(id, o.level, o.level + 1);
      const after = { ...s, ops: { ...s.ops, [id]: { ...o, level: o.level + 1 } } };
      // Opening also lights up the partner link for the business that names this one.
      const gain = totalRate(after, p) - totalRate(s, p);
      out.push({ kind: 'level', id, price, gain });
    }
    if (o.level > 0 && !o.auto) {
      const nonstop = effectiveRate(s, id, p, o.level, true);
      out.push({ kind: 'supervisor', id, price: def(id).supervisor, gain: Math.max(nonstop - effectiveRate(s, id, p), nonstop * p.supervisorValue) });
    }
  });
  // M7: acquiring an overtaken rival adds its businesses (level 1, supervised); valued at the rate they add.
  for (const r of E.regions) {
    if (!(s.regions?.open ?? []).includes(r.id) || (s.regions?.acquired ?? []).includes(r.id)) continue;
    const after = acquireRival({ ...s, cash: Infinity }, r.id, p.acquire ?? 'absorb');
    // Only once affordable: a rival is a one-off deal, not something the player stops investing to save for.
    if (after.ok && s.cash >= r.acquirePrice) out.push({ kind: 'acquire', id: r.id, price: r.acquirePrice, gain: totalRate(after.state, p) - totalRate(s, p) });
  }
  return out.filter(x => x.gain > 0);
}

/** One look: tap idle businesses, then buy by payback. */
export function look(s0: EnterpriseState, p: PlayerStyle, log?: (e: string, s: EnterpriseState) => void, d: Driver = ECONOMY): EnterpriseState {
  let s = d.overtake ? d.overtake(s0) : s0;
  if (log && s !== s0) for (const r of s.regions?.open ?? []) if (!(s0.regions?.open ?? []).includes(r)) log(`overtake:${r}`, s);
  for (const id of businessIds(s)) { const o = s.ops[id]!; if (o.level > 0 && !o.auto && !o.running) { const r = d.tap(s, id); if (r.ok) s = r.state; } }
  for (let guard = 0; guard < 400; guard++) {
    const opts = options(s, p);
    if (!opts.length) break;
    const pay = (x: Option) => x.price / x.gain;
    const best = Math.min(...opts.map(pay));
    const pick = opts.filter(x => x.price <= s.cash && pay(x) <= best * p.patience).sort((a, b) => pay(a) - pay(b))[0];
    if (!pick) break;
    const r = pick.kind === 'supervisor' ? d.hire(s, pick.id) : pick.kind === 'acquire' ? (d.acquire ?? acquireRival)(s, pick.id, p.acquire ?? 'absorb') : d.buyOne(s, pick.id);
    if (!r.ok) break;
    const was = s; s = r.state;
    if (pick.kind === 'acquire') { log?.(`acquire:${pick.id}`, s); continue; }
    if (log && (pick.kind === 'supervisor' || was.ops[pick.id]!.level === 0)) log(pick.kind === 'supervisor' ? `supervisor:${pick.id}` : `open:${pick.id}`, s);
    // A business just opened starts producing on this look.
    if (pick.kind === 'level' && was.ops[pick.id]!.level === 0) { const t = d.tap(s, pick.id); if (t.ok) s = t.state; }
  }
  return s;
}

/** Play for `seconds` of active time. */
export function play(s0: EnterpriseState, seconds: number, p: PlayerStyle = ACTIVE, log?: (e: string, s: EnterpriseState) => void): EnterpriseState {
  let s = s0;
  const steps = Math.round(seconds / p.attention);
  for (let i = 0; i < steps; i++) { s = look(s, p, log); s = advance(s, p.attention).state; }
  return s;
}

/**
 * Does accepting the investor offer now pay? A restart at this moment pays when, `horizon` seconds later, the restarted
 * company is earning more per second than the one that kept going (both played the same way).
 */
export function restartPays(s: EnterpriseState, p: PlayerStyle = ACTIVE, horizon = 1800): { pays: boolean; restartRate: number; continueRate: number } {
  const r = restartWithInvestors(s);
  if (!r.ok) return { pays: false, restartRate: 0, continueRate: totalRate(play(s, horizon, p), p) };
  const restartRate = totalRate(play(r.state, horizon, p), p), continueRate = totalRate(play(s, horizon, p), p);
  return { pays: restartRate > continueRate, restartRate, continueRate };
}

export interface LoopResult {
  /** Seconds from the start of the run to the first moment a restart pays (checked every `checkEvery`). */
  paysAt: number | null;
  investorsGained: number; multBefore: number; multAfter: number;
  /** When each business opened and each supervisor was hired (seconds into the run). */
  events: Record<string, number>;
  /** Revenue per second (effective) and Revenue earned this run at each checkpoint (seconds). */
  curve: { t: number; rate: number; earned: number; cash: number }[];
  firstOfferAt: number | null;
  end: EnterpriseState;
  /** M7: the state right after each acquisition (for payback at signing). */
  acquisitions?: Record<string, EnterpriseState>;
}
/** Play one run from `start` until a restart pays (or `maxSeconds`). */
/** When the player accepts: 'double' (the offer at least doubles profits) or 'pays' (restartPays over `horizon`). */
export type RestartRule = 'double' | 'pays';
export function playLoop(start: EnterpriseState, p: PlayerStyle = ACTIVE, opts: { checkEvery?: number; maxSeconds?: number; horizon?: number; curveAt?: number[]; rule?: RestartRule; driver?: Driver } = {}): LoopResult {
  const d = opts.driver ?? ECONOMY;
  const checkEvery = opts.checkEvery ?? 300, maxSeconds = opts.maxSeconds ?? 4 * 3600, horizon = opts.horizon ?? 1800;
  const curveAt = opts.curveAt ?? [60, 120, 300, 600, 900, 1800, 2700, 3600, 5400];
  const events: Record<string, number> = {};
  const curve: LoopResult['curve'] = [];
  let s = start, t = 0, firstOfferAt: number | null = null;
  const acquisitions: Record<string, EnterpriseState> = {};
  const log = (e: string, st?: EnterpriseState) => { if (!(e in events)) { events[e] = t; if (st && e.startsWith('acquire:')) acquisitions[e.slice(8)] = st; } };
  const marks = [...new Set([...curveAt, ...Array.from({ length: Math.floor(maxSeconds / checkEvery) }, (_, i) => (i + 1) * checkEvery)])].sort((a, b) => a - b);
  for (const m of marks) {
    if (m > maxSeconds) break;
    // Play to the mark in looks, logging events at their look time.
    const steps = Math.round((m - t) / p.attention);
    for (let i = 0; i < steps; i++) { s = look(s, p, log, d); s = d.advance(s, p.attention); t += p.attention; if (firstOfferAt === null && investorOffer(s).gain > 0) firstOfferAt = t; }
    t = m;
    if (curveAt.includes(m)) curve.push({ t: m, rate: totalRate(s, p), earned: s.earned, cash: s.cash });
    const offer = investorOffer(s);
    const accept = offer.gain > 0 && ((opts.rule ?? 'double') === 'double' ? offer.multAfter >= 2 * offer.multNow : restartPays(s, p, horizon).pays);
    if (m % checkEvery === 0 && accept) {
      const o = investorOffer(s);
      return { paysAt: m, investorsGained: o.gain, multBefore: o.multNow, multAfter: o.multAfter, events, curve, firstOfferAt, end: s, ...(Object.keys(acquisitions).length ? { acquisitions } : {}) };
    }
  }
  const o = investorOffer(s);
  return { paysAt: null, investorsGained: o.gain, multBefore: o.multNow, multAfter: o.multAfter, events, curve, firstOfferAt, end: s, ...(Object.keys(acquisitions).length ? { acquisitions } : {}) };
}

/** Several runs in a row, restarting each time the restart first pays. */
export function playLoops(n: number, p: PlayerStyle = ACTIVE, opts: Parameters<typeof playLoop>[2] = {}): LoopResult[] {
  const out: LoopResult[] = [];
  let s = freshEnterprise();
  for (let i = 0; i < n; i++) {
    const r = playLoop(s, p, opts);
    out.push(r);
    if (r.paysAt === null) break;
    const next = restartWithInvestors(r.end);
    if (!next.ok) break;
    s = next.state;
  }
  return out;
}
