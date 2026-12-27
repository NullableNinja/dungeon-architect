/**
 * v0.8 WP-08: "Get Stronger", the card shown after a loss (and on the Auto-continue pause). It lists at most four
 * one-tap fixes the player can afford right now, computed from the company: idle monsters for empty desks, temps,
 * better gear, a merger, training, a Strategy Board node, a room upgrade, a hire, and an easier dungeon to replay.
 *
 * Every fix (except the replay) is scored by applying it to a copy of the company and measuring the posted crew of
 * the dungeon that was lost: a fix that does not make that crew stronger is not shown, so the card never lies.
 */
import type { CompanyState } from './company';
import { attributeCost, canPromote, rankCap } from './economy';
import { buyAttribute, hire, hirePrice, promote, tavernRarities } from './actions';
import { MAX_RANK } from './data';
import { reviewRaids } from './data05';
import { RAID, raidIncomePerHour, tempSalary } from './data05';
import { capacity, dungeonOf, emptyDesks, hireTemps, pendingIncome, postKey, postOf, postsOf, tempsAt, tileUpgradeCost, upgradeTile, type DungeonState, type Post } from './dungeon';
import { autoEquip } from './equip';
import { dismissOutcome, startRaid } from './raid';
import { nextRaidOdds, ODDS_CANDIDATES, oddsDeferrals, type RaidOdds } from './odds';
import { hireCostFor, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { fullAmount } from './format'; // v0.10-int
import { monsterRarity } from './recruit';
import { buildCrew, buildTemps } from './shift';
import { BRANCHES, BRANCH_IDS, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentBonus } from './talents';
import { BOSS_GATES, CORES, type CoreId, type Stats } from './types';
import { roomName } from './content07';
import { isEarned } from './unlocks';
import { scratchRaid } from './forecast';
import { THREAT_CUTS } from './threat';
import { seat } from './staffing';
import { lostDungeon } from './lostDungeon';
import { planBestTeam } from './boardStaff';

export type AdviceKind = 'staff' | 'temps' | 'equip' | 'merger' | 'train' | 'promote' | 'talent' | 'upgrade' | 'hire' | 'replay';
export interface Advice {
  kind: AdviceKind;
  title: string;
  detail: string;
  /** What the tap spends (null: free). */
  cost: { gold?: number; souls?: number } | null;
  /** Percent gain in the lost dungeon's posted crew power (0 for the replay). */
  gainPct: number;
  /** Do it. Returns the company unchanged if the fix no longer applies (the state moved on). */
  apply: (c: CompanyState) => CompanyState;
}
export const ADVICE_MAX = 4;
/** H1: the most training levels one fix bundles. */
export const TRAIN_STEPS = 10;
/** Gains below this (percent) are noise, not advice. */
export const ADVICE_MIN_GAIN = 0.5;

// ---------- crew power ----------
const unitPower = (s: Stats) => s.hp / 4 + Math.max(s.atk, s.mag) + (s.def + s.res) / 2 + s.spd;
const atPost = (d: ReturnType<typeof dungeonOf>, post: Post) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
/** Posted strength of dungeon n: every monster and temp at every post, at full HP, with room levels (as `fight` builds them). */
export function crewPower(c: CompanyState, n: number): number {
  const d = dungeonOf(c, n), t = talentBonus(c);
  return postsOf(d).reduce((sum, post, at) => {
    const mult = post.kind === 'room' ? 1 + (RAID.roomLevelBonusPct + t.roomLevelBonusPct) * ((d.tiles[post.tile]?.level ?? 1) - 1) / 100 : 1;
    const units = [...buildCrew(c, atPost(d, post), [], {}, mult), ...buildTemps(c, n, postKey(post), at, tempsAt(d, post, c), [], {}, mult)];
    return sum + units.reduce((s, u) => s + unitPower(u.stats), 0);
  }, 0);
}

// ---------- H1 (20261226-claude-h1-018, the lead's ruling): one loss fix for every screen ----------
export { lostDungeon } from './lostDungeon';
/** The best fix after a loss: Get Stronger's top row that is not "raid an easier dungeon". The statement's "biggest fix" and What-next's first row. */
export function lossFix(c: CompanyState, n = lostDungeon(c)): Advice | null {
  if (n === null || c.raid) return null;
  try { return getStronger(c, n, 1).find(a => a.kind !== 'replay') ?? null; } catch { return null; }
}

// ---------- H1 (20261226-claude-h1-009, the lead's ruling): the odds of the next raid ----------
export { nextRaidOdds, ODDS_SIMS, type RaidOdds } from './odds';
/** The odds band (Long odds 0 · Even odds 1 · Likely win 2), on the forecast's final-gate cut-offs. */
export const oddsBand = (win: number) => (win >= THREAT_CUTS.finalFavoured ? 2 : win >= THREAT_CUTS.finalEven ? 1 : 0);
/**
 * H1 (h1-010; h1-017, Q1-032): how far above the crew the next party stands, from the same scratch raids, as a band:
 * the share of the party's HP the crew takes before the raid is lost. Under 35% it is "well above your crew's strength",
 * up to 60% "about 2×", beyond that "just above". (A raw 1/worn ratio said "20×" for a raid one promotion then won.)
 * Null when the crew is not outmatched (it wins half the scratch raids or more) or no raid can start.
 */
export type StrengthGap = 'well above' | 'about 2×' | 'just above';
export function strengthGap(c: CompanyState, n: number): StrengthGap | null {
  const o = nextRaidOdds(c, n);
  if (!o || o.win >= THREAT_CUTS.finalEven) return null;
  return o.worn < 0.35 ? 'well above' : o.worn < 0.6 ? 'about 2×' : 'just above';
}
/** The Why's words for a gap: "well above your crew's strength", "about 2× your crew's strength". */
export const gapWords = (g: StrengthGap) => `${g} your crew's strength`;
/**
 * H1 (20261226-claude-h1-013, the lead's ruling): the honest line when no fix the player can afford lifts the odds
 * above Long: the nearest real path, priced. "Long odds with any fix you can afford. Train Might +5 (420 gold), or earn
 * it in about 6 min." Null unless the next raid reads Long odds and none of the listed fixes lifts the band.
 */
export interface StrengthNote { line: string; path: { title: string; gold: number; minutes: number } | null }
const noteCache = new WeakMap<CompanyState, Map<number, StrengthNote | null>>();
export function strengthNote(c: CompanyState, n: number): StrengthNote | null {
  const hit = noteCache.get(c)?.get(n); if (hit !== undefined) return hit;
  const deferred = oddsDeferrals();
  const note = noteFor(c, n);
  if (oddsDeferrals() !== deferred) return null; // h1-020: some odds are still being built; the note comes once they are in
  let byN = noteCache.get(c); if (!byN) noteCache.set(c, byN = new Map());
  byN.set(n, note);
  return note;
}
const trainMemo = new WeakMap<CompanyState, Map<string, ReturnType<typeof trainCompany>>>();
function noteFor(c: CompanyState, n: number): StrengthNote | null {
  if (c.raid) return null;
  const base = nextRaidOdds(c, n);
  if (!base || oddsBand(base.win) > 0) return null;
  const lifts = (x: CompanyState) => { const o = nextRaidOdds(x, n); return !!o && oddsBand(o.win) > 0; };
  for (const a of getStronger(c, n)) if (a.kind !== 'replay' && lifts(appliedOf(c, a))) return null;
  // Training, priced but not limited by the wallet: the fewest cheapest-first levels that lift the band. h1-020: each
  // trial company is kept per state, so a read built in idle time is found again on the next pass.
  let memo = trainMemo.get(c); if (!memo) trainMemo.set(c, memo = new Map());
  const rich = memo.get('rich')?.company ?? { ...c, gold: Number.MAX_SAFE_INTEGER };
  const trained = (k: number) => { const key = String(k); let r = memo!.get(key); if (!r) { const x = trainCompany(rich, k); memo!.set(key, r = { ...x, company: { ...x.company, gold: c.gold } }); } return r; };
  const all = trained(Infinity);
  if (all.levels > 0 && lifts(all.company)) {
    let lo = 1, hi = all.levels;
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (lifts(trained(mid).company)) hi = mid; else lo = mid + 1; }
    const t = trained(lo), raised = CORES.filter(k => t.company.attributes[k] > c.attributes[k]);
    const title = raised.length === 1 ? `Train ${raised[0]![0]!.toUpperCase()}${raised[0]!.slice(1)} +${lo}` : `Train your company +${lo} levels`;
    const short = Math.max(0, t.gold - c.gold), perMin = goldPerMinute(c, n);
    const minutes = short > 0 ? Math.max(1, Math.ceil(short / Math.max(1, perMin))) : 0;
    const line = short > 0 ? `Long odds with any fix you can afford. ${title} (${gold(t.gold)}), or earn it in about ${minutes} min.` : `Long odds as you stand. ${title} (${gold(t.gold)}) lifts them.`;
    return { line, path: { title, gold: t.gold, minutes } };
  }
  // Even full training at this rank is not enough: promotion, priced (the training to the cap, the minutes to earn it,
  // the review's wins still to come), or level the crew where it wins.
  if (c.rank < MAX_RANK) {
    const wins = Math.max(0, reviewRaids(c.rank) - c.counters.raidsWon);
    const short = Math.max(0, all.gold - c.gold), minutes = short > 0 ? Math.max(1, Math.ceil(short / Math.max(1, goldPerMinute(c, n)))) : 0;
    const train = all.levels > 0 ? `Train to the cap (${all.levels} levels, ${gold(all.gold)}${minutes ? `, about ${timeText(minutes)} of income` : ''})` : 'You are at the cap';
    const review = wins > 0 ? `, win ${wins} more raid${wins === 1 ? '' : 's'} for your review,` : '';
    const line = `Long odds even with every training level at Rank ${c.rank}. ${train}${review} and file for promotion: the next rank raises the crew's stats.`;
    return { line, path: all.levels > 0 ? { title: `Train to the cap and promote`, gold: all.gold, minutes } : null };
  }
  return { line: n > 1 ? `Long odds even fully trained. Raid Dungeon ${n - 1} to level the crew, then come back.` : 'Long odds even fully trained. Every raid trains the crew: keep raiding.', path: null };
}
/** "6 min", "2 h 10 min". */
const timeText = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);
/**
 * H1 (h1-014): gold per minute of play: the raid pot at dungeon n (`raidIncomePerHour`) plus every supervisor's pay for
 * an hour of play (Branch Offices included), read from `pendingIncome` on a scratch hour.
 */
