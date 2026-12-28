import { autoCareers } from './careerAuto'; // v1.0 automatic careers
import { buildingsOn, buildingsTable, finishBuildingUpgrades, seedBuildings } from './buildingsCore'; // H1 h1-035 (h1-040: the table loads lazily)
import { currencyMerged } from './currency'; // v1.0 E9: rank gear by its gold part with the merge on
import { RARITY_MULT, UNLOCKS } from './data';
import { CONTENT, gearDef } from './content';
import { attributeCost, canPromote, rankCap, soulCost } from './economy';
import { addXp, buySoulLevel, buyAttribute, exitVouchers, hire, hirePrice, levelItem, levelItemParts, promote, soulCap, tavernRarities } from './actions';
import { newCompany, type CompanyState } from './company';
import { capacity, claimIncome, dungeonOf, emptyDesks, hireManager, hireTemps, levelUpManager, postKey, postOf, postsOf, station, stationedIn, tempCount, totalLevels, upgradePrice, upgradeTile, type DungeonState, type Post } from './dungeon';
import { incomePerHour, managerCost, managerLevelCost } from './data05';
import { NODES_PER_BRANCH, buyTalent, nextTalentCost, talentBonus, type BranchId } from './talents';
import { claimObjective, ensureDaily, objectiveDone } from './daily';
import { autoMerge, salvageItem, salvageValue } from './forge';
import { chestPrice, openChest } from './treasury';
import { bestNudge } from './forkChoice'; // v0.9 WP-02
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from './raid';
import { monsterStats } from './stats';
import { CORES, SLOTS, type Rarity, type Slot, type SubId } from './types';
import { monsterRarity, rarityIndex } from './recruit';
import { CONTRACT, EXIT_INTERVIEW, TIER_UNLOCK_RANK } from './data07';
import { LEGENDARY_IDS, contractPool, hireContract, hireCostFor, lockedByRaid, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { autoRemodel } from './remodel'; // v0.9 WP-12
import { coverFirst } from './staffing'; // Q2: the sim seats crews as the game does (lead 2026-12-26)
import type { BattleResult } from './battle'; // v1.0 readiness #4
import { isEarned, type FeatureId } from './unlocks'; // v0.9 WP-12; v0.9.2 R-051 (the real schedule)
import { assignDirector, directorLevelCost, directorMaxLevel, findDirector, levelUpDirector, recommendDirector } from './directors'; // v0.10 R-078
import { claimPageReward, claimablePages } from './album'; // v0.10 R-078
import { boardTick, chooseDirective, openBlock, openEnvelope, type DirectiveId } from './boardMeeting'; // v1.0 R-061 (docs/50)
import { settleStars } from './stars'; // Package A 05
import { settleProjects, takeProjectSeconds } from './projects'; // Package A 07
import { levelAllPlan } from './branches'; // Package C §2.3: the branch spender
import { EMPIRE_RULES } from './branchRules';

/** Seconds of real play: a roll with its landing, a battle at 2×, and a pick or choice. */
export const SECONDS = { roll: 5, battle: 22, choice: 6 };
const CARD_PREFERENCE = ['revive_once', 'lifesteal', 'heal_after_wave', 'stat_pct', 'shield_start', 'double_strike_chance', 'execute_below', 'thorns', 'gold_pct', 'souls_pct'];
const SOUL_PRIORITY: SubId[] = ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'crit', 'critdmg', 'dodge', 'goldfind'];
/**
 * v1.0 E9: the simulated player's bones budget while the currency merge is on (the gold that came in as bones, less
 * the bones parts of Forge prices it paid). A sim-only property on the company object: engine updates spread it along,
 * and the simulator never saves. Absent = 0. Unused with the switch off.
 */
const SIM_BONES = '__simBones';
export const simBones = (c: CompanyState): number => ((c as unknown as Record<string, number>)[SIM_BONES] ?? 0);
const withSimBones = (c: CompanyState, n: number): CompanyState => ({ ...c, [SIM_BONES]: Math.max(0, n) } as CompanyState);

/**
 * The soul stat the simulated player tunes next: the lowest level in SOUL_PRIORITY order. v0.9.2 R-097 (REX-16): capped
 * stats (crit, dodge) are skipped, as the UI disables them; buying one threw "That stat is already at its cap." after
 * about 40 h with the smart options.
 */
export function soulPick(c: CompanyState): SubId | undefined {
  return SOUL_PRIORITY.filter(sub => { const cap = soulCap(sub); return cap === null || c.soulLevels[sub] < cap; })
    .sort((a, b) => c.soulLevels[a] - c.soulLevels[b])[0];
}
const attempt = <T,>(fn: () => T): T | null => { try { return fn(); } catch { return null; } };
/** v0.7 Strategy Board climb order for the policy player: the branch with the fewest nodes, ties in this order. */
const TALENT_ORDER: BranchId[] = ['finance', 'hr', 'operations', 'rnd'];
const power = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); if (!m) return 0; const s = monsterStats(c, m); return s.hp * 0.25 + s.atk + s.mag + s.def + s.res; };
/** Strongest first (power computed once per monster; same order as sorting on power directly). */
const byPower = (c: CompanyState, uids: string[]) => {
  // Q2 perf (full crews): one uid → monster map instead of a `find` per uid (the first match wins, as `find` does).
  const byUid = new Map<string, CompanyState['monsters'][number]>();
  for (const m of c.monsters) if (!byUid.has(m.uid)) byUid.set(m.uid, m);
  const pw = (uid: string) => { const m = byUid.get(uid); if (!m) return 0; const s = monsterStats(c, m); return s.hp * 0.25 + s.atk + s.mag + s.def + s.res; };
  const p = new Map(uids.map(u => [u, pw(u)]));
  return uids.sort((a, b) => p.get(b)! - p.get(a)!);
};

/**
 * How the policy player staffs dungeons. 'roaming' (v0.5 default): the best monsters follow the dungeon being raided
 * and old dungeons keep whoever is left. 'sticky' (how Tommy plays): a monster stays in the dungeon it was first
 * posted to, so each new dungeon is staffed only by new hires (and temps). 'dedicated': every open dungeon keeps a
 * full crew, so hires must fill every dungeon's desks, but the best monsters still defend the dungeon being raided.
 */
export type CrewPolicy = 'roaming' | 'sticky' | 'dedicated';
/**
 * Simulator switches. v0.7 (design §10): buy Strategy Board nodes, claim the Daily Briefing (4 h of play = 1 day).
 * Economy audit (docs/26_ECONOMY_AUDIT.md): crew policy, Temp Agency use, a starting company and an early stop.
 * Every field is optional; whatever is left out comes from `SIM_DEFAULTS`.
 */
