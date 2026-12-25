/**
 * Petty Cash (Tommy's decision 2026-12-25, docs/43 "Prize mini-games"; the lead's scope for the results team).
 *
 * After about 1 in 6 frontier raid wins (Headquarters, not a replay, not a Leave), three face-down envelopes wait on the
 * statement. The player picks one; it flips, then the other two show what was missed. The ladder is shown first.
 *  - Odds: 5% nothing, 60% small, 28% medium, 7% large. Prizes: 5%, 12% and 35% of that raid's pot.
 *  - Pity: never two blanks in a row (after a blank pick, no envelope holds a blank).
 *  - Always free, no extra picks, nothing bought. It never blocks: Auto-continue picks at once, and an envelope left
 *    unopened opens by itself when the next raid starts or ends (`settlePettyCash`), so it is never lost.
 * Deterministic from the company seed and the raid number (the raid's own seed): speed and reload never change it.
 *
 * `prizeDraw` is the small generic draw the Competitor Analysis team builds in the same shape; the lead unifies the two.
 */
import { createRng } from '../../engine/rng';
import type { CompanyState } from './company';
import type { RaidState } from './raid';

/** One row of a prize table: an id, its chance (the rows sum to 1) and its value (here, a share of the raid's pot). */
export interface PrizeRow<Id extends string = string> { id: Id; p: number; value: number }
/** Draw one row by its chance. `pity`: a row id that may not be drawn this time (the table is renormalised without it). */
export function prizeDraw<Id extends string>(rng: { nextFloat(): number }, table: readonly PrizeRow<Id>[], pity?: Id | null): PrizeRow<Id> {
  const rows = pity ? table.filter(r => r.id !== pity) : table;
  const total = rows.reduce((t, r) => t + r.p, 0);
  let roll = rng.nextFloat() * total;
  for (const r of rows) { roll -= r.p; if (roll < 0) return r; }
  return rows.at(-1)!;
}

export type PettyTier = 'blank' | 'small' | 'medium' | 'large';
export const PETTY_CASH = {
  /** About 1 in 6 frontier wins. */
  chance: 1 / 6,
  /**
   * From this dungeon on (doc 44 tuning): Petty Cash gold in D1–D2 moved the 1 h and 3 h companies enough to break the
   * board-bites probe (HP at the final boss 0.625 → 0.678, guard ≤ 0.66; smart forks +12.5 → +4.9, guard ≥ 6).
   */
  fromDungeon: 3,
  table: [
    { id: 'blank', p: 0.05, value: 0 },
    { id: 'small', p: 0.60, value: 0.05 },
    { id: 'medium', p: 0.28, value: 0.12 },
    { id: 'large', p: 0.07, value: 0.35 },
  ] as const satisfies readonly PrizeRow<PettyTier>[],
  envelopes: 3,
} as const;
export const PETTY_NAME: Record<PettyTier, string> = { blank: 'Nothing', small: 'Small', medium: 'Medium', large: 'Large' };

export interface Envelope { tier: PettyTier; gold: number }
/** The envelope set waiting on a statement (`pending`), and the last one opened (`last`). */
export interface PettyCashState {
  pending?: { key: string; pot: number; envelopes: Envelope[] };
  last?: { key: string; pick: number; envelopes: Envelope[]; by: 'hand' | 'auto' };
  /** The last envelope opened was a blank (the pity rule). */
  blank?: true;
  /** Envelopes opened so far, and the gold they paid (for the balance runner). */
  opened?: number; paid?: number;
}
declare module './company' {
  interface CompanyState {
    /** Petty Cash: an envelope set waiting, the last one opened, and the pity flag (optional; repaired). */
    pettyCash?: PettyCashState;
  }
}
declare module './raid' {
  interface RaidOutcome {
    /** Petty Cash: this win left an envelope set on the statement (its key in `company.pettyCash`). */
    pettyCash?: { key: string };
  }
}