export function goldPerMinute(c: CompanyState, n: number): number {
  const T = 1e12;
  const active = { ...c, lastActive: T };
  const passive = c.dungeons.reduce((t, d) => {
    if (!d.manager) return t;
    try { return t + pendingIncome(active, { ...d, lastClaim: T - 3_600_000, incomeDust: undefined, clockDebt: undefined } as DungeonState, T).gold; } catch { return t; }
  }, 0);
  return (raidIncomePerHour(n) + passive) / 60;
}
/** One number per read: the win share first, how hard the boss rooms hit as the tie-break. */
const oddsValue = (o: RaidOdds) => o.win + o.worn / 100;

const safe = (fn: (c: CompanyState) => CompanyState) => (c: CompanyState): CompanyState => { try { return fn(c); } catch { return c; } };
const gold = (g: number) => `${fullAmount(g)} gold`; // v0.10-int: abbreviated past 2^53
const name = (c: CompanyState, uid: string) => c.monsters.find(m => m.uid === uid)?.name ?? 'A monster';

/**
 * Idle monsters (no post anywhere), strongest first. Perf (change 20261225-claude-perf-001): each monster's power is
 * worked out once (the sort used to rebuild stats on every comparison) and the list is kept per company state (one
 * scoring asks three times). Same values, same stable sort, so the same order.
 */
