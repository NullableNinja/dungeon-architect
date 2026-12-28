import { buyAttribute } from './actions';
import type { CompanyState } from './company';
import { CREW_SLOTS, MAX_RANK, MONSTER_LEVEL_CAP, TUNING, UNLOCKS } from './data';
import { DESKS, GEMS, RAID, offlineCapHours, raidPot, reviewRaids } from './data05';
import { branchRate } from './branches'; // v1 E8: the promotion estimate counts supervisor pay
import { TIER_UNLOCK_RANK } from './data07';
import { DIRECTOR_TUNING } from './directors';
import { attributeCost, rankCap } from './economy';
import { capFor, rankCapped, whyCapped, type CapsShape } from './caps'; // v1 E8 caps
import { CORES, type CoreId } from './types';

/**
 * Package C step 6 (docs/proposals/pkg-C §5, prototype 03) on today's rules: the Career layout's numbers and the
 * promotion's "What you got" (C-10: the ceremony named one sticky note and none of the numbers it changed). Pure
 * read-outs over the rank rules; nothing here changes a rule.
 */
export interface Gain { id: string; text: string }

const tierName: Record<string, string> = { uncommon: 'uncommon', rare: 'rare', epic: 'epic', legendary: 'legendary' };
/**
 * Everything rank `rank` (just reached) changed, numbers first. v1 E8: pass the company and, with the caps on, the
 * monster level line states the level cap that rank really gives here (the dungeon's cap may hold it lower).
 */
export function promotionGains(rank: number, c?: Omit<CapsShape, 'rank'>): Gain[] {
  const prev = rank - 1;
  const dungeonLevels = c ? capFor(c, 'monsterLevel') : Infinity; // Infinity while the caps are off
  const levelsAt = (r: number) => Math.min(MONSTER_LEVEL_CAP(r), dungeonLevels);
  const out: Gain[] = [
    { id: 'stats', text: `+${Math.round((TUNING.rankStatMult - 1) * 100)}% all crew stats (now ×${(TUNING.rankStatMult ** prev * TUNING.rankStatMult).toFixed(2)} from rank)` },
    { id: 'gems', text: `+${GEMS.promotion} gems` },
    { id: 'training', text: `Training cap Lv ${rankCap(prev)} → ${rankCap(rank)} on every attribute` },
    levelsAt(prev) === levelsAt(rank)
      ? { id: 'levels', text: `Monster level cap stays ${levelsAt(rank)} (this dungeon's cap)` }
      : { id: 'levels', text: `Monster level cap ${levelsAt(prev)} → ${levelsAt(rank)}` },
    { id: 'directors', text: `Director level cap ${DIRECTOR_TUNING.levelsPerRank * prev} → ${DIRECTOR_TUNING.levelsPerRank * rank}` },
  ];
  if (CREW_SLOTS(rank) > CREW_SLOTS(prev)) out.push({ id: 'slots', text: `Party crew slots ${CREW_SLOTS(prev)} → ${CREW_SLOTS(rank)}` });
  if ((DESKS.bossRanks as readonly number[]).includes(rank)) out.push({ id: 'desks', text: '+1 desk in every boss room' });
  if (offlineCapHours(rank) > offlineCapHours(prev)) out.push({ id: 'offline', text: `Supervisors bank up to ${offlineCapHours(rank)} h (was ${offlineCapHours(prev)} h)` });
  for (const [tier, at] of Object.entries(TIER_UNLOCK_RANK)) if (at === rank && tierName[tier]) out.push({ id: `tier:${tier}`, text: `The Monster Mixer offers ${tierName[tier]} hires` });
  if (rank === UNLOCKS.soulTuning) out.push({ id: 'tuning', text: 'Fine-Tuning opens on the Strategy Board' });
  if (rank === UNLOCKS.blacksmith) out.push({ id: 'forge', text: 'The full Blacksmith: merge, reforge and salvage gear' });
  if (rank === UNLOCKS.absurdMerge) out.push({ id: 'absurd', text: 'Absurd merges at the Forge' });
  return out;
}
/** The next rank that opens something beyond the steady numbers, and what (for the "next goal" line). */
export function nextUnlock(rank: number): { rank: number; text: string } | null {
  for (let r = rank + 1; r <= MAX_RANK; r++) {
    const extra = promotionGains(r).filter(g => !['stats', 'gems', 'training', 'levels', 'directors'].includes(g.id));
    if (extra.length) return { rank: r, text: extra[0]!.text };
  }
  return null;
}

export interface CareerView {
  rank: number; cap: number; atTop: boolean;
  /** Training levels bought this rank (of 10 per attribute) and the review's raid wins. */
  done: number; needed: number; raids: number; review: number;
  ready: boolean;
  /** v1 E8: why the next rank is held back by the dungeon caps (e.g. "Rank 4 opens at Dungeon 3"); null when it isn't. */
  capped: string | null;
}
export function careerView(c: CompanyState): CareerView {
  const cap = rankCap(c.rank), floor = rankCap(c.rank - 1);
  const done = CORES.reduce((t, k) => t + Math.min(c.attributes[k], cap) - Math.min(c.attributes[k], floor), 0);
  const review = reviewRaids(c.rank), atTop = c.rank >= MAX_RANK;
  const capped = !atTop && rankCapped(c) ? whyCapped(c, 'rank') : null; // v1 E8
  return { rank: c.rank, cap, atTop, done, needed: CORES.length * 10, raids: c.counters.raidsWon, review, ready: !atTop && !capped && done >= CORES.length * 10 && c.counters.raidsWon >= review, capped };
}

