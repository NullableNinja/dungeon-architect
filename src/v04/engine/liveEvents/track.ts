/**
 * Live events · the milestone track and the prizes (doc 72 §5.2, §7.1). Gold and souls are priced in R at claim time.
 * Every grant goes through `grant`, so the finale, a claim and a mini-game pay exactly the same way.
 */
import { createRng } from '../../../engine/rng';
import type { CompanyState } from '../company';
import { openChest } from '../treasury';
import { HOOKS, OVERFLOW_ENVELOPE, PRIZES, TRACK, type Prize, type Step } from './config';
import { frontierWinGold, frontierWinSouls } from './reward';
import type { LiveEventsState } from './state';
import { earnEventRedTape } from './bank';

/** A reward in event units (gold in R, souls in wins). */
export interface Payout { gold?: number; souls?: number; gems?: number; redTape?: number; tickets?: number; stubs?: number; swag?: number; crate?: Step['crate'] }
/** The same reward in what the player received. */
export interface Paid { gold: number; souls: number; gems: number; redTape: number; tickets: number; swag: number; crates: string[] }
export const nothingPaid = (): Paid => ({ gold: 0, souls: 0, gems: 0, redTape: 0, tickets: 0, swag: 0, crates: [] });

const evOf = (c: CompanyState): LiveEventsState => c.liveEvents ?? (() => { throw new Error('Live events have not started.'); })();
/** Stubs fold into tickets, 5 for 1. */
export function foldStubs(ev: LiveEventsState): LiveEventsState {
  const extra = Math.floor(ev.stubs / HOOKS.stubsPerTicket);
  return extra ? { ...ev, stubs: ev.stubs - extra * HOOKS.stubsPerTicket, tickets: ev.tickets + extra } : ev;
}
/** Pay one reward into the company (gold and souls priced now). Red Tape stops at the tray's 60. */
export function grant(c: CompanyState, p: Payout, into: Paid = nothingPaid()): { company: CompanyState; paid: Paid } {
  const ev = evOf(c);
  const gold = Math.round((p.gold ?? 0) * frontierWinGold(c)), souls = Math.round((p.souls ?? 0) * frontierWinSouls(c));
  let next: CompanyState = { ...c, gold: c.gold + gold, souls: c.souls + souls, gems: (c.gems ?? 0) + (p.gems ?? 0),
    liveEvents: foldStubs({ ...ev, tickets: ev.tickets + (p.tickets ?? 0), stubs: ev.stubs + (p.stubs ?? 0), swag: ev.swag + (p.swag ?? 0) }) };
  const earned = earnEventRedTape(next, p.redTape ?? 0, HOOKS.redTapeCap); next = earned.company; const redTape = earned.added;
  if (p.crate) next = openChest(next, p.crate, { free: true }).company;
  return { company: next, paid: { gold: into.gold + gold, souls: into.souls + souls, gems: into.gems + (p.gems ?? 0), redTape: into.redTape + Math.max(0, redTape), tickets: into.tickets + (p.tickets ?? 0), swag: into.swag + (p.swag ?? 0), crates: p.crate ? [...into.crates, p.crate] : into.crates } };
}

/** BP needed to reach step n (1-based) from zero. */
export const stepThreshold = (n: number): number => TRACK.slice(0, n).reduce((a, s) => a + s.cost, 0);
/** Steps the BP has reached on this instance's track. */
export function stepsReached(ev: Pick<LiveEventsState, 'bp' | 'steps'>): number {
  let n = 0; while (n < ev.steps && ev.bp >= stepThreshold(n + 1)) n += 1; return n;
}
/** BP still needed for the next step (or the next envelope after the last step). */
export function nextNeed(ev: LiveEventsState): { target: number; have: number; envelope: boolean } {
  const reached = stepsReached(ev);
  if (reached < ev.steps) return { target: stepThreshold(reached + 1), have: ev.bp, envelope: false };
  return { target: stepThreshold(ev.steps) + envelopeThreshold(ev.envelopes + 1), have: ev.bp, envelope: true };
}
/** BP past the last step needed for envelope k (1-based): 600, 660, 726… cumulated. */
export function envelopeThreshold(k: number): number { let t = 0, need = HOOKS.overflowStep; for (let i = 0; i < k; i += 1) { t += need; need *= HOOKS.overflowStepGrowth; } return t; }
export function envelopesReached(ev: Pick<LiveEventsState, 'bp' | 'steps'>): number {
  if (stepsReached(ev) < ev.steps) return 0;
  const over = ev.bp - stepThreshold(ev.steps); let k = 0; while (envelopeThreshold(k + 1) <= over) k += 1; return k;
}
export const claimable = (ev: LiveEventsState): number => stepsReached(ev) - ev.claimed + (envelopesReached(ev) - ev.envelopes);

/** Claim the next reached step (or Overtime Envelope). */
export function claimStep(c: CompanyState): { company: CompanyState; paid: Paid } {
  const ev = evOf(c);
  if (ev.claimed < stepsReached(ev)) { const s = TRACK[ev.claimed]!; const g = grant({ ...c, liveEvents: { ...ev, claimed: ev.claimed + 1 } }, s); return g; }
  if (ev.envelopes < envelopesReached(ev)) return grant({ ...c, liveEvents: { ...ev, envelopes: ev.envelopes + 1 } }, OVERFLOW_ENVELOPE);
  throw new Error('Already claimed.');
}
/** Claim everything reached (the track's "Claim all"). */
export function claimAll(c: CompanyState): { company: CompanyState; paid: Paid } {
  let company = c, paid = nothingPaid();
  while (claimable(evOf(company)) > 0) { const g = claimStep(company); const p0 = paid; company = g.company; paid = { gold: p0.gold + g.paid.gold, souls: p0.souls + g.paid.souls, gems: p0.gems + g.paid.gems, redTape: p0.redTape + g.paid.redTape, tickets: p0.tickets + g.paid.tickets, swag: p0.swag + g.paid.swag, crates: [...p0.crates, ...g.paid.crates] }; }
  return { company, paid };
}

/** §5.2: the tier of mini-game play `n` on `instance`, drawn first; the animation only shows it. */
export function drawPrize(seed: string, instance: string, n: number): Prize {
  const total = PRIZES.reduce((a, p) => a + p.w, 0);
  let x = createRng(seed, `ev:${instance}:prize:${n}`).nextFloat() * total;
  for (const p of PRIZES) { x -= p.w; if (x < 0) return p; }
  return PRIZES[0]!;
}
export const prizePayout = (p: Prize): Payout => ({ gold: p.gold, ...(p.redTape ? { redTape: p.redTape } : {}), ...(p.stubs ? { stubs: p.stubs } : {}), ...(p.swag ? { swag: p.swag } : {}) });
/** Spend one Raffle Ticket on the current mini-game: the prize and what it paid. */
export function playMiniGame(c: CompanyState): { company: CompanyState; prize: Prize; paid: Paid } {
  const ev = evOf(c);
  if (ev.tickets < 1) throw new Error('No Raffle Tickets left. Earn more on the board and the track.');
  const prize = drawPrize(c.seed, ev.instance || 'between', ev.plays);
  const spent: CompanyState = { ...c, liveEvents: { ...ev, tickets: ev.tickets - 1, plays: ev.plays + 1, counts: { ...ev.counts, games: ev.counts.games + 1 } } };
  const g = grant(spent, prizePayout(prize));
  return { company: g.company, prize, paid: g.paid };
}