const idleCache = new WeakMap<CompanyState, readonly string[]>();
function idle(c: CompanyState): string[] {
  const hit = idleCache.get(c); if (hit) return [...hit];
  const memo = new Map<string, number>();
  const power = (uid: string) => { let p = memo.get(uid); if (p === undefined) { const [u] = buildCrew(c, [uid], [], {}); p = u ? unitPower(u.stats) : 0; memo.set(uid, p); } return p; };
  const out = c.monsters.filter(m => !postOf(c, m.uid)).map(m => m.uid).sort((a, b) => power(b) - power(a));
  idleCache.set(c, out);
  return [...out];
}
/** Post idle monsters at dungeon n's free desks (Dungeon Heart first, every boss room covered first: `seat`); temps give their desks up. */
export function postIdle(c: CompanyState, n: number): CompanyState {
  return seat(c, n, idle(c));
}

/**
 * H1 (20261226-claude-h1-010): "Train your company": buy levels one at a time, always the cheapest attribute next (ties
 * in catalogue order), up to the rank cap, while the gold lasts. Returns the trained company, the levels and the gold.
 */
export function trainCompany(c: CompanyState, maxLevels = Infinity): { company: CompanyState; levels: number; gold: number; line: string } {
  let x = c, levels = 0;
  const cap = rankCap(c.rank);
  for (let guard = 0; guard < 500 && levels < maxLevels; guard++) {
    const next = CORES.filter(k => x.attributes[k] + 1 <= cap).map(k => ({ k, cost: attributeCost(x.attributes[k] + 1, x.rank) })).filter(o => o.cost <= x.gold)
      .sort((a, b) => a.cost - b.cost || CORES.indexOf(a.k) - CORES.indexOf(b.k))[0];
    if (!next) break;
    try { x = buyAttribute(x, next.k as CoreId); levels += 1; } catch { break; }
  }
  const raised = CORES.filter(k => x.attributes[k] > c.attributes[k]).map(k => `${k[0]!.toUpperCase()}${k.slice(1)} ${c.attributes[k]} → ${x.attributes[k]}`);
  return { company: x, levels, gold: c.gold - x.gold, line: raised.join(', ') };
}