/** Does this finished raid leave envelopes? Frontier Headquarters wins only, one draw on the raid's own seed. */
export function pettyCashDue(r: RaidState, won: boolean, abandoned: boolean): boolean {
  if (!won || abandoned || r.replay || r.division || r.starParty || r.dungeon < PETTY_CASH.fromDungeon) return false;
  return createRng(r.seed, 'pkga-petty-cash').nextFloat() < PETTY_CASH.chance;
}
/** The three envelopes for raid `r` (pity: no blank in any of them after a blank). */
export function dealEnvelopes(r: RaidState, pot: number, afterBlank: boolean): Envelope[] {
  const rng = createRng(r.seed, 'pkga-petty-envelopes');
  return Array.from({ length: PETTY_CASH.envelopes }, () => {
    const row = prizeDraw(rng, PETTY_CASH.table, afterBlank ? 'blank' : null);
    return { tier: row.id, gold: Math.max(row.id === 'blank' ? 0 : 1, Math.round(pot * row.value)) };
  });
}
/** Open envelope `pick` of the waiting set: its gold is paid and the set is filed. */
export function openEnvelope(c: CompanyState, pick: number, by: 'hand' | 'auto' = 'hand'): CompanyState {
  const p = c.pettyCash?.pending;
  if (!p) return c;
  const i = Math.max(0, Math.min(p.envelopes.length - 1, Math.floor(pick)));
  const got = p.envelopes[i]!;
  const { pending: _done, blank: _b, ...rest } = c.pettyCash!;
  return {
    ...c, gold: c.gold + got.gold,
    pettyCash: { ...rest, last: { key: p.key, pick: i, envelopes: p.envelopes, by }, ...(got.tier === 'blank' ? { blank: true as const } : {}), opened: (rest.opened ?? 0) + 1, paid: (rest.paid ?? 0) + got.gold },
  };
}
/** The pick an envelope left unopened takes when it opens by itself: seeded, so a reload agrees. */
export const autoPick = (key: string) => Math.floor(createRng(key, 'pkga-petty-auto').nextFloat() * PETTY_CASH.envelopes);
/** Open a waiting envelope by itself (never lost): before the next raid starts, and when any raid ends. */
export function settlePettyCash(c: CompanyState): CompanyState {
  const p = c.pettyCash?.pending;
  return p ? openEnvelope(c, autoPick(p.key), 'auto') : c;
}
/** Seam (outcomeHooks, at the end of finishRaid): settle a set left from before, then maybe deal a new one. */
export function afterRaidPettyCash(c: CompanyState, r: RaidState): CompanyState {
  let next = settlePettyCash(c);
  const o = next.lastOutcome;
  if (!o || !pettyCashDue(r, o.won, o.abandoned)) return next;
  const key = r.seed;
  // The raid's pot is what the win paid (`o.gold`: the pot, the sack and the purses after gold find).
  const pot = Math.max(1, o.gold);
  const envelopes = dealEnvelopes(r, pot, !!next.pettyCash?.blank);
  next = { ...next, pettyCash: { ...(next.pettyCash ?? {}), pending: { key, pot, envelopes } }, lastOutcome: { ...o, pettyCash: { key } } };
  return next;
}

const TIERS: readonly PettyTier[] = ['blank', 'small', 'medium', 'large'];
const envelopeOk = (e: unknown): e is Envelope => !!e && typeof e === 'object' && TIERS.includes((e as Envelope).tier) && Number.isFinite((e as Envelope).gold) && (e as Envelope).gold >= 0;
/** Keep a well-formed state only (absent stays absent). */
export function repairPettyCash(raw: unknown): PettyCashState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const v = raw as Record<string, unknown>;
  const out: PettyCashState = {};
  const set = (x: unknown) => (x && typeof x === 'object' && typeof (x as { key?: unknown }).key === 'string' && Array.isArray((x as { envelopes?: unknown }).envelopes) && (x as { envelopes: unknown[] }).envelopes.length === PETTY_CASH.envelopes && (x as { envelopes: unknown[] }).envelopes.every(envelopeOk) ? x as { key: string; envelopes: Envelope[] } : null);
  const pending = set(v.pending), last = set(v.last);
  if (pending) out.pending = { key: pending.key, pot: Number.isFinite((v.pending as { pot?: number }).pot) ? Math.max(0, (v.pending as { pot: number }).pot) : 0, envelopes: pending.envelopes.map(e => ({ tier: e.tier, gold: Math.floor(e.gold) })) };
  if (last) { const pick = Number((v.last as { pick?: unknown }).pick); out.last = { key: last.key, pick: Number.isInteger(pick) && pick >= 0 && pick < PETTY_CASH.envelopes ? pick : 0, envelopes: last.envelopes.map(e => ({ tier: e.tier, gold: Math.floor(e.gold) })), by: (v.last as { by?: unknown }).by === 'auto' ? 'auto' : 'hand' }; }
  if (v.blank === true) out.blank = true;
  if (Number.isFinite(v.opened) && (v.opened as number) > 0) out.opened = Math.floor(v.opened as number);
  if (Number.isFinite(v.paid) && (v.paid as number) > 0) out.paid = Math.floor(v.paid as number);
  return Object.keys(out).length ? out : undefined;
}
