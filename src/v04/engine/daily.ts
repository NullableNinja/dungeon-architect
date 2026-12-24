import { createRng } from '../../engine/rng';
import { UNLOCKS } from './data';
import { newStats, type LifetimeStats } from './lifetime';
import { openChest } from './treasury';
import type { CompanyState } from './company';
import { CLASS_IDS, type ClassId } from './types';

/**
 * v0.7 Daily Shift Briefing (design §7). Three objectives per local day, rolled from the company seed and the date
 * string (yyyy-mm-dd). The engine never reads the clock: callers pass the date in (see `localDateKey`). Progress is a
 * lifetime counter minus the snapshot (`base`) taken when the briefing was rolled.
 */
export const OBJECTIVE_KINDS = ['down', 'down_class', 'win', 'upgrade', 'hire', 'merge', 'chest', 'collect', 'traps'] as const;
export type ObjectiveKind = typeof OBJECTIVE_KINDS[number];
export interface DailyObjective { id: string; kind: ObjectiveKind; target: number; base: number; classId?: ClassId }
export interface DailyState {
  date: string; objectives: DailyObjective[]; claimed: boolean[];
  /**
   * Days with all three objectives claimed (v1.0 readiness #12: a punch card, never reset by a missed day; it counted
   * consecutive days before), the last on `lastComplete`.
   */
  streak: number; lastComplete: string | null;
  /**
   * v1.0 readiness #12 (Priya's rule 1: nothing you earned expires): what the last briefing had finished but not claimed
   * when the day turned, filed on the player's behalf (its gems, and the Supply Crate when that finished all three).
   * Optional; absent when nothing was waiting.
   */
  carried?: DailyCarried;
}
/** v1.0 readiness #12: the rewards filed from a finished but unclaimed briefing (`from` is its date). */
export interface DailyCarried { from: string; objectives: number; gems: number; crate: boolean }
export const DAILY_REWARD = { perObjective: 5, allThree: 'supply' as const, streakDays: 7, streakGems: 20 };

/** [min, max] target per kind (design §7 where given; the rest are Claude calls). */
export const TARGETS: Record<ObjectiveKind, [number, number]> = {
  down: [6, 20], down_class: [2, 5], win: [1, 3], upgrade: [2, 5], hire: [1, 2], merge: [1, 3], chest: [1, 1], collect: [1, 1], traps: [3, 8],
};
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const isDateKey = (s: unknown): s is string => typeof s === 'string' && DATE.test(s) && !Number.isNaN(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));
/** The local calendar day of a Date, as yyyy-mm-dd (UI helper; pass `new Date()`). */
export const localDateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** The calendar day before a yyyy-mm-dd key. */
export function previousDay(date: string): string {
  const t = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) - 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

const fail = (message: string): never => { throw new Error(message); };
const statsOf = (c: CompanyState): LifetimeStats => c.stats ?? newStats();

/** The lifetime counter an objective reads. */
export function counterFor(c: CompanyState, o: Pick<DailyObjective, 'kind' | 'classId'>): number {
  const s = statsOf(c);
  switch (o.kind) {
    case 'down': return s.heroesDowned;
    case 'down_class': return o.classId ? s.heroesDownedByClass[o.classId] ?? 0 : 0;
    case 'win': return s.raidsWon;
    case 'upgrade': return s.upgrades;
    case 'hire': return s.hires;
    case 'merge': return s.merges;
    case 'chest': return s.chestsOpened;
    case 'collect': return s.collects;
    case 'traps': return s.trapHits;
  }
}

/** Kinds this company can work on today: merging needs the Blacksmith, collecting needs a supervisor. */
export function eligibleKinds(c: CompanyState): ObjectiveKind[] {
  return OBJECTIVE_KINDS.filter(k => (k !== 'merge' || c.rank >= UNLOCKS.blacksmith) && (k !== 'collect' || c.dungeons.some(d => d.manager)));
}

/** Today's three objectives, deterministic from the company seed and the date (snapshots taken from `c`). */
export function rollObjectives(c: CompanyState, date: string): DailyObjective[] {
  const rng = createRng(c.seed, `v07-daily:${date}`);
  const pool = eligibleKinds(c);
  const out: DailyObjective[] = [];
  while (out.length < 3 && pool.length) {
    const kind = pool.splice(Math.floor(rng.nextFloat() * pool.length), 1)[0]!;
    const [lo, hi] = TARGETS[kind];
    const target = lo + Math.floor(rng.nextFloat() * (hi - lo + 1));
    const classId = kind === 'down_class' ? CLASS_IDS[Math.floor(rng.nextFloat() * CLASS_IDS.length)]! : undefined;
    const o: DailyObjective = { id: `${date}:${out.length}:${kind}`, kind, target, base: 0, ...(classId ? { classId } : {}) };
    out.push({ ...o, base: counterFor(c, o) });
  }
  return out;
}

/**
 * Roll the briefing for `date` if the stored one is for another day. v1.0 readiness #12: the streak always carries over
 * (a missed day never resets it), and whatever the old briefing had finished but not claimed is filed first, so a
 * finished objective never expires at midnight (`carried` says what was filed).
 */
