import { BUYOUT, buyoutShares, deepestCleared, nextRunForecast, shareMult } from './buyout';
import type { CompanyState } from './company';
import { abbreviate } from './format';
import { BRANCHES, NODES_PER_BRANCH, talentsOwned } from './talents';
import { CORES, THEME_IDS } from './types';

/**
 * Package C step 5 (docs/proposals/pkg-C §4, prototype 02): the Silent Partners screen on today's shares. Pure
 * read-outs over `buyoutShares` and `shareMult`; the sale itself is still `investorBuyout`. Fixes C-06 (the number on
 * page 1), C-20 (what you hold, after the sale too) and C-21 (an honest forecast) with no rule change.
 */

/** Shares a sale at deepest-cleared `deep` would issue (today's ⌊(D − 3)^1.8⌋ from D5). */
export const offerAt = (deep: number) => (deep < BUYOUT.unlockDungeon ? 0 : Math.floor((deep - BUYOUT.base) ** BUYOUT.power));
export const multWith = (shares: number) => 1 + (BUYOUT.sharePct * Math.max(0, shares)) / 100;

export interface SaleForecast { label: string; at: number; offer: number; multAfter: number; gainPct: number; dungeonsAway: number }
export interface PartnersView {
  held: number; multNow: number; offer: number; multAfter: number;
  /** +% on everything this sale adds over what you hold now. */
  gainPct: number;
  deepest: number;
  /** Sell now, and two deeper points (the next point where the offer at least doubles, and D15 or deeper). */
  forecasts: SaleForecast[];
  advice: { tone: 'wait' | 'sell' | 'locked'; text: string };
  /** About how long the next run takes to get back (today's measured re-clear pace). */
  back: { best: number; hours: number } | null;
  keeps: [string, string][]; resets: [string, string, string][];
}

const pct = (m: number) => Math.round((m - 1) * 100);

export function partnersView(c: CompanyState): PartnersView {
  const held = Math.max(0, c.shares ?? 0), deepest = deepestCleared(c), offer = buyoutShares(c);
  const multNow = shareMult(c), multAfter = multWith(held + offer);
  const forecast = (label: string, at: number): SaleForecast => { const o = offerAt(at); const after = multWith(held + o); return { label, at, offer: o, multAfter: after, gainPct: Math.round((after / multNow - 1) * 100), dungeonsAway: Math.max(0, at - deepest) }; };
  const now = forecast('Sell now', Math.max(deepest, BUYOUT.unlockDungeon));
  // The first depth where the offer is at least double today's (and at least +1 dungeon); then D15, or 5 past that.
  let doubleAt = Math.max(deepest + 1, BUYOUT.unlockDungeon);
  while (offerAt(doubleAt) < Math.max(1, 2 * offer) && doubleAt < deepest + 60) doubleAt++;
  const far = Math.max(15, doubleAt + 5);
  const forecasts = [now, forecast(`At D${doubleAt}`, doubleAt), forecast(`At D${far}`, far)];
  const gainPct = Math.round((multAfter / multNow - 1) * 100);
  const advice: PartnersView['advice'] = deepest < BUYOUT.unlockDungeon ? { tone: 'locked', text: `Investors make an offer once Dungeon ${BUYOUT.unlockDungeon} is cleared.` }
    : gainPct < 25 ? { tone: 'wait', text: `Worth waiting: selling now adds +${gainPct}% and resets your rank, training and dungeons. At D${doubleAt} (${doubleAt - deepest} more dungeon${doubleAt - deepest === 1 ? '' : 's'}) the offer is ${offerAt(doubleAt)} shares, +${forecasts[1]!.gainPct}%.` }
    : { tone: 'sell', text: `Good time to sell: +${gainPct}% on gold, XP, bones and monster stats for good.` };
  const levels = CORES.reduce((t, k) => t + c.attributes[k], 0);
  const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : 0; };
  const keeps: [string, string][] = [
    ['Monsters', `${c.monsters.length}, with their rank, career, stars and gear`],
    ['Gear', `${c.inventory.length} item${c.inventory.length === 1 ? '' : 's'}`],
    ['Souls', abbreviate(c.souls)],
    ['Strategy Board', `${talentsOwned(c)}/${BRANCHES.length * NODES_PER_BRANCH} nodes and Fine-Tuning`],
    ['Directors', `${(c.directors ?? []).length} of ${THEME_IDS.length}`],
    ['Gems, bones, Case Files', 'all kept'],
  ];
  const resets: [string, string, string][] = [
    ['Gold', abbreviate(c.gold), '0'],
    ['Rank', `${c.rank}`, '1'],
    ['Training', `${levels} levels`, `${CORES.length}`],
    ['Monster levels', `median ${median(c.monsters.map(m => m.level))}`, '1'],
    ['Dungeons', deepest ? `D1–D${deepest} cleared` : 'none cleared', 'reopen; each re-clears in one raid'],
  ];
  return { held, multNow, offer, multAfter, gainPct, deepest, forecasts, advice, back: nextRunForecast(c), keeps, resets };
}
export { pct as multPct };
