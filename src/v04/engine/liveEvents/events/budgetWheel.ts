/**
 * The Budget Wheel (doc 72 §4.4), Budget Season's mini-game: one ticket = one spin of a 20-segment wheel sized to the
 * printed table (each tier's arc is its chance). On the event's last day the outer ring, "Year-end surplus", opens:
 * the same expected gold, fewer and bigger segments (no Medium: Small, Large and Jackpot only). The tier is drawn first;
 * the wheel then stops inside a seeded segment of that tier, never on an edge.
 */
import { drawFrom, forInstance, isObj, nat, playRng, tierGrant, type MiniGame, type PrizeTier, PRIZE_TABLE } from './contract';

export interface WheelSegment { tier: PrizeTier; /** Start and end, in turns (0–1, clockwise from the pointer). */ from: number; to: number }

/** Lay out `counts[tier]` segments per tier so each tier's arcs sum to its chance, interleaved so big ones spread out. */
export function layWheel(chance: Readonly<Partial<Record<PrizeTier, number>>>, counts: Readonly<Partial<Record<PrizeTier, number>>>, order: readonly PrizeTier[]): WheelSegment[] {
  const total = Object.values(chance).reduce((a, b) => a + (b ?? 0), 0);
  let at = 0;
  return order.map((tier) => {
    const w = (chance[tier] ?? 0) / total / (counts[tier] ?? 1);
    const seg = { tier, from: at, to: at + w }; at += w; return seg;
  });
}
const S: PrizeTier = 'small', M: PrizeTier = 'medium', L: PrizeTier = 'large', J: PrizeTier = 'jackpot';
/** 20 segments: Small ×10, Medium ×6, Large ×3, Jackpot ×1. */
const ORDER: PrizeTier[] = [J, S, M, S, L, S, M, S, S, M, L, S, M, S, S, M, L, S, M, S];
export const WHEEL: readonly WheelSegment[] = layWheel(
  { small: PRIZE_TABLE.small.p, medium: PRIZE_TABLE.medium.p, large: PRIZE_TABLE.large.p, jackpot: PRIZE_TABLE.jackpot.p },
  { small: 10, medium: 6, large: 3, jackpot: 1 }, ORDER);
/** Year-end surplus (last day): Small 85.8%, Large 12.2%, Jackpot 2%: expected gold 0.0995 R, the same as the table. */
export const SURPLUS_TABLE: Readonly<Record<'small' | 'large' | 'jackpot', { p: number }>> = { small: { p: 0.858 }, large: { p: 0.122 }, jackpot: { p: 0.02 } };
export const SURPLUS_WHEEL: readonly WheelSegment[] = layWheel(
  { small: 0.858, large: 0.122, jackpot: 0.02 }, { small: 5, large: 2, jackpot: 1 }, [J, S, S, L, S, S, L, S]);

export interface WheelState { instance: string; plays: number }
export interface WheelPlay { ring: 'inner' | 'surplus'; tier: PrizeTier; segment: number; /** Where the pointer stops, in turns. */ stop: number; /** Full turns before stopping (presentation, seeded). */ turns: number }

export const budgetWheel: MiniGame<WheelState, WheelPlay> = {
  id: 'budget_wheel',
  headlines: ['budget_season'],
  init: (ctx) => ({ instance: ctx.instance, plays: 0 }),
  play(s0, ctx) {
    const s = forInstance(s0, ctx, budgetWheel.init);
    const rng = playRng(ctx, 'budget_wheel', s.plays);
    const ring = ctx.lastDay ? 'surplus' : 'inner';
    const tier: PrizeTier = ring === 'surplus' ? drawFrom(rng, SURPLUS_TABLE) : drawFrom(rng, PRIZE_TABLE);
    const segs = ring === 'surplus' ? SURPLUS_WHEEL : WHEEL;
    const mine = segs.flatMap((g, i) => (g.tier === tier ? [i] : []));
    const segment = mine[Math.floor(rng.nextFloat() * mine.length)]!;
    const g = segs[segment]!;
    const stop = g.from + (g.to - g.from) * (0.2 + 0.6 * rng.nextFloat());
    const turns = 3 + Math.floor(rng.nextFloat() * 3);
    return { s: { ...s, plays: s.plays + 1 }, play: { ring, tier, segment, stop, turns }, grants: [tierGrant(tier, `budget_wheel:${ring}:${tier}`)] };
  },
  repair: (raw) => (isObj(raw) && typeof raw.instance === 'string' ? { instance: raw.instance, plays: nat(raw.plays) } : undefined),
};