export function ensureDaily(c: CompanyState, date: string): CompanyState {
  if (!isDateKey(date)) fail('Invalid date.');
  if (c.daily?.date === date) return c;
  if (c.daily && date < c.daily.date) return c; // review M2: the clock went back; never re-roll an earlier day
  const filed = fileUnclaimed(c);
  const prev = filed.daily;
  const objectives = rollObjectives(filed, date);
  const carried = c.daily ? carriedBetween(c, filed) : null;
  return { ...filed, daily: { date, objectives, claimed: objectives.map(() => false), streak: prev?.streak ?? 0, lastComplete: prev?.lastComplete ?? null, ...(carried ? { carried } : {}) } };
}
/** v1.0 readiness #12: claim every finished, unclaimed objective of the stored briefing (as the player would have). */
function fileUnclaimed(c: CompanyState): CompanyState {
  let next = c;
  (c.daily?.objectives ?? []).forEach((o, i) => { if (!next.daily!.claimed[i] && objectiveDone(next, o)) next = claimObjective(next, i); });
  return next;
}
/** v1.0 readiness #12: what `fileUnclaimed` filed between `before` and `after` (null when nothing). */
function carriedBetween(before: CompanyState, after: CompanyState): DailyCarried | null {
  const objectives = after.daily!.claimed.filter(Boolean).length - before.daily!.claimed.filter(Boolean).length;
  if (objectives <= 0) return null;
  const crate = !before.daily!.claimed.every(Boolean) && after.daily!.claimed.every(Boolean);
  return { from: before.daily!.date, objectives, gems: (after.gems ?? 0) - (before.gems ?? 0), crate };
}

export const objectiveProgress = (c: CompanyState, o: DailyObjective) => Math.max(0, Math.min(o.target, counterFor(c, o) - o.base));
export const objectiveDone = (c: CompanyState, o: DailyObjective) => objectiveProgress(c, o) >= o.target;
/** Objectives claimed so far today. */
export const claimedCount = (c: CompanyState) => (c.daily?.claimed ?? []).filter(Boolean).length;
/** Objectives finished but not yet claimed. */
export const claimableCount = (c: CompanyState) => (c.daily?.objectives ?? []).filter((o, i) => !c.daily!.claimed[i] && objectiveDone(c, o)).length;

/**
 * Claim one finished objective: 5 gems. Claiming the third also opens a free Supply Crate and adds a day to the streak;
 * every 7th complete day pays +20 gems (v1.0 readiness #12: complete days, not days in a row).
 */
export function claimObjective(c: CompanyState, index: number): CompanyState {
  const daily = c.daily ?? fail('No briefing today yet.');
  const o = daily!.objectives[index] ?? fail('No such objective.');
  if (daily!.claimed[index]) fail('Already claimed.');
  if (!objectiveDone(c, o!)) fail(`Not done yet (${objectiveProgress(c, o!)}/${o!.target}).`);
  const claimed = daily!.claimed.map((x, i) => x || i === index);
  let next: CompanyState = { ...c, gems: (c.gems ?? 0) + DAILY_REWARD.perObjective, daily: { ...daily!, claimed } };
  if (claimed.every(Boolean)) {
    const streak = daily!.lastComplete === daily!.date ? daily!.streak : daily!.streak + 1; // v1.0 readiness #12: no reset
    next = openChest(next, DAILY_REWARD.allThree, { free: true }).company;
    next = { ...next, daily: { ...next.daily!, streak, lastComplete: daily!.date } };
    if (streak % DAILY_REWARD.streakDays === 0) next = { ...next, gems: next.gems + DAILY_REWARD.streakGems };
  }
  return next;
}

/** Save repair: a malformed briefing is dropped (it re-rolls for today); a good one keeps its snapshots and streak. */
export function repairDaily(raw: unknown): DailyState | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Partial<DailyState>;
  if (!isDateKey(d.date) || !Array.isArray(d.objectives) || !d.objectives.length || d.objectives.length > 3) return null;
  const whole = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const objectives: DailyObjective[] = [];
  for (const o of d.objectives as Partial<DailyObjective>[]) {
    if (!o || !(OBJECTIVE_KINDS as readonly string[]).includes(o.kind as string) || !whole(o.target) || !(o.target! >= 1) || !whole(o.base)) return null;
    if (o.kind === 'down_class' && !(CLASS_IDS as readonly string[]).includes(o.classId as string)) return null;
    objectives.push({ id: typeof o.id === 'string' ? o.id : `${d.date}:${objectives.length}:${o.kind}`, kind: o.kind as ObjectiveKind, target: Math.floor(o.target!), base: Math.floor(o.base!), ...(o.kind === 'down_class' ? { classId: o.classId } : {}) });
  }
  const claimed = objectives.map((_, i) => Array.isArray(d.claimed) && d.claimed[i] === true);
  // v1.0 readiness #12: a well-formed `carried` note is kept; anything else is dropped (absent stays absent).
  const k = d.carried as Partial<DailyCarried> | undefined;
  const carried = k && typeof k === 'object' && isDateKey(k.from) && whole(k.objectives) && k.objectives! >= 1 && k.objectives! <= 3 && whole(k.gems) && typeof k.crate === 'boolean'
    ? { carried: { from: k.from, objectives: Math.floor(k.objectives!), gems: Math.floor(k.gems!), crate: k.crate } } : {};
  return { date: d.date, objectives, claimed, streak: whole(d.streak) ? Math.floor(d.streak!) : 0, lastComplete: isDateKey(d.lastComplete) ? d.lastComplete : null, ...carried };
}