export interface SimOptions {
  talents?: boolean; dailies?: boolean;
  crew?: CrewPolicy;
  /** Temp Agency: before each raid, fill the raided dungeon's empty desks with temps (or only its boss desks). */
  temps?: boolean | 'bosses';
  /** Start from this company instead of a new one (buyout modelling), and stop once this dungeon is cleared. */
  start?: CompanyState; stopAtClear?: number;
  /** v0.8 WP-01: how forks are played. 'random' (default) is `turn % options`; 'smart' previews where each corridor lands. */
  forks?: ForkPolicy;
  /** v0.9 WP-02: how Red Tape is spent. 'off' (default) never nudges; 'smart' nudges by `bestNudge` (Auto-path's rule). */
  nudges?: NudgePolicy;
  /** Recruiting-economy study (docs/36_RECRUITING_ECONOMY.md): optional policy hooks; absent = the shipped policy player. */
  policy?: SimPolicy;
  /**
   * v0.9 WP-12 designing player: before each raid, remodel the dungeon (`autoRemodel`: permits into traps, then the
   * Synergy Suite swaps). true = once Remodel is unlocked (after Dungeon 4); 'always' = from the first raid (probe).
   */
  remodel?: boolean | 'always';
  /**
   * v0.10 R-078 (MARCUS-17): play the rollout (docs/35) the way the UI does. A department is used only once `isEarned`
   * opens it: the Strategy Board, careers, Hiring Contracts, the Forge, the Treasury; Case Files pages are claimed once
   * Case Files opens. Off (the default) keeps the v0.5 policy player, which uses everything from minute one.
   */
  rollout?: boolean;
  /** v0.10 R-078: seat the recommended Director in the dungeon being raided (once the Board opens) and level it with souls. */
  directors?: boolean;
  /**
   * v1.0 R-061 (docs/50): open Board Meeting envelopes as they arrive (on the driver's clock) and adopt a directive.
   * 'first' takes the first one offered; 'greedy' the first of `GREEDY_DIRECTIVES` on offer; a directive id that one
   * when offered (else the first). Absent: envelopes pile up unopened, as for a player who ignores them.
   */
  envelopes?: 'first' | 'greedy' | DirectiveId;
  /**
   * Package C (docs/proposals/pkg-C §2.3): the branch spender. Instead of the stock supervisor rule (levels that pay
   * back within 2 h), "Level all, best value first" with a 1 h payback window from the wallet, then up to 40% of the
   * wallet on anything that pays back within 8 h (`engine/branches.ts` `levelAllPlan`: hires, levels and promotions).
   */
  branchSpender?: boolean;
}
/** v1.0 R-061: the 'greedy' envelope player's order (pay first, then the easy ones). */
export const GREEDY_DIRECTIVES: readonly DirectiveId[] = ['overtime', 'hostile_audit', 'training_seminar', 'soul_audit', 'safety_inspection', 'paperwork_amnesty', 'lean_quarter'];
/** v1.0 R-061: the simulated player at the HQ desk: open an envelope when one waits and no directive is in force. */
export function boardMeetingStep(c: CompanyState, now: number, policy: SimOptions['envelopes']): CompanyState {
  if (!policy) return c;
  c = boardTick(c, now);
  if (!c.boardMeeting || openBlock(c, now)) return c;
  if (!c.boardMeeting.offer) c = openEnvelope(c, now);
  const offer = c.boardMeeting!.offer!;
  const want = policy === 'first' ? offer[0] : policy === 'greedy' ? GREEDY_DIRECTIVES.find(id => offer.includes(id)) : offer.includes(policy) ? policy : offer[0];
  return chooseDirective(c, Math.max(0, offer.indexOf(want!)));
}
/** H1 h1-035 (docs/92): the simulated player finishes due expansions and starts the cheapest one ready (switch on only). */
export function buildingStep(c: CompanyState, now: number, book: Book = () => {}): CompanyState {
  const bt = buildingsTable();
  if (!buildingsOn() || !c.buildings || !bt) return c;
  c = finishBuildingUpgrades(c, now);
  const grow = bt.best(c, now);
  if (!grow) return c;
  const next = bt.start(c, grow.id, now);
  book('build', c.gold - next.gold);
  return next;
}
/** v0.10 R-078: the realistic player the balance pass is measured on (docs/44): the rollout respected, Directors seated. */
export const REAL_PLAYER: Readonly<SimOptions> = { rollout: true, directors: true };
/** Context handed to `SimPolicy` hooks: the dungeon about to be raided, seconds of play so far and the gold book. */
export interface PolicyContext { n: number; seconds: number; book: Book }
/**
 * Prototype hooks for recruiting options (docs/36). Each is optional and none changes engine rules: prices are settled
 * around the engine's own `hire`, and anything else is a CompanyState → CompanyState step the study harness supplies.
 */
export interface SimPolicy {
  /** Runs at the start of `spend`, after supervisors (free recruits, merge-focused buying, bulk recruits). */
  beforeSpend?: (c: CompanyState, ctx: PolicyContext) => CompanyState;
  /** Gold the policy player pays for tavern candidate `index` instead of `hireCostFor` (discount prototypes). */
  hirePrice?: (c: CompanyState, index: number) => number;
  /**
   * v1.0 Q2 (S3's recruit tiers, at the lead's request): replaces the hire itself (price, level, souls, or a free trial)
   * for the candidate the player picked. Absent = `hireAt`, the shipped policy.
   */
  hire?: (c: CompanyState, index: number) => CompanyState;
  /** Replaces `mergeDuplicates` at the end of `spend` (its gold is booked as 'merge'). */
  merge?: (c: CompanyState, ctx: PolicyContext) => CompanyState;
  /** Runs after every raid (defections, vouchers). */
  afterRaid?: (c: CompanyState, ctx: PolicyContext & { won: boolean }) => CompanyState;
  /** Sees every booked amount with its time (finer windows than `perHour`). */
  onBook?: (kind: GoldIn | GoldOut, amount: number, seconds: number) => void;
}
/** v0.8 WP-01 fork policies (the designer's probe: a landing-aware player against the v0.5 `turn % length` player). */
export type ForkPolicy = 'random' | 'smart';
/** v0.9 WP-02 Red Tape policies: 'off' keeps every roll (the shipped policy player), 'smart' bends rolls toward your tiles. */
export type NudgePolicy = 'off' | 'smart';
/** v0.8 WP-01: what a landing is worth to the dungeon (design team B's probe scores; burnt fires and empty rooms are 0). */
const LANDING_SCORE: Partial<Record<string, number>> = { trap: 3, minion_room: 2, build: 1, card_shrine: 1, vault: -1, shrine: -2, campfire: -3, furnace: 2, records: 1 }; // v0.9 Remodel: special rooms
/** v0.8 WP-01: the landing-aware fork choice: preview each corridor's landing and take the best-scoring one. */
export function smartFork(c: CompanyState): number {
  const r = c.raid!, d = dungeonOf(c, r.dungeon);
  let best = r.fork!.options[0]!, bestScore = -Infinity;
  for (const option of r.fork!.options) {
    const pos = attempt(() => choosePath(c, option))?.raid?.pos ?? r.pos;
    const tile = d.tiles[pos];
    const spent = (tile?.kind === 'campfire' && r.burnt?.includes(pos)) || (tile?.kind === 'card_shrine' && r.dealt?.includes(pos)) /* v0.10 R-064 */ || (tile?.kind === 'minion_room' && !(d.rooms[String(pos)] ?? []).some(uid => (r.monsterHp[uid] ?? 1) > 0));
    const score = spent ? 0 : LANDING_SCORE[tile?.kind ?? ''] ?? 0;
    if (score > bestScore) { bestScore = score; best = option; }
  }
  return best;
}
// end v0.8 WP-01
type ResolvedOptions = Required<Pick<SimOptions, 'talents' | 'dailies' | 'crew' | 'temps'>> & SimOptions;
export const SIM_DEFAULTS: Readonly<ResolvedOptions> = { talents: true, dailies: true, crew: 'roaming', temps: false };
/** SIM_DEFAULTS merged with the caller's options (HEAD-style `{ talents, dailies }` or audit-style `{ crew, temps, start }`). */
export const simOptions = (options: SimOptions = {}): ResolvedOptions =>
  ({ ...SIM_DEFAULTS, ...Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)) } as ResolvedOptions);
