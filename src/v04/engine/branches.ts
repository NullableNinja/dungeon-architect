import { withAwayFloor } from './awayPay'; // Q1-025: economy v2 away pay
import { addXp } from './actions';
import { shareMult } from './buyout';
import type { CompanyState } from './company';
import { incomePerHour, managerCost, managerLevelCost, managerMult, SUPERVISOR_INCOME } from './data05';
import { claimIncome, dungeonOf, hireManager, incomeTiles, levelUpManager, stationedIn, totalLevels, type DungeonState } from './dungeon';
import { bulkPlan, runPlan, type BulkMode, type BulkPlan, type BulkStep } from './empireBulk';
import { BRANCH, EMPIRE_RULES, branchTakings, gradePrice, nextBranchMilestone, nextGradeAt } from './branchRules';
import { interimMult, interimWaiting, isInterim } from './firstSession';
import { synergyIncomeMult } from './franchise';
import { talentBonus } from './talents';

/**
 * Package C step 4 (docs/proposals/pkg-C §3, prototype 01): Branch Offices on today's supervisor rules. Pure
 * presentation maths over `incomePerHour`, `managerLevelCost` and `managerCost`; every buy is the engine's own
 * `hireManager` / `levelUpManager`, N times in one action, after banking the branch's pending pay (as Home's Level up
 * does), so A-04 banking and determinism are untouched. No rule, price or save field changes here.
 */

/** Level all's payback windows (hours); 1 h is the default (lead decision, Tommy delegated). */
export const PAYBACK_WINDOWS = [0.25, 1, 8, Infinity] as const;
export type PaybackWindow = typeof PAYBACK_WINDOWS[number];
export const DEFAULT_WINDOW: PaybackWindow = 1;
export const windowLabel = (w: PaybackWindow) => (w === Infinity ? 'any time' : w < 1 ? `${Math.round(w * 60)} min` : `${w} h`);

/** The staff count the next claim pays for (A-07: the lower of now and the last claim). */
const paidStaff = (c: CompanyState, d: DungeonState) => { const now = stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)).length; return Math.min(now, d.staffAtClaim ?? now); };
/** Gold an hour branch `d` pays at supervisor `level` (full pay: talents, synergies, the Interim share and shares). */
export function branchRate(c: CompanyState, d: DungeonState, level = d.manager?.level ?? 1, grade = gradeOf(d)): number {
  const base = withAwayFloor(c, d, EMPIRE_RULES.branches ? branchTakings(d.n, level, grade) : incomePerHour(d.n, totalLevels(d), paidStaff(c, d), incomeTiles(d), level)); // Q1-025: the v2 frontier floor (unchanged off)
  const raw = base * talentBonus(c).supervisorMult * synergyIncomeMult(d) * interimMult(d) * shareMult(c);
  return Number.isFinite(raw) ? raw : Number.MAX_SAFE_INTEGER;
}
/** Display only (C2 §3.1): the shift bar's length, 20 s at D1 growing ×1.6 a dungeon, at most an hour. */
export const cycleSeconds = (n: number) => Math.min(3600, 20 * 1.6 ** (n - 1));
/** The supervisor's promotion grade (rules batch 1; 0 on today's rules). */
export const gradeOf = (d: DungeonState) => { const g = (d.manager as { grade?: unknown } | null)?.grade; return typeof g === 'number' && Number.isFinite(g) ? Math.max(0, Math.min(BRANCH.gradeAt.length, Math.floor(g))) : 0; };
/** A promotion is waiting: the level has reached the next grade's gate (rules batch 1 only). */
export const gradeWaiting = (d: DungeonState) => { if (!EMPIRE_RULES.branches || !d.manager) return false; const at = nextGradeAt(gradeOf(d)); return at !== null && d.manager.level >= at; };
/** The next target: today the ×2 at every 10th level; with branch rules the next ×2 or promotion gate. */
export const nextMilestone = (level: number, grade = 0) => {
  if (!EMPIRE_RULES.branches) return (Math.floor(level / 10) + 1) * 10;
  const m = nextBranchMilestone(level), g = nextGradeAt(grade);
  return Math.min(m ?? Infinity, g !== null && g > level ? g : Infinity);
};
/** The supervisor level-up as a bulk step (banks this branch first, then levels it). */
export const levelStep = (n: number, now: number): BulkStep => c => {
  const d = dungeonOf(c, n);
  if (!d.manager || isInterim(d) || gradeWaiting(d)) return null; // Next / Max never level past a waiting promotion
  const cost = managerLevelCost(n, d.manager.level);
  if (!Number.isFinite(cost)) return null;
  return { cost, next: levelUpManager(claimIncome(c, n, now, addXp), n) };
};