/** `after`: the company once applied (scored against the lost dungeon); `extra`: power added on top of `after` (temps). */
type Candidate = Omit<Advice, 'gainPct'> & { after: CompanyState; extra?: number };
function candidates(c: CompanyState, n: number): Candidate[] {
  const out: Candidate[] = [];
  const d = dungeonOf(c, n);
  const push = (cand: Omit<Candidate, 'after'>) => { try { out.push({ ...cand, after: cand.apply(c) }); } catch { /* not possible right now */ } };

  // Empty desks: idle monsters first (free), then temps (free now, salary per raid).
  const idleNow = idle(c), free = postsOf(d).reduce((t, p) => t + Math.max(0, capacity(d, p, c) - atPost(d, p).length), 0);
  if (idleNow.length && free > 0) {
    const k = Math.min(idleNow.length, free);
    push({ kind: 'staff', title: `Post ${k} idle monster${k === 1 ? '' : 's'}`, detail: `${k === 1 ? name(c, idleNow[0]!) + ' is' : `${k} monsters are`} in the break room while desks sit empty.`, cost: null, apply: x => postIdle(x, n) });
  }
  // H1, Q1-014 (20261226-claude-h1-005): idle monsters stronger than this dungeon's weakest guards swap in (Best team,
  // the board's own one-tap plan), free: a full dungeon with a strong break room should not be told to train first.
  if (idleNow.length && !c.raid) {
    try {
      const plan = planBestTeam(c, n);
      if (!plan.reason && plan.moves > 0) push({ kind: 'staff', title: 'Best team: swap in stronger monsters', detail: `Idle monsters in the break room outclass some of this dungeon's guards (${plan.moves} change${plan.moves === 1 ? '' : 's'}).`, cost: null, apply: x => { const live = planBestTeam(x, n); return live.reason ? x : live.company; } });
    } catch { /* nothing to swap */ }
  }
  // Temps only for the desks idle monsters can't fill (a real monster is free for good; a temp draws a salary).
  // Scored on top of the staffing fix, so it never outranks posting the monsters you already pay nothing for.
  const staffed = idleNow.length && free > 0 ? postIdle(c, n) : c;
  const empty = emptyDesks(dungeonOf(staffed, n), staffed);
  if (empty > 0 && isEarned(c, 'temp_agency')) { // v0.8 review I-1: no temps before the Temp Agency opens
    try {
      const after = hireTemps(staffed, n), base = crewPower(c, n);
      const extra = base > 0 ? crewPower(after, n) - crewPower(staffed, n) : 0;
      // Express the temps' own contribution as a company state with the same gain over `c` (for uniform scoring).
      out.push({ kind: 'temps', title: `Call ${empty} temp${empty === 1 ? '' : 's'}`, detail: `Fills the ${empty} desk${empty === 1 ? '' : 's'} nobody else can. Salary ${gold(tempSalary(n))} per temp per raid.`, cost: null, apply: x => hireTemps(x, n), after: c, extra });
    } catch { /* every desk filled */ }
  }

  // Better gear sitting in the stockroom.
  if (!c.raid) {
    const eq = autoEquip(c);
    if (eq.changes.length) push({ kind: 'equip', title: `Equip ${eq.changes.length} upgrade${eq.changes.length === 1 ? '' : 's'}`, detail: 'Better gear is sitting unworn in the stockroom.', cost: null, apply: x => autoEquip(x).company });
  }

  // Merger: three of a kind become one of the next rarity (best posted monster at n with donors), once Mergers are open.
  const posted = postsOf(d).flatMap(p => atPost(d, p));
  for (const uid of isEarned(c, 'merging') ? posted.slice(0, 8) : []) { // v0.8 review I-1
    const m = c.monsters.find(x => x.uid === uid);
    if (!m || !promotionTarget(monsterRarity(m), c)) continue; // v1 E8: c = the caps
    const donors = promoteDonors(c, uid).filter(x => !posted.includes(x.uid)).slice(0, 2);
    const fee = promoteFee(c, monsterRarity(m));
    if (donors.length < 2 || fee > c.gold) continue;
    push({ kind: 'merger', title: 'Merger ready', detail: `${name(c, uid)} absorbs two ${monsterRarity(m)} coworkers and becomes ${promotionTarget(monsterRarity(m))}.`, cost: { gold: fee }, apply: x => promoteMonster(x, uid, donors.map(y => y.uid)) });
    break;
  }

  // Training: the core attribute that helps this crew most.
  const cores = CORES.filter(core => c.attributes[core] + 1 <= rankCap(c.rank) && attributeCost(c.attributes[core] + 1, c.rank) <= c.gold);
  for (const core of cores) push({ kind: 'train', title: `Train ${core[0]!.toUpperCase()}${core.slice(1)} Lv ${c.attributes[core]} → ${c.attributes[core] + 1}`, detail: 'Company-wide: every monster gets the bonus.', cost: { gold: attributeCost(c.attributes[core] + 1, c.rank) }, apply: x => buyAttribute(x, core as CoreId) });
  // H1 (20261226-claude-h1-009): a few levels at once (up to TRAIN_STEPS, as far as the gold goes), so a fix that needs
  // more than one level can be offered as one tap ("Train Might Lv 2 → 4").
  for (const core of cores) {
    let gold = c.gold, lv = c.attributes[core], spent = 0;
    while (lv - c.attributes[core] < TRAIN_STEPS && lv + 1 <= rankCap(c.rank) && attributeCost(lv + 1, c.rank) <= gold) { const k = attributeCost(lv + 1, c.rank); gold -= k; spent += k; lv += 1; }
    const k = lv - c.attributes[core];
    if (k < 2) continue;
    const name = `${core[0]!.toUpperCase()}${core.slice(1)}`;
    push({ kind: 'train', title: `Train ${name} Lv ${c.attributes[core]} → ${lv}`, detail: `${k} levels, company-wide: every monster gets the bonus.`, cost: { gold: spent }, apply: x => { let y = x; for (let i = 0; i < k; i++) y = buyAttribute(y, core as CoreId); return y; } });
  }

  // H1 (20261226-claude-h1-010, the lead's ruling): train the whole company in one tap, a level at a time on the
  // cheapest attribute, up to the rank cap, as far as the gold goes; and file for promotion when that (or nothing more)
  // is all that stands between the company and the next rank (+crew stats at every rank).
  const bundle = trainCompany(c);
  if (bundle.levels >= 2) push({ kind: 'train', title: `Train your company: ${bundle.levels} levels`, detail: `${bundle.line}. Company-wide: every monster gets the bonus.`, cost: { gold: bundle.gold }, apply: x => trainCompany(x).company });
  if (c.rank < MAX_RANK && c.counters.raidsWon >= reviewRaids(c.rank)) {
    const ready = canPromote(c.attributes, c.rank) ? c : canPromote(bundle.company.attributes, c.rank) ? bundle.company : null;
    if (ready) push({ kind: 'promote', title: ready === c ? `File for promotion: Rank ${c.rank + 1}` : `Train to the cap and file for promotion: Rank ${c.rank + 1}`, detail: 'A new rank raises every training cap and the crew\'s stats.', cost: ready === c ? null : { gold: bundle.gold }, apply: x => promote(canPromote(x.attributes, x.rank) ? x : trainCompany(x).company) });
  }

  // Strategy Board: unspent souls.
  // v0.8 review I-1: only once the Strategy Board is open (buying a node would grandfather it open).
  if (isEarned(c, 'strategy_board') && c.souls >= nextTalentCost(c)) for (const branch of BRANCH_IDS) {
    if ((c.talents[branch] ?? 0) >= NODES_PER_BRANCH) continue;
    const node = BRANCHES.find(b => b.id === branch)!.nodes[c.talents[branch] ?? 0];
    push({ kind: 'talent', title: `Strategy Board: ${node?.title ?? branch}`, detail: node?.text ?? '', cost: { souls: nextTalentCost(c) }, apply: x => buyTalent(x, branch) });
  }

  // Room upgrades in the lost dungeon (staffed rooms only: an empty room's level fights nobody).
  for (const p of postsOf(d)) {
    if (p.kind !== 'room' || !atPost(d, p).length && !tempsAt(d, p, c)) continue;
    const cost = tileUpgradeCost(c, n, p.tile);
    if (cost > c.gold) continue;
    const lv = d.tiles[p.tile]?.level ?? 1;
    push({ kind: 'upgrade', title: `Upgrade ${roomName(d, p.tile)}: Lv ${lv} → ${lv + 1}`, detail: `Everyone posted there fights ${RAID.roomLevelBonusPct}% harder.`, cost: { gold: cost }, apply: x => upgradeTile(x, n, p.tile) });
  }

  // Hire: the cheapest affordable candidate (a hire goes to an open desk).
  if (hirePrice(c) <= c.gold) {
    const rarities = tavernRarities(c);
    const prices = c.tavern.candidates.map((t, i) => hireCostFor(c, t, rarities[i]));
    const i = prices.indexOf(Math.min(...prices));
    if (i >= 0) push({ kind: 'hire', title: prices[i] === 0 ? 'Free hire waiting' : 'Hire a monster', detail: 'A new hire takes the first open desk.', cost: prices[i] ? { gold: prices[i]! } : null, apply: x => hire(x, i) });
  }
  return out;
}

