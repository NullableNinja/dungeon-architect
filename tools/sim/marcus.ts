/**
 * Systems review (docs/audits/2026-12-24-marcus-systems.md, "Marcus"). A session-aware, buyout-aware policy driver
 * around the engine's own simulator pieces (`spend`, `playRaid`, `canRaid` in src/v04/engine/simulate.ts). Nothing here
 * changes an engine rule; every player is a policy. Runner: tools/sim/marcus.sim.ts (skipped unless MARCUS_STUDY=1).
 *
 * What the stock `simulatePacing` cannot do and this driver adds:
 * - a real clock separate from active play, so an idle player (a few short sessions a day) collects supervisor income
 *   offline, capped by `offlineCapHours`, exactly as `claimIncome` pays it;
 * - Investor Buyouts at a chosen depth, repeated, with the run carried on in the same company;
 * - an event timeline (clears, promotions, rollout unlocks, firsts) for dead-zone analysis;
 * - per-hour currency books for gold, souls, gems and bones.
 */
import { addXp, tavernRarities as q2TavernRarities } from '../../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { seedBuildings } from '../../src/v04/engine/buildingsCore'; // H1 h1-041
import { claimIncome, dungeonOf, hireManager as q2HireManager } from '../../src/v04/engine/dungeon';
import { managerCost as q2ManagerCost } from '../../src/v04/engine/data05';
import { TUNING as Q2_TUNING } from '../../src/v04/engine/data';
import { RARITY_HIRE_MULT as Q2_RARITY_HIRE_MULT } from '../../src/v04/engine/data07';
import { claimObjective, ensureDaily, objectiveDone } from '../../src/v04/engine/daily';
import { BUYOUT, buyoutShares, deepestCleared, investorBuyout, partnerRules } from '../../src/v04/engine/buyout';
import { FEATURE_UNLOCKS, isEarned } from '../../src/v04/engine/unlocks';
import { GOLD_IN, REAL_PLAYER, canRaid, designerRemodel, playRaid, spend, simOptions, type Book, type GoldIn, type GoldOut, type SimOptions } from '../../src/v04/engine/simulate';
import { BRANCH, EMPIRE_RULES } from '../../src/v04/engine/branchRules'; // Package C rules switches (and the ladder's levers)
import { monsterRarity } from '../../src/v04/engine/recruit';
import { talentsOwned } from '../../src/v04/engine/talents';
import { takeProjectSeconds } from '../../src/v04/engine/projects'; // Package A 07
// Q2 (engine-faithful best forward): H1's bringStars and S3's refill, loaded only where they exist (eager glob: a
// missing module or export is just undefined, so this file builds on branches without them).
const Q2_STAFFING = Object.values(import.meta.glob('../../src/v04/engine/staffing.ts', { eager: true }))[0] as
  { bringStars?: (c: CompanyState, to: number, now: number) => CompanyState; registerStarRefill?: (fn: ((c: CompanyState, ds: number[]) => CompanyState) | null) => void } | undefined;
const Q2_REFILL = Object.values(import.meta.glob('../../src/v04/engine/refill.ts', { eager: true }))[0] as
  { refillStarDesks?: (c: CompanyState, ds: number[]) => CompanyState } | undefined;
import { streakPresence } from '../../src/v04/engine/activeStreak'; // v1.0 W2 R-074