/** Where gold came from and went, per hour of play (economy audit, docs/26_ECONOMY_AUDIT.md). */
export const GOLD_IN = ['pot', 'consolation', 'tickets', 'memos', 'supervisor', 'sales', 'daily'] as const;
export const GOLD_OUT = ['theft', 'salary', 'hire', 'merge', 'build', 'forge', 'training', 'supervisors'] as const;
export type GoldIn = typeof GOLD_IN[number];
export type GoldOut = typeof GOLD_OUT[number];
export type Book = (kind: GoldIn | GoldOut, amount: number) => void;
/** Every desk of a dungeon, Strategy Board HR slots included. */
const deskTotal = (c: CompanyState, d: DungeonState) => postsOf(d).reduce((t, post) => t + capacity(d, post, c), 0);
/**
 * Q2 perf (full crews): every desk in every dungeon. `capacity` reads only the dungeon, the rank and the talent bonus's
 * room/boss slots, so the sum is cached per dungeons array under exactly those inputs (the buy loop re-reads it per hire).
 */
const ALL_DESKS = new WeakMap<readonly DungeonState[], Map<string, number>>();
const allDesks = (c: CompanyState) => {
  const tb = talentBonus(c), key = `${c.rank}|${tb.roomSlots}|${tb.bossSlots}`;
  let m = ALL_DESKS.get(c.dungeons);
  if (!m) { m = new Map(); ALL_DESKS.set(c.dungeons, m); }
  let v = m.get(key);
  if (v === undefined) { v = c.dungeons.reduce((t, x) => t + deskTotal(c, x), 0); m.set(key, v); }
  return v;
};
/** Desks without a real monster in the dungeons this policy staffs (temps don't count). */
export function unstaffedDesks(c: CompanyState, n: number, crew: CrewPolicy): number {
  const ds = crew === 'dedicated' ? c.dungeons : crew === 'sticky' ? [c.dungeons.at(-1)!] : [dungeonOf(c, n)];
  return ds.reduce((t, d) => t + deskTotal(c, d) - stationedIn(d).length, 0);
}

/** Strongest monsters guard the Dungeon Heart, then the mid- and mini-boss, then rooms. */
export function arrange(c: CompanyState, n: number, crew: CrewPolicy = 'roaming'): CompanyState {
  if (crew === 'dedicated') return arrangeDedicated(c, n);
  if (crew === 'sticky') return arrangeSticky(c, n);
  const d = dungeonOf(c, n);
  // The best monsters defend the dungeon being raided; managed dungeons keep earning with whoever is left.
  const free = byPower(c, c.monsters.map(m => m.uid));
  const posts: Post[] = [{ kind: 'boss', gate: 'final' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'mini' },
    ...Object.keys(d.rooms).map(k => ({ kind: 'room' as const, tile: Number(k) }))];
  const desks = posts.reduce((t, post) => t + capacity(d, post, c), 0);
  return seatPosts(c, n, posts, free.slice(0, desks));
}

/**
 * Q2 (lead ruling 2026-12-26, H1's finding): the simulated player seats a crew the way the real game does. When the
 * crew is too small for every desk, each unguarded boss room gets one first (staffing.ts `coverFirst`, the rule
 * Staff all, Auto-continue's prep, Relocate and hires follow); the rest go in priority order, strongest first. With
 * enough monsters for every desk this is exactly the old stacking (Heart first). `posts` is the priority order.
 */
function seatPosts(c: CompanyState, n: number, posts: readonly Post[], uids: readonly string[]): CompanyState {
  const d = dungeonOf(c, n);
  const empty: DungeonState = { ...d, bosses: { final: [], mid: [], mini: [] }, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])) };
  const desks = posts.flatMap(post => Array.from({ length: capacity(d, post, c) }, () => ({ post })));
  const chosen = coverFirst(c, empty, desks, uids.length);
  const by = new Map<string, string[]>();
  chosen.forEach((x, i) => { const k = postKey(x.post); by.set(k, [...(by.get(k) ?? []), uids[i]!]); });
  // Q2 perf (full crews re-seat every dungeon each raid): a post already holding exactly its assignment (same order, temps
  // still fitting) is left alone, which is what `station` would produce for it. Assignments are disjoint, so no other
  // post's station can need anyone from it.
  const cur = dungeonOf(c, n);
  for (const post of posts) {
    const want = by.get(postKey(post)) ?? [];
    const have = post.kind === 'boss' ? cur.bosses[post.gate] : cur.rooms[String(post.tile)];
    const temps = cur.temps?.[postKey(post)] ?? 0;
    if (have && have.length === want.length && have.every((u, i) => u === want[i]) && temps <= capacity(cur, post, c) - want.length) continue;
    c = station(c, n, post, want);
  }
  return c;
}

