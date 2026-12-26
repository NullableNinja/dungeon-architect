import type { CompanyState } from './company';
import { newCompany } from './company';
import { claimIncome } from './dungeon';
import { addXp } from './actions';
import { monsterRarity } from './recruit';
import { BUYOUT, RARITY_STAT_MULT } from './data07';
import { divisionsAfterBuyout } from './divisions'; // v0.7b divisions
import { autoStaff } from './staffing'; // v0.8 WP-10
import { bestCleared, bestRank } from './milestones'; // v0.8 X-07
import { ECON_V2, econStamp, econV2Switch, useSaveEcon } from './econV2'; // E1b: economy v2 partners and the sale's new market

/**
 * v0.7 Investor Buyout (design 2026-12-23 §5; Tommy approved the earlier unlock with the economy package, 2026-12-22).
 * Sell the company to investors: gold, rank, training, dungeons and monster levels reset; everything you collected
 * stays; every share adds +2% gold, XP, bones and monster stats for good.
 */
// The constants live in data07 (a leaf module), so the rollout schedule can read them during a module import cycle.
export { BUYOUT };

const fail = (message: string): never => { throw new Error(message); };
// v0.7b divisions: shares count Headquarters' track, whichever division the company is looking at.
const hqTrack = (c: CompanyState) => (c.division && c.division !== 'hq' ? c.divisions?.hq ?? [] : c.dungeons);
export const deepestCleared = (c: CompanyState) => hqTrack(c).reduce((n, d) => (d.cleared ? Math.max(n, d.n) : n), 0);
/** New shares a buyout would issue right now. */
/** E1b: the partner numbers in force: option D's (doc 70 §3.4) when economy v2 is on, today's BUYOUT otherwise. */
export const partnerRules = (): { base: number; power: number; sharePct: number; unlockDungeon: number } => (ECON_V2.enabled ? ECON_V2.partners : BUYOUT);
export const buyoutShares = (c: CompanyState) => {
  const deep = deepestCleared(c), p = partnerRules();
  return deep < p.unlockDungeon ? 0 : Math.floor((deep - p.base) ** p.power);
};
/** The permanent multiplier from shares held (gold, XP, bones, monster stats). */
export const shareMult = (c: Pick<CompanyState, 'shares'>) => 1 + (partnerRules().sharePct * Math.max(0, c.shares ?? 0)) / 100;
/**
 * v1.0 readiness #9 (R-073, docs/44 §6): how long the next run takes to get back to the best depth after a sale.
 * Every dungeon up to the best is a one-raid re-clear (`isReclear`), so the run takes about `minutesPerDungeon` a
 * dungeon (measured by the realistic simulator on D8–D25 sales: re-clear raids, the losses among them and the
 * spending between them), plus `baseMinutes` to restaff.
 */
export const NEXT_RUN = { minutesPerDungeon: 4, baseMinutes: 10 };
/** v1.0 readiness #9: the best depth the next run would re-clear to, and about how many hours of play it takes. */
export function nextRunForecast(c: CompanyState): { best: number; hours: number } | null {
  const best = Math.max(bestCleared(c), deepestCleared(c));
  if (best < BUYOUT.unlockDungeon) return null;
  return { best, hours: Math.max(0.5, Math.round(((NEXT_RUN.baseMinutes + NEXT_RUN.minutesPerDungeon * best) / 60) * 2) / 2) };
}
/** v1.0 readiness #9: the Buyout screen's line ("Your next run reaches D20 in about 1.5 h"). */
export function nextRunLine(c: CompanyState): string | null {
  const f = nextRunForecast(c);
  return f ? `Your next run reaches D${f.best} in about ${f.hours} h: every dungeon you have cleared re-clears in one raid.` : null;
}
/** E1b: the Buyout ceremony's line when this sale moves the company onto economy v2 ('' otherwise). */
export const NEW_MARKET_LINE = 'The new market: prices and pay now scale by dungeon.';
export const newMarketLine = (c: Pick<CompanyState, 'econ'>) => (econV2Switch() && c.econ !== 2 ? NEW_MARKET_LINE : '');
export function buyoutBlock(c: CompanyState): string | null {
  if (deepestCleared(c) < BUYOUT.unlockDungeon) return `Investors are interested once dungeon ${BUYOUT.unlockDungeon} is cleared.`;
  if (c.raid) return 'Finish the raid in progress first.';
  if (c.audit) return 'Close the open item audit first.';
  return null;
}

export function investorBuyout(c: CompanyState, now = 0): CompanyState {
  const block = buyoutBlock(c); if (block) fail(block);
  // v0.7 review I-2: bank every supervisor's pending souls, gems and gear first (gold resets anyway).
  for (const d of c.dungeons) if (d.manager) c = claimIncome(c, d.n, now, addXp);
  const buyouts = (c.buyouts ?? 0) + 1;
  const seed = `${c.seed.split('~')[0]}~b${buyouts}`;
  const fresh = newCompany(seed, now);
  // Everyone keeps their job, identity, rarity, career, stars and gear, and starts again at level 1 in the break room.
  const monsters = c.monsters.map(m => ({ ...m, level: 1, xp: 0 }));
  // The three highest-ranked employees open the new Dungeon Heart, so the first raid is one tap away.
  const heart = [...monsters].sort((a, b) => RARITY_STAT_MULT[monsterRarity(b)] - RARITY_STAT_MULT[monsterRarity(a)] || a.uid.localeCompare(b.uid)).slice(0, 3).map(m => m.uid);
  const first = { ...fresh.dungeons[0]!, bosses: { mini: [], mid: [], final: heart } };
  const sold: CompanyState = {
    ...c,
    seed, gold: 0, rank: 1,
    attributes: fresh.attributes,
    monsters, dungeons: [first], raid: null, lastOutcome: null,
    tavern: fresh.tavern,
    counters: fresh.counters,
    shares: (c.shares ?? 0) + buyoutShares(c), buyouts,
    // v0.8 X-07: the run's marks carry into the next one, so its milestone gems pay only for beating them.
    milestones: { ...c.milestones, cleared: Math.max(bestCleared(c), c.milestones?.cleared ?? 0), rank: bestRank(c) },
    ...divisionsAfterBuyout(c), // v0.7b divisions: every division restarts; back to Headquarters
    ...(c.nemesis ? { nemesis: { ...c.nemesis, at: 0 } } : {}), // v1.0 docs/50: it remembers you, and meets the new run afresh
  };
  // E1b (lead ruling 2026-12-26): a sale resets levels, so the new run moves to economy v2 when the switch is on.
  const market: CompanyState = { ...sold, ...econStamp() };
  useSaveEcon(market);
  // v0.8 WP-10: the rest of the team takes the other posts too (strongest first), so no boss room opens empty.
  return autoStaff(market, first.n);
}