export interface Schedule {
  /** Minutes of active play per session (Infinity = continuous, like `simulatePacing`). */
  sessionMin: number;
  /** Sessions per real day, evenly spaced. */
  perDay: number;
}
export const CONTINUOUS: Schedule = { sessionMin: Infinity, perDay: 1 };
export interface DriverOptions {
  sim?: SimOptions;
  schedule?: Schedule;
  /** Sell the company each time the HQ track's deepest clear reaches this dungeon (null = never). */
  buyoutAt?: number | null;
  /** Stop after this many hours of active play. */
  activeHours: number;
  /** Optional per-buyout depth list (first buyout at [0], second at [1], ...; the last repeats). */
  buyoutPlan?: number[];
  /**
   * Respect the rollout (docs/35) where the engine does not: no Strategy Board nodes before the Dungeon 3 clear and no
   * careers before the Dungeon 5 clear. The stock simulator uses both from minute one (the engine never gates them).
   */
  rollout?: boolean;
  /** v0.10.3 (docs/44 §5): called after every raid (the dead-zone study reads attempts per dungeon). */
  onRaid?: (c: CompanyState, n: number, won: boolean, activeHours: number) => void;
  /** Package C (docs/proposals/pkg-C §2.3): rule switches for this run (`EMPIRE_RULES`), restored afterwards. */
  rules?: Partial<typeof EMPIRE_RULES>;
  /** Package C ladder tuning (docs/proposals/pkg-C/LADDER_TUNING.md): the Branch Offices numbers for this run (`BRANCH`), restored afterwards. */
  branch?: Partial<typeof BRANCH>;
  /** Package C: sell the company whenever the offer at least doubles what is held (and is more than 0); economy v2 `bonus2x`: whenever it doubles the bonus. */
  sell?: 'doubling' | 'bonus2x';
  /**
   * Economy v2 (docs/70): every gold booking, with the dungeon the driver is playing or spending for (`n`), the frontier
   * it is on and the active hour. Read-only; the driver's own books are unchanged.
   */
  onBook?: (kind: GoldIn | GoldOut, amount: number, at: { n: number; frontier: number; h: number; src: number }) => void;
  /**
   * v1.0 Q2 (the rival ladder's guards): called after every raid, outside a raid. It may return a new company (a Site
   * Visit trip played and filed) and the seconds of active play that took; both clocks advance by them. Unset: unchanged.
   */
  between?: (c: CompanyState, at: { h: number; real: number }) => { company: CompanyState; seconds: number } | void;
}
export interface TimelineEvent { h: number; day: number; kind: string; detail: string }
export interface HourBook {
  hour: number; gold: Partial<Record<GoldIn | GoldOut, number>>;
  frontier: number; deepest: number; rank: number; monsters: number; gems: number; souls: number; bones: number; goldBanked: number;
  raids: number; wins: number; shares: number;
  /** v0.10: raids and wins at the frontier only (farm replays excluded). */
  frontierRaids: number; frontierWins: number;
  /** v1.0 readiness (docs/44 §6): the real day at the end of this hour of play, and the most gold held during it. */
  day: number; goldPeak: number;
}
export interface DriverResult {
  activeHours: number; realDays: number; raids: number; wins: number;
  /** Active hour at which the HQ track first cleared dungeon n (current run only would hide prestige; this is "first ever"). */
  firstClear: Record<number, number>;
  /** Deepest dungeon cleared at each whole active hour (current run). */
  deepestByHour: number[];
  /** Best-ever deepest at each whole active hour. */
  bestByHour: number[];
  timeline: TimelineEvent[];
  hours: HourBook[];
  buyouts: { h: number; at: number; shares: number; totalShares: number }[];
  final: Summary;
  /** v1.0 readiness (docs/44 §6): the most gold ever held, and the most held by the end of real day 35. */
  peakGold: number; peakGoldDay35: number;
  /** Package C: each sale's income payback (hours until the 15-minute gold-in rate is back to the rate before it) and back-to-depth. */
  saleBooks: { h: number; payback: number | null; back: number | null }[];
}
export interface Summary {
  rank: number; monsters: number; rarities: Record<string, number>; careers: number; renewals: number;
  gold: number; souls: number; gems: number; bones: number; talents: number; directors: number; directorLevels: number[];
  seatedDirectors: number; shares: number; buyouts: number; itemLevels: { worn: number[]; max: number }; inventory: number;
  supervisors: number; frontier: number; deepest: number; monsterLevel: { median: number; max: number };
}

const HOUR_MS = 3_600_000, DAY_MS = 24 * HOUR_MS;
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : 0; };