/** Dedicated crews: the raided dungeon gets the strongest monsters, then every other dungeon (newest first) is filled. */
function arrangeDedicated(c: CompanyState, n: number): CompanyState {
  const order = [n, ...c.dungeons.map(d => d.n).filter(x => x !== n).reverse()];
  const free = byPower(c, c.monsters.map(m => m.uid));
  let i = 0;
  for (const x of order) {
    const posts = postsOf(dungeonOf(c, x)), desks = posts.reduce((t, post) => t + capacity(dungeonOf(c, x), post, c), 0);
    const take = free.slice(i, i + desks);
    i += take.length;
    c = seatPosts(c, x, posts, take);
  }
  return c;
}

/** Sticky crews: only dungeon n's own monsters and the break room are reshuffled (strongest to the boss rooms). */
function arrangeSticky(c: CompanyState, n: number): CompanyState {
  const free = byPower(c, c.monsters.map(m => m.uid).filter(uid => { const at = postOf(c, uid); return !at || at.n === n; }));
  const posts = postsOf(dungeonOf(c, n)), desks = posts.reduce((t, post) => t + capacity(dungeonOf(c, n), post, c), 0);
  return seatPosts(c, n, posts, free.slice(0, desks));
}
/** True when dungeon n has someone (a monster or a temp) to defend it. */
export const canRaid = (c: CompanyState, n: number) => stationedIn(dungeonOf(c, n)).length > 0 || tempCount(dungeonOf(c, n), c) > 0;

/**
 * v1.0 readiness #10: the designing player's remodel step. autoRemodel now keeps the old board when its plan scores
 * worse (scratch raids), so a refused plan is not re-scored on every raid: it is tried again only once the board, the
 * permits or a 20-raid window change. `memo` belongs to one simulated run (deterministic).
 */
