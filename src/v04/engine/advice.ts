/**
 * v0.8 WP-08: "Get Stronger", the card shown after a loss (and on the Auto-continue pause). It lists at most four
 * one-tap fixes the player can afford right now, computed from the company: idle monsters for empty desks, temps,
 * better gear, a merger, training, a Strategy Board node, a room upgrade, a hire, and an easier dungeon to replay.
 *
 * Every fix (except the replay) is scored by applying it to a copy of the company and measuring the posted crew of
 * the dungeon that was lost: a fix that does not make that crew stronger is not shown, so the card never lies.
 */
import type { CompanyState } from './company';
import { attributeCost, rankCap } from './economy';
import { buyAttribute, hire, hirePrice, tavernRarities } from './actions';
import { RAID, tempSalary } from './data05';
import { capacity, dungeonOf, emptyDesks, hireTemps, postKey, postOf, postsOf, tempsAt, tileUpgradeCost, upgradeTile, type Post } from './dungeon';
import { autoEquip } from './equip';
import { dismissOutcome, startRaid } from './raid';
import { hireCostFor, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { fullAmount } from './format'; // v0.10-int
import { monsterRarity } from './recruit';
import { buildCrew, buildTemps } from './shift';
import { BRANCHES, BRANCH_IDS, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentBonus } from './talents';
import { CORES, type CoreId, type Stats } from './types';
import { roomName } from './content07';
import { isEarned } from './unlocks';
import { seat } from './staffing';
import { planBestTeam } from './boardStaff';

export type AdviceKind = 'staff' | 'temps' | 'equip' | 'merger' | 'train' | 'talent' | 'upgrade' | 'hire' | 'replay';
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
function scoredFixes(c: CompanyState, n: number): readonly Advice[] {
  let byN = scoredCache.get(c);
  const hit = byN?.get(n); if (hit) return hit;
  const before = crewPower(c, n);
  const scored = candidates(c, n).map(({ after, extra = 0, ...cand }) => {
    const now = crewPower(after, n) + extra;
    const gainPct = before > 0 ? (now / before - 1) * 100 : now > 0 ? 100 : 0;
    return { ...cand, gainPct: Math.round(gainPct * 10) / 10, apply: safe(cand.apply) };
  }).filter(a => a.gainPct >= ADVICE_MIN_GAIN);
  // One row per kind (the best of it), strongest first; ties keep the free fix.
  const best = new Map<AdviceKind, Advice>();
  for (const a of scored) { const have = best.get(a.kind); if (!have || a.gainPct > have.gainPct) best.set(a.kind, a); }
  const sorted = [...best.values()].sort((a, b) => b.gainPct - a.gainPct || (a.cost ? 1 : 0) - (b.cost ? 1 : 0));
  // Your own idle monsters always go in first (H1, Q1-014: before temps, training and every paid fix): they are free for
  // good, while temps draw a salary every raid and gold spent is gone.
  const s = sorted.findIndex(a => a.kind === 'staff');
  if (s > 0) sorted.unshift(...sorted.splice(s, 1));
  if (!byN) scoredCache.set(c, byN = new Map());
  byN.set(n, sorted);
  return sorted;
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
