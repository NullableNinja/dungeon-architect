/**
 * Live events (doc 72), stream E3b: the contract a rotation mini-game meets, and the shared prize table it pays from.
 *
 * Every mini-game is a pure module: `play` takes its state and one Raffle Ticket's context and returns the whole outcome
 * at once (doc 72 §10 "honest randomness": the tier, or the festival die, is drawn when the play starts; the animation
 * only shows it). Gold is priced in R (one won raid at the frontier, read by the events core at claim time), so a play
 * means as much at D1 as at D40. Every play draws from its own stream, `ev:<instance>:<game>:<n>`, never the raid's,
 * so the replay fixture and the golden saves are identical with events on or off.
 *
 * The events core (E3, `engine/liveEvents/**` outside `events/`) owns the prize table (`PRIZES`) and `grant`;
 * `play.ts` spends the ticket and pays through it.
 */
import { createRng, type SeededRng } from '../../../../engine/rng';
import { PRIZES, type PrizeTier } from '../config';

export type { PrizeTier };
export const PRIZE_TIERS: readonly PrizeTier[] = ['small', 'medium', 'large', 'jackpot'];

/** One thing a play pays. `goldR` is a multiple of R; the core turns it into gold at claim time. */
export interface PrizeGrant {
  /** What paid it, for the reveal and the log ("party_floor:hat", "vending:jackpot"). */
  source: string;
  tier?: PrizeTier;
  goldR?: number;
  redTape?: number;
  /** Ticket stubs (5 make a Raffle Ticket). */
  stubs?: number;
  tickets?: number;
  /** Swag Bags (3 album stickers each). */
  swag?: number;
  /** Brownie Points (the Auditor's Write-up). */
  bp?: number;
}

/** Doc 72 §5.2, the one printed table (the events core's `PRIZES`, as chances). No blanks. */
export const PRIZE_TABLE: Readonly<Record<PrizeTier, { p: number; goldR: number; redTape?: number; stubs?: number; swag?: number }>> = (() => {
  const total = PRIZES.reduce((a, x) => a + x.w, 0);
  return Object.fromEntries(PRIZES.map((x) => [x.id, { p: x.w / total, goldR: x.gold, ...(x.redTape ? { redTape: x.redTape } : {}), ...(x.stubs ? { stubs: x.stubs } : {}), ...(x.swag ? { swag: x.swag } : {}) }])) as Record<PrizeTier, { p: number; goldR: number }>;
})();
export const PRIZE_NAME: Readonly<Record<PrizeTier, string>> = { small: 'Small', medium: 'Medium', large: 'Large', jackpot: 'Jackpot' };

/** Draw one tier from a table of chances (rows need not sum to 1). */
export function drawFrom<T extends string>(rng: { nextFloat(): number }, table: Readonly<Record<T, { p: number }>>): T {
  const rows = Object.entries(table) as [T, { p: number }][];
  const total = rows.reduce((t, [, r]) => t + r.p, 0);
  let x = rng.nextFloat() * total;
  for (const [id, r] of rows) { x -= r.p; if (x < 0) return id; }
  return rows.at(-1)![0];
}
export const drawTier = (rng: { nextFloat(): number }): PrizeTier => drawFrom(rng, PRIZE_TABLE);

/** The grant for one tier of the shared table. */
export function tierGrant(tier: PrizeTier, source: string): PrizeGrant {
  const { goldR, redTape, stubs, swag } = PRIZE_TABLE[tier];
  return { source, tier, goldR, ...(redTape ? { redTape } : {}), ...(stubs ? { stubs } : {}), ...(swag ? { swag } : {}) };
}

/** Add grants up (for the summary after Roll ×5 and for tests). */
export function sumGrants(gs: readonly PrizeGrant[]): Required<Omit<PrizeGrant, 'source' | 'tier'>> {
  const out = { goldR: 0, redTape: 0, stubs: 0, tickets: 0, swag: 0, bp: 0 };
  for (const g of gs) { out.goldR += g.goldR ?? 0; out.redTape += g.redTape ?? 0; out.stubs += g.stubs ?? 0; out.tickets += g.tickets ?? 0; out.swag += g.swag ?? 0; out.bp += g.bp ?? 0; }
  out.goldR = Math.round(out.goldR * 1e6) / 1e6;
  return out;
}

export type GameId = 'party_floor' | 'expense_reports' | 'budget_wheel' | 'vending';
export const GAME_IDS: readonly GameId[] = ['party_floor', 'expense_reports', 'budget_wheel', 'vending'];

/** What a play needs to know. The core fills it in; nothing here reads the clock. */
export interface GameCtx {
  /** The company seed. */
  companySeed: string;
  /** The event instance, `<eventId>@<week>`; per-instance state resets when it changes. */
  instance: string;
  /** The player's local calendar day (days since 1970-01-01 local). */
  localDay: number;
  /** Ids of flash events active now (`casual_friday`, `fire_drill`). */
  flashes: readonly string[];
  /** Budget Season's last day: the Year-end surplus ring is open. */
  lastDay?: boolean;
}

/** The stream one play draws from. */
export const playRng = (ctx: Pick<GameCtx, 'companySeed' | 'instance'>, game: string, n: number): SeededRng =>
  createRng(ctx.companySeed, `ev:${ctx.instance}:${game}:${n}`);

/** The interface every rotation mini-game implements; `GAMES` in `index.ts` registers them. */
export interface MiniGame<S extends { instance: string; plays: number }, Play> {
  id: GameId;
  /** Headline event ids that feature it. The Vending Machine has none: it is the fallback for any ticket. */
  headlines: readonly string[];
  /** Fresh state for an instance. */
  init(ctx: GameCtx): S;
  /** One play (one Raffle Ticket, or a free pull). Pure; the outcome is fixed by `ctx` and `s.plays`. */
  play(s: S, ctx: GameCtx): { s: S; play: Play; grants: PrizeGrant[] };
  /** Keep a well-formed saved state only (absent stays absent). */
  repair(raw: unknown): S | undefined;
}

/* small repair helpers */
export const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
export const nat = (x: unknown, fallback = 0): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : fallback);
/** Reset per-instance state when the event instance changes. */
export function forInstance<S extends { instance: string }>(s: S | undefined, ctx: GameCtx, init: (c: GameCtx) => S): S {
  return s && s.instance === ctx.instance ? s : init(ctx);
}
