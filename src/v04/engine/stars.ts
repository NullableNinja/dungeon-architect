/**
 * Package A 05 (docs/proposals/pkg-A §05, approved by Tommy 2026-12-25): Performance Stars.
 *
 * Up to three stars per party in every Headquarters dungeon, kept for good (the best of every attempt):
 *  - Repelled: the crew won.
 *  - Nothing stolen: no gold went into the party's loot sack and nothing was taken at the door.
 *  - Under par: the party was downed by its par turn. Par is the alarm turn of the first boss room that the threat
 *    read of the party at the doors (threat.ts, the same read the party intro shows) gives the crew; if none before
 *    the Heart does, the turn before the Heart's. It is worked out for a win from that party at the doors (`parFor`).
 *  - Damage report (a loss only): the crew took the party below half its HP. It counts as one of the party's three.
 * Stars fill the dungeon's rank track: three performance reviews (a crate and one of three permanent perks for that
 * dungeon) and three star chests, at 9 / 18 / 27 (the proposal's 6 / 15 / 24, tuned for doc 44) and 10 / 20 / 30 stars, from Dungeon 4 (a dungeon with
 * fewer than ten parties reaches only those within its stars). Reviews and chests wait until claimed: nothing expires, nothing is bought, losses
 * take nothing. A cleared dungeon's parties can be replayed for the missing stars (`startStarReplay`).
 *
 * The raid engine calls this file through one seam only: `afterRaidStars` (via outcomeHooks.ts) when a raid ends. Save fields are optional and repaired (`repairStars`).
 */
import { finiteCap } from './finite'; // VQ29-01
import type { CompanyState } from './company';
import { RAID, partiesToClear } from './data05';
import { dungeonOf, gatesFor, isReclear, raidsToClear, stationedIn, tempCount, type DungeonState } from './dungeon';
import { activeDivision } from './divisions';
import { isNemesisSlot } from './nemesis';
import { openChest, type ChestId } from './treasury';
import { gateThreat, type GateThreat } from './threat';
import { startRaid, type RaidOutcome, type RaidState } from './raid';
import type { BossGate, ItemInstance } from './types';

export type StarId = 'repelled' | 'clean' | 'par' | 'damage';
export const STAR_IDS: readonly StarId[] = ['repelled', 'clean', 'par', 'damage'];
export const STAR_NAME: Record<StarId, string> = { repelled: 'Repelled', clean: 'Nothing stolen', par: 'Under par', damage: 'Damage report' };
export type PerkId = 'permit' | 'pay' | 'desk';
export const PERK_IDS: readonly PerkId[] = ['permit', 'pay', 'desk'];

/** The approved values (proposal §05) and the levers doc 44's guards may tune. */
export const STARS = {
  perParty: 3,
  /** Of 30 stars (ten parties); in a dungeon with fewer parties only the ones within its stars count. */
  /**
   * Doc 44 tuning: the proposal's 6 / 15 / 24 with its crates put the 8–12 h frontier win rate at 73.5% (8 fresh seeds;
   * 66.1% without Package A; band 55–70%). 9 / 18 / 27 with the lighter crates below: 69.6%.
   */
  reviews: [9, 18, 27] as const,
  /**
   * Reviews and star chests from this dungeon on (doc 44 tuning): in D1 and D2 a review's crate and Heart desk pulled the
   * D2 clear from 1.38 h to 1.13 h, under the 1.2 h pacing guard; from D3 the 3 h companies broke the board-bites probe
   * (smart forks +4.2 / +5.6 points, guard ≥ 6); from D4 (with Special Projects at the D4 clear) +6.9. Stars still show
   * and count everywhere.
   */
  rewardsFrom: 4,
  chests: [10, 20, 30] as const,
  reviewNames: ['Regional Office', 'Divisional HQ', 'Flagship'] as const,
  baseName: 'Branch Office',
  /** The crate each review sends, and each star chest's tier. */
  reviewCrates: ['supply', 'supply', 'supply'] as const satisfies readonly ChestId[],
  /** The proposal's supply / rare / legendary; the 30-star chest is rare (doc 44 tuning, with the thresholds above). */
  chestTiers: ['supply', 'rare', 'rare'] as const satisfies readonly ChestId[],
  /**
   * Souls in each star chest, in raid-souls-per-hero of that dungeon (a win at D6 pays about 3 a hero). Doc 44 tuning:
   * the proposal's 6 / 20 / 50 came to 78% of all raid souls over 40 h; 3 / 10 / 25 is about 40%.
   */
  chestSouls: [3, 10, 25] as const,
  /** Sims per gate for par: the threat read's own battles on scratch seeds, two a gate (the read at the doors uses four). */
  parSims: 2,
  /** Damage report: the crew took the party below this share of its HP. */
  damageShare: 0.5,
  /** Each perk can be chosen at most this many times per dungeon. */
  perkCap: 2,
  /** +10% supervisor pay a pick (gold and souls). */
  payPct: 10,
} as const;

