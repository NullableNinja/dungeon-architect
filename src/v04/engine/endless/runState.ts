/**
 * v1.0 E2b (docs/71 §2.2–§2.4): the Endless run's save state, its tickets, the save repair and the migration from
 * Special Projects' Overtime. Pure functions only; the lead registers `repairEndlessFarm` in saveGuard (through E2's
 * slice repair) and calls `farmFromProjects` once on load.
 *
 * Ethics (carried over from projects.ts, unchanged): tickets refill and wait (never lost, capped at 3), nothing is
 * bought, no paid retry, the bank is always paid, the mode never rotates away.
 */
import type { BossGate } from '../types';
import type { DungeonState } from '../dungeon';
import type { Hero } from '../heroes';
import type { NemesisCause } from '../nemesis';

export const RUN_TICKETS = { cap: 3, refillMs: 8 * 3_600_000, start: 1 } as const;
/** Overtime's hard ceiling (docs/71 §2.2 step 6): an unbeatable crew still ends a run, and the bank is paid. */
export const MAX_FLOORS = 200;

export type FloorKind = 'party' | 'raider' | 'nemesis';
export type StepKind = 'trap' | 'room' | 'campfire' | 'shrine' | 'card' | 'quiet' | 'lap' | 'boss';
/** One beat of a floor, for the board to play back (the party's token walks `path`, then the beat shows). */
export interface FloorStep {
  roll: number | null; path: number[]; tile: number; kind: StepKind; text: string;
  gate?: BossGate;
  /** The heroes' total HP before and after the beat (the raider's HP on a raider floor). */
  before: number; after: number;
  /** Heroes standing after the beat. */
  standing: number;
}
export interface FloorReport {
  floor: number; kind: FloorKind;
  /** Held: the whole party is down (always true on a raider floor: he can't be lost). */
  held: boolean;
  steps: FloorStep[];
  /** The party as it arrived (for the HUD's stand-ups), and its total HP. */
  party: Pick<Hero, 'id' | 'name' | 'classId' | 'look' | 'maxHp'>[];
  /** What the floor banked. */
  pay: { gold: number; souls: number; xp: number; crates: number; rare: number };
  /** Raider floor: the share of his HP knocked off (0–100) and the milestone crates reached. */
  raiderPct?: number;
  /** Nemesis floor: its intro line, and (held) what beat it. */
  nemesisLine?: string; beatenBy?: NemesisCause;
  /** Where a lost floor got through (the boss room they walked out of), for the summary. */
  lostAt?: BossGate | 'board';
  /** A run that held nothing banked a floor-1 consolation (the first run never pays 0). */
  consolation?: true;
}
export interface RunBank { gold: number; souls: number; xp: number; crates: number; rare: number }
export type RunEnd = 'clocked_out' | 'fell' | 'max_floor';
export interface EndlessRun {
  run: number; seed: string; tier: number;
  /** The board as it stood when the run clocked in (the builder is locked during a run, docs/71 §3.4). */
  d: DungeonState;
  /** Floor 1's source dungeon, calibrated at Clock in against this crew (absent on older runs: the level match). */
  from?: number;
  /** The crew posted at clock-in; only they fight. */
  crew: string[];
  /** The floor about to be played (1-based). */
  floor: number;
  crewHp: Record<string, number>;
  /** Run cards from card shrines (card ids), the shrine tiles that have dealt, and a deal waiting for a pick. */
  cards: string[]; dealt: number[]; offer?: string[];
  bank: RunBank;
  /** One compact line per floor played (for the results summary). */
  log: { floor: number; kind: FloorKind; held: boolean; gold: number; raiderPct?: number }[];
  last?: FloorReport;
  /** The run is over (paid). */
  done?: RunEnd;
}
/** What a finished run paid and why it ended: the results summary. */
export interface RunSummary {
  run: number; tier: number; end: RunEnd;
  /** Floors held, the floor reached, and the best before this run. */
  held: number; reached: number; bestBefore: number;
  paid: RunBank; items: string[];
  log: EndlessRun['log'];
  lostAt?: FloorReport['lostAt'];
}
export interface EndlessNemesisMemory { beaten: number; escaped: number; counter?: NemesisCause; last?: { floor: number; won: boolean; by?: NemesisCause } }
export interface EndlessFarm {
  /** Overtime tickets: held now, and when the refill clock last ticked (ms since epoch). */
  tickets: { n: number; at: number };
  run?: EndlessRun;
  /** The deepest floor held in any run. */
  best: number;
  /** Runs started, and lifetime pay (the balance runner's sources). */
  runs: number;
  paid: { gold: number; souls: number; crates: number };
  /** The Nemesis's memory of your Endless Dungeon (docs/71 §2.2 step 4). */
  nemesis?: EndlessNemesisMemory;
  /** Nemesis floors beaten for the first time: +1 permit each (E2 reads `endlessBonusPermits`). */
  firstNemesis?: number;
  /** The last finished run, for the results screen (cleared when filed). */
  summary?: RunSummary;
}