export function summarize(c: CompanyState): Summary {
  const rarities: Record<string, number> = {};
  for (const m of c.monsters) rarities[monsterRarity(m)] = (rarities[monsterRarity(m)] ?? 0) + 1;
  const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
  const wornLevels = c.inventory.filter(i => worn.has(i.uid)).map(i => i.level).sort((a, b) => a - b);
  return {
    rank: c.rank, monsters: c.monsters.length, rarities, careers: c.monsters.filter(m => m.career).length, renewals: c.monsters.reduce((t, m) => t + (m.renewals ?? 0), 0),
    gold: c.gold, souls: c.souls, gems: c.gems ?? 0, bones: c.bones, talents: talentsOwned(c), directors: (c.directors ?? []).length,
    directorLevels: (c.directors ?? []).map(d => d.level), seatedDirectors: c.dungeons.filter(d => d.director).length,
    shares: c.shares ?? 0, buyouts: c.buyouts ?? 0, itemLevels: { worn: [wornLevels[0] ?? 0, median(wornLevels), wornLevels.at(-1) ?? 0], max: Math.max(0, ...c.inventory.map(i => i.level)) },
    inventory: c.inventory.length, supervisors: c.dungeons.filter(d => d.manager).length,
    frontier: c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.length, deepest: deepestCleared(c),
    monsterLevel: { median: median(c.monsters.map(m => m.level)), max: Math.max(0, ...c.monsters.map(m => m.level)) },
  };
}

/**
 * The stock `spend` throws once every soul-tuning stat it would pick is capped (crit/dodge reach their caps late in a
 * long run, around 40-50 h). Retry with the souls set aside, then hand them back: souls are overflowing by then anyway.
 */