export const PERK_TEXT: Record<PerkId, { title: string; line: string }> = {
  permit: { title: '+1 permit here', line: 'One more Remodel component in this dungeon without spending gold.' },
  pay: { title: `+${STARS.payPct}% supervisor pay here`, line: 'This dungeon\u2019s supervisor collects more gold and souls.' },
  desk: { title: '+1 desk in the Heart', line: 'The Dungeon Heart seats one more crew member.' },
};

/** One dungeon's page in the star book. Keys of `p` are party numbers (1-based). */
export interface DungeonStars {
  p: Record<string, StarId[]>;
  /** The perk chosen at each review so far, in order (its length is the reviews taken). */
  reviews?: PerkId[];
  /** Star chests opened so far (0–3). */
  chests?: number;
}
/** Optional save field `company.stars` (absent = no stars yet). Keys are Headquarters dungeon numbers. */
export interface StarBook { d: Record<string, DungeonStars> }

/** What the statement shows. Absent on a raid that can't earn stars (divisions, random replays, a Leave). */
export interface OutcomeStars {
  party: number;
  /** Stars this raid earned (in slot order), and the ones the party had not earned before. */
  earned: StarId[]; fresh: StarId[];
  /** The party's stars before and after (0–3), the dungeon's total before and after, and its maximum. */
  partyBefore: number; partyAfter: number; before: number; after: number; max: number;
  /** Par, and whether the read was needed (false: downed before the first boss room, or at the Heart: `par` is then that bound). */
  par: number; parRead?: boolean; downTurn: number | null;
  /** The party's HP left as a percent of its full HP, and the gold it stuffed into its loot sack. */
  hpLeftPct: number; sack: number;
}

declare module './raid' {
  interface RaidState {
    /** Package A 05: this raid replays party N of a cleared dungeon for its missing stars. */
    starParty?: number;
  }
  interface RaidOutcome {
    /** Package A 05: the stars this raid earned. Absent when it could earn none. */
    stars?: OutcomeStars;
  }
}
declare module './company' {
  interface CompanyState {
    /** Package A 05: the star book (optional; repaired by `repairStars`). */
    stars?: StarBook;
  }
}
declare module './dungeon' {
  interface DungeonState {
    /** Package A 05: review perks of this dungeon (mirrored from `company.stars`). Absent = none. */
    perks?: PerkId[];
  }
}

// ---------- thresholds ----------
/** Parties that count for stars in dungeon n (its full roster; a buyout's one-raid re-clear still keeps them). */
export const starParties = (n: number) => partiesToClear(n);
export const maxStars = (n: number) => STARS.perParty * starParties(n);
/**
 * The proposal's thresholds as they stand (of 30 stars). A dungeon with fewer than ten parties has fewer stars, so its
 * later reviews and chests are out of reach there (doc 44 tuning: scaling them down paid D1 and D2 a legendary chest
 * and pulled the D2 clear under the 1.2 h pacing guard).
 */
const reachable = (list: readonly number[], n: number) => (n < STARS.rewardsFrom ? [] : list.filter(t => t <= maxStars(n)));
export const reviewThresholds = (n: number) => reachable(STARS.reviews, n);
export const chestThresholds = (n: number) => reachable(STARS.chests, n);

// ---------- reading the book ----------
const hqTrack = (c: CompanyState): DungeonState[] => (activeDivision(c) === 'hq' ? c.dungeons : c.divisions?.hq ?? []);
export const pageOf = (c: Pick<CompanyState, 'stars'>, n: number): DungeonStars => c.stars?.d[String(n)] ?? { p: {} };
/**
 * VQ29-01: the deepest dungeon whose star page can be real: the deepest Headquarters dungeon, or the best clear across
 * runs plus one (the book is kept through an Investor Buyout, so pages for dungeons the new run has not reopened stay).
 */