export const emptyBank = (): RunBank => ({ gold: 0, souls: 0, xp: 0, crates: 0, rare: 0 });
export const newFarm = (now: number): EndlessFarm => ({ tickets: { n: RUN_TICKETS.start, at: safeNow(now) }, best: 0, runs: 0, paid: { gold: 0, souls: 0, crates: 0 } });
const safeNow = (now: number) => (Number.isFinite(now) ? Math.max(0, now) : 0);

/** Tickets now: +1 every 8 h up to 3. A clock wound back adds nothing and takes nothing away. */
export function ticketsNow(farm: EndlessFarm | undefined, now: number): { n: number; at: number } {
  const t = safeNow(now);
  if (!farm) return { n: RUN_TICKETS.start, at: t };
  const { n, at } = farm.tickets;
  if (n >= RUN_TICKETS.cap) return { n: RUN_TICKETS.cap, at: Math.max(at, t) };
  if (t <= at) return { n, at };
  const gained = Math.floor((t - at) / RUN_TICKETS.refillMs);
  const next = Math.min(RUN_TICKETS.cap, n + gained);
  return { n: next, at: next >= RUN_TICKETS.cap ? t : at + gained * RUN_TICKETS.refillMs };
}
/** Hours until the next ticket (0 when full). */
export function nextTicketHours(farm: EndlessFarm | undefined, now: number): number {
  const t = ticketsNow(farm, now);
  if (t.n >= RUN_TICKETS.cap) return 0;
  return Math.max(0, (t.at + RUN_TICKETS.refillMs - safeNow(now)) / 3_600_000);
}

// ---------- save repair ----------
const whole = (v: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const strings = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string' && s.length <= 64))].slice(0, max) : []);
const numbers = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((s): s is number => Number.isInteger(s) && s >= 0 && s < 1000))].slice(0, max) : []);
const bankOf = (v: unknown): RunBank => { const b = obj(v) ?? {}; return { gold: whole(b.gold), souls: whole(b.souls), xp: whole(b.xp), crates: whole(b.crates, 100), rare: whole(b.rare, 100) }; };
const hpOf = (v: unknown): Record<string, number> => Object.fromEntries(Object.entries(obj(v) ?? {}).filter((e): e is [string, number] => e[0].length <= 64 && typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] >= 0));
const ENDS: readonly RunEnd[] = ['clocked_out', 'fell', 'max_floor'];
const isDungeon = (v: unknown): v is DungeonState => { const d = obj(v); return !!d && Array.isArray(d.tiles) && d.tiles.length > 0 && !!obj(d.rooms) && !!obj(d.bosses) && typeof d.n === 'number'; };

/**
 * Keep a well-formed farm. A run in progress is kept when its shape is sound; otherwise it is dropped and its bank is
 * lost with it only if the bank itself is unreadable (the ticket was spent; nothing else is lost). `last` (a floor's
 * playback) is display-only and dropped if malformed.
 */