/** The replay row: the most recent cleared, staffed dungeon below n (null when there is none). */
function replayRow(c: CompanyState, n: number): Advice | null {
  const easier = c.dungeons.filter(x => x.n < n && x.cleared).sort((a, b) => b.n - a.n)
    .find(x => Object.values(x.rooms).some(r => r.length) || Object.values(x.bosses).some(b => b.length) || postsOf(x).some(p => tempsAt(x, p, c) > 0));
  if (!easier) return null;
  return { kind: 'replay', title: `Replay Dungeon ${easier.n}`, detail: 'An easier party: wins pay gold and XP to come back stronger.', cost: null, gainPct: 0,
    apply: safe(x => startRaid(x.lastOutcome ? dismissOutcome(x) : x, easier.n)) };
}

/**
 * Up to `max` affordable fixes for dungeon `n` (default: the dungeon of the last outcome), strongest first, then the
 * replay of an easier dungeon if there is room. Deterministic for a given company.
 */
/**
 * Perf (C10, change 20261225-claude-perf-001): the scored fixes of one company state and dungeon. A loss statement asks
 * up to three times for the same state (its "Why" line, the Get Stronger card, the loss pause), and each scoring runs a
 * crew-power simulation per candidate (~270 ms at 4x CPU on the 3 h save). Companies are immutable, so the list is kept
 * per state object; callers only slice it.
 */