export const starReach = (c: CompanyState) => Math.max(0, ...hqTrack(c).map(d => d.n), (c.milestones?.cleared ?? 0) + 1);
/** A party's stars: its distinct stars, at most three (Damage report stands in for a missing one). */
export const partyStars = (ids: readonly StarId[] | undefined) => Math.min(STARS.perParty, new Set(ids ?? []).size);
export const dungeonStars = (c: Pick<CompanyState, 'stars'>, n: number) => Object.values(pageOf(c, n).p).reduce((t, ids) => t + partyStars(ids), 0);
export const reviewsTaken = (c: Pick<CompanyState, 'stars'>, n: number) => pageOf(c, n).reviews?.length ?? 0;
export const reviewsReached = (c: Pick<CompanyState, 'stars'>, n: number) => reviewThresholds(n).filter(t => dungeonStars(c, n) >= t).length;
/** Reviews reached and not yet taken (each waits for its perk pick). */
export const reviewsDue = (c: Pick<CompanyState, 'stars'>, n: number) => Math.max(0, reviewsReached(c, n) - reviewsTaken(c, n));
export const chestsOpened = (c: Pick<CompanyState, 'stars'>, n: number) => pageOf(c, n).chests ?? 0;
export const chestsReady = (c: Pick<CompanyState, 'stars'>, n: number) => Math.max(0, chestThresholds(n).filter(t => dungeonStars(c, n) >= t).length - chestsOpened(c, n));
/** The office name for a dungeon's reviews taken (Branch Office → Flagship). */
export const rankName = (reviews: number) => (reviews <= 0 ? STARS.baseName : STARS.reviewNames[Math.min(STARS.reviewNames.length, reviews) - 1]!);
/** Something waits on the rank track: a review to take or a chest to open. */
export const starsWaiting = (c: CompanyState, n: number) => activeDivision(c) === 'hq' && (reviewsDue(c, n) > 0 || chestsReady(c, n) > 0);

// ---------- perks (read by capacity, supervisor pay and permits) ----------
export const perkCount = (d: Pick<DungeonState, 'perks'>, perk: PerkId) => (Array.isArray(d.perks) ? d.perks.filter(p => p === perk).length : 0);
/** Extra desks at a boss gate from reviews (the Heart only). */
export const perkDesks = (d: Pick<DungeonState, 'perks'>, gate: BossGate) => (gate === 'final' ? perkCount(d, 'desk') : 0);
/** The supervisor pay multiplier from reviews (1 = none). */
export const perkPayMult = (d: Pick<DungeonState, 'perks'>) => 1 + (STARS.payPct * perkCount(d, 'pay')) / 100;
/** Extra Remodel permits from reviews. */
export const perkPermits = (d: Pick<DungeonState, 'perks'>) => perkCount(d, 'permit');
/** Perks that can still be chosen at the next review of dungeon n. */
export const perkChoices = (c: Pick<CompanyState, 'stars'>, n: number): { id: PerkId; open: boolean }[] => {
  const taken = pageOf(c, n).reviews ?? [];
  return PERK_IDS.map(id => ({ id, open: taken.filter(p => p === id).length < STARS.perkCap }));
};

const withPage = (c: CompanyState, n: number, page: DungeonStars): CompanyState => ({ ...c, stars: { d: { ...(c.stars?.d ?? {}), [String(n)]: page } } });
/** Mirror the book's perks onto the Headquarters dungeons (so desks, pay and permits read them from the dungeon). */
export function syncPerks(c: CompanyState): CompanyState {
  const fix = (d: DungeonState): DungeonState => {
    const want = pageOf(c, d.n).reviews ?? [];
    const have = Array.isArray(d.perks) ? d.perks : [];
    if (want.length === have.length && want.every((p, i) => have[i] === p)) return d;
    const { perks: _drop, ...rest } = d;
    return want.length ? { ...rest, perks: [...want] } : rest;
  };
  if (activeDivision(c) === 'hq') {
    const dungeons = c.dungeons.map(fix);
    return dungeons.some((d, i) => d !== c.dungeons[i]) ? { ...c, dungeons } : c;
  }
  const hq = c.divisions?.hq;
  if (!hq) return c;
  const fixed = hq.map(fix);
  return fixed.some((d, i) => d !== hq[i]) ? { ...c, divisions: { ...c.divisions, hq: fixed } } : c;
}

