/**
 * Expense Reports (doc 72 §4.3), Performance Review Season's mini-game: one Raffle Ticket buys a card of nine foil
 * boxes; three matching receipts win that tier (coffee = Small, stamp = Medium, briefcase = Large, horned seal =
 * Jackpot). The tier is drawn first; the card is then dealt with exactly one triple, of that tier's receipt, and only
 * pairs elsewhere. Drag to scratch or Reveal all: the UI shows the card, it never changes it.
 */
import { forInstance, isObj, nat, playRng, drawTier, tierGrant, PRIZE_TIERS, type MiniGame, type PrizeTier } from './contract';

export const RECEIPT: Readonly<Record<PrizeTier, { id: string; name: string }>> = {
  small: { id: 'coffee', name: 'Coffee receipt' },
  medium: { id: 'stamp', name: 'Stamp receipt' },
  large: { id: 'briefcase', name: 'Briefcase receipt' },
  jackpot: { id: 'seal', name: 'Horned seal' },
};
export interface ExpenseState { instance: string; plays: number }
export interface ExpensePlay { tier: PrizeTier; /** Nine boxes, each a tier's receipt. */ boxes: PrizeTier[]; /** The three winning boxes. */ win: number[] }

/** Deal a card for `tier`: one triple of it; each other receipt appears at most twice (so exactly one triple). */
export function dealCard(tier: PrizeTier, rng: { nextFloat(): number }): ExpensePlay {
  const others = PRIZE_TIERS.filter((t) => t !== tier);
  const boxes: PrizeTier[] = [tier, tier, tier, ...others.flatMap((t) => [t, t])]; // 3 + 6 = 9
  for (let i = boxes.length - 1; i > 0; i -= 1) { const j = Math.floor(rng.nextFloat() * (i + 1)); [boxes[i], boxes[j]] = [boxes[j]!, boxes[i]!]; }
  return { tier, boxes, win: boxes.flatMap((b, i) => (b === tier ? [i] : [])) };
}

export const expenseReports: MiniGame<ExpenseState, ExpensePlay> = {
  id: 'expense_reports',
  headlines: ['performance_review'],
  init: (ctx) => ({ instance: ctx.instance, plays: 0 }),
  play(s0, ctx) {
    const s = forInstance(s0, ctx, expenseReports.init);
    const rng = playRng(ctx, 'expense_reports', s.plays);
    const tier = drawTier(rng);
    const play = dealCard(tier, rng);
    return { s: { ...s, plays: s.plays + 1 }, play, grants: [tierGrant(tier, `expense_reports:${tier}`)] };
  },
  repair: (raw) => (isObj(raw) && typeof raw.instance === 'string' ? { instance: raw.instance, plays: nat(raw.plays) } : undefined),
};
