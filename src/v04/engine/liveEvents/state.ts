/**
 * Live events · the save slice `CompanyState.liveEvents` (doc 72 §10, doc 78 §3.2). Optional: absent means "never
 * started". `repairLiveEvents` is the pure migration and repair the lead registers in save.ts; it never invents a slice.
 * The instance id `<eventId>@<week>` grants each milestone once.
 */
import { HOOKS } from './config';
import { repairSubSlices } from './plugins';

export type MultiplierChoice = 1 | 2 | 5;
export type AutoMultiplier = 'off' | 'smart' | 'always2';
export type JobKind = 'stickers' | 'repel' | 'multiplier' | 'games' | 'upgrade';
export const JOB_KINDS: readonly JobKind[] = ['stickers', 'repel', 'multiplier', 'games', 'upgrade'];
/** One Today's Job: drawn for `day`, progress = counter now − `base`. */
export interface EventJob { day: number; kind: JobKind; target: number; base: number }
/** Counters for the current instance (Today's Job and the hub read them). */
export interface EventCounts { stickers: number; jackpots: number; repels: number; multipliers: number; games: number; rolls: number }
/** What the last landing paid (the board's float and the tray/streak readouts). */
export interface EventHit { move: number; tile: number; bp: number; mult: MultiplierChoice; kind: 'sticker' | 'jackpot' | 'slip' | 'none'; streak: number; slips: number }
/** The finale of the last instance (shown once by the hub, then dismissed). */
export interface EventFinale { instance: string; steps: number; paidSteps: number; envelopes: number; gold: number; souls: number; gems: number; redTape: number; tickets: number; swag: number; crates: string[] }

export interface LiveEventsState {
  v: 1;
  /** `<eventId>@<week>`; '' before the first event. */
  instance: string;
  /** 30, or 15 for a welcome week. */
  steps: number;
  bp: number;
  /** Steps claimed so far (in order). */
  claimed: number;
  /** Overtime Envelopes opened after the last step. */
  envelopes: number;
  /** The events' Red Tape tray (0–60) and the last local day it filled. */
  redTape: number;
  trayDay: number;
  /** Pending Tray slips (0–5) and the Productivity streak. */
  slips: number;
  streak: number;
  stubs: number;
  tickets: number;
  /** Swag Bags held (the Binder, E3c, opens them). */
  swag: number;
  /** The Multiplier armed for the next roll (hand play), and Auto's chip. */
  mult: MultiplierChoice;
  auto: AutoMultiplier;
  /** Mini-game plays so far (seeds the next draw: a reload never re-draws). */
  plays: number;
  jobs: EventJob[];
  /** The last local day a job was drawn. */
  jobDay: number;
  counts: EventCounts;
  /** The clock guard: the furthest local day seen; earlier days freeze events. */
  maxLocalDay: number;
  /** The raid move the hooks last read (so a landing is counted once). */
  cursor?: { seed: string; moves: number };
  hit?: EventHit;
  /** Fire Drill: the week it applies to, whether you played in it, and a Rain Check hour running until `rainUntil` (ms). */
  drill?: { week: number; played: boolean; rainUntil?: number; rainUsed?: boolean };
  finale?: EventFinale;
  /** Whether the opening note has been read. */
  welcomed?: boolean;
}

export const emptyCounts = (): EventCounts => ({ stickers: 0, jackpots: 0, repels: 0, multipliers: 0, games: 0, rolls: 0 });
export function newLiveEvents(day: number): LiveEventsState {
  return { v: 1, instance: '', steps: 30, bp: 0, claimed: 0, envelopes: 0, redTape: 0, trayDay: day - 1, slips: 0, streak: 0, stubs: 0, tickets: 0, swag: 0,
    mult: 1, auto: 'smart', plays: 0, jobs: [], jobDay: -1, counts: emptyCounts(), maxLocalDay: day };
}

const int = (v: unknown, lo = 0, hi = Number.MAX_SAFE_INTEGER): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Pure repair of a loaded slice. Absent (undefined/null) stays absent; anything malformed is rebuilt from what is valid. */
export function repairLiveEvents(raw: unknown): LiveEventsState | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!isObj(raw)) return undefined;
  const day = int(raw.maxLocalDay, 0);
  const counts = isObj(raw.counts) ? raw.counts : {};
  const out: LiveEventsState = {
    v: 1,
    instance: typeof raw.instance === 'string' && /^([a-z_]+@-?\d+)?$/.test(raw.instance) ? raw.instance : '',
    steps: raw.steps === 15 ? 15 : 30,
    bp: num(raw.bp), claimed: int(raw.claimed, 0, 30), envelopes: int(raw.envelopes),
    redTape: int(raw.redTape, 0, HOOKS.redTapeCap), trayDay: int(raw.trayDay, -1),
    slips: int(raw.slips, 0, HOOKS.trayMax), streak: int(raw.streak, 0, 1000),
    stubs: int(raw.stubs), tickets: int(raw.tickets), swag: int(raw.swag),
    mult: raw.mult === 2 || raw.mult === 5 ? raw.mult : 1,
    auto: raw.auto === 'off' || raw.auto === 'always2' ? raw.auto : 'smart',
    plays: int(raw.plays),
    jobs: (Array.isArray(raw.jobs) ? raw.jobs : []).filter(isObj).filter(j => JOB_KINDS.includes(j.kind as JobKind)).slice(0, 2)
      .map(j => ({ day: int(j.day), kind: j.kind as JobKind, target: int(j.target, 1, 1000), base: int(j.base) })),
    jobDay: int(raw.jobDay, -1),
    counts: { stickers: int(counts.stickers), jackpots: int(counts.jackpots), repels: int(counts.repels), multipliers: int(counts.multipliers), games: int(counts.games), rolls: int(counts.rolls) },
    maxLocalDay: day,
  };
  if (out.claimed > out.steps) out.claimed = out.steps;
  if (isObj(raw.cursor) && typeof raw.cursor.seed === 'string') out.cursor = { seed: raw.cursor.seed, moves: int(raw.cursor.moves) };
  if (isObj(raw.drill)) {
    const d = raw.drill;
    out.drill = { week: int(d.week, -1_000_000), played: d.played === true, ...(typeof d.rainUntil === 'number' && Number.isFinite(d.rainUntil) ? { rainUntil: d.rainUntil } : {}), ...(d.rainUsed === true ? { rainUsed: true } : {}) };
  }
  if (isObj(raw.finale) && typeof raw.finale.instance === 'string') {
    const f = raw.finale;
    out.finale = { instance: f.instance as string, steps: int(f.steps), paidSteps: int(f.paidSteps), envelopes: int(f.envelopes), gold: num(f.gold), souls: num(f.souls), gems: int(f.gems), redTape: int(f.redTape), tickets: int(f.tickets), swag: int(f.swag), crates: Array.isArray(f.crates) ? f.crates.filter((x): x is string => typeof x === 'string').slice(0, 10) : [] };
  }
  if (raw.welcomed === true) out.welcomed = true;
  // E3b `games`, E3c `season`: kept through their own registered repair (plugins.ts). Their types arrive by augmentation.
  Object.assign(out, repairSubSlices(raw));
  return out;
}
