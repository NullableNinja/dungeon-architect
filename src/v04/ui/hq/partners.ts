// S5 (doc 78): the HQ hub's Silent Partners read-out. PLACEHOLDER for E1b's `partnersEstimate` (engine/progression.ts on
// claude/v1-e1, a frozen contract). Same result type and the same switch-off numbers (today's BUYOUT and partnersView),
// so when E1b lands on claude/v1-build this file becomes a one-line re-export:
//   export { partnersEstimate, type PartnersEstimate } from '../../engine/progression';
// Pure: no state written, no clock read.
import type { CompanyState } from '../../engine/company';
import { BUYOUT, deepestCleared } from '../../engine/buyout';
import { multWith, offerAt } from '../../engine/partners';

/** E1b's PartnersEstimate (engine/progression.ts), field for field. */
export interface PartnersEstimate {
  /** Partners held now. */
  held: number;
  /** Partners a sale would bring now (0 before the unlock). */
  offer: number;
  /** Multipliers on gold, XP and monster stats now and after selling now. */
  multNow: number;
  multAfter: number;
  /** +% the sale adds over what is held now. */
  gainPct: number;
  /** Selling now is worth it (today: the sale adds at least +25%, partnersView's "good time"). */
  worthIt: boolean;
  /** The dungeon investors open at, and whether they are open. */
  unlockDungeon: number;
  unlocked: boolean;
  /** The first deeper dungeon where selling becomes worth it (null when it already is, or none within 60). */
  worthItAt: number | null;
  /** Header and wallet chip: "Partners 34 · +68%", "Partners 0 · offer +34", "Investors: D5". */
  chip: string;
  /** The estimate line: "Sell now: +34 partners → +68% on all gold, XP and monster stats (×1.68)". */
  sellNow: string;
}

/** Today's "good time to sell" line in partnersView: the sale adds at least this much over what you hold. */
const WORTH_PCT = 25;
const gain = (held: number, offer: number) => Math.round((multWith(held + offer) / multWith(held) - 1) * 100);
const fmtPct = (x: number) => `${Math.round(x).toLocaleString('en-US')}%`;

export function partnersEstimate(state: CompanyState): PartnersEstimate {
  const held = Math.max(0, Math.floor(Number.isFinite(state.shares) ? state.shares ?? 0 : 0)), deep = deepestCleared(state);
  const unlocked = deep >= BUYOUT.unlockDungeon, offer = offerAt(deep);
  const multNow = multWith(held), multAfter = multWith(held + offer), gainPct = gain(held, offer);
  const worthIt = unlocked && offer > 0 && gainPct >= WORTH_PCT;
  let worthItAt: number | null = null;
  if (!worthIt) for (let d = Math.max(deep + 1, BUYOUT.unlockDungeon); d <= deep + 60; d++) if (gain(held, offerAt(d)) >= WORTH_PCT) { worthItAt = d; break; }
  const bonus = Math.round((multNow - 1) * 100);
  const chip = !unlocked && held === 0 ? `Investors: D${BUYOUT.unlockDungeon}` : held === 0 ? `Partners 0 · offer +${offer}` : `Partners ${held.toLocaleString('en-US')} · +${fmtPct(bonus)}`;
  const sellNow = offer > 0 ? `Sell now: +${offer.toLocaleString('en-US')} partners → +${fmtPct((multAfter - 1) * 100)} on all gold, XP and monster stats (×${multAfter.toFixed(2)})`
    : `Investors make an offer once Dungeon ${BUYOUT.unlockDungeon} is cleared.`;
  return { held, offer, multNow, multAfter, gainPct, worthIt, unlockDungeon: BUYOUT.unlockDungeon, unlocked, worthItAt, chip, sellNow };
}

/** What one partner does, for the one line on the card (BUYOUT.sharePct, today 2%). */
export const PARTNER_PCT = BUYOUT.sharePct;