export function designerRemodel(memo: Map<number, string>, c: CompanyState, n: number, now: number): CompanyState {
  const d = dungeonOf(c, n);
  const key = `${JSON.stringify(d.tiles)}|${JSON.stringify(d.franchise ?? null)}|${Math.floor(c.counters.raids / 20)}`;
  if (memo.get(n) === key) return c;
  const out = autoRemodel(c, n, now);
  if (out === c) memo.set(n, key); else memo.delete(n);
  return out;
}
/** A sensible-but-simple player's spending between raids. */
export function spend(c: CompanyState, n: number, now: number, options: SimOptions = SIM_DEFAULTS, book: Book = () => {}): CompanyState {
  // Q2 perf (full crews): a Forge price is a pure function of (level, rarity) while this spend runs (tuning can't change
  // mid-call), and the buy loop below re-reads every worn item's price after each purchase.
  const partsMemo = new Map<string, { gold: number; bones: number }>();
  const partsOf = (item: { level: number; rarity: Rarity }) => { const k = `${item.level}|${item.rarity}`; let v = partsMemo.get(k); if (!v) { v = levelItemParts(item); partsMemo.set(k, v); } return v; };
  const opts = simOptions(options);
  const crew = opts.crew;
  const track = (kind: GoldOut, next: CompanyState): CompanyState => { book(kind, c.gold - next.gold); return next; };
  const policy = opts.policy;
  const ctx: PolicyContext = { n, seconds: now / 1000, book };
  const open = (id: FeatureId) => !opts.rollout || isEarned(c, id); // v0.10 R-078
  c = boardMeetingStep(c, now, opts.envelopes); // v1.0 R-061
  c = buildingStep(c, now, book); // H1 h1-035 docs/92: identity with `buildingLevels` off
  c = settleStars(c); // Package A 05: take every due performance review (the default perk pick) and open ready star chests
  c = settleProjects(c, now); // Package A 07: spend every Special Projects ticket on a whole run
  const branchPlayer = opts.branchSpender || EMPIRE_RULES.branches; // under the branch rules every simulated player levels branches this way
  if (branchPlayer) c = branchSpend(c, now, book); // Package C §2.3
  else for (const d of c.dungeons) if (d.cleared && !d.manager && c.gold >= managerCost(d.n) * 1.5) c = track('supervisors', hireManager(c, d.n, now));
  // Supervisor levels that pay for themselves within ~2 hours of that dungeon's income.
  if (!branchPlayer) for (const x of c.dungeons) for (let guard = 0; guard < 100; guard++) {
    const m = dungeonOf(c, x.n);
    if (!m.manager) break;
    const staff = stationedIn(m).length, tiles = m.tiles.filter(t => t.kind === 'minion_room' || t.kind === 'trap').length;
    const cost = managerLevelCost(m.n, m.manager.level);
    if (cost > 2 * incomePerHour(m.n, totalLevels(m), staff, tiles, m.manager.level) || c.gold < cost) break;
    c = track('supervisors', levelUpManager(c, m.n));
  }
  if (policy?.beforeSpend) c = policy.beforeSpend(c, ctx);
  const d = () => dungeonOf(c, n);
  for (let guard = 0; guard < 5000; guard++) {
    if (canPromote(c.attributes, c.rank)) { const up = attempt(() => promote(c)); if (up) { c = up; continue; } }
    const managed = c.dungeons.filter(x => x.manager).reduce((t, x) => t + stationedIn(x).length, 0);
    const newest = c.dungeons.at(-1)!;
    // Audit fix: count every desk (a built-up room has two; HR talents add more); v0.5 counted one per minion room and under-hired.
    const wanted = crew === 'dedicated' ? c.monsters.length < allDesks(c)
      : crew === 'sticky' ? deskTotal(c, newest) > stationedIn(newest).length + c.monsters.filter(m => !postOf(c, m.uid)).length
      : c.monsters.length < deskTotal(c, d()) + managed;
    // v0.8 recruiting D2: an Exit Interview voucher pays for the hire when a desk wants filling, or when the voucher
    // stack is full (a fourth would be lost). The voucher goes on the highest-tier, then dearest, candidate.
    if ((wanted || exitVouchers(c) >= EXIT_INTERVIEW.cap) && exitVouchers(c) > 0) {
      const pick = voucherCandidate(c);
      if (pick !== null) { const hired = attempt(() => hire(c, pick, { voucher: true })); if (hired) { c = hired; continue; } }
    }
    // v0.7 roster: hire the highest-tier candidate whose tiered price (hireCostFor) fits the budget.
    if (wanted) {
      const pick = bestCandidate(c, policy?.hirePrice);
      if (pick !== null) { const hired = attempt(() => (policy?.hire ? policy.hire(c, pick) : hireAt(c, pick, policy?.hirePrice?.(c, pick)))); if (hired) { c = track('hire', hired); continue; } }
    }
    const core = [...CORES].filter(k => c.attributes[k] < rankCap(c.rank)).sort((a, b) => c.attributes[a] - c.attributes[b])[0];
    const coreCost = core ? attributeCost(c.attributes[core] + 1, c.rank) : Infinity;
    // `cost` ranks the pick and `pay` is the gold it takes. v1.0 E9 (Q2, 2026-12-26): with the currency merge on, the
    // simulated player keeps playing the shipped policy. The bones part of a Forge price is funded from a sim-only
    // budget of the gold that came in as bones (`simBones`), and the pick is ranked by its gold part as before. Off,
    // `pay` is the gold part and the budget is `c.bones`: the shipped policy.
    let gearPick: { uid: string; cost: number; pay: number; bones: number } | null = null;
    const merged = currencyMerged();
    const boneBudget = merged ? simBones(c) : c.bones;
    const inv = c.rank >= UNLOCKS.blacksmith && open('forge') ? new Map(c.inventory.map(i => [i.uid, i])) : null;
    if (inv) for (const m of c.monsters) for (const slot of SLOTS) {
      const item = m.gear[slot] && inv.get(m.gear[slot]!);
      if (item && item.level < 100) {
        const parts = partsOf(item);
        if (parts.bones <= boneBudget && (!gearPick || parts.gold < gearPick.cost)) gearPick = { uid: item.uid, cost: parts.gold, pay: merged ? parts.gold + parts.bones : parts.gold, bones: parts.bones };
      }
    }
    const tiles = d().tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === 'minion_room' || t.kind === 'trap');
    const tilePick = tiles.map(({ i }) => ({ i, cost: upgradePrice(c, n, i) })).sort((a, b) => a.cost - b.cost)[0];
    // Training toward the next promotion comes first; rooms, traps and gear get cheap leftovers.
    const choices = [
      core ? { kind: 'core', cost: coreCost } : null,
      gearPick ? { kind: 'gear', cost: gearPick.cost * (core ? 4 : 1.5) } : null,
      tilePick ? { kind: 'tile', cost: tilePick.cost * (core ? 5 : 2) } : null,
    ].filter((o): o is { kind: string; cost: number } => !!o).sort((a, b) => a.cost - b.cost);
    const best = choices.find(o => c.gold >= (o.kind === 'gear' ? gearPick!.pay : o.kind === 'tile' ? tilePick!.cost : o.cost));
    if (best?.kind === 'core') { c = track('training', buyAttribute(c, core!)); continue; }
    if (best?.kind === 'gear') { c = track('forge', levelItem(c, gearPick!.uid)); if (merged) c = withSimBones(c, simBones(c) - gearPick!.bones); continue; }
    if (best?.kind === 'tile') { c = track('build', upgradeTile(c, n, tilePick!.i)); continue; }
    const sub = soulPick(c);
    const soulPrice = sub && c.rank >= UNLOCKS.soulTuning ? soulCost(c.soulLevels[sub] + 1) : Infinity;
    // v0.7: a Strategy Board node when it costs no more than three soul-tuning levels would.
    const branch = TALENT_ORDER.filter(b => c.talents[b] < NODES_PER_BRANCH).sort((a, b) => c.talents[a] - c.talents[b])[0];
    // v0.10 R-078: the seated Director's next level, on the same "no dearer than three tuning levels" rule.
    const seat = opts.directors ? findDirector(c, d().director ?? '') : undefined;
    if (seat && seat.level < directorMaxLevel(c.rank) && c.souls >= directorLevelCost(seat.level) && directorLevelCost(seat.level) <= 3 * soulPrice && directorLevelCost(seat.level) <= (branch ? nextTalentCost(c) : Infinity)) { c = levelDirector(c, seat.id); continue; }
    if (opts.talents && open('strategy_board') && branch && c.souls >= nextTalentCost(c) && nextTalentCost(c) <= 3 * soulPrice) { c = buyTalent(c, branch); continue; }
    if (sub && c.souls >= soulPrice) { c = buySoulLevel(c, sub); continue; }
    break;
  }
  // v0.7 roster: from rank 6, a Hiring Contract whenever 150 gems are banked, until every legendary type is on staff.
  if (c.rank >= TIER_UNLOCK_RANK.epic && open('contracts')) for (let guard = 0; guard < 4 && contractPool().length > 0 && c.gems >= CONTRACT.gems && LEGENDARY_IDS.some(id => !c.monsters.some(m => m.type === id)); guard++) c = hireContract(c); // v0.8 WP-07: art-ready types only
  // v0.7 careers: everyone at Associate without a path picks the one that helps fights most; then merge duplicates.
  if (open('careers')) c = pickCareers(c);
  // Merger fees are their own sink (they were booked as 'hire' before the recruiting study).
  c = track('merge', policy?.merge ? policy.merge(c, ctx) : mergeDuplicates(c));
  // Treasury: a Rare Chest whenever 40+ gems are banked.
  // v0.10 R-078: Case Files pages are claimed once Case Files opens (30 gems and a Rare Chest a page).
  if (opts.rollout && isEarned(c, 'case_files')) for (const page of claimablePages(c)) { const g = c.gold; c = claimPageReward(c, page); book('sales', c.gold - g); }
  for (let guard = 0; guard < 50 && open('treasury') && c.gems >= chestPrice(c, 'rare'); guard++) { const g = c.gold; c = openChest(c, 'rare').company; book('sales', c.gold - g); }
  if (c.rank >= UNLOCKS.blacksmith && open('forge')) {
    c = autoMerge(c).company;
    // Salvage spare commons for bones once the stockroom passes 60 items.
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
    const spare = c.inventory.filter(i => i.rarity === 'common' && !i.locked && !worn.has(i.uid)).sort((a, b) => a.level - b.level);
    for (const item of spare) { if (c.inventory.length <= 60) break; c = salvageItem(c, item.uid); if (currencyMerged()) c = withSimBones(c, simBones(c) + salvageValue(item)); }
  }
  const score = (i: { rarity: keyof typeof RARITY_MULT; level: number }) => RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1));
  const used = new Set<string>();
  // Each slot's items best-first, computed once (the inventory doesn't change while gear is handed out).
  const bySlot = Object.fromEntries(SLOTS.map(slot => [slot, c.inventory.filter(i => gearDef(i.defId).slot === slot).sort((a, b) => score(b) - score(a))]));
  // v1.0 Q2 (S3's free trial shifts): a monster on trial can't be geared until kept, so the player gears the crew only.
  const onTrialNow = new Set(((c as { trials?: { uid: string }[] }).trials ?? []).map(t => t.uid));
  const crewOrder = byPower(c, c.monsters.filter(m => !onTrialNow.has(m.uid)).map(m => m.uid));
  // Q2 perf (full crews, ~900 monsters): pick every (monster, slot) → item first, then apply them in one pass. Sequential
  // `equip` calls were O(monsters) each, so this loop was quadratic. The result is identical: an item handed to a crew
  // member leaves whoever wore it, and a slot keeps its item unless that item went to someone else.
  const want = new Map<string, Partial<Record<Slot, string>>>(), handed = new Set<string>();
  const byUidNow = new Map(c.monsters.map(m => [m.uid, m]));
  for (const uid of crewOrder) for (const slot of SLOTS) {
    const bestItem = bySlot[slot]!.find(i => !used.has(i.uid));
    if (bestItem) {
      used.add(bestItem.uid);
      if (byUidNow.get(uid)!.gear[slot] !== bestItem.uid) { (want.get(uid) ?? want.set(uid, {}).get(uid)!)[slot] = bestItem.uid; handed.add(bestItem.uid); }
    }
  }
  if (handed.size) c = { ...c, monsters: c.monsters.map(m => {
    const mine = want.get(m.uid);
    if (!mine && !Object.values(m.gear).some(u => u && handed.has(u))) return m;
    const gear = Object.fromEntries(Object.entries(m.gear).filter(([, u]) => !u || !handed.has(u))) as Partial<Record<Slot, string>>;
    return { ...m, gear: { ...gear, ...(mine ?? {}) } };
  }) };
  c = arrange(c, n, crew);
  // v0.10 R-078: the recommended Director takes dungeon n's chair (it leaves any other chair).
  if (opts.directors && isEarned(c, 'directors') && (c.directors ?? []).length) {
    const party = attempt(() => startRaid(c, n).raid!.heroes.map(h => h.classId)) ?? []; // the next party, as the threat read sees it
    const pick = recommendDirector(c, n, party);
    if (pick && dungeonOf(c, n).director !== pick) c = assignDirector(c, n, pick);
  }
  if (opts.temps && open('temp_agency')) { const bosses = opts.temps === 'bosses'; const tapped = attempt(() => hireTemps(c, n, bosses)); if (tapped) c = tapped; }
  return c;
}