// ---------- par ----------
/** The Heart's alarm turn (par is the turn before it unless the forecast gives the crew an earlier room). */
export const heartTurn = (d: DungeonState) => gatesFor(d)[2];
/**
 * Par from a gate read (the lead's rule: par comes from the forecast the game already computes, so it reads fairly):
 *  - the first boss room before the Heart that the read gives the crew (at least half its sims): par is its alarm turn;
 *  - otherwise (only the Heart, or no gate at all): par is the turn before the Heart's alarm, so the star asks the crew
 *    to finish them before they reach the Heart.
 * "Under par" is a win with the party down on or before that turn.
 */
export function parFromRead(d: DungeonState, read: { gate: BossGate; crewWins: number; sims: number; turn: number }[]): number {
  const favoured = (gate: BossGate) => { const g = read.find(x => x.gate === gate); return g && g.sims > 0 && g.crewWins / g.sims >= 0.5 ? g : null; };
  for (const gate of ['mini', 'mid'] as const) { const g = favoured(gate); if (g) return g.turn; }
  return heartTurn(d) - 1;
}
/**
 * The raid as it stood at the doors (turn 0): the same party at full strength, nothing walked, nothing fought. Hero
 * gear does not change a fight, and the party's stats already carry the directive, the Nemesis counter and the soft
 * first raids, so this is the party the intro's threat read rated.
 */
export function atTheDoors(r: RaidState): RaidState {
  return {
    ...r, pos: 0, turn: 0, laps: 0, gatesDone: 0, netted: false, stage: 'roll', battle: null, context: null, offer: null, build: null, memo: null,
    cardIds: [], cards: [], skills: {}, monsterHp: {}, fought: [], revivesLeft: 0, sack: 0, buffs: { attack: 0, defence: 0, speed: 0, luck: 0 }, fortify: {}, fork: null, winded: 0,
    heroes: r.heroes.map(h => ({ ...h, hp: h.maxHp, pending: [] })),
  };
}
/**
 * Par for a finished win: the threat read (threat.ts, scratch seeds, two sims a gate) of the party at the doors against
 * the crew as it stood before the raid paid its XP (`before`, finishRaid's own input). Only the rooms before the Heart
 * can move par, so the read stops at the first one the crew is given. Worked out only when it matters (a win that can
 * score), so starting, leaving or losing a raid costs no extra battles.
 */
export function parFor(before: CompanyState, r: RaidState): number {
  const d = dungeonOf(before, r.dungeon);
  const doors: CompanyState = { ...before, raid: atTheDoors(r) };
  const read: GateThreat[] = [];
  try { for (const gate of ['mini', 'mid'] as const) { const g = gateThreat(doors, gate, STARS.parSims); read.push(g); if (g.sims && g.crewWins / g.sims >= 0.5) break; } } catch { /* no read: the default par */ }
  return parFromRead(d, read);
}