export type BranchState = 'unsupervised' | 'interim' | 'supervised';
/** Rules batch 1: promote branch n's supervisor one grade (takings ×2; costs `gradeHours` of takings; needs its gate). */
export function promoteBranch(c: CompanyState, n: number, now: number): CompanyState {
  const d = dungeonOf(c, n);
  if (!EMPIRE_RULES.branches || !d.manager || isInterim(d)) throw new Error('No supervisor to promote here.');
  if (!gradeWaiting(d)) throw new Error(`Promotion needs level ${nextGradeAt(gradeOf(d)) ?? '–'}.`);
  const cost = gradePrice(n, d.manager.level, gradeOf(d));
  if (c.gold < cost) throw new Error(`Not enough gold (${cost} needed).`);
  const paid = claimIncome(c, n, now, addXp), pd = dungeonOf(paid, n);
  return { ...paid, gold: paid.gold - cost, dungeons: paid.dungeons.map(x => (x.n === n ? { ...pd, manager: { ...pd.manager!, grade: gradeOf(pd) + 1 } as DungeonState['manager'] } : x)) };
}
export interface BranchRow {
  n: number; d: DungeonState; state: BranchState;
  level: number; rate: number; cycle: number; perCycle: number;
  /** Takings ×N at the next milestone level (today: every 10th, ×2). */
  milestone: { at: number; mult: number; last: number };
  /** Hire price (unsupervised) or the bulk plan (supervised). */
  hire?: { cost: number }; plan?: BulkPlan; gainPerHour?: number;
  /** Rules batch 1: the supervisor's grade, and the promotion waiting at its gate (the buy button becomes Promote). */
  grade: number; promote?: { cost: number };
}
/** One row per cleared dungeon of the active track, in dungeon order. */
export function branchRows(c: CompanyState, mode: BulkMode, now: number): BranchRow[] {
  return c.dungeons.filter(d => d.cleared || d.manager).map(d => {
    const state: BranchState = !d.manager ? 'unsupervised' : isInterim(d) ? 'interim' : 'supervised';
    const level = d.manager?.level ?? 1;
    const rate = d.manager && !interimWaiting(d) ? branchRate(c, d) : 0;
    const cycle = cycleSeconds(d.n);
    const at = nextMilestone(level, gradeOf(d));
    const row: BranchRow = { n: d.n, d, state, level, rate, cycle, perCycle: (rate * cycle) / 3600, milestone: { at, mult: 2, last: at - 10 }, grade: gradeOf(d) };
    if (state === 'supervised' && gradeWaiting(d)) row.promote = { cost: gradePrice(d.n, level, gradeOf(d)) };
    if (state === 'unsupervised') row.hire = { cost: managerCost(d.n) };
    if (state === 'supervised') {
      row.plan = bulkPlan(c, levelStep(d.n, now), mode, at - level);
      row.gainPerHour = row.plan.count ? branchRate(c, d, level + row.plan.count) - rate : 0;
    }
    return row;
  });
}
export const totalTakings = (c: CompanyState) => c.dungeons.reduce((t, d) => t + (d.manager && !interimWaiting(d) ? branchRate(c, d) : 0), 0);

/** One purchase in Level all's plan. */
export interface LevelAllBuy { n: number; kind: 'hire' | 'level' | 'promote'; cost: number; gain: number; payback: number }
export interface LevelAllPlan { buys: LevelAllBuy[]; levels: number; hires: number; promotions: number; cost: number; gain: number; after: CompanyState;
  /** Why it buys nothing: no supervisor yet, nothing pays back inside the window, or not enough gold. */
  reason: string | null }
/**
 * "Level all, best value first" inside a payback window: repeatedly buy the single hire or supervisor level whose
 * price ÷ extra takings an hour is lowest, as long as it pays back inside `window` hours and the wallet covers it.
 * Never buys outside the window; ties go to the shallower dungeon. Pure; `after` is the company it leaves.
 */