/** One training level of `core` as a plan step (null at the rank cap). */
export const trainCost = (c: CompanyState, core: CoreId) => (c.attributes[core] >= rankCap(c.rank) ? Infinity : attributeCost(c.attributes[core] + 1, c.rank));
/**
 * "Train to the promotion": every attribute up to this rank's cap, cheapest level first, as far as the wallet goes
 * (`full` = the whole way regardless of gold, for the button's price). Each level is the engine's `buyAttribute`.
 */
export function trainToPromotion(c0: CompanyState, full = false): { levels: number; cost: number; after: CompanyState; complete: boolean } {
  let c = full ? { ...c0, gold: Number.MAX_VALUE / 4 } : c0;
  let levels = 0, cost = 0;
  for (let i = 0; i < 5000; i++) {
    const core = [...CORES].filter(k => c.attributes[k] < rankCap(c.rank)).sort((a, b) => trainCost(c, a) - trainCost(c, b))[0];
    if (!core) break;
    const price = trainCost(c, core);
    if (price > c.gold) break;
    c = buyAttribute(c, core); levels++; cost += price;
  }
  const complete = CORES.every(k => c.attributes[k] >= rankCap(c.rank));
  return { levels, cost, after: full ? { ...c, gold: c0.gold - cost } : c, complete };
}

// ---------- v1 E8: the promotion target with a time estimate (lead, for Q2's "2 h or less a rank" guard) ----------
export interface PromotionEta {
  /** The rank the company would file for next. */
  rank: number;
  /** Gold still to find for the training to that rank (after the gold in hand), and the gold an hour the estimate assumes. */
  gold: number; goldPerHour: number;
  /** Review raids still to win. */
  raids: number;
  /** The estimate: the slower of the training gold and the review raids, in minutes (0 = ready now). */
  minutes: number;
}
/**
 * How long to the next promotion at today's income: the training still to buy (every attribute to this rank's cap, the
 * engine's own prices, so economy v2 and any flattening of the training curve are read live) less the gold in hand,
 * over the frontier's raid gold an hour plus the supervisors' pay; or the review raids still owed at the design raid
 * length, whichever is longer. Null at the top of the ladder, or while the dungeon caps hold the next rank back.
 */
export function promotionEta(c: CompanyState): PromotionEta | null {
  if (c.rank >= MAX_RANK || rankCapped(c)) return null;
  const v = careerView(c);
  const cost = trainToPromotion(c, true).cost;
  const gold = Math.max(0, cost - Math.max(0, c.gold));
  const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1);
  const supervisors = c.dungeons.reduce((t, d) => t + (d.manager ? branchRate(c, d) : 0), 0);
  // The frontier's pot at its next raid (pots grow with each raid of a dungeon) at the design raid length, plus supervisors.
  const raidGold = frontier ? raidPot(frontier.n, frontier.raidsWon + 1, false) * 60 / RAID.raidMinutesTarget : 0;
  const goldPerHour = raidGold + (Number.isFinite(supervisors) ? supervisors : 0);
  const raids = Math.max(0, v.review - v.raids);
  const goldMin = gold <= 0 ? 0 : goldPerHour > 0 ? (gold / goldPerHour) * 60 : Infinity;
  const raidMin = raids * RAID.raidMinutesTarget;
  return { rank: c.rank + 1, gold, goldPerHour, raids, minutes: Math.max(goldMin, raidMin) };
}
/** "about 40 min" / "about 2.5 h" / "about 30 h" / "under a minute" (minutes to 5 from 10, hours to the half hour, whole hours from 10). */
export function etaText(minutes: number): string {
  if (!Number.isFinite(minutes)) return 'a long while';
  if (minutes < 1) return 'under a minute';
  if (minutes < 10) return `about ${Math.round(minutes)} min`;
  if (minutes < 60) return `about ${Math.min(55, Math.round(minutes / 5) * 5)} min`;
  if (minutes >= 600) return `about ${Math.round(minutes / 60)} h`;
  const h = Math.round(minutes / 30) / 2;
  return `about ${h % 1 ? h.toFixed(1) : h} h`;
}
/**
 * Past this many minutes the line stops quoting a figure: the estimate holds today's income still, but income climbs as
 * the player clears dungeons (the 20 h golden save read "about 30 h" for rank 8; the same simulated player took 4.3 h).
 */
export const LONG_CLIMB_MINUTES = 240;
/**
 * The rank card's goal line: the dungeon cap's reason when it holds the next rank back ("Rank 3 opens at Dungeon 3"),
 * otherwise the target with its estimate ("Rank 5: about 40 min of training", or "Rank 5 is ready: file for promotion"),
 * or past 4 h "Rank 8: a long climb. Clear Dungeon 13 first" (the deeper dungeon is what speeds it up).
 * Null at the top of the ladder.
 */
export function rankGoalLine(c: CompanyState): string | null {
  if (c.rank >= MAX_RANK) return null;
  if (rankCapped(c)) return whyCapped(c, 'rank');
  const eta = promotionEta(c)!;
  if (eta.minutes <= 0) return `Rank ${eta.rank} is ready: file for promotion`;
  if (eta.minutes > LONG_CLIMB_MINUTES) {
    const frontier = c.dungeons.filter(d => !d.cleared).at(-1);
    return frontier ? `Rank ${eta.rank}: a long climb. Clear Dungeon ${frontier.n} first` : `Rank ${eta.rank}: a long climb`;
  }
  const what = eta.gold > 0 && eta.raids > 0 ? 'training and review raids' : eta.gold > 0 ? 'training' : 'review raids';
  return `Rank ${eta.rank}: ${etaText(eta.minutes)} of ${what}`;
}
