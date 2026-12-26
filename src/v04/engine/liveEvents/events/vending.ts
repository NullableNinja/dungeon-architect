/**
 * The Break Room Vending Machine (doc 72 §5.4), moved into events: one pull per Raffle Ticket on the shared table, plus
 * one free pull a day during Casual Friday. Between events it takes any leftover ticket. Three reels of coffee,
 * paperclip, stapler and briefcase: three briefcases is the Jackpot, three staplers Large, three paperclips Medium, and
 * a Small prize shows a pair (sometimes two briefcases and a near miss: a tease you can see, the odds unchanged).
 * The tier is drawn first; the reels are dealt to show it.
 */
import { drawTier, forInstance, isObj, nat, playRng, tierGrant, type GameCtx, type MiniGame, type PrizeTier } from './contract';
import { casualFridayOn, CASUAL_FRIDAY } from './casualFriday';

export type Reel = 'coffee' | 'paperclip' | 'stapler' | 'briefcase';
export const REELS: readonly Reel[] = ['coffee', 'paperclip', 'stapler', 'briefcase'];
export const TRIPLE: Readonly<Record<Exclude<PrizeTier, 'small'>, Reel>> = { medium: 'paperclip', large: 'stapler', jackpot: 'briefcase' };

export interface VendingState { instance: string; plays: number; /** Local days a Casual Friday free pull was used. */ freeDays: number[] }
export interface VendingPull { tier: PrizeTier; reels: [Reel, Reel, Reel]; free: boolean; nearMiss: boolean }

export function dealReels(tier: PrizeTier, rng: { nextFloat(): number }): { reels: [Reel, Reel, Reel]; nearMiss: boolean } {
  if (tier !== 'small') { const r = TRIPLE[tier]; return { reels: [r, r, r], nearMiss: false }; }
  // Small: a pair and a different third. Pairs of briefcases are the near miss, shown about one Small in five.
  const pair: Reel = rng.nextFloat() < 0.2 ? 'briefcase' : REELS[Math.floor(rng.nextFloat() * REELS.length)]!;
  const rest = REELS.filter((r) => r !== pair);
  const odd = rest[Math.floor(rng.nextFloat() * rest.length)]!;
  const where = Math.floor(rng.nextFloat() * 3);
  const reels = [pair, pair, pair] as [Reel, Reel, Reel]; reels[where] = odd;
  return { reels, nearMiss: pair === 'briefcase' && where === 2 };
}

/** A free pull is waiting: Casual Friday is on and today's is unused. */
export const freePullReady = (s: VendingState | undefined, ctx: GameCtx) =>
  casualFridayOn(ctx.flashes) && (s?.freeDays ?? []).filter((d) => d === ctx.localDay).length < CASUAL_FRIDAY.freePullsPerDay;

/** The Vending Machine is not per-instance (it is the between-events fallback): its state keys on 'break_room'. */
export const VENDING_INSTANCE = 'break_room';

export const vending: MiniGame<VendingState, VendingPull> & { pull(s: VendingState | undefined, ctx: GameCtx, free: boolean): ReturnType<MiniGame<VendingState, VendingPull>['play']> } = {
  id: 'vending',
  headlines: [],
  init: () => ({ instance: VENDING_INSTANCE, plays: 0, freeDays: [] }),
  /** A paid pull (one Raffle Ticket). */
  play: (s, ctx) => vending.pull(s, ctx, false),
  /** A pull; `free` uses today's Casual Friday pull (the caller checks `freePullReady`; no ticket is spent). */
  pull(s0, ctx, free) {
    const s = forInstance(s0, { ...ctx, instance: VENDING_INSTANCE }, vending.init);
    const rng = playRng({ companySeed: ctx.companySeed, instance: VENDING_INSTANCE }, 'vending', s.plays);
    const tier = drawTier(rng);
    const { reels, nearMiss } = dealReels(tier, rng);
    const freeDays = free ? [...s.freeDays.filter((d) => d >= ctx.localDay - 7), ctx.localDay] : s.freeDays;
    return { s: { ...s, plays: s.plays + 1, freeDays }, play: { tier, reels, free, nearMiss }, grants: [tierGrant(tier, `vending:${tier}`)] };
  },
  repair(raw) {
    if (!isObj(raw)) return undefined;
    const freeDays = Array.isArray(raw.freeDays) ? raw.freeDays.filter((d): d is number => Number.isInteger(d)).slice(-8) : [];
    return { instance: VENDING_INSTANCE, plays: nat(raw.plays), freeDays };
  },
};
