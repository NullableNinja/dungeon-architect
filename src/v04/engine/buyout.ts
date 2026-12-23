import type { CompanyState } from './company';
import { newCompany } from './company';
import { claimIncome } from './dungeon';
import { addXp } from './actions';
import { monsterRarity } from './recruit';
import { BUYOUT, RARITY_STAT_MULT } from './data07';
import { divisionsAfterBuyout } from './divisions'; // v0.7b divisions
import { autoStaff } from './staffing'; // v0.8 WP-10
import { bestCleared, bestRank } from './milestones'; // v0.8 X-07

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
export const buyoutShares = (c: CompanyState) => {
  const deep = deepestCleared(c);
  return deep < BUYOUT.unlockDungeon ? 0 : Math.floor((deep - BUYOUT.base) ** BUYOUT.power);
};
/** The permanent multiplier from shares held (gold, XP, bones, monster stats). */
export const shareMult = (c: Pick<CompanyState, 'shares'>) => 1 + (BUYOUT.sharePct * Math.max(0, c.shares ?? 0)) / 100;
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
  };
  // v0.8 WP-10: the rest of the team takes the other posts too (strongest first), so no boss room opens empty.
  return autoStaff(sold, first.n);
}
