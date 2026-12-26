/**
 * Package C rules batch 1 (docs/proposals/pkg-C §2, §3; C2 economy model §3.1 and §8): the Branch Offices numbers and
 * the welcome-back in-tray, as a leaf module (its only import is the leaf econV2) so data05 and dungeon can read it without a cycle.
 *
 * `EMPIRE_RULES.branches` switches every supervised dungeon from today's supervisor maths (`incomePerHour` ×
 * `managerMult`, levels ×1.32, the staff and tile terms, the offline taper and its 8 / 12 h cap) to branch takings:
 * B_n × L × 2^(milestones) × 2^(grade), levels ×1.06, three supervisor promotions (grades), no staff needed, and a hard
 * in-tray of `trayHours` of takings while away. Off = today's rules exactly (the simulator's "before" row).
 */
import { ECON_V2, tierStep } from './econV2'; // economy v2 proposal (docs/70), off

export const EMPIRE_RULES = {
  /** Branch Offices takings, prices and grades (rules batch 1). */
  branches: false,
  /** Hours of takings a branch fills while you are away (lead decision: 30 min). Only read with `branches`. */
  trayHours: 0.5,
  /** The simulator's knob on C2's q (branch takings and prices together; 1 = the proposal's 3 gold an hour at D1). */
  takingsScale: 1,
};

export const BRANCH = {
  /** Base takings at level 1: `base` × `growth`^(n − 1) gold an hour (C2 q = 0.001 of D1's raid gold an hour). */
  base: 3, growth: 1.42,
  /** Level L → L + 1 costs base × `tau0` hours × `levelGrowth`^(L − 1) (level 1 → 2 pays back in 15 min). */
  tau0: 0.25, levelGrowth: 1.06,
  /** Takings ×2 at each of these levels ("the bar runs twice as fast"), then ×2 at each of `takingsAt`. */
  speedAt: [25, 50, 100] as readonly number[], takingsAt: [200, 300, 400, 500] as readonly number[],
  /** Supervisor promotions (grades): grade k needs level `gradeAt[k]`, doubles the takings, costs `gradeHours` of them. */
  gradeAt: [25, 100, 200] as readonly number[], gradeHours: 0.75,
  /** Hire = `hireMult` × the price of level `hireLevel`. */
  hireMult: 5, hireLevel: 15,
  /** Souls and gear dust keep today's per-supervisor rates, read at min(level, this) (C2: "keep today's"). */
  legacyLevelCap: 20,
  /** The Interim Supervisor runs its branch at this level (its 25% share), and "Make it permanent" keeps it: a first branch that visibly pays. */
  interimLevel: 25,
};
export const GRADE_NAMES = ['Supervisor', 'Shift Lead', 'Branch Manager', 'Regional Manager'] as const;

const cap = (x: number) => (Number.isFinite(x) ? Math.min(x, Number.MAX_VALUE / 1e6) : Number.MAX_VALUE / 1e6);
const lvl = (level: number) => Math.max(1, Math.floor(Number.isFinite(level) ? level : 1));
const grd = (grade: number | undefined) => Math.max(0, Math.min(BRANCH.gradeAt.length, Math.floor(Number.isFinite(grade ?? 0) ? grade ?? 0 : 0)));
export const branchBase = (n: number) => cap(BRANCH.base * EMPIRE_RULES.takingsScale * tierStep(Math.max(1, n), BRANCH.growth, ECON_V2.branchLateGrowth)); // economy v2: today's growth^(n − 1) while off
/** How many ×2 milestones level L has passed. */
export const branchMilestones = (level: number) => { const l = lvl(level); return BRANCH.speedAt.filter(m => l >= m).length + BRANCH.takingsAt.filter(m => l >= m).length; };
export const nextBranchMilestone = (level: number) => [...BRANCH.speedAt, ...BRANCH.takingsAt].find(m => m > lvl(level)) ?? null;
/** Gold an hour branch n pays at level L and grade g (before talents, synergies, the Interim share and shares). */
export const branchTakings = (n: number, level: number, grade = 0) => cap(branchBase(n) * lvl(level) * 2 ** (branchMilestones(level) + grd(grade)));
export const branchLevelPrice = (n: number, level: number) => cap(Math.max(1, Math.round(branchBase(n) * BRANCH.tau0 * BRANCH.levelGrowth ** (lvl(level) - 1))));
export const branchHirePrice = (n: number) => cap(Math.max(1, Math.round(BRANCH.hireMult * branchBase(n) * BRANCH.tau0 * BRANCH.levelGrowth ** (BRANCH.hireLevel - 1))));
/** The next grade's gate level, or null at the top grade. */
export const nextGradeAt = (grade = 0) => BRANCH.gradeAt[grd(grade)] ?? null;
export const gradePrice = (n: number, level: number, grade = 0) => cap(Math.max(1, Math.round(BRANCH.gradeHours * branchTakings(n, level, grade))));
/** Hours of pay a stretch away banks: present time in full, then at most the in-tray. */
export const trayPayHours = (present: number, hours: number) => Math.max(0, present) + Math.min(Math.max(0, hours - present), EMPIRE_RULES.trayHours);
/** The level today's souls and gear dust are read at. */
export const legacyLevel = (level: number) => Math.min(lvl(level), BRANCH.legacyLevelCap);