const scoredCache = new WeakMap<CompanyState, Map<number, readonly Advice[]>>();
const powerCache = new WeakMap<CompanyState, Map<number, Advice[]>>();
function scoredFixes(c: CompanyState, n: number): readonly Advice[] {
  let byN = scoredCache.get(c);
  const hit = byN?.get(n); if (hit) return hit;
  // h1-020: the power order is kept per state on its own, so while the odds are still being built in idle time a second
  // read (the statement reads advice from several places) costs nothing.
  let byPower = powerCache.get(c)?.get(n);
  if (!byPower) {
    const before = crewPower(c, n);
    const scored = candidates(c, n).map(({ after, extra = 0, ...cand }) => {
      const now = crewPower(after, n) + extra;
      const gainPct = before > 0 ? (now / before - 1) * 100 : now > 0 ? 100 : 0;
      return { ...cand, gainPct: Math.round(gainPct * 10) / 10, apply: safe(cand.apply) };
    }).filter(a => a.gainPct >= ADVICE_MIN_GAIN);
    // Strongest first; ties keep the free fix. Your own idle monsters go ahead of the rest (H1, Q1-014): free for good,
    // while temps draw a salary every raid and gold spent is gone.
    byPower = [...scored].sort((a, b) => b.gainPct - a.gainPct || (a.cost ? 1 : 0) - (b.cost ? 1 : 0));
    const s = byPower.findIndex(a => a.kind === 'staff');
    if (s > 0) byPower.unshift(...byPower.splice(s, 1));
    let m = powerCache.get(c); if (!m) powerCache.set(c, m = new Map());
    m.set(n, byPower);
  }
  // H1 (20261226-claude-h1-009, the lead's ruling): the fix is the action that improves the odds of the next raid most
  // per gold. Fixes that lift the odds band come first, then fixes that lift the odds at all, each by gain per gold;
  // the rest keep the power order. A fix that leaves the odds where they are never outranks one that moves them.
  // H1 (h1-014): no re-rank while the next raid already reads Likely win (the order matters little; it saves the reads).
  const deferred = oddsDeferrals(); // h1-020: a read still being built in idle time (browser) leaves this list uncached
  const read = c.raid ? null : nextRaidOdds(c, n);
  const base = read && oddsBand(read.win) < 2 ? read : null;
  const ranked = base ? byPower.map((a, i) => {
    if (i >= ODDS_CANDIDATES) return { a, i, tier: 0, perGold: 0 };
    const o = nextRaidOdds(appliedOf(c, a), n) ?? base;
    // H1 (h1-010, h1-014): a price under a quarter of the wallet counts as a quarter, so a full wallet buys the strongest
    // fix (a training round, the promotion) rather than the cheapest crumb; a tight wallet still weighs every coin.
    const lift = oddsValue(o) - oddsValue(base), price = Math.max((a.cost?.gold ?? 0) + (a.cost?.souls ?? 0) * 10, c.gold / 4);
    const tier = oddsBand(o.win) > oddsBand(base.win) ? 2 : lift > 1e-9 ? 1 : 0;
    return { a, i, tier, perGold: lift / (price + 1) };
  }).sort((x, y) => y.tier - x.tier || (x.tier ? y.perGold - x.perGold : 0) || x.i - y.i).map(x => x.a) : byPower;
  // One row per kind (the first of it in that order).
  const seenKind = new Set<AdviceKind>();
  const sorted = ranked.filter(a => !seenKind.has(a.kind) && seenKind.add(a.kind));
  // H1 (h1-017, Q1-033, the lead's ruling): with no lost raid waiting, a free fix that adds power (post idle, Best team,
  // equip, a free hire or level) comes before any paid one; the odds order holds inside each group.
  if (!(c.lastOutcome && !c.lastOutcome.won && !c.lastOutcome.abandoned)) {
    const free = sorted.filter(a => !a.cost && a.gainPct > 0), rest = sorted.filter(a => !(!a.cost && a.gainPct > 0));
    sorted.splice(0, sorted.length, ...free, ...rest);
  }
  if (oddsDeferrals() !== deferred) return sorted; // not final yet: read again once the odds are in (oddsVersion)
  if (!byN) scoredCache.set(c, byN = new Map());
  byN.set(n, sorted);
  return sorted;
}