// ---------- scoring ----------
/** Which party a finished raid scores for (null: none, e.g. a division raid, a random replay or a Leave). */
export function starPartyOf(c: CompanyState, r: RaidState, o: RaidOutcome): number | null {
  if (r.division || o.abandoned) return null;
  if (r.starParty) return r.starParty;
  if (r.replay) return null;
  if (isReclear(c, r.dungeon) && raidsToClear(c, r.dungeon) < starParties(r.dungeon)) return null; // a buyout's one-raid re-clear
  return r.raidNo >= 1 && r.raidNo <= starParties(r.dungeon) ? r.raidNo : null;
}
/** The stars one finished raid earned, in slot order. */
export function starsEarned(d: DungeonState, r: RaidState, o: RaidOutcome, par = heartTurn(d) - 1): StarId[] {
  const out: StarId[] = [];
  if (o.won) out.push('repelled');
  if ((r.sack ?? 0) <= 0 && !o.stolenGold && !o.stolenItem) out.push('clean');
  if (o.won && r.turn <= par) out.push('par');
  if (!o.won) {
    const max = r.heroes.reduce((t, h) => t + h.maxHp, 0), left = r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);
    if (max > 0 && left / max < STARS.damageShare) out.push('damage');
  }
  return out;
}
/** The seam (finishRaid, through outcomeHooks): score the raid into the book and onto its statement. `before` is finishRaid's input. */
export function afterRaidStars(c: CompanyState, r: RaidState, before: CompanyState = c): CompanyState {
  const o = c.lastOutcome;
  const party = o ? starPartyOf(c, r, o) : null;
  if (!o || party === null || activeDivision(c) !== 'hq') return syncPerks(c);
  const n = r.dungeon;
  const d = c.dungeons.find(x => x.n === n);
  if (!d) return c;
  const page = pageOf(c, n);
  const had = page.p[String(party)] ?? [];
  // Par only decides the star for a win downed between the first boss room and the Heart: before the first room the
  // star is earned whatever the read says (par is never earlier), and at the Heart it is missed (par is never later).
  const gates = gatesFor(d);
  const parRead = o.won && r.turn > gates[0] && r.turn < gates[2];
  const par = parRead ? parFor(before, r) : o.won && r.turn <= gates[0] ? gates[0] : heartTurn(d) - 1;
  const earned = starsEarned(d, r, o, par);
  const fresh = earned.filter(s => !had.includes(s));
  const merged = STAR_IDS.filter(s => had.includes(s) || earned.includes(s));
  const total0 = dungeonStars(c, n);
  const next = fresh.length ? withPage(c, n, { ...page, p: { ...page.p, [String(party)]: merged } }) : c;
  const stars: OutcomeStars = {
    party, earned, fresh, partyBefore: partyStars(had), partyAfter: partyStars(merged), before: total0, after: dungeonStars(next, n), max: maxStars(n),
    par, parRead, downTurn: o.won ? r.turn : null,
    hpLeftPct: Math.round(100 * r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0) / Math.max(1, r.heroes.reduce((t, h) => t + h.maxHp, 0))), sack: Math.max(0, Math.round(r.sack ?? 0)),
  };
  return syncPerks({ ...next, lastOutcome: { ...o, stars } });
}

// ---------- reviews and chests ----------
const fail = (message: string): never => { throw new Error(message); };
/** Take dungeon n's next performance review: its crate opens and `perk` is granted for good. */
export function acceptReview(c: CompanyState, n: number, perk: PerkId): { company: CompanyState; items: ItemInstance[]; crate: ChestId } {
  if (activeDivision(c) !== 'hq') fail('Reviews are filed at Headquarters.');
  if (n > starReach(c)) fail('No performance review is due here.'); // VQ29-01
  if (reviewsDue(c, n) <= 0) fail('No performance review is due here.');
  if (!perkChoices(c, n).find(p => p.id === perk)?.open) fail('That perk is already at its limit here.');
  const page = pageOf(c, n);
  const taken = page.reviews ?? [];
  const crate = STARS.reviewCrates[Math.min(STARS.reviewCrates.length - 1, taken.length)]!;
  const opened = openChest(c, crate, { free: true });
  return { company: syncPerks(withPage(opened.company, n, { ...page, reviews: [...taken, perk] })), items: opened.items, crate };
}
/** Souls in star chest `k` (0-based) of dungeon n. */
export const chestSoulsAt = (n: number, k: number) => finiteCap(Math.max(1, Math.round(STARS.chestSouls[k]! * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (n - 1)))); // VQ29-01: finite at any depth
/** Open dungeon n's next star chest (free, never expires). */
export function claimStarChest(c: CompanyState, n: number): { company: CompanyState; items: ItemInstance[]; tier: ChestId; souls: number } {
  if (activeDivision(c) !== 'hq') fail('Star chests are kept at Headquarters.');
  if (n > starReach(c)) fail('No star chest is ready here.'); // VQ29-01
  if (chestsReady(c, n) <= 0) fail('No star chest is ready here.');
  const page = pageOf(c, n);
  const k = page.chests ?? 0;
  const tier = STARS.chestTiers[k]!;
  const souls = chestSoulsAt(n, k);
  const opened = openChest(c, tier, { free: true });
  return { company: withPage({ ...opened.company, souls: finiteCap(opened.company.souls + souls) }, n, { ...page, chests: k + 1 }), items: opened.items, tier, souls };
}
/** The simulator's player (and a tidy helper): take every due review with `pick` and open every ready chest. */
export function settleStars(c: CompanyState, pick: (c: CompanyState, n: number) => PerkId = defaultPerk): CompanyState {
  if (activeDivision(c) !== 'hq') return c;
  let next = c;
  for (const d of c.dungeons) {
    for (let g = 0; g < 3 && reviewsDue(next, d.n) > 0; g++) next = acceptReview(next, d.n, pick(next, d.n)).company;
    for (let g = 0; g < 3 && chestsReady(next, d.n) > 0; g++) next = claimStarChest(next, d.n).company;
  }
  return next;
}
/** The default pick: the Heart desk, then supervisor pay, then a permit (the first still open). */
export const defaultPerk = (c: CompanyState, n: number): PerkId => (['desk', 'pay', 'permit'] as const).find(id => perkChoices(c, n).find(p => p.id === id)?.open) ?? 'permit';