function safeSpend(c: CompanyState, n: number, now: number, opts: SimOptions, book: Book): CompanyState {
  try { return spend(c, n, now, opts, book); } catch (e) {
    if (!String(e).includes('at its cap')) throw e;
    const souls = c.souls;
    const out = spend({ ...c, souls: 0 }, n, now, opts, book);
    return { ...out, souls: out.souls + souls };
  }
}
/** Play a company under a schedule and buyout plan. Deterministic for a seed. */
export function drive(seed: string, o: DriverOptions): DriverResult {
  const saved = { ...EMPIRE_RULES }, savedBranch = { ...BRANCH };
  Object.assign(EMPIRE_RULES, o.rules ?? {});
  Object.assign(BRANCH, o.branch ?? {});
  try { return driveRun(seed, o); } finally { Object.assign(EMPIRE_RULES, saved); Object.assign(BRANCH, savedBranch); }
}
const IN_KINDS = new Set<string>(GOLD_IN);
function driveRun(seed: string, o: DriverOptions): DriverResult {
  // Q2 (Tommy 2026-12-27, "crew stays after a clear"): Q2_CREW_STAYS=1 makes every driven run keep each crew where it was
  // first posted (the sim's `sticky` policy), with the Basement's supervisor granted free at the D1 clear, so the LONG
  // guards can be read under the change. Unset: unchanged.
  const crewStays = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.Q2_CREW_STAYS === '1';
  // Q2 (lead ruling 2026-12-28, adopted): Q2_BEST_FORWARD=1 is the adopted design, best forward + ruled hiring. Every open
  // dungeon keeps a full crew while the best monsters defend the dungeon being raided (the sim's 'dedicated'). Commons
  // hire free; uncommon+ is a flat TUNING.hireBase × rarity (100/200/400/800), no head-count growth, no v2 ladder (S3's
  // `flatHires`). The sim's 'dedicated' hires only while desks are open, which is the desk limit. Unset: unchanged.
  const bfMode = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.Q2_BEST_FORWARD;
  // '1': the sim's 'dedicated' arranging (Q2-089). 'engine' (Q2, after H1's h1-058 note): what the game does. Crews stay
  // put ('sticky'), and at each new clear the engine's bringStars moves the stars (above the free-common floor) to the
  // new frontier, then S3's refill fills the desks left (registered as main.tsx does, with flatHires on).
  const bfEngine = bfMode === 'engine', bestForward = bfMode === '1' || bfEngine;
  if (bfEngine && Q2_REFILL?.refillStarDesks) Q2_STAFFING?.registerStarRefill?.(Q2_REFILL.refillStarDesks);
  const ruledPrice = (c: CompanyState, i: number) => { const r = q2TavernRarities(c)[i] ?? 'common'; return r === 'common' ? 0 : Q2_TUNING.hireBase * Q2_RARITY_HIRE_MULT[r]; };
  const sim0 = o.sim ?? {};
  const opts = simOptions(bestForward ? { ...sim0, crew: bfEngine ? 'sticky' : 'dedicated', policy: { ...(sim0.policy ?? {}), hirePrice: ruledPrice } }
    : crewStays ? { ...sim0, crew: 'sticky' } : sim0);
  const schedule = o.schedule ?? CONTINUOUS;
  let c = seedBuildings(newCompany(seed, 0)); // H1 h1-041: as newPlayerCompany, so the sim buys building levels while the switch is on
  let active = 0; // seconds of active play
  let real = 0; // ms of real time
  let losses = 0, raids = 0, wins = 0;
  const firstClear: Record<number, number> = {};
  const timeline: TimelineEvent[] = [];
  const hours: HourBook[] = [];
  const buyouts: DriverResult['buyouts'] = [];
  const deepestByHour: number[] = [], bestByHour: number[] = [];
  let best = 0;
  const earned = new Set<string>();
  const firsts = new Set<string>();
  const ev = (kind: string, detail: string) => timeline.push({ h: active / 3600, day: real / DAY_MS, kind, detail });
  const hourAt = () => { const h = Math.floor(active / 3600); while (hours.length <= h) hours.push({ hour: hours.length + 1, gold: {}, frontier: 0, deepest: 0, rank: 0, monsters: 0, gems: 0, souls: 0, bones: 0, goldBanked: 0, raids: 0, wins: 0, shares: 0, frontierRaids: 0, frontierWins: 0, day: 0, goldPeak: 0 }); return hours[h]!; };
  const recent: [number, number][] = []; // Package C: [active seconds, gold in] for the sale payback
  let curN = 1, curFrontier = 1, src = 0; // economy v2 (docs/70): what `onBook` is told
  const book: Book = (kind, amount) => { if (!amount) return; o.onBook?.(kind, amount, { n: curN, frontier: curFrontier, h: active / 3600, src: src || curN }); const h = hourAt(); h.gold[kind] = (h.gold[kind] ?? 0) + amount; if (IN_KINDS.has(kind) && amount > 0) recent.push([active, amount]); };
  const rate15 = () => { while (recent.length && recent[0]![0] < active - 900) recent.shift(); return recent.reduce((t, [, g]) => t + g, 0) * 4; };
  const saleBooks: { h: number; payback: number | null; back: number | null; before: number; at: number }[] = [];
  const plan = o.buyoutPlan ?? (o.buyoutAt ? [o.buyoutAt] : []);
  const sessionMs = Number.isFinite(schedule.sessionMin) ? schedule.sessionMin * 60_000 : Infinity;
  const gap = DAY_MS / schedule.perDay;
  let sessionStart = 0;
  const checkEarned = () => {
    for (const f of FEATURE_UNLOCKS) if (!earned.has(f.id) && isEarned(c, f.id)) { earned.add(f.id); if (f.rule.kind !== 'always') ev('unlock', f.id); }
    const tiers = new Set(c.monsters.map(m => monsterRarity(m)));
    for (const t of tiers) if (!firsts.has(`rarity:${t}`)) { firsts.add(`rarity:${t}`); if (t !== 'common') ev('first', `monster ${t}`); }
    if (!firsts.has('career') && c.monsters.some(m => m.career)) { firsts.add('career'); ev('first', 'career chosen'); }
    if (!firsts.has('contract') && c.monsters.some(m => monsterRarity(m) === 'legendary')) { firsts.add('contract'); ev('first', 'legendary on staff'); }
    // v0.10: a Case Files page claimed (the simulator claims them once Case Files opens: REAL_PLAYER).
    const pages = (c.albumClaimed ?? []).length;
    if (pages > claimed) { claimed = pages; ev('reward', `case file page ${pages}`); }
  };
  let claimed = 0;
  const remodelMemo = new Map<number, string>(); // v1.0 readiness #10
  let peakGold = 0, peakGoldDay35 = 0;
  /** v1.0 readiness: the gold held right now counts towards the peaks (after a Collect, before spending). */
  const peek = () => { const h = hourAt(); h.goldPeak = Math.max(h.goldPeak, c.gold); h.day = real / DAY_MS; peakGold = Math.max(peakGold, c.gold); if (real <= 35 * DAY_MS) peakGoldDay35 = Math.max(peakGoldDay35, c.gold); };
  checkEarned();
  takeProjectSeconds(); // Package A 07: start this run's project clock at zero
  while (active < o.activeHours * 3600) {
    // Session boundaries: when a session's play time is used up, jump the real clock to the next session.
    if (real - sessionStart >= sessionMs) { sessionStart = Math.ceil((real + 1) / gap) * gap; real = sessionStart; }
    const now = real;
    c = streakPresence(c, now); // v1.0 W2 R-074: the player is here (the app stamps every action the same way)
    for (const d of c.dungeons) if (d.manager) { const g = c.gold; c = claimIncome(c, d.n, now, addXp); src = d.n; book('supervisor', c.gold - g); src = 0; }
    peek();
    if (opts.dailies) {
      c = ensureDaily(c, new Date(Date.UTC(2027, 0, 1) + Math.floor(real / DAY_MS) * DAY_MS).toISOString().slice(0, 10));
      c.daily!.objectives.forEach((ob, i) => { if (!c.daily!.claimed[i] && objectiveDone(c, ob)) { const g = c.gold; c = claimObjective(c, i); book('daily', c.gold - g); } });
    }
    const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
    const farm = losses >= 3 ? c.dungeons.filter(d => d.cleared).at(-1) : undefined;
    let n = farm?.n ?? frontier.n;
    curN = n; curFrontier = frontier.n;
    const rank0 = c.rank;
    const gated = o.rollout ? { ...opts, talents: opts.talents && firstClear[3] !== undefined } : opts;
    const stripCareers = (x: CompanyState) => (o.rollout && firstClear[5] === undefined ? { ...x, monsters: x.monsters.map(m => (m.career ? { ...m, career: undefined } : m)) } : x);
    c = stripCareers(safeSpend(c, n, now, gated, book));
    if (!canRaid(c, n)) {
      const fallback = [...c.dungeons].reverse().find(x => x.cleared && canRaid(c, x.n));
      if (!fallback) { active += 60; real += 60_000; continue; }
      n = fallback.n; curN = n; c = stripCareers(safeSpend(c, n, now, gated, book));
    }
    if (opts.remodel && (opts.remodel === 'always' || isEarned(c, 'remodel'))) c = designerRemodel(remodelMemo, c, n, now); // v1.0 readiness #10
    const result = playRaid(c, n, book, opts.forks, opts.nudges);
    const took = Math.max(30, result.seconds);
    const h = hourAt(); h.raids += 1; h.wins += result.won ? 1 : 0;
    if (n === frontier.n && !dungeonOf(c, n).cleared) { h.frontierRaids += 1; h.frontierWins += result.won ? 1 : 0; }
    const projectSecs = takeProjectSeconds(); // Package A 07: the project runs spend() played cost their time
    c = result.company; active += took + projectSecs; real += (took + projectSecs) * 1000; raids += 1;
    peek();
    if (result.won) wins += 1;
    o.onRaid?.(c, n, result.won, active / 3600);
    if ((crewStays || bestForward) && !c.raid) { const d1 = c.dungeons.find(d => d.n === 1); if (d1?.cleared && !d1.manager) c = q2HireManager({ ...c, gold: c.gold + q2ManagerCost(1) }, 1, real); } // Pip, free at the D1 clear
    if (o.between && !c.raid) { const t = o.between(c, { h: active / 3600, real }); if (t) { c = t.company; active += t.seconds; real += t.seconds * 1000; peek(); } }
    if (c.lastOutcome?.milestoneCrate) ev('reward', `milestone crate D${n} (${c.lastOutcome.milestoneCrate.raids} raids)`); // v0.10.3
    losses = n === frontier.n ? (result.won ? 0 : losses + 1) : Math.max(0, losses - 2);
    if (c.rank > rank0) ev('rank', `rank ${c.rank}`);
    const deep = deepestCleared(c);
    for (let k = 1; k <= deep; k++) if (firstClear[k] === undefined) {
      firstClear[k] = active / 3600; ev('clear', `D${k}`);
      // Engine-faithful best forward: "Bring your stars" to the dungeon this clear opens (GO's post-clear step).
      if (bfEngine && Q2_STAFFING?.bringStars && !c.raid && c.dungeons.some(x => x.n === k + 1)) c = Q2_STAFFING.bringStars(c, k + 1, real);
    }
    if (deep > best) best = deep;
    checkEarned();
    for (const sb of saleBooks) {
      if (sb.payback === null && active / 3600 - sb.h >= 0.25 && rate15() >= sb.before) sb.payback = active / 3600 - sb.h;
      if (sb.back === null && deep >= sb.at) sb.back = active / 3600 - sb.h;
    }
    const end = hourAt();
    Object.assign(end, { frontier: frontier.n, deepest: deep, rank: c.rank, monsters: c.monsters.length, gems: c.gems ?? 0, souls: c.souls, bones: c.bones, goldBanked: c.gold, shares: c.shares ?? 0 });
    const hIdx = Math.floor(active / 3600);
    while (deepestByHour.length < hIdx) { deepestByHour.push(deep); bestByHour.push(best); }
    // Buyout policy.
    const target = plan.length ? plan[Math.min(buyouts.length, plan.length - 1)]! : null;
    const doubling = o.sell === 'doubling' && buyoutShares(c) > 0 && buyoutShares(c) >= Math.max(1, c.shares ?? 0);
    // Economy v2 (docs/70): sell when the sale at least doubles the partners' bonus multiplier (1 + pct × shares).
    const bonus2x = o.sell === 'bonus2x' && buyoutShares(c) > 0 && 1 + (partnerRules().sharePct * ((c.shares ?? 0) + buyoutShares(c))) / 100 >= 2 * (1 + (partnerRules().sharePct * (c.shares ?? 0)) / 100); // E1b: the same partner numbers the sale pays (Q2)
    if (((target !== null && deep >= target) || doubling || bonus2x) && !c.raid) {
      saleBooks.push({ h: active / 3600, payback: null, back: null, before: rate15(), at: deep });
      const shares = buyoutShares(c);
      for (const d of c.dungeons) if (d.manager) { const g = c.gold; c = claimIncome(c, d.n, real, addXp); book('supervisor', c.gold - g); }
      c = investorBuyout(c, real);
      buyouts.push({ h: active / 3600, at: deep, shares, totalShares: c.shares ?? 0 });
      ev('buyout', `at D${deep}: +${shares} shares (total ${c.shares})`);
      losses = 0;
      checkEarned();
    }
  }
  return { activeHours: active / 3600, realDays: real / DAY_MS, raids, wins, firstClear, deepestByHour, bestByHour, timeline, hours, buyouts, final: summarize(c), peakGold, peakGoldDay35,
    saleBooks: saleBooks.map(({ h, payback, back }) => ({ h, payback, back })) };
}