/** h1-020: one applied company per fix and state, so its odds read (cached per company object) is built once. */
const appliedCache = new WeakMap<CompanyState, Map<string, CompanyState>>();
function appliedOf(c: CompanyState, a: Advice): CompanyState {
  const key = `${a.kind}:${a.title}`;
  let m = appliedCache.get(c); if (!m) appliedCache.set(c, m = new Map());
  let x = m.get(key); if (!x) m.set(key, x = safe(a.apply)(c));
  return x;
}

export function getStronger(c: CompanyState, n = c.lastOutcome?.dungeon ?? c.dungeons[c.dungeons.length - 1]!.n, max = ADVICE_MAX): Advice[] {
  const rows = scoredFixes(c, n).slice(0, max);
  const replay = rows.length < max ? replayRow(c, n) : null;
  if (replay) return [...rows, replay];
  if (rows.length) return rows;
  // Nothing to buy and nowhere easier to go: a loss still shows one fix (WP-08 acceptance). Raids train the crew.
  const d = dungeonOf(c, n), staffedHere = postsOf(d).some(p => atPost(d, p).length > 0 || tempsAt(d, p, c) > 0);
  return staffedHere ? [{ kind: 'replay', title: `Raid Dungeon ${n} again`, detail: 'Every raid trains the crew, win or lose, and each hero you down pays out.', cost: null, gainPct: 0,
    apply: safe(x => startRaid(x.lastOutcome ? dismissOutcome(x) : x, n)) }] : [];
}