// ---------- replaying a party for its missing stars ----------
/** Why party k of dungeon n can't be replayed for stars right now (null: it can). */
export function starReplayBlock(c: CompanyState, n: number, k: number): string | null {
  if (activeDivision(c) !== 'hq') return 'Replays are run from Headquarters.';
  if (c.raid) return 'Finish the raid in progress first.';
  const d = c.dungeons.find(x => x.n === n);
  if (!d || !d.cleared) return 'Clear the dungeon first.';
  if (k < 1 || k > starParties(n)) return 'There is no such party.';
  if (raidsToClear(c, n) < k) return 'This run re-clears the dungeon in one raid; its other parties come back on a full run.';
  if (isNemesisSlot(n, k, raidsToClear(c, n), false, true)) return 'The Nemesis keeps its own schedule.';
  if (partyStars(pageOf(c, n).p[String(k)]) >= STARS.perParty) return 'Every star is filed.';
  if (!stationedIn(d).some(uid => c.monsters.some(m => m.uid === uid)) && !tempCount(d, c)) return 'Post a crew here first.';
  return null;
}
/** Start a raid against party k of cleared dungeon n at its original strength (a replay: progress, crates and first-clear pay are unchanged). */
export function startStarReplay(c: CompanyState, n: number, k: number): CompanyState {
  const block = starReplayBlock(c, n, k); if (block) fail(block);
  const d = dungeonOf(c, n);
  const scratch: CompanyState = { ...c, dungeons: c.dungeons.map(x => (x.n === n ? { ...x, cleared: false, raidsWon: k - 1 } : x)) };
  const started = startRaid(scratch, n);
  return { ...started, dungeons: started.dungeons.map(x => (x.n === n ? d : x)), raid: { ...started.raid!, replay: true, starParty: k } };
}

// ---------- save repair ----------
/** Keep only well-formed pages: known stars per party, known perks (each within its cap), whole chest counts. */
export function repairStars(raw: unknown, maxN = Infinity): StarBook | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const pages = (raw as { d?: unknown }).d;
  if (!pages || typeof pages !== 'object' || Array.isArray(pages)) return undefined;
  const d: Record<string, DungeonStars> = {};
  for (const [key, value] of Object.entries(pages)) {
    const n = Number(key);
    if (!Number.isInteger(n) || n < 1 || n > maxN || !value || typeof value !== 'object') continue; // VQ29-01: no page past the deepest dungeon reached
    const v = value as { p?: unknown; reviews?: unknown; chests?: unknown };
    const p: Record<string, StarId[]> = {};
    if (v.p && typeof v.p === 'object' && !Array.isArray(v.p)) for (const [party, ids] of Object.entries(v.p)) {
      const k = Number(party);
      if (!Number.isInteger(k) || k < 1 || k > starParties(n) || !Array.isArray(ids)) continue;
      const kept = STAR_IDS.filter(s => ids.includes(s));
      if (kept.length) p[String(k)] = kept;
    }
    const page: DungeonStars = { p };
    const total = Object.values(p).reduce((t, ids) => t + partyStars(ids), 0);
    if (Array.isArray(v.reviews)) {
      const reviews: PerkId[] = [];
      for (const perk of v.reviews) if (PERK_IDS.includes(perk as PerkId) && reviews.filter(x => x === perk).length < STARS.perkCap && reviews.length < reviewThresholds(n).filter(t => total >= t).length) reviews.push(perk as PerkId);
      if (reviews.length) page.reviews = reviews;
    }
    if (typeof v.chests === 'number' && Number.isFinite(v.chests)) {
      const chests = Math.max(0, Math.min(chestThresholds(n).filter(t => total >= t).length, Math.floor(v.chests)));
      if (chests) page.chests = chests;
    }
    if (Object.keys(p).length || page.reviews || page.chests) d[String(n)] = page;
  }
  return Object.keys(d).length ? { d } : undefined;
}