/** Package C §2.3: the branch spender (1 h window from the wallet, then 40% of the wallet inside 8 h). */
export const BRANCH_SPENDER = { window: 1, budgetShare: 0.4, budgetWindow: 8 };
function branchSpend(c0: CompanyState, now: number, book: Book): CompanyState {
  const first = levelAllPlan(c0, BRANCH_SPENDER.window, now);
  let c = first.after;
  book('supervisors', first.cost);
  const budget = Math.floor(c.gold * BRANCH_SPENDER.budgetShare);
  if (budget <= 0) return c;
  const plan = levelAllPlan({ ...c, gold: budget }, BRANCH_SPENDER.budgetWindow, now);
  if (!plan.buys.length) return c;
  book('supervisors', plan.cost);
  // Banking during the plan (claimIncome before each level) adds pay to the copy's wallet; keep it.
  return { ...plan.after, gold: c.gold - budget + plan.after.gold };
}
/** v0.10 R-078: one Director level for souls (the engine's own rule, via `levelUpDirector`). */
const levelDirector = (c: CompanyState, id: string): CompanyState => attempt(() => levelUpDirector(c, id)) ?? c;
// ---------- v0.7 roster & careers policy ----------
/** Index of the best affordable tavern candidate (highest tier, then cheapest), or null. `price` overrides `hireCostFor`. */
export function bestCandidate(c: CompanyState, price?: (c: CompanyState, index: number) => number): number | null {
  let best: { i: number; tier: number; cost: number } | null = null;
  const rarities = tavernRarities(c);
  c.tavern.candidates.forEach((type, i) => {
    const rarity = rarities[i]!;
    const cost = price ? price(c, i) : hireCostFor(c, type, rarity), tier = rarityIndex(rarity);
    if (c.gold < cost || cost >= c.gold * 0.6) return;
    if (!best || tier > best.tier || (tier === best.tier && cost < best.cost)) best = { i, tier, cost };
  });
  return (best as { i: number } | null)?.i ?? null;
}
/** v0.8 recruiting D2: the candidate the policy player spends a voucher on (highest tier, then dearest; never a free hire). */
export function voucherCandidate(c: CompanyState): number | null {
  let best: { i: number; tier: number; cost: number } | null = null;
  const rarities = tavernRarities(c);
  c.tavern.candidates.forEach((type, i) => {
    const rarity = rarities[i]!, cost = hireCostFor(c, type, rarity), tier = rarityIndex(rarity);
    if (cost === 0) return;
    if (!best || tier > best.tier || (tier === best.tier && cost > best.cost)) best = { i, tier, cost };
  });
  return (best as { i: number } | null)?.i ?? null;
}
/** Hire tavern candidate `index` for `price` gold (default: the engine's own price). The engine's `hire` does the rest. */
export function hireAt(c: CompanyState, index: number, price?: number): CompanyState {
  if (price === undefined) return hire(c, index);
  if (c.gold < price) throw new Error(`Not enough gold (${price} needed).`);
  const type = c.tavern.candidates[index];
  if (!type) throw new Error('No candidate in that spot.');
  const engine = hireCostFor(c, type, tavernRarities(c)[index]);
  return { ...hire({ ...c, gold: c.gold + engine }, index), gold: c.gold - price };
}
/** Merge duplicates: three unpinned, unraided monsters of one type and rarity become one of the next (up to epic). */
export function mergeDuplicates(c: CompanyState): CompanyState {
  for (let guard = 0; guard < 50; guard++) {
    const keep = [...c.monsters].sort((a, b) => b.level - a.level).find(m => !lockedByRaid(c, m.uid) && promotionTarget(monsterRarity(m), c) /* v1 E8 */ && promoteDonors(c, m.uid).length >= 2
      && promoteFee(c, monsterRarity(m)) < c.gold * 0.5);
    if (!keep) break;
    const merged = attempt(() => promoteMonster(c, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid)));
    if (!merged) break;
    c = merged;
  }
  return c;
}
/** Every Associate-or-better monster without a path picks its best-scoring one. */
export function pickCareers(c: CompanyState): CompanyState {
  // v1.0 (Tommy, 2026-12-26): careers are automatic now, so the simulated player gets exactly what players get.
  const { careerNotice: _n, ...picked } = autoCareers(c, { gated: false }); // the caller checks `open('careers')`
  return picked as CompanyState;
}

/** What one raid looked like, for the raid-length model: rolls, battles, battle actions and picks. */
export interface RaidShape { rolls: number; battles: number; actions: number; choices: number }
/**
 * Play time at a UI speed, from the raid screen's own timers: a roll is the die (1.15 s), ~4 hops (0.26 s each), the
 * landing (1.1 s) and the autopilot pause (1 s), all divided by speed with floors; a battle is ~3 s of intro and
 * outro plus one beat (0.95 s / speed, floor 0.32 s) per action; a pick is ~6 s of reading.
 */