/** The players compared in the review. `sim` options are the stock simulator's; schedules model session habits. */
export const POLICIES: Record<string, { note: string; o: Omit<DriverOptions, 'activeHours'> }> = {
  active: { note: 'stock policy player (roaming crews, random forks, no nudges), continuous play', o: {} },
  attentive: { note: 'active + landing-aware forks + smart Red Tape nudges', o: { sim: { forks: 'smart', nudges: 'smart' } } },
  remodel: { note: 'attentive + autoRemodel before every raid once Remodel is earned', o: { sim: { forks: 'smart', nudges: 'smart', remodel: true } } },
  idle: { note: 'stock policy, 3 sessions a day of 20 min (1 h of play per real day); supervisors pay offline up to the cap', o: { schedule: { sessionMin: 20, perDay: 3 } } },
  commuter: { note: 'stock policy, 2 sessions a day of 45 min (1.5 h per day)', o: { schedule: { sessionMin: 45, perDay: 2 } } },
  rollout: { note: 'stock policy that respects the rollout: Strategy Board from the Dungeon 3 clear, careers from the Dungeon 5 clear', o: { rollout: true } },
  'buyout@5': { note: 'active, Investor Buyout every time Dungeon 5 is cleared (the unlock)', o: { buyoutAt: 5 } },
  'buyout@8': { note: 'active, buyout at Dungeon 8 each run', o: { buyoutAt: 8 } },
  'buyout@12': { note: 'active, buyout at Dungeon 12 each run', o: { buyoutAt: 12 } },
  'buyout@20': { note: 'active, buyout at Dungeon 20 each run', o: { buyoutAt: 20 } },
  'buyout@30': { note: 'active, one buyout at Dungeon 30', o: { buyoutAt: 30 } },
  // v0.10 R-078 (docs/44): the same players on the realistic simulator (rollout respected, Directors seated).
  real: { note: 'REAL_PLAYER: stock policy with the rollout respected and the recommended Director seated', o: { sim: { ...REAL_PLAYER } } },
  'real-attentive': { note: 'REAL_PLAYER + landing-aware forks + smart Red Tape nudges', o: { sim: { ...REAL_PLAYER, forks: 'smart', nudges: 'smart' } } },
  'real-remodel': { note: 'REAL_PLAYER attentive + autoRemodel before every raid once Remodel is earned', o: { sim: { ...REAL_PLAYER, forks: 'smart', nudges: 'smart', remodel: true } } },
  'real-idle': { note: 'REAL_PLAYER, 3 sessions a day of 20 min', o: { sim: { ...REAL_PLAYER }, schedule: { sessionMin: 20, perDay: 3 } } },
  'buyout-ladder': { note: 'active, buyouts at D8, then D15, then D25, then D40', o: { buyoutPlan: [8, 15, 25, 40, 60] } },
  // v1.0 R-061 (docs/50): the same realistic players opening every Board Meeting envelope as it arrives.
  'real-env': { note: 'REAL_PLAYER, every envelope opened, the first directive adopted', o: { sim: { ...REAL_PLAYER, envelopes: 'first' } } },
  'real-env-greedy': { note: 'REAL_PLAYER, every envelope opened, the best-paying directive adopted', o: { sim: { ...REAL_PLAYER, envelopes: 'greedy' } } },
  'real-idle-env': { note: 'REAL_PLAYER idle (3 × 20 min a day), every envelope opened, the first directive adopted', o: { sim: { ...REAL_PLAYER, envelopes: 'first' }, schedule: { sessionMin: 20, perDay: 3 } } },
  // Package C (docs/proposals/pkg-C §2.3): the realistic players with dedicated crews (every open dungeon keeps a full crew);
  // "-c2" = rules batch 1 (Branch Offices numbers and the 30-min in-tray) with the branch spender; "-sell" sells at every doubling.
  'real-c2': { note: 'REAL_PLAYER, Branch Offices rules + in-tray, branch spender', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true } } },
  'real-idle-c2': { note: 'REAL_PLAYER idle, Branch Offices rules + in-tray, branch spender', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true }, schedule: { sessionMin: 20, perDay: 3 } } },
  'real-dedicated-c2': { note: 'REAL_PLAYER dedicated crews, Branch Offices rules + in-tray, branch spender', o: { sim: { ...REAL_PLAYER, crew: 'dedicated', branchSpender: true }, rules: { branches: true } } },
  'real-idle-dedicated-c2': { note: 'REAL_PLAYER idle, dedicated crews, Branch Offices rules + in-tray, branch spender', o: { sim: { ...REAL_PLAYER, crew: 'dedicated', branchSpender: true }, rules: { branches: true }, schedule: { sessionMin: 20, perDay: 3 } } },
  'real-sell': { note: 'REAL_PLAYER selling at every doubling of shares (today\'s rules)', o: { sim: { ...REAL_PLAYER }, sell: 'doubling' } },
  'real-sell-c2': { note: 'REAL_PLAYER, Branch Offices rules, selling at every doubling', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true }, sell: 'doubling' } },
  'real-c2-q05': { note: 'REAL_PLAYER, Branch Offices rules at half the takings (C2 q = 0.0005)', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true, takingsScale: 0.5 } } },
  'real-idle-c2-q05': { note: 'REAL_PLAYER idle, Branch Offices rules at half the takings', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true, takingsScale: 0.5 }, schedule: { sessionMin: 20, perDay: 3 } } },
  'real-1h-c2': { note: 'REAL_PLAYER idle, Branch Offices rules with a 1 h in-tray (the generous option)', o: { sim: { ...REAL_PLAYER, branchSpender: true }, rules: { branches: true, trayHours: 1 }, schedule: { sessionMin: 20, perDay: 3 } } },
  'real-dedicated': { note: 'REAL_PLAYER with dedicated crews', o: { sim: { ...REAL_PLAYER, crew: 'dedicated' } } },
  'real-idle-dedicated': { note: 'REAL_PLAYER idle (3 × 20 min a day) with dedicated crews', o: { sim: { ...REAL_PLAYER, crew: 'dedicated' }, schedule: { sessionMin: 20, perDay: 3 } } },
  'real-idle-env-greedy': { note: 'REAL_PLAYER idle (3 × 20 min a day), every envelope opened, the best-paying directive adopted', o: { sim: { ...REAL_PLAYER, envelopes: 'greedy' }, schedule: { sessionMin: 20, perDay: 3 } } },
  // Package B (docs/44 §8) uses 'real-dedicated' and 'real-idle-dedicated' above (the same players Package C added).
};