export function levelAllPlan(c0: CompanyState, window: number, now: number, maxBuys = 2000): LevelAllPlan {
  let c = c0;
  const buys: LevelAllBuy[] = [];
  let anyCandidate = false, anyInWindow = false;
  for (let k = 0; k < maxBuys; k++) {
    let best: LevelAllBuy | null = null;
    for (const d of c.dungeons) {
      if (!d.cleared && !d.manager) continue;
      let cand: LevelAllBuy | null = null;
      if (!d.manager) { const cost = managerCost(d.n), gain = branchRate(c, { ...d, manager: { level: 1 } }, 1); cand = { n: d.n, kind: 'hire', cost, gain, payback: gain > 0 ? cost / gain : Infinity }; }
      else if (gradeWaiting(d)) { const cost = gradePrice(d.n, d.manager.level, gradeOf(d)), gain = branchRate(c, d, d.manager.level, gradeOf(d) + 1) - branchRate(c, d); cand = { n: d.n, kind: 'promote', cost, gain, payback: gain > 0 ? cost / gain : Infinity }; }
      else if (!isInterim(d)) { const cost = managerLevelCost(d.n, d.manager.level), gain = branchRate(c, d, d.manager.level + 1) - branchRate(c, d); cand = { n: d.n, kind: 'level', cost, gain, payback: gain > 0 ? cost / gain : Infinity }; }
      if (!cand || !Number.isFinite(cand.cost)) continue;
      anyCandidate = true;
      if (cand.payback > window) continue;
      anyInWindow = true;
      if (cand.cost > c.gold) continue;
      if (!best || cand.payback < best.payback) best = cand;
    }
    if (!best) break;
    c = best.kind === 'hire' ? hireManager(c, best.n, now) : best.kind === 'promote' ? promoteBranch(c, best.n, now) : levelUpManager(claimIncome(c, best.n, now, addXp), best.n);
    buys.push(best);
  }
  const reason = buys.length ? null : !anyCandidate ? 'Hire a supervisor first' : !anyInWindow ? `Nothing pays back within ${windowLabel(window as PaybackWindow)}` : 'Not enough gold yet';
  return { buys, levels: buys.filter(b => b.kind === 'level').length, hires: buys.filter(b => b.kind === 'hire').length, promotions: buys.filter(b => b.kind === 'promote').length, cost: buys.reduce((t, b) => t + b.cost, 0), gain: buys.reduce((t, b) => t + b.gain, 0), after: c, reason };
}
/** Run Level all for real (the same greedy plan on the live company). */
export const levelAll = (c: CompanyState, window: number, now: number) => levelAllPlan(c, window, now).after;
/** Run a row's bulk plan for real. */
export const levelBranch = (c: CompanyState, n: number, count: number, now: number) => runPlan(c, levelStep(n, now), count);

/** v1.0 copy fix C-13: what a supervisor level adds in dungeon n (25% at D1–D4, 15% after), and the ×2 every 10th. */
export const levelPctAt = (n: number) => (n > SUPERVISOR_INCOME.lateFrom ? SUPERVISOR_INCOME.lateLevelPct : SUPERVISOR_INCOME.levelPct);
export const supervisorRuleText = (n: number) => `Every level adds ${levelPctAt(n)}% income; every 10th level doubles it.`;
/** The multiplier a supervisor at `level` gives in dungeon n (re-exported for the rows). */
export { managerMult };

// ---------- rules batch 1: the save migration (supervisor levels → branch levels at equal or better takings) ----------
/** The company marker for "supervisor levels are branch levels" (absent = today's supervisor levels). */
export const BRANCH_RULES_VERSION = 1;
/**
 * The branch level and grade that pay at least what today's supervisor at `oldLevel` pays in dungeon `d` (before
 * talents, synergies and shares, which apply to both alike): the smallest level whose takings, with the grades its
 * level has reached bought (at most two, as C2 §3.2's settled branch), reach today's rate. No player earns less on update.
 */
export function migratedLevel(d: DungeonState, oldLevel: number, staff: number): { level: number; grade: number } {
  const old = incomePerHour(d.n, totalLevels(d), staff, incomeTiles(d), oldLevel);
  // The closest takings at or above today's rate, over every level and every grade that level allows (a grade not yet
  // bought waits as a promotion, which the player buys like any other).
  let best = { level: 1000, grade: 2, takings: Infinity };
  for (let level = 1; level <= 1000; level++) for (let grade = 0; grade <= Math.min(2, BRANCH_GRADE_GATES.filter(g => level >= g).length); grade++) {
    const t = branchTakings(d.n, level, grade);
    if (t >= old && t < best.takings) best = { level, grade, takings: t };
  }
  return { level: best.level, grade: best.grade };
}
const BRANCH_GRADE_GATES = BRANCH.gradeAt;
/** Migrate every supervised dungeon of every track (active and parked) once; the Interim Supervisor keeps level 1. */
export function migrateBranches(c: CompanyState): CompanyState {
  if (!EMPIRE_RULES.branches || (c as CompanyState & { branchRules?: number }).branchRules === BRANCH_RULES_VERSION) return c;
  const move = (d: DungeonState): DungeonState => {
    if (!d.manager || isInterim(d)) return d;
    const staff = Math.min(stationedIn(d).length, d.staffAtClaim ?? stationedIn(d).length);
    const { level, grade } = migratedLevel(d, d.manager.level, staff);
    return { ...d, manager: { ...d.manager, level, ...(grade ? { grade } : {}) } as DungeonState['manager'] };
  };
  const divisions = c.divisions ? Object.fromEntries(Object.entries(c.divisions).map(([k, list]) => [k, list?.map(move)])) as CompanyState['divisions'] : undefined;
  return { ...c, dungeons: c.dungeons.map(move), ...(divisions ? { divisions } : {}), branchRules: BRANCH_RULES_VERSION } as CompanyState;
}