const rollSeconds = (speed: number) => Math.max(0.65, 1.15 / speed) + 4 * Math.max(0.11, 0.26 / speed) + Math.max(0.55, 1.1 / speed) + Math.max(0.45, 1 / speed);
export const raidMinutes = (s: RaidShape, speed = 1) => (s.rolls * rollSeconds(speed) + s.battles * 3 + s.actions * Math.max(0.32, 0.95 / speed) + s.choices * 6) / 60;

/** Play one raid to the end. Returns the company and the seconds it took. */
export function playRaid(c: CompanyState, n: number, book: Book = () => {}, forks: ForkPolicy = 'random', nudges: NudgePolicy = 'off', onBattle?: (b: BattleResult) => void): { company: CompanyState; seconds: number; won: boolean; shape: RaidShape } {
  const start = c.gold;
  c = startRaid(c, n);
  let seconds = 0, memos = 0;
  const shape: RaidShape = { rolls: 0, battles: 0, actions: 0, choices: 0 };
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') { c = rollDie(c, nudges === 'smart' ? bestNudge(c) : 0); /* v0.9 WP-02 */ seconds += SECONDS.roll; shape.rolls += 1; }
    else if (r.stage === 'battle') { shape.battles += 1; shape.actions += r.battle?.actions ?? 0; if (r.battle) onBattle?.(r.battle); /* v1.0 readiness #4: the fight-length study */ c = resolveRaidBattle(c); seconds += SECONDS.battle; }
    else if (r.stage === 'pick') {
      const offer = r.offer!;
      const skill = offer.find(isSkillOffer);
      const best = skill ?? [...offer].sort((a, b) => CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === a)?.effect.type ?? '') - CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === b)?.effect.type ?? ''))[0]!;
      c = pickOffer(c, best); seconds += SECONDS.choice; shape.choices += 1;
    } else if (r.stage === 'build') { c = chooseBuild(c, 0); seconds += SECONDS.choice; shape.choices += 1; }
    else if (r.stage === 'memo') { const g = c.gold; c = chooseMemo(c, 0); seconds += SECONDS.choice; shape.choices += 1; if (c.raid) memos += c.gold - g; }
    else if (r.stage === 'fork') { c = choosePath(c, forks === 'smart' ? smartFork(c) : r.fork!.options[r.turn % r.fork!.options.length]!); seconds += SECONDS.choice / 2; shape.choices += 0.5; }
  }
  const o = c.lastOutcome;
  if (o) {
    const salary = o.salary ?? 0;
    book(o.won ? 'pot' : 'consolation', o.gold + salary);
    book('salary', salary); book('theft', o.stolenGold); book('memos', memos);
    // v1.0 E9: with the currency merge on, the raid's board bones arrived as gold; they are not ticket gold.
    const boneGold = currencyMerged() ? o.bones ?? 0 : 0;
    book('tickets', c.gold - start - (o.gold - o.stolenGold) - memos - boneGold);
    if (boneGold > 0) c = withSimBones(c, simBones(c) + boneGold);
  }
  return { company: c, seconds, won: !!o?.won, shape };
}

