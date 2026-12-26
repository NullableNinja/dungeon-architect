/**
 * v1.0 E2b (docs/71 §2.2): what the Overtime run stores beyond E2's contract (`contract.ts` EndlessRun), and its repair.
 *
 * The run lives at `company.endless.run` (E2's slice). E2 reads only `run` present/absent and `done`; E2's repairRun
 * keeps the contract fields sane and passes the rest through, so `runExtras` re-checks E2b's own fields on every read.
 * The Nemesis's memory of the Endless Dungeon lives beside the run at `company.endless.nemesis` (E2b's).
 */
import type { BossGate } from '../types';
import type { Hero } from '../heroes';
import type { NemesisCause } from '../nemesis';
import type { EndlessBank, EndlessRun } from './contract';

/** Overtime's hard ceiling (docs/71 §2.2 step 6). */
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
  party: Pick<Hero, 'id' | 'name' | 'classId' | 'look' | 'maxHp'>[];
  /** What the floor banked (after the shift's gold cap). */
  pay: { gold: number; souls: number; xp: number; crates: number; rare: number };
  raiderPct?: number;
  nemesisLine?: string; beatenBy?: NemesisCause;
  lostAt?: BossGate | 'board';
}
export type RunEnd = 'clocked_out' | 'fell' | 'max_floor';
export interface RunLogLine { floor: number; kind: FloorKind; held: boolean; gold: number; raiderPct?: number }
/** What a finished run paid and why it ended: the results summary. */
export interface RunSummary {
  run: number; tier: number; end: RunEnd;
  held: number; reached: number; bestBefore: number;
  paid: EndlessBank & { xp: number }; items: string[];
  log: RunLogLine[];
  lostAt?: FloorReport['lostAt'];
}
/** E2b's fields on the run, beside E2's contract fields. */
export interface RunExtras {
  /** Run cards (card ids), the card shrines that have dealt, and a deal waiting for a pick. */
  cards: string[]; dealt: number[]; offer?: string[];
  /** Crew XP banked (paid with the bank). */
  xp: number;
  log: RunLogLine[];
  report?: FloorReport;
  /** Set when the run is paid, with `done`. */
  summary?: RunSummary;
}
export type OvertimeRun = EndlessRun & RunExtras;
export interface EndlessNemesisMemory { beaten: number; escaped: number; counter?: NemesisCause; last?: { floor: number; won: boolean; by?: NemesisCause } }
declare module './state' {
  interface EndlessState {
    /** E2b: the Nemesis's memory of your Endless Dungeon (docs/71 §2.2 step 4). Absent = never met. */
    nemesis?: EndlessNemesisMemory;
  }
}

const whole = (v: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const strings = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string' && s.length <= 64))].slice(0, max) : []);
const numbers = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((s): s is number => Number.isInteger(s) && s >= 0 && s < 1000))].slice(0, max) : []);
const ENDS: readonly RunEnd[] = ['clocked_out', 'fell', 'max_floor'];
const logOf = (v: unknown): RunLogLine[] => (Array.isArray(v) ? v.filter((x): x is RunLogLine => !!obj(x) && Number.isFinite((x as RunLogLine).floor)).slice(-MAX_FLOORS).map(x => ({
  floor: whole(x.floor), kind: x.kind === 'raider' || x.kind === 'nemesis' ? x.kind : 'party', held: !!x.held, gold: whole(x.gold),
  ...(Number.isFinite(x.raiderPct) ? { raiderPct: Math.min(100, Math.max(0, x.raiderPct!)) } : {}),
})) : []);

/** E2b's fields of a stored run, checked (anything malformed is dropped or reset; nothing banked is touched). */
export function runExtras(run: EndlessRun): OvertimeRun {
  const r = run as EndlessRun & Partial<Record<keyof RunExtras, unknown>>;
  const out: OvertimeRun = { ...run, cards: strings(r.cards, 50), dealt: numbers(r.dealt, 50), xp: whole(r.xp), log: logOf(r.log) };
  const offer = strings(r.offer, 4);
  if (offer.length) out.offer = offer; else delete out.offer;
  const rep = obj(r.report);
  if (rep && Array.isArray(rep.steps) && Number.isFinite(rep.floor)) out.report = rep as unknown as FloorReport; else delete out.report;
  const s = obj(r.summary);
  if (s && typeof s.end === 'string' && (ENDS as readonly string[]).includes(s.end)) {
    const p = obj(s.paid) ?? {};
    out.summary = { run: whole(s.run), tier: whole(s.tier), end: s.end as RunEnd, held: whole(s.held), reached: whole(s.reached), bestBefore: whole(s.bestBefore),
      paid: { gold: whole(p.gold), souls: whole(p.souls), crates: whole(p.crates, 100), rareCrates: whole(p.rareCrates, 100), xp: whole(p.xp) },
      items: strings(s.items, 100), log: logOf(s.log), ...(typeof s.lostAt === 'string' ? { lostAt: s.lostAt as RunSummary['lostAt'] } : {}) };
  } else delete out.summary;
  return out;
}
/** The Nemesis memory, checked. */
export function repairNemesisMemory(raw: unknown): EndlessNemesisMemory | undefined {
  const n = obj(raw);
  if (!n) return undefined;
  return { beaten: whole(n.beaten), escaped: whole(n.escaped), ...(obj(n.counter) ? { counter: n.counter as NemesisCause } : {}), ...(obj(n.last) ? { last: n.last as EndlessNemesisMemory['last'] } : {}) };
}