export function repairEndlessFarm(raw: unknown): EndlessFarm | undefined {
  const v = obj(raw);
  if (!v) return undefined;
  const t = obj(v.tickets) ?? {};
  const paid = obj(v.paid) ?? {};
  const out: EndlessFarm = {
    tickets: { n: whole(t.n, RUN_TICKETS.cap), at: whole(t.at) },
    best: whole(v.best, MAX_FLOORS), runs: whole(v.runs),
    paid: { gold: whole(paid.gold), souls: whole(paid.souls), crates: whole(paid.crates) },
  };
  const r = obj(v.run);
  if (r && typeof r.seed === 'string' && r.seed.length <= 200 && isDungeon(r.d) && Number.isFinite(r.floor)) {
    const run: EndlessRun = {
      run: whole(r.run), seed: r.seed, tier: Math.max(1, whole(r.tier, 10_000)), d: r.d as DungeonState,
      crew: strings(r.crew, 500), floor: Math.max(1, whole(r.floor, MAX_FLOORS + 1)), crewHp: hpOf(r.crewHp),
      cards: strings(r.cards, 50), dealt: numbers(r.dealt, 50), bank: bankOf(r.bank),
      log: Array.isArray(r.log) ? (r.log as EndlessRun['log']).filter(x => obj(x) && Number.isFinite(x.floor)).slice(-MAX_FLOORS).map(x => ({ floor: whole(x.floor), kind: x.kind === 'raider' || x.kind === 'nemesis' ? x.kind : 'party', held: !!x.held, gold: whole(x.gold), ...(Number.isFinite(x.raiderPct) ? { raiderPct: Math.min(100, Math.max(0, x.raiderPct!)) } : {}) })) : [],
    };
    const offer = strings(r.offer, 4);
    if (whole(r.from) >= 1) run.from = whole(r.from, 10_000); // E2: calibrated at Clock in (same key order as clockIn)
    if (offer.length) run.offer = offer;
    if (typeof r.done === 'string' && (ENDS as readonly string[]).includes(r.done)) run.done = r.done as RunEnd;
    const last = obj(r.last);
    if (last && Array.isArray(last.steps) && Number.isFinite(last.floor)) run.last = last as unknown as FloorReport;
    out.run = run;
  }
  const n = obj(v.nemesis);
  if (n) out.nemesis = { beaten: whole(n.beaten), escaped: whole(n.escaped), ...(obj(n.counter) ? { counter: n.counter as NemesisCause } : {}), ...(obj(n.last) ? { last: n.last as EndlessNemesisMemory['last'] } : {}) };
  if (whole(v.firstNemesis)) out.firstNemesis = whole(v.firstNemesis, 4);
  const s = obj(v.summary);
  if (s && typeof s.end === 'string' && (ENDS as readonly string[]).includes(s.end)) out.summary = { run: whole(s.run), tier: whole(s.tier), end: s.end as RunEnd, held: whole(s.held), reached: whole(s.reached), bestBefore: whole(s.bestBefore), paid: bankOf(s.paid), items: strings(s.items, 100), log: Array.isArray(s.log) ? (s.log as RunSummary['log']).slice(-MAX_FLOORS) : [], ...(typeof s.lostAt === 'string' ? { lostAt: s.lostAt as RunSummary['lostAt'] } : {}) };
  return out;
}

/**
 * The migration from Special Projects (docs/71 §5): Overtime shift tickets carry over as Endless tickets, and the
 * deepest Overtime floor becomes the Endless best floor. An Overtime shift in progress is clocked out and paid by the
 * caller first (projects.clockOut), so nothing banked is lost. Pure: give it the old `projects` slice.
 */
export function farmFromProjects(projects: { tickets?: { shift?: number }; best?: { overtime?: Record<string, number> } } | undefined, now: number): EndlessFarm {
  const farm = newFarm(now);
  if (!projects) return farm;
  const shift = whole(projects.tickets?.shift, RUN_TICKETS.cap);
  const best = Math.max(0, ...Object.values(projects.best?.overtime ?? {}).map(x => whole(x, MAX_FLOORS)));
  return { ...farm, tickets: { n: Math.max(farm.tickets.n, shift), at: farm.tickets.at }, best };
}