export interface HourStats {
  hour: number; seconds: number;
  /** Seconds spent with desks the player wanted to staff but could not afford to hire for. */
  starvedSeconds: number;
  /** Time-weighted desks without a real monster (policy dungeons), and desks left empty even after temps. */
  unstaffed: number; empty: number; temps: number; desks: number;
  income: Record<GoldIn, number>; spend: Record<GoldOut, number>;
  raids: number; wins: number; frontier: number; rank: number; monsters: number; nextHire: number; gold: number;
}
export interface PacingReport {
  rankHours: Record<number, number>; clearHours: Record<number, number>; firstWinHours: number | null;
  raids: number; wins: number; hours: number; company: CompanyState; passiveShare: number;
  /** Attempts and wins per `dungeon:raid` (replays as `dungeon:R`). */
  trace: Record<string, [number, number]>;
  /** Economy audit instrumentation. */
  perHour: HourStats[];
  /** Hours at which the crew reached N monsters. */
  monsterHours: Record<number, number>;
  /** Longest stretch (minutes) with no frontier win, hire, promotion or clear; and the longest unbroken gold-starved stretch. */
  longestStallMin: number; longestStarvedMin: number;
  /** Every stall over 10 minutes: when it started (hours), how long (minutes) and the frontier dungeon. */
  stalls: { at: number; min: number; n: number }[];
  /** Softer stalls: as above, but a 3% gain in the raided crew's power (training, gear, levels) also counts as progress. */
  softStalls: { at: number; min: number; n: number }[]; longestSoftStallMin: number;
  /** Raid shapes at the frontier (not replays), for the raid-length model. */
  shapes: { n: number; shape: RaidShape; won: boolean }[];
}
const emptyHour = (hour: number): HourStats => ({
  hour, seconds: 0, starvedSeconds: 0, unstaffed: 0, empty: 0, temps: 0, desks: 0,
  income: Object.fromEntries(GOLD_IN.map(k => [k, 0])) as Record<GoldIn, number>,
  spend: Object.fromEntries(GOLD_OUT.map(k => [k, 0])) as Record<GoldOut, number>,
  raids: 0, wins: 0, frontier: 1, rank: 1, monsters: 0, nextHire: 0, gold: 0,
});
/** Play until `maxHours` of active play; offline time is not simulated (managers are claimed in active time only). */
export function simulatePacing(seed: string, maxHours: number, options: SimOptions = SIM_DEFAULTS): PacingReport {
  const opts = simOptions(options);
  const crew = opts.crew;
  let c = opts.start ?? seedBuildings(newCompany(seed, 0)); // H1 h1-041: as newPlayerCompany (a start save is grandfathered on load)
  let seconds = 0, losses = 0, raids = 0, wins = 0, passive = 0, active = 0;
  let firstWin: number | null = null;
  const rankHours: Record<number, number> = { 1: 0 };
  const clearHours: Record<number, number> = {};
  const trace: Record<string, [number, number]> = {};
  const perHour: HourStats[] = [];
  const monsterHours: Record<number, number> = {};
  const shapes: PacingReport['shapes'] = [];
  const stalls: PacingReport['stalls'] = [], softStalls: PacingReport['stalls'] = [];
  let lastSoft = 0, softPower = 0, longestSoft = 0;
  const remodelMemo = new Map<number, string>(); // v1.0 readiness #10
  let lastProgress = 0, longestStall = 0, starvedSince: number | null = null, longestStarved = 0;
  const hourAt = (t: number) => { const h = Math.floor(t / 3600); while (perHour.length <= h) perHour.push(emptyHour(perHour.length + 1)); return perHour[h]!; };
  const book: Book = (kind, amount) => {
    if (!amount) return;
    opts.policy?.onBook?.(kind, amount, seconds);
    const h = hourAt(seconds);
    if ((GOLD_IN as readonly string[]).includes(kind)) h.income[kind as GoldIn] += amount; else h.spend[kind as GoldOut] += amount;
  };
  takeProjectSeconds(); // Package A 07: start this run's project clock at zero
  while (seconds < maxHours * 3600) {
    const now = seconds * 1000;
    for (const d of c.dungeons) if (d.manager) { const before = c.gold; c = claimIncome(c, d.n, now, addXp); passive += c.gold - before; book('supervisor', c.gold - before); }
    const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
    // After repeated losses at the frontier, farm the last cleared dungeon for loot and XP.
    const farm = losses >= 3 ? c.dungeons.filter(d => d.cleared).at(-1) : undefined;
    let n = farm?.n ?? frontier.n;
    if (opts.dailies) {
      // A simulated day is 4 hours of play; claim whatever the briefing has finished.
      c = ensureDaily(c, simDate(seconds));
      c.daily!.objectives.forEach((o, i) => { if (!c.daily!.claimed[i] && objectiveDone(c, o)) { const g = c.gold; c = claimObjective(c, i); book('daily', c.gold - g); } });
    }
    const owned0 = c.monsters.length, rank0 = c.rank, won0 = frontier.raidsWon;
    c = spend(c, n, now, opts, book);
    if (!canRaid(c, n)) {
      // Nobody to defend it (sticky crews, no temps): replay the newest staffed dungeon, or wait a minute for supervisors.
      const fallback = [...c.dungeons].reverse().find(x => x.cleared && canRaid(c, x.n));
      if (!fallback) { seconds += 60; continue; }
      n = fallback.n;
      c = spend(c, n, now, opts, book);
    }
    const unstaffed = unstaffedDesks(c, n, crew), empty = emptyDesks(dungeonOf(c, n), c), temps = tempCount(dungeonOf(c, n), c);
    const starved = unstaffed > 0;
    const before = c.gold;
    const raidKey = `${n}:${dungeonOf(c, n).cleared ? 'R' : dungeonOf(c, n).raidsWon + 1}`;
    if (opts.remodel && (opts.remodel === 'always' || isEarned(c, 'remodel'))) c = designerRemodel(remodelMemo, c, n, now); // v0.9 WP-12; v1.0 readiness #10
    const result = playRaid(c, n, book, opts.forks, opts.nudges); // v0.8 WP-01: fork policy; v0.9 WP-02: nudge policy
    const t = trace[raidKey] ?? [0, 0]; trace[raidKey] = [t[0] + 1, t[1] + (result.won ? 1 : 0)];
    if (!dungeonOf(c, n).cleared) shapes.push({ n, shape: result.shape, won: result.won });
    const took = Math.max(30, result.seconds);
    const h = hourAt(seconds);
    h.seconds += took; h.raids += 1; h.wins += result.won ? 1 : 0;
    h.unstaffed += unstaffed * took; h.empty += empty * took; h.temps += temps * took;
    h.desks += (crew === 'dedicated' ? c.dungeons : crew === 'sticky' ? [c.dungeons.at(-1)!] : [dungeonOf(c, n)]).reduce((t, x) => t + deskTotal(c, x), 0) * took;
    if (starved) h.starvedSeconds += took;
    c = result.company; seconds += took + takeProjectSeconds(); raids += 1; // Package A 07: the project runs spend() played cost their time
    if (opts.policy?.afterRaid) c = opts.policy.afterRaid(c, { n, seconds, book, won: result.won });
    active += Math.max(0, c.gold - before);
    if (result.won) { wins += 1; if (firstWin === null) firstWin = seconds / 3600; }
    losses = n === frontier.n ? (result.won ? 0 : losses + 1) : Math.max(0, losses - 2);
    if (rankHours[c.rank] === undefined) rankHours[c.rank] = seconds / 3600;
    for (const d of c.dungeons) if (d.cleared && clearHours[d.n] === undefined) clearHours[d.n] = seconds / 3600;
    for (let k = owned0 + 1; k <= c.monsters.length; k++) monsterHours[k] ??= seconds / 3600;
    const progressed = c.monsters.length > owned0 || c.rank > rank0 || dungeonOf(c, frontier.n).raidsWon > won0;
    const crewPower = stationedIn(dungeonOf(c, n)).reduce((t, uid) => t + power(c, uid), 0);
    if (progressed || crewPower >= softPower * 1.03) {
      const gap = seconds - took - lastSoft;
      if (gap > 600) softStalls.push({ at: lastSoft / 3600, min: gap / 60, n: frontier.n });
      longestSoft = Math.max(longestSoft, gap); lastSoft = seconds; softPower = crewPower;
    }
    if (progressed) {
      const gap = seconds - took - lastProgress;
      if (gap > 600) stalls.push({ at: lastProgress / 3600, min: gap / 60, n: frontier.n });
      longestStall = Math.max(longestStall, gap); lastProgress = seconds;
    }
    if (starved) { starvedSince ??= seconds - took; longestStarved = Math.max(longestStarved, seconds - starvedSince); } else starvedSince = null;
    if (opts.stopAtClear !== undefined && clearHours[opts.stopAtClear] !== undefined) break;
    const end = hourAt(seconds - 1);
    Object.assign(end, { frontier: c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.length, rank: c.rank, monsters: c.monsters.length, nextHire: hirePrice(c), gold: c.gold });
  }
  longestStall = Math.max(longestStall, seconds - lastProgress);
  for (const h of perHour) if (h.seconds) { h.unstaffed /= h.seconds; h.empty /= h.seconds; h.temps /= h.seconds; h.desks /= h.seconds; }
  return {
    rankHours, clearHours, firstWinHours: firstWin, raids, wins, hours: seconds / 3600, company: c, passiveShare: passive / Math.max(1, passive + active), trace,
    perHour, monsterHours, longestStallMin: longestStall / 60, longestStarvedMin: longestStarved / 60, shapes, stalls, softStalls, longestSoftStallMin: Math.max(longestSoft, seconds - lastSoft) / 60,
  };
}
/** Simulated calendar day for `seconds` of play (4 h a day), as a yyyy-mm-dd key from 2027-01-01. */
export const simDate = (seconds: number) => new Date(Date.UTC(2027, 0, 1) + Math.floor(seconds / 14_400) * 86_400_000).toISOString().slice(0, 10);
