/**
 * Engine soak bot (tools/soak/README.md). Plays companies for simulated days through the engine's own actions, wrapped
 * exactly the way the app wraps every tap (`V04App` act: withStaffBanking → stampInterim → markPresent → boardTick),
 * under several player policies, and checks the state after every action: numbers, references, progress, timers and a
 * save/load round trip every K checkpoints. It never changes an engine rule; a failure is written as a repro to
 * tools/soak/out/. Entry: tests/soak/engineSoak.test.ts (skipped unless SOAK=1); `npm run soak:engine` shards it.
 */
// @ts-ignore -- Node built-in (this project does not install @types/node; see tools/sim/*.sim.ts)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRng, type SeededRng } from '../../src/engine/rng';
import { buyAttribute, buySoulLevel, equip, hire, levelItem, mergeItems, promote, sellItem, soulCap, toggleLock, unequip, xpToNext } from '../../src/v04/engine/actions';
import type { CompanyState } from '../../src/v04/engine/company';
import { gearDef, monsterText } from '../../src/v04/engine/content';
import { GEAR_MAX_LEVEL, MAX_RANK, MONSTER_LEVEL_CAP } from '../../src/v04/engine/data';
import { addTrap, capacity, dungeonOf, hireManager, hireTemps, levelUpManager, postKey, postsOf, station, unstation, upgradeTile, type Post } from '../../src/v04/engine/dungeon';
import { abandonRaid, applyRecommendedStance, battleStanceOptions, chooseBattleStance, chooseBuild, chooseMemo, choosePath, dismissOutcome, isSkillOffer, lockBattleStance, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { collectAll, markPresent, restampRewound } from '../../src/v04/engine/away';
import { BOARD_MEETING, boardTick, chooseDirective, openEnvelope } from '../../src/v04/engine/boardMeeting';
import { isInterim, stampInterim } from '../../src/v04/engine/firstSession';
import { autoContinuePrep, autoMergeMonsters, autoStaff, relocateTeam, withStaffBanking } from '../../src/v04/engine/staffing';
import { newPlayerCompany } from '../../src/v04/engine/newPlayer';
import { REAL_PLAYER, spend, type SimOptions } from '../../src/v04/engine/simulate';
import { bestFork, bestNudge } from '../../src/v04/engine/forkChoice';
import { claimObjective, ensureDaily, localDateKey, objectiveDone } from '../../src/v04/engine/daily';
import { claimablePages, claimPageReward } from '../../src/v04/engine/album';
import { CHESTS, chestPrice, openChest } from '../../src/v04/engine/treasury';
import { autoMerge, bulkSalvage, bulkSell, reforgeItem, salvageItem } from '../../src/v04/engine/forge';
import { BRANCH_IDS, buyTalent } from '../../src/v04/engine/talents';
import { careerPaths, chooseCareer, CAREER_UNLOCK_LEVEL, renewCareer } from '../../src/v04/engine/careers';
import { hireContract, promoteDonors, promoteMonster } from '../../src/v04/engine/roster';
import { assignDirector, levelUpDirector, recommendDirector } from '../../src/v04/engine/directors';
import { buyoutBlock, investorBuyout } from '../../src/v04/engine/buyout';
import { DIVISION_IDS, divisionBlock, divisionDungeons, switchDivision } from '../../src/v04/engine/divisions';
import { autoRemodel, commitRemodel, designedPlans } from '../../src/v04/engine/remodel';
import { autoStep, fileReport, startBlock, startVisit } from '../../src/v04/engine/siteVisit';
import { VISIT, VOUCHERS } from '../../src/v04/engine/siteVisitData';
import { cashOutAudit, closeAudit, defaultAuditCrew, fightAuditFloor, resolveAuditFloor, startAudit } from '../../src/v04/engine/audit';
import { autoEquip } from '../../src/v04/engine/equip';
import { setStance } from '../../src/v04/engine/stances';
import { STANCE_IDS } from '../../src/v04/engine/battleControls';
import { isEarned, type FeatureId } from '../../src/v04/engine/unlocks';
import { rankCap } from '../../src/v04/engine/economy';
import { COUNTED_STATS } from '../../src/v04/engine/lifetime';
import { defendState, runDefend } from '../../src/v04/ui/defend';
import { actErrorText } from '../../src/v04/ui/act';
import { CORES, RARITY_IDS, SLOTS, SUBS, TRAP_IDS, type Rarity, type Slot } from '../../src/v04/engine/types';
import { invariants as rexInvariants } from '../../tests/audit-probes/rex-helpers';

declare const process: { env: Record<string, string | undefined>; pid: number };

// ---------------------------------------------------------------- configuration
export const POLICY_IDS = ['idle', 'casual', 'real', 'dedicated', 'buyall', 'random', 'chaos'] as const;
export type PolicyId = (typeof POLICY_IDS)[number];
export interface Schedule { sessionsPerDay: number; sessionMin: number }
export interface PolicyDef { id: PolicyId; note: string; schedule: Schedule }
export const POLICIES: Record<PolicyId, PolicyDef> = {
  idle: { id: 'idle', note: 'Idle-only: 4 × 3 min a day; Collect All, the briefing, then Defend under Auto-continue. Buys nothing by hand.', schedule: { sessionsPerDay: 4, sessionMin: 3 } },
  casual: { id: 'casual', note: 'Doc 44 idle schedule (3 × 20 min a day) with the realistic simulator player (REAL_PLAYER) between Auto-continue raids.', schedule: { sessionsPerDay: 3, sessionMin: 20 } },
  real: { id: 'real', note: 'Attentive designer, 4 h a day: REAL_PLAYER + smart forks/nudges + Remodel + greedy Board Meeting directives.', schedule: { sessionsPerDay: 1, sessionMin: 240 } },
  dedicated: { id: 'dedicated', note: 'Dedicated crews in every dungeon plus the Temp Agency, 4 h a day (simulator spend, crew "dedicated").', schedule: { sessionsPerDay: 1, sessionMin: 240 } },
  buyall: { id: 'buyall', note: 'Buy-everything, 2 × 1 h a day: every purchase the UI offers (training, souls, board, hires, supervisors, forge, chests, rooms, traps, temps, contracts, directors) until nothing is affordable, then a raid.', schedule: { sessionsPerDay: 2, sessionMin: 60 } },
  random: { id: 'random', note: 'Random-but-valid, 2 × 1 h a day: random taps from the UI action menu (unlocked features only) and raids with random choices.', schedule: { sessionsPerDay: 2, sessionMin: 60 } },
  chaos: { id: 'chaos', note: 'Random + structure + clock: 6 × 10 min a day, reloads mid-raid, abandons, buyouts, divisions, audits, site visits, remodels, clock jumps forward and back.', schedule: { sessionsPerDay: 6, sessionMin: 10 } },
};

export interface SoakConfig {
  policies: readonly PolicyId[];
  /** Fresh companies (newPlayerCompany) on these seeds. */
  seeds: readonly string[];
  /** Golden save fixture names (tests/fixtures/saves/*.json) to start from; each runs with seed `seeds[0]` for the bot. */
  saves: readonly string[];
  /** Policies that also start from every golden save (the fresh seeds run every policy). */
  savePolicies: readonly PolicyId[];
  /**
   * Chance that an Auto-continue fight re-simulates every stance first (`applyRecommendedStance`, as the app's level-3
   * autopilot does on every fight). It is 3 scratch battles per stance, ~45% of the engine's time, so it is sampled.
   */
  recommendP: number;
  /** Simulated real days per run from a fresh company, and from a golden save. */
  days: number; saveDays: number;
  /** Round trip (save → load → compare) every K checkpoints. */
  roundTripEvery: number;
  /** Wall-clock cap per run (ms); a run that hits it is reported as truncated, not failed. */
  runBudgetMs: number;
  /** Optional shard `i/k`: run every k-th entry of the matrix from i. */
  shard?: { index: number; count: number };
  /** Only these run ids (`policy|start`), for a repro. */
  only?: readonly string[];
  outDir: string;
  fixtureDir: string;
  /** Full invariants after every applied action (slow; for pinning a repro to the exact tap). */
  strict: boolean;
  /** Called after each run (progress line). */
  onRun?: (r: RunSummary) => void;
}

export function configFromEnv(env: Record<string, string | undefined> = process.env): SoakConfig {
  const list = (v: string | undefined, d: readonly string[]) => (v ? v.split(',').map(s => s.trim()).filter(Boolean) : [...d]);
  const fixtureDir = env.SOAK_FIXTURES ?? 'tests/fixtures/saves';
  const allSaves = (() => { try { return (readdirSync(fixtureDir) as string[]).filter(f => f.endsWith('.json')).sort(); } catch { return []; } })();
  const shard = env.SOAK_SHARD?.match(/^(\d+)\/(\d+)$/);
  const policies = list(env.SOAK_POLICIES, POLICY_IDS).filter((p): p is PolicyId => (POLICY_IDS as readonly string[]).includes(p));
  return {
    policies,
    seeds: list(env.SOAK_SEEDS, ['soak-a', 'soak-b', 'soak-c', 'soak-d']),
    saves: env.SOAK_SAVES === 'none' ? [] : list(env.SOAK_SAVES, allSaves),
    savePolicies: list(env.SOAK_SAVE_POLICIES, ['idle', 'buyall', 'random', 'chaos']).filter((p): p is PolicyId => (POLICY_IDS as readonly string[]).includes(p)),
    recommendP: Number(env.SOAK_RECOMMEND_P ?? 0.3),
    strict: env.SOAK_STRICT === '1',
    days: Number(env.SOAK_DAYS ?? 60), saveDays: Number(env.SOAK_SAVE_DAYS ?? 7),
    roundTripEvery: Math.max(1, Number(env.SOAK_ROUNDTRIP_EVERY ?? 25)),
    runBudgetMs: Number(env.SOAK_RUN_BUDGET_S ?? 240) * 1000,
    ...(shard ? { shard: { index: Number(shard[1]), count: Number(shard[2]) } } : {}),
    ...(env.SOAK_ONLY ? { only: env.SOAK_ONLY.split(';').map(s => s.trim()).filter(Boolean) } : {}),
    outDir: env.SOAK_OUT ?? 'tools/soak/out',
    fixtureDir,
  };
}

// ---------------------------------------------------------------- findings
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export interface Finding {
  key: string; severity: Severity; kind: string; message: string; count: number;
  first: { run: string; policy: PolicyId; start: string; seed: string; step: number; day: number; action: string; repro: string };
  runs: string[];
}
export interface RunSummary {
  run: string; policy: PolicyId; start: string; seed: string;
  days: number; targetDays: number; truncated: boolean; wallMs: number;
  steps: number; actions: number; refusals: number; raids: number; wins: number; roundTrips: number; checks: number;
  activeHours: number; final: { rank: number; frontier: number; deepest: number; monsters: number; gold: number; buyouts: number; division: string };
  findings: number;
}
export interface SoakResult { startedAt: string; config: Omit<SoakConfig, 'onRun'>; policies: Record<string, string>; runs: RunSummary[]; findings: Finding[]; refusals: Record<string, number>; slowest: { label: string; ms: number; run: string }[]; timeByAction: Record<string, { n: number; ms: number }> }

const DAY_MS = 86_400_000, HOUR_MS = 3_600_000;
/** The soak's calendar starts at 2027-01-01 UTC (a real epoch, as the app's Date.now() would be). */
export const EPOCH = Date.UTC(2027, 0, 1);
/** docs/44 §6 guard (tests/v10-balance.test.ts LONG_GUARDS): gold under 10^12 by real day 35. */
export const GOLD_CEILING = { day: 35, gold: 1e12 } as const;
const SLOW_ACTION_MS = 2000;
/** Composite steps of the simulator player, not taps the app has (a slow one is not a frozen screen). */
const BOT_ONLY = /^(simSpend|autoRemodel)\b/;
const MAX_RAID_STEPS = 600;
const TAIL = 40;

const canonical = (v: unknown): string => JSON.stringify(sortKeys(JSON.parse(JSON.stringify(v ?? null))));
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}
/** The first differing JSON paths between two canonical values (for a round-trip finding). */
interface Diff { path: string; a: unknown; b: unknown }
function diffPaths(a: unknown, b: unknown, path = '$', out: Diff[] = [], max = 6): Diff[] {
  if (out.length >= max) return out;
  if (a === b) return out;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') { out.push({ path, a, b }); return out; }
  const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
  for (const k of keys) diffPaths((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], Array.isArray(a) ? `${path}[${k}]` : `${path}.${k}`, out, max);
  return out;
}
const diffText = (d: Diff) => `${d.path}: ${short(d.a)} → ${short(d.b)}`;
/** A value that carries nothing: 0, false, null, {}, [] or an object of zeros. */
const empty = (v: unknown): boolean => v === 0 || v === false || v === null || (Array.isArray(v) && v.length === 0)
  || (!!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every(x => x === 0));
const short = (v: unknown) => { const s = JSON.stringify(v); return s === undefined ? 'undefined' : s.length > 60 ? `${s.slice(0, 57)}...` : s; };
/** Numbers in messages vary run to run; the dedupe key ignores them. */
const normalize = (s: string) => s.replace(/\b[mi]:\d+\b/g, '<uid>').replace(/\b(hq|postal|kitchen)\//g, '<div>/').replace(/\b(basement|crypt|vault|sewer|foundry|tower)\b/g, '<theme>').replace(/\b(room|boss):[a-z0-9]+\b/g, '<post>').replace(/-?\d+(\.\d+)?(e[+-]?\d+)?/gi, '#').slice(0, 200);

// ---------------------------------------------------------------- the run
interface Tracker { epoch: string; won: Map<string, number>; cleared: Set<string>; lengths: Map<string, number>; counters: Record<string, number>; stats: Record<string, number>; milestones: { cleared: number; rank: number } }

export class SoakRun {
  c: CompanyState;
  now: number;
  /** The latest clock the bot has shown the game (clock skew can move `now` back; timers are bounded by this). */
  clockMax: number;
  step = 0; actions = 0; refusals = 0; raids = 0; wins = 0; roundTrips = 0; checks = 0; activeSec = 0; checkpoints = 0;
  readonly rng: SeededRng;
  readonly tail: string[] = [];
  readonly startDay: number;
  lastGoodSave: string;
  stopped = false;
  readonly flags = new Set<string>();
  /** SOAK_STRICT: the state before the action being checked (the repro then names the exact tap). */
  lastBefore: CompanyState | null = null;
  get recommendP() { return this.sink.config.recommendP; }
  private tracker: Tracker;
  constructor(readonly run: string, readonly policy: PolicyId, readonly start: string, readonly seed: string, company: CompanyState, now: number,
    private readonly sink: Sink) {
    this.c = company; this.now = now; this.clockMax = now;
    this.rng = createRng(seed, `soak:${run}`);
    this.startDay = (now - EPOCH) / DAY_MS;
    this.lastGoodSave = encodeSave(company);
    this.tracker = this.freshTracker();
    this.observeProgress(true);
  }
  get day() { return (this.now - EPOCH) / DAY_MS; }
  pick<T>(xs: readonly T[]): T | undefined { return xs.length ? xs[Math.floor(this.rng.nextFloat() * xs.length)] : undefined; }
  chance(p: number) { return this.rng.nextFloat() < p; }
  open(id: FeatureId) { return isEarned(this.c, id); }

  finding(kind: string, severity: Severity, message: string, action: string, extra: Record<string, unknown> = {}) {
    this.sink.add(this, kind, severity, message, action, extra);
  }
  private log(label: string) { this.tail.push(`#${this.step} d${this.day.toFixed(2)} ${label}`); if (this.tail.length > TAIL) this.tail.shift(); }

  /**
   * One tap, wrapped like V04App's act. A rule refusal (a plain Error, the toast the player sees) is fine unless the
   * caller says the action was offered as available; anything else thrown is a crash. Returns whether it applied.
   */
  act(label: string, fn: (c: CompanyState) => CompanyState, opts: { expectOk?: boolean; seconds?: number; mutationCheck?: boolean } = {}): boolean {
    if (this.stopped) return false;
    this.step += 1; this.log(label);
    const before = this.c, now = this.now;
    const snapshot = opts.mutationCheck ?? this.step % 97 === 0 ? encodeSave(before) : null;
    const t0 = performance.now();
    let next: CompanyState;
    try {
      next = boardTick(markPresent(stampInterim(withStaffBanking(before, fn, now), now), now), now);
    } catch (e) {
      const ms = performance.now() - t0;
      this.sink.timing(label, ms, this.run);
      const err = e as Error;
      const plain = e instanceof Error && e.constructor === Error;
      if (plain) {
        this.refusals += 1; this.sink.refusal(label, err.message);
        const shown = actErrorText(e);
        if (opts.expectOk) this.finding('refused', 'medium', `${label.split('(')[0]} was refused although the bot only offered it when available: "${err.message}"${shown === null ? ' (shown as nothing: STALE)' : ''}`, label, { stateBefore: encodeSave(before) });
        return false;
      }
      this.finding('crash', 'critical', `${label.split('(')[0]} threw ${err?.name ?? typeof e}: ${err?.message ?? String(e)}`, label, { stack: err?.stack?.split('\n').slice(0, 8).join('\n'), stateBefore: encodeSave(before) });
      return false;
    }
    const ms = performance.now() - t0;
    this.sink.timing(label, ms, this.run);
    if (ms > SLOW_ACTION_MS) this.finding('slow-action', BOT_ONLY.test(label) ? 'info' : 'medium', `${label.split('(')[0]} took over ${SLOW_ACTION_MS} ms on the engine alone`, label, { ms: Math.round(ms) });
    if (snapshot !== null && encodeSave(before) !== snapshot) this.finding('mutation', 'high', `${label.split('(')[0]} mutated the state it was given (React keeps the old object)`, label);
    this.c = next; this.actions += 1;
    this.advance(opts.seconds ?? 2);
    this.quickCheck(label);
    if (this.sink.config.strict) { this.lastBefore = before; this.fullCheck(label); this.lastBefore = null; }
    return true;
  }
  advance(seconds: number) { this.now += seconds * 1000; this.activeSec += seconds; this.clockMax = Math.max(this.clockMax, this.now); }
  /** The device clock moves without play (set back, or a long trip): no active time. */
  skew(ms: number) { this.now += ms; this.clockMax = Math.max(this.clockMax, this.now); }

  // ---------------------------------------------------------------- invariants
  /** Every action: currencies and the obvious numbers (cheap). */
  quickCheck(label: string) {
    const c = this.c;
    const bad: string[] = [];
    for (const k of ['gold', 'souls', 'gems', 'bones', 'gemDust'] as const) { const v = c[k]; if (!(typeof v === 'number' && Number.isFinite(v) && v >= 0)) bad.push(`${k}=${v}`); }
    if (c.exitVouchers !== undefined && !(Number.isInteger(c.exitVouchers) && c.exitVouchers >= 0 && c.exitVouchers <= 3)) bad.push(`exitVouchers=${c.exitVouchers}`);
    if (!(c.gemDust >= 0 && c.gemDust < 1)) bad.push(`gemDust=${c.gemDust} (must stay a fraction)`);
    if (bad.length) this.finding('currency', 'high', `bad currency after ${label.split('(')[0]}: ${bad.join(', ')}`, label);
    const realDay = this.day;
    if (realDay <= GOLD_CEILING.day && c.gold >= GOLD_CEILING.gold) this.finding('gold-ceiling', 'high', `gold ${c.gold.toExponential(2)} ≥ 10^12 by real day ${realDay.toFixed(1)} (docs/44 guard: under 10^12 by day 35)`, label);
    for (const k of ['gold', 'souls', 'bones'] as const) if (c[k] > Number.MAX_SAFE_INTEGER) this.finding('precision', 'medium', `${k} passed 2^53 (${c[k].toExponential(2)}): whole-unit arithmetic is no longer exact`, label);
  }
  /** At checkpoints: the whole state. */
  fullCheck(label: string) {
    this.checks += 1;
    const c = this.c;
    const out = rexInvariants(c); // currencies, capacity, double posts, ghosts, duplicate items, worn-missing, worn-twice, non-finite numbers
    const uids = new Set<string>();
    for (const m of c.monsters) { if (uids.has(m.uid)) out.push(`duplicate monster ${m.uid}`); uids.add(m.uid); }
    const maxUid = Math.max(0, ...[...c.monsters.map(m => m.uid), ...c.inventory.map(i => i.uid)].map(u => Number(u.split(':')[1]) || 0));
    if (c.nextUid <= maxUid) out.push(`nextUid ${c.nextUid} ≤ an existing uid ${maxUid} (the next grant would collide)`);
    const items = new Map(c.inventory.map(i => [i.uid, i]));
    for (const i of c.inventory) {
      if (gearDef(i.defId).id !== i.defId) out.push(`item ${i.uid} has unknown gear def ${i.defId} (drawn as a stand-in)`);
      if (!(Number.isInteger(i.level) && i.level >= 1 && i.level <= GEAR_MAX_LEVEL)) out.push(`item ${i.uid} level ${i.level}`);
      if (!(RARITY_IDS as readonly string[]).includes(i.rarity)) out.push(`item ${i.uid} rarity ${i.rarity}`);
    }
    for (const m of c.monsters) {
      if (!monsterText(m.type)) out.push(`monster ${m.uid} unknown type ${m.type}`);
      const cap = MONSTER_LEVEL_CAP(c.rank, m.renewals ?? 0);
      if (!(Number.isInteger(m.level) && m.level >= 1)) out.push(`monster ${m.uid} level ${m.level}`);
      if (m.level > cap && (c.buyouts ?? 0) === 0) out.push(`monster ${m.uid} level ${m.level} above its cap ${cap}`);
      if (!(m.xp >= 0) || (m.level < cap && m.xp >= xpToNext(m.level))) out.push(`monster ${m.uid} xp ${m.xp} at level ${m.level} (a level-up is owed: ${xpToNext(m.level)} needed)`);
      for (const [slot, uid] of Object.entries(m.gear) as [Slot, string | undefined][]) {
        if (!uid) continue;
        const item = items.get(uid);
        if (item && gearDef(item.defId).slot !== slot) out.push(`monster ${m.uid} wears ${uid} (${gearDef(item.defId).slot}) in its ${slot} slot`);
      }
    }
    if (!(c.rank >= 1 && c.rank <= MAX_RANK && Number.isInteger(c.rank))) out.push(`rank ${c.rank}`);
    for (const k of CORES) if (c.attributes[k] > rankCap(c.rank) || c.attributes[k] < 0) out.push(`attribute ${k}=${c.attributes[k]} (rank cap ${rankCap(c.rank)})`);
    for (const k of SUBS) { const cap = soulCap(k); if (c.soulLevels[k] < 0 || (cap !== null && c.soulLevels[k] > cap)) out.push(`soul level ${k}=${c.soulLevels[k]}`); }
    // References: directors' chairs, the audit, the raid, temps, stances.
    const directorIds = new Set<string>((c.directors ?? []).map(d => d.id));
    const chairs = new Map<string, string>();
    for (const division of DIVISION_IDS) for (const d of divisionDungeons(c, division)) {
      if (d.director && !directorIds.has(d.director)) out.push(`${division}/D${d.n} chair names a missing director ${d.director}`);
      if (d.director) { const at = chairs.get(d.director); if (at) out.push(`director ${d.director} sits in two chairs (${at} and ${division}/D${d.n})`); else chairs.set(d.director, `${division}/D${d.n}`); }
      const posts = new Set(postsOf(d).map(postKey));
      for (const k of Object.keys(d.temps ?? {})) if (!posts.has(k)) out.push(`${division}/D${d.n} temps on a missing post ${k}`);
      for (const k of Object.keys(d.stances ?? {})) if (!posts.has(k)) out.push(`${division}/D${d.n} keeps a stance for a post that no longer exists (${k})`);
      if (!(Number.isFinite(d.lastClaim) && d.lastClaim >= 0)) out.push(`${division}/D${d.n} lastClaim ${d.lastClaim}`);
      else if (d.lastClaim > this.clockMax + HOUR_MS) out.push(`${division}/D${d.n} lastClaim is ${((d.lastClaim - this.clockMax) / HOUR_MS).toFixed(1)} h in the future`);
      if (d.raidsWon < 0 || d.raidsLost < 0) out.push(`${division}/D${d.n} negative raid counters`);
    }
    if (c.audit) {
      if (!items.has(c.audit.item)) out.push(`audit names missing item ${c.audit.item}`);
      for (const uid of c.audit.crew) if (!uids.has(uid)) out.push(`audit crew names missing monster ${uid}`);
    }
    if (c.raid) {
      if (!c.dungeons.some(d => d.n === c.raid!.dungeon)) out.push(`raid in missing dungeon ${c.raid.dungeon}`);
      if (!(c.raid.turn >= 0 && Number.isFinite(c.raid.turn))) out.push(`raid turn ${c.raid.turn}`);
    }
    // Timers: every clock has an end inside its interval.
    const bm = c.boardMeeting;
    if (bm) {
      if (bm.nextAt !== null && !(Number.isFinite(bm.nextAt) && bm.nextAt <= this.clockMax + BOARD_MEETING.everyMs + HOUR_MS)) out.push(`board meeting nextAt ${bm.nextAt} is past one interval away`);
      if (!(bm.held >= 0 && bm.held <= BOARD_MEETING.hold)) out.push(`board meeting held ${bm.held}`);
      if (bm.active && !(Number.isInteger(bm.active.raidsLeft) && bm.active.raidsLeft >= 0 && bm.active.raidsLeft <= 100)) out.push(`directive raidsLeft ${bm.active.raidsLeft}`);
    }
    const sv = c.siteVisits;
    if (sv) {
      if (sv.nextAt !== null && !(Number.isFinite(sv.nextAt) && sv.nextAt <= this.clockMax + VOUCHERS.everyMs + HOUR_MS)) out.push(`travel voucher nextAt ${sv.nextAt} is past one interval away`);
      if (!(sv.vouchers >= 0 && sv.vouchers <= VOUCHERS.hold)) out.push(`travel vouchers ${sv.vouchers}`);
    }
    if (c.siteVisit && !(c.siteVisit.day >= 1 && c.siteVisit.day <= VISIT.maxDay)) out.push(`site visit day ${c.siteVisit.day}`);
    if (c.lastActive !== undefined && c.lastActive > this.clockMax + HOUR_MS) out.push(`lastActive in the future`);
    if (out.length) {
      for (const msg of [...new Set(out)].slice(0, 8)) {
        const kind = /no longer exists/.test(msg) ? 'stale' : /twice|double|ghost|missing|unknown|collide|names a|two chairs/.test(msg) ? 'reference' : /cap|level|xp|rank|attribute/.test(msg) ? 'numbers' : /nextAt|lastClaim|future|raidsLeft|vouchers|held/.test(msg) ? 'timer' : 'invariant';
        this.finding(kind, kind === 'reference' ? 'high' : kind === 'timer' || kind === 'stale' ? 'medium' : 'high', msg, label);
      }
    }
    this.observeProgress(false, label);
  }
  private freshTracker(): Tracker {
    return { epoch: `${this.c.buyouts ?? 0}`, won: new Map(), cleared: new Set(), lengths: new Map(), counters: {}, stats: {}, milestones: { cleared: 0, rank: 0 } };
  }
  /** Progress never goes backwards (within a buyout epoch for the run; lifetime stats and milestones always). */
  private observeProgress(first: boolean, label = 'start') {
    const c = this.c, t = this.tracker;
    const epoch = `${c.buyouts ?? 0}`;
    const back: string[] = [];
    for (const k of COUNTED_STATS) { const v = c.stats[k]; if (!first && v < (t.stats[k] ?? 0)) back.push(`lifetime stat ${k} ${t.stats[k]} → ${v}`); t.stats[k] = Math.max(v, t.stats[k] ?? 0); }
    const ms = { cleared: c.milestones?.cleared ?? 0, rank: c.milestones?.rank ?? 0 };
    if (!first && (ms.cleared < t.milestones.cleared || ms.rank < t.milestones.rank)) back.push(`milestones ${JSON.stringify(t.milestones)} → ${JSON.stringify(ms)}`);
    t.milestones = { cleared: Math.max(ms.cleared, t.milestones.cleared), rank: Math.max(ms.rank, t.milestones.rank) };
    if (epoch !== t.epoch) { // an Investor Buyout restarts the run: the per-run marks start again
      const buyouts = Number(epoch) - Number(t.epoch);
      if (buyouts < 0) back.push(`buyouts ${t.epoch} → ${epoch}`);
      t.epoch = epoch; t.won.clear(); t.cleared.clear(); t.lengths.clear(); t.counters = {};
    }
    for (const division of DIVISION_IDS) {
      const ds = divisionDungeons(c, division);
      const len = t.lengths.get(division) ?? 0;
      if (!first && ds.length < len) back.push(`${division} track shrank ${len} → ${ds.length} dungeons`);
      t.lengths.set(division, Math.max(len, ds.length));
      for (const d of ds) {
        const key = `${division}:${d.n}`;
        if (!first && d.raidsWon < (t.won.get(key) ?? 0)) back.push(`${key} raidsWon ${t.won.get(key)} → ${d.raidsWon}`);
        if (!first && t.cleared.has(key) && !d.cleared) back.push(`${key} un-cleared`);
        t.won.set(key, Math.max(d.raidsWon, t.won.get(key) ?? 0)); if (d.cleared) t.cleared.add(key);
      }
    }
    for (const k of ['raids', 'raidsWon', 'raidsLost', 'kills', 'promotions'] as const) {
      const v = c.counters[k];
      if (!first && v < (t.counters[k] ?? 0)) back.push(`counter ${k} ${t.counters[k]} → ${v}`);
      t.counters[k] = Math.max(v, t.counters[k] ?? 0);
    }
    for (const msg of back) this.finding('progress', 'high', `progress went backwards: ${msg}`, label);
  }

  // ---------------------------------------------------------------- checkpoints and reloads
  /** A checkpoint: full invariants, and every K checkpoints a save → load → compare (then play on from the loaded state). */
  checkpoint(label: string, forceRoundTrip = false) {
    this.checkpoints += 1;
    this.fullCheck(label);
    if (forceRoundTrip || this.checkpoints % this.sink.config.roundTripEvery === 0) this.reload(label);
  }
  /** What the app does on a reload: encode, decode, carry on with what was read back. Asserts nothing was lost. */
  reload(label: string) {
    this.roundTrips += 1;
    let text: string, loaded: CompanyState;
    try { text = encodeSave(this.c); } catch (e) { this.finding('save', 'critical', `encodeSave threw ${(e as Error).message}`, label); return; }
    try { loaded = decodeSave(text); } catch (e) { this.finding('save', 'critical', `a save the game just wrote does not load: ${(e as Error).message}`, label, { save: text }); return; }
    const a = canonical(this.c), b = canonical(loaded);
    if (a !== b) {
      const diff = diffPaths(JSON.parse(a), JSON.parse(b), '$', [], 12);
      // Dedupe by the shape of the change (posts, indices and values abstracted), not by which desks it hit.
      const shape = [...new Set(diff.map(d => shapeOf(diffText(d))))].sort();
      // A value the loader drops that meant nothing (a zero temp count, an empty object) is drift, not loss.
      const benign = diff.every(d => d.b === undefined && empty(d.a));
      // repairLook gives a bare-type look (art that did not exist when the identity was rolled) a real one at load.
      const relevant = benign ? diff : diff.filter(d => !(d.b === undefined && empty(d.a))); // drift riding along is not the news
      const looks = !benign && relevant.every(d => /\.look$/.test(d.path) && typeof d.a === 'string' && typeof d.b === 'string');
      // v0.13 reshape-on-load (reshape.ts migrateBoardShapes): a dungeon without a shape, skipped while it was being
      // raided, is reshaped on the next load. Expected once per old dungeon; reported as info so it stays visible.
      if (!benign && !looks && relevant.some(d => /\.shape$/.test(d.path) && d.a === undefined && typeof d.b === 'string')) {
        this.finding('roundtrip-migration', 'info', `a dungeon without a board shape was reshaped on load (reshape.ts migrateBoardShapes, deferred while it was raided): ${shape.slice(0, 3).join('; ')}`, label, { diff: diff.map(diffText), save: text });
        this.c = loaded; this.lastGoodSave = text; return;
      }
      const shown = [...new Set(relevant.map(d => shapeOf(diffText(d))))].sort();
      this.finding(benign ? 'roundtrip-drift' : looks ? 'roundtrip-look' : 'roundtrip', benign || looks ? 'low' : 'high',
        `save → load changed the company${benign ? ' (an empty value the loader drops)' : looks ? ' (a monster look is re-picked at load)' : ''}: ${(benign ? shape : shown).slice(0, 4).join('; ')}`, label, { diff: diff.map(diffText), save: text });
    } else {
      const again = encodeSave(loaded);
      if (canonical(decodeSave(again)) !== b) this.finding('roundtrip', 'high', 'a second save → load changed the company again (repair is not idempotent)', label, { save: text });
    }
    this.c = loaded;
    this.lastGoodSave = text;
  }
}
/** A diff line with its post keys, indices and values abstracted (`$.dungeons[#].temps.<post>: 0 → undefined`). */
const shapeOf = (d: string) => d.replace(/\[\d+\]/g, '[#]').replace(/divisions\.(hq|postal|kitchen)/g, 'divisions.<div>').replace(/bosses\.(mini|mid|final)/g, 'bosses.<gate>').replace(/"[mi]:\d+"/g, '<uid>').replace(/director: "[a-z_]+"/g, 'director: "<theme>"').replace(/(boss:(final|mid|mini)|room:\d+)/g, '<post>').replace(/: \{.*? → /, ': {…} → ').replace(/-?\d+(\.\d+)?(e[+-]?\d+)?/g, '#');

// ---------------------------------------------------------------- the sink: dedupe, repro files
class Sink {
  readonly findings = new Map<string, Finding>();
  readonly refusals: Record<string, number> = {};
  readonly slow: { label: string; ms: number; run: string }[] = [];
  constructor(readonly config: SoakConfig) {}
  add(r: SoakRun, kind: string, severity: Severity, message: string, action: string, extra: Record<string, unknown>) {
    const key = `${kind}:${normalize(message)}`;
    const seen = this.findings.get(key);
    if (seen) { seen.count += 1; if (!seen.runs.includes(r.run)) seen.runs.push(r.run); return; }
    const id = `${this.config.shard ? `s${this.config.shard.index}-` : ''}${String(this.findings.size + 1).padStart(3, '0')}-${kind}-${r.policy}-${r.start.replace(/[^a-z0-9.-]/gi, '_')}`;
    const repro = `${this.config.outDir}/repro/${id}.json`;
    mkdirSync(`${this.config.outDir}/repro`, { recursive: true });
    writeFileSync(repro, JSON.stringify({
      kind, severity, message, run: r.run, policy: r.policy, start: r.start, seed: r.seed, step: r.step, day: Number(r.day.toFixed(3)), now: r.now, action,
      rerun: `SOAK=1 SOAK_ONLY='${r.run}' SOAK_DAYS=${Math.ceil(r.day - r.startDay + 0.01)} SOAK_SAVE_DAYS=${Math.ceil(r.day - r.startDay + 0.01)} npx vitest run tests/soak/engineSoak.test.ts --disableConsoleIntercept`,
      actionTail: [...r.tail], ...(r.lastBefore && !('stateBefore' in extra) ? { stateBefore: safeEncode(r.lastBefore) } : {}), ...extra,
      // The last save that round-tripped cleanly (load it, replay the tail) and the state right now.
      lastGoodSave: r.lastGoodSave, saveNow: safeEncode(r.c),
    }, null, 1));
    this.findings.set(key, { key, severity, kind, message, count: 1, first: { run: r.run, policy: r.policy, start: r.start, seed: r.seed, step: r.step, day: Number(r.day.toFixed(2)), action, repro }, runs: [r.run] });
  }
  refusal(label: string, message: string) { const k = `${label.split('(')[0]}: ${normalize(message)}`; this.refusals[k] = (this.refusals[k] ?? 0) + 1; }
  readonly time = new Map<string, { n: number; ms: number }>();
  timing(label: string, ms: number, run: string) {
    const k = label.split('(')[0]!; const t = this.time.get(k) ?? { n: 0, ms: 0 }; t.n += 1; t.ms += ms; this.time.set(k, t);
    if (ms < 250) return;
    this.slow.push({ label: label.split('(')[0]!, ms: Math.round(ms), run });
    this.slow.sort((a, b) => b.ms - a.ms); if (this.slow.length > 15) this.slow.length = 15;
  }
}
const safeEncode = (c: CompanyState) => { try { return encodeSave(c); } catch { return null; } };

// ---------------------------------------------------------------- shared player pieces
const raidSeconds = { roll: 2.5, battle: 8, choice: 4 };
type RaidChoice = 'auto' | 'random' | 'first';
/** Play the raid in progress the way the raid screen does: one tap per stage; Auto-continue (level 3) or random choices. */
function playRaid(r: SoakRun, choice: RaidChoice, opts: { reloadChance?: number; abandonChance?: number } = {}): void {
  for (let guard = 0; r.c.raid && !r.stopped; guard++) {
    if (guard >= MAX_RAID_STEPS) { r.finding('stuck', 'high', `raid did not finish in ${MAX_RAID_STEPS} taps (stage ${r.c.raid.stage}, turn ${r.c.raid.turn})`, 'raid'); r.act('abandonRaid(stuck)', abandonRaid); return; }
    const raid = r.c.raid;
    if (opts.reloadChance && r.chance(opts.reloadChance)) r.reload(`reload mid-raid (${raid.stage})`);
    if (opts.abandonChance && raid.stage !== 'battle' && r.chance(opts.abandonChance)) { r.act(`abandonRaid(turn ${raid.turn})`, abandonRaid, { expectOk: true }); break; }
    const stage = r.c.raid!.stage;
    switch (stage) {
      case 'roll': {
        const nudge = choice === 'auto' ? bestNudge(r.c) : choice === 'random' && (r.c.raid!.redTape ?? 0) > 0 ? (r.pick([-1, 0, 1] as const) ?? 0) : 0;
        if (!r.act(`rollDie(${nudge})`, c => rollDie(c, nudge), { seconds: raidSeconds.roll })) r.act('rollDie(0)', c => rollDie(c, 0), { expectOk: true, seconds: raidSeconds.roll });
        break;
      }
      case 'battle': {
        if (!r.c.raid!.stanceLocked) {
          if (choice === 'random' && r.open('stances')) { const s = r.pick(battleStanceOptions(r.c)); if (s) r.act(`chooseBattleStance(${s})`, c => chooseBattleStance(c, s)); }
          const recommend = choice === 'auto' && r.chance(r.recommendP);
          r.act(recommend ? 'lockBattleStance(recommended)' : 'lockBattleStance', c => lockBattleStance(recommend ? applyRecommendedStance(c) : c));
        }
        r.act('resolveRaidBattle', resolveRaidBattle, { expectOk: true, seconds: raidSeconds.battle });
        break;
      }
      case 'pick': {
        const offer = r.c.raid!.offer ?? [];
        const id = choice === 'random' ? r.pick(offer) : offer.find(isSkillOffer) ?? offer[0];
        if (!id) { r.finding('stuck', 'high', 'card shrine with an empty offer', 'pick'); r.act('abandonRaid(empty offer)', abandonRaid); return; }
        r.act(`pickOffer(${id})`, c => pickOffer(c, id), { expectOk: true, seconds: raidSeconds.choice });
        break;
      }
      case 'build': {
        const n = r.c.raid!.build?.length ?? 1;
        const i = choice === 'random' ? Math.floor(r.rng.nextFloat() * n) : 0;
        if (!r.act(`chooseBuild(${i})`, c => chooseBuild(c, i), { seconds: raidSeconds.choice })) r.act('chooseBuild(0)', c => chooseBuild(c, 0), { expectOk: true, seconds: raidSeconds.choice });
        break;
      }
      case 'memo': {
        const i = choice === 'random' ? Math.floor(r.rng.nextFloat() * 3) : 0;
        // A memo option can be greyed out (a heal with nobody hurt); the screen then offers the others.
        if (!r.act(`chooseMemo(${i})`, c => chooseMemo(c, i), { seconds: raidSeconds.choice }) && !r.act('chooseMemo(0)', c => chooseMemo(c, 0), { seconds: raidSeconds.choice })) r.act('chooseMemo(1)', c => chooseMemo(c, 1), { expectOk: true, seconds: raidSeconds.choice });
        break;
      }
      case 'fork': {
        const fork = r.c.raid!.fork;
        const o = choice === 'auto' ? bestFork(r.c, r.c.raid!) : choice === 'random' ? r.pick(fork?.options ?? []) : fork?.options[0];
        if (o === undefined) { r.finding('stuck', 'high', 'fork with no options', 'fork'); r.act('abandonRaid(no fork options)', abandonRaid); return; }
        r.act(`choosePath(${o})`, c => choosePath(c, o), { expectOk: true, seconds: raidSeconds.choice / 2 });
        break;
      }
      default:
        r.finding('stuck', 'high', `raid in an unknown stage ${String(stage)}`, 'raid'); r.act('abandonRaid(unknown stage)', abandonRaid); return;
    }
  }
  r.raids += 1;
  if (r.c.lastOutcome) { if (r.c.lastOutcome.won) r.wins += 1; r.act('dismissOutcome', dismissOutcome, { seconds: 3 }); }
  r.checkpoint('raid end');
}
/** The Defend button (docs/42): whatever defendState offers (collect, fix staffing, start the frontier raid), then the raid. */
function defend(r: SoakRun, choice: RaidChoice, opts: { reloadChance?: number; abandonChance?: number } = {}) {
  if (r.c.raid) return playRaid(r, choice, opts);
  if (r.c.lastOutcome) r.act('dismissOutcome', dismissOutcome);
  const before = r.c;
  r.act('runDefend', c => runDefend(c, defendState(c), r.now), { seconds: 3 });
  if (r.c.raid) return playRaid(r, choice, opts);
  if (r.c === before || !r.c.raid) {
    // Nothing to defend with: Auto-continue's prep (free hires, empty desks, temps), then try the frontier directly.
    const n = (r.c.dungeons.filter(d => !d.cleared).at(-1) ?? r.c.dungeons.at(-1)!).n;
    r.act(`autoContinuePrep(${n})`, c => autoContinuePrep(c, n));
    if (r.act(`startRaid(${n})`, c => startRaid(c, n))) playRaid(r, choice, opts);
    else r.advance(60); // wait for supervisors / vouchers
  }
}
/** App open: the clock is fixed if it was wound back, Collect All in the away sheet, the briefing and Case Files. */
function appOpen(r: SoakRun) {
  r.reload('app open');
  if (r.c.dungeons.some(d => d.manager && d.lastClaim > r.now)) r.act('restampRewound', c => restampRewound(c, r.now));
  r.act('collectAll', c => collectAll(c, r.now), { seconds: 3 });
  claimRewards(r);
}
function claimRewards(r: SoakRun) {
  if (r.open('daily_briefing')) {
    r.act('ensureDaily', c => ensureDaily(c, localDateKey(new Date(r.now))));
    r.c.daily?.objectives.forEach((o, i) => { if (!r.c.daily!.claimed[i] && objectiveDone(r.c, o)) r.act(`claimObjective(${i})`, c => claimObjective(c, i), { expectOk: true }); });
  }
  if (r.open('case_files')) for (const page of claimablePages(r.c)) r.act(`claimPageReward(${page})`, c => claimPageReward(c, page), { expectOk: true });
}
/** The simulator's player between raids (src/v04/engine/simulate.ts `spend`), as one tap: its own engine calls inside. */
function simSpend(r: SoakRun, options: SimOptions) {
  // The Interim Supervisor (a brand-new player's, v0.8 WP-03) is made permanent from its own button once the dungeon clears.
  for (const d of r.c.dungeons) if (isInterim(d) && d.cleared) r.act(`hireManager(${d.n}, make permanent)`, c => hireManager(c, d.n, r.now), { expectOk: true });
  const n = (r.c.dungeons.filter(d => !d.cleared).at(-1) ?? r.c.dungeons.at(-1)!).n;
  // The stock spend was written for `newCompany` (no interim): its supervisor-level loop calls levelUpManager on an
  // interim and the whole spend is refused (reported once per run as a simulator finding). Hide interims from it.
  const interim = r.c.dungeons.filter(isInterim).map(d => d.n);
  const run = (c: CompanyState, souls?: number) => {
    const hidden = interim.length ? { ...c, dungeons: c.dungeons.map(d => (interim.includes(d.n) ? { ...d, manager: null } : d)) } : c;
    const out = spend(souls === undefined ? hidden : { ...hidden, souls: 0 }, n, r.now, options);
    const restored = interim.length ? { ...out, dungeons: out.dungeons.map(d => (interim.includes(d.n) && !d.manager ? { ...d, manager: dungeonOf(c, d.n).manager } : d)) } : out;
    return souls === undefined ? restored : { ...restored, souls: restored.souls + souls };
  };
  if (interim.length && !r.flags.has('interim')) {
    r.flags.add('interim');
    try { spend(r.c, n, r.now, options); } catch (e) { r.finding('simulator', 'low', `src/v04/engine/simulate.ts spend() refuses a new player's company while its Interim Supervisor is in place: "${(e as Error).message}" (balance sims start from newCompany, so they never meet it)`, 'simSpend'); }
  }
  const ok = r.act(`simSpend(${n})`, c => run(c), { seconds: 20 });
  // tools/sim/marcus.ts safeSpend: the stock spend refuses once every soul-tuning stat it would pick is capped (late).
  if (!ok) r.act(`simSpend(${n}, souls set aside)`, c => run(c, c.souls), { seconds: 20 });
}

// ---------------------------------------------------------------- the UI action menu (random, buyall, chaos)
interface MenuAction { label: string; fn: (c: CompanyState) => CompanyState; weight?: number }
const frontier = (c: CompanyState) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
const allPosts = (c: CompanyState, n: number): Post[] => postsOf(dungeonOf(c, n));
/** Every purchase the UI offers right now (department open), as taps. */
function purchases(r: SoakRun): MenuAction[] {
  const c = r.c, out: MenuAction[] = [];
  const n = frontier(c);
  for (const core of CORES) out.push({ label: `buyAttribute(${core})`, fn: x => buyAttribute(x, core) });
  out.push({ label: 'promote', fn: promote });
  for (const sub of SUBS) out.push({ label: `buySoulLevel(${sub})`, fn: x => buySoulLevel(x, sub) });
  if (r.open('strategy_board')) for (const b of BRANCH_IDS) out.push({ label: `buyTalent(${b})`, fn: x => buyTalent(x, b) });
  c.tavern.candidates.forEach((_, i) => out.push({ label: `hire(${i})`, fn: x => hire(x, i) }));
  if ((c.exitVouchers ?? 0) > 0) out.push({ label: 'hire(0, voucher)', fn: x => hire(x, 0, { voucher: true }) });
  for (const d of c.dungeons) {
    if (d.cleared && !d.manager) out.push({ label: `hireManager(${d.n})`, fn: x => hireManager(x, d.n, r.now) });
    if (d.manager) out.push({ label: `levelUpManager(${d.n})`, fn: x => levelUpManager(x, d.n) });
  }
  const tiles = dungeonOf(c, n).tiles;
  tiles.forEach((t, i) => {
    if (t.kind === 'minion_room' || t.kind === 'trap') out.push({ label: `upgradeTile(${n},${i})`, fn: x => upgradeTile(x, n, i) });
  });
  if (r.open('traps')) { const i = tiles.findIndex(t => t.kind === 'corridor'); const trap = r.pick(TRAP_IDS); if (i >= 0 && trap) out.push({ label: `addTrap(${n},${i},${trap})`, fn: x => addTrap(x, n, i, trap) }); }
  if (r.open('temp_agency')) out.push({ label: `hireTemps(${n})`, fn: x => hireTemps(x, n) });
  if (r.open('forge')) {
    for (const m of c.monsters.slice(0, 12)) for (const slot of SLOTS) { const uid = m.gear[slot]; if (uid) out.push({ label: `levelItem(${uid})`, fn: x => levelItem(x, uid) }); }
    out.push({ label: 'autoMerge', fn: x => autoMerge(x).company });
  }
  if (r.open('treasury')) for (const chest of CHESTS) if ((c.gems ?? 0) >= chestPrice(c, chest.id)) out.push({ label: `openChest(${chest.id})`, fn: x => openChest(x, chest.id).company });
  if (r.open('contracts')) out.push({ label: 'hireContract', fn: x => hireContract(x) });
  if (r.open('directors')) for (const d of c.directors ?? []) out.push({ label: `levelUpDirector(${d.id})`, fn: x => levelUpDirector(x, d.id) });
  if (r.open('merging')) out.push({ label: 'autoMergeMonsters', fn: x => autoMergeMonsters(x).company });
  if (r.open('careers')) for (const m of c.monsters) if (!m.career && m.level >= CAREER_UNLOCK_LEVEL) { const p = careerPaths(m.type)[0]; if (p) out.push({ label: `chooseCareer(${m.uid},${p.id})`, fn: x => chooseCareer(x, m.uid, p.id) }); }
  return out;
}
/** Everything else the screens offer: staffing, gear, the forge, envelopes, departments. */
function otherTaps(r: SoakRun): MenuAction[] {
  const c = r.c, out: MenuAction[] = [];
  const n = frontier(c);
  const m = r.pick(c.monsters), item = r.pick(c.inventory), d = r.pick(c.dungeons);
  out.push({ label: `autoStaff(${n})`, fn: x => autoStaff(x, n), weight: 3 });
  out.push({ label: 'autoEquip', fn: x => autoEquip(x).company, weight: 3 });
  if (m && d) { const post = r.pick(allPosts(c, d.n)); if (post && capacity(dungeonOf(c, d.n), post, c) > 0) out.push({ label: `station(${d.n},${postKey(post)},${m.uid})`, fn: x => station(x, d.n, post, [m.uid]) }); }
  if (m) out.push({ label: `unstation(${m.uid})`, fn: x => unstation(x, m.uid) });
  if (m && item) out.push({ label: `equip(${m.uid},${item.uid})`, fn: x => equip(x, m.uid, item.uid) });
  if (m) { const slot = r.pick(SLOTS); if (slot && m.gear[slot]) out.push({ label: `unequip(${m.uid},${slot})`, fn: x => unequip(x, m.uid, slot) }); }
  if (item) {
    out.push({ label: `toggleLock(${item.uid})`, fn: x => toggleLock(x, item.uid) });
    out.push({ label: `sellItem(${item.uid})`, fn: x => sellItem(x, item.uid) });
    if (r.open('forge')) {
      out.push({ label: `salvageItem(${item.uid})`, fn: x => salvageItem(x, item.uid) });
      out.push({ label: `mergeItems(${item.uid})`, fn: x => mergeItems(x, item.uid) });
      out.push({ label: `reforgeItem(${item.uid})`, fn: x => reforgeItem(x, item.uid) });
    }
  }
  if (r.open('forge')) { const rar = r.pick(['common', 'uncommon'] as Rarity[])!; out.push({ label: `bulkSell(${rar})`, fn: x => bulkSell(x, rar).company }, { label: `bulkSalvage(${rar})`, fn: x => bulkSalvage(x, rar).company }); }
  if (r.open('stances')) { const post = r.pick(allPosts(c, n)), s = r.pick(STANCE_IDS); if (post && s) out.push({ label: `setStance(${n},${postKey(post)},${s})`, fn: x => setStance(x, n, post, s) }); }
  if (r.open('board_meetings')) {
    out.push({ label: 'openEnvelope', fn: x => openEnvelope(x, r.now) });
    if (c.boardMeeting?.offer) { const i = Math.floor(r.rng.nextFloat() * c.boardMeeting.offer.length); out.push({ label: `chooseDirective(${i})`, fn: x => chooseDirective(x, i) }); }
  }
  if (r.open('directors') && (c.directors ?? []).length) { const pick = recommendDirector(c, n); if (pick) out.push({ label: `assignDirector(${n},${pick})`, fn: x => assignDirector(x, n, pick) }); }
  if (c.dungeons.length > 1) { const from = r.pick(c.dungeons)!.n; if (from !== n) out.push({ label: `relocateTeam(${from},${n})`, fn: x => relocateTeam(x, from, n, r.now) }); }
  if (r.open('careers') && m && m.career) out.push({ label: `renewCareer(${m.uid})`, fn: x => renewCareer(x, m.uid) });
  if (r.open('merging') && m) { const donors = promoteDonors(c, m.uid).slice(0, 2).map(x => x.uid); if (donors.length === 2) out.push({ label: `promoteMonster(${m.uid})`, fn: x => promoteMonster(x, m.uid, donors) }); }
  return out;
}
const weighted = (r: SoakRun, xs: MenuAction[]) => {
  const total = xs.reduce((t, x) => t + (x.weight ?? 1), 0);
  let at = r.rng.nextFloat() * total;
  for (const x of xs) { at -= x.weight ?? 1; if (at <= 0) return x; }
  return xs.at(-1);
};
/** Buy-everything: every purchase on offer, over and over, until none applies (a bounded sweep). */
function buyEverything(r: SoakRun) {
  for (let sweep = 0; sweep < 15; sweep++) {
    let bought = 0;
    for (const a of purchases(r)) if (r.act(a.label, a.fn, { seconds: 1 })) bought += 1;
    if (!bought) break;
  }
  r.act('autoEquip', x => autoEquip(x).company);
  r.act(`autoStaff(${frontier(r.c)})`, x => autoStaff(x, frontier(r.c)));
}
/** The structural moves: buyout, divisions, remodel, audits, site visits. Each only when the UI would offer it. */
function structural(r: SoakRun) {
  const c = r.c;
  const roll = r.rng.nextFloat();
  if (roll < 0.15 && r.open('buyout') && !buyoutBlock(c)) { r.act('investorBuyout', x => investorBuyout(x, r.now), { expectOk: true }); r.checkpoint('after buyout', true); return; }
  if (roll < 0.35 && r.open('divisions')) { const id = r.pick(DIVISION_IDS); if (id && !divisionBlock(c, id)) { r.act(`switchDivision(${id})`, x => switchDivision(x, id, r.now), { expectOk: true }); r.checkpoint('after division switch'); } return; }
  if (roll < 0.5 && r.open('remodel') && !c.raid) {
    // The Remodel editor's designed plans (FranchiseEditor: designedPlans → commitRemodel), as a player would pick one.
    const n = frontier(c); const plan = r.pick(designedPlans(c, n));
    if (plan) r.act(`commitRemodel(${n},${plan.id})`, x => commitRemodel(x, n, plan.ops, r.now));
    return;
  }
  if (roll < 0.75 && r.open('site_visits') && !startBlock(c)) { siteVisit(r); return; }
  if (r.open('item_audits') && !c.raid) audit(r);
}
function siteVisit(r: SoakRun) {
  if (!r.act('startVisit(0)', x => startVisit(x, 0, r.now))) return;
  for (let i = 0; i < 20_000 && r.c.siteVisit && r.c.siteVisit.stage !== 'over'; i++) {
    if (i === 19_999) { r.finding('stuck', 'high', 'Site Visit did not reach its Field Report in 20000 auto steps', 'autoStep'); break; }
    if (!r.act(`siteVisit.autoStep(${r.c.siteVisit.stage}, day ${r.c.siteVisit.day})`, autoStep, { expectOk: true, seconds: 1, mutationCheck: false })) break;
    if (i % 200 === 199) r.checkpoint('site visit');
  }
  if (r.c.siteVisit?.stage === 'over') r.act('fileReport', x => fileReport(x, r.now), { expectOk: true });
  r.checkpoint('after site visit');
}
function audit(r: SoakRun) {
  const item = [...r.c.inventory].sort((a, b) => b.level - a.level)[0];
  if (!item || item.level < 100) return;
  const crew = defaultAuditCrew(r.c, item.uid);
  if (!r.act(`startAudit(${item.uid})`, x => startAudit(x, item.uid, crew))) return;
  for (let floor = 0; floor < 60 && r.c.audit && r.c.audit.stage !== 'done'; floor++) {
    if (r.chance(0.1)) { r.act('cashOutAudit', cashOutAudit, { expectOk: true }); break; }
    if (!r.act('fightAuditFloor', fightAuditFloor, { expectOk: true, seconds: 8 })) break;
    r.act('resolveAuditFloor', resolveAuditFloor, { expectOk: true });
  }
  if (r.c.audit && r.c.audit.stage !== 'done') r.act('cashOutAudit', cashOutAudit, { expectOk: true });
  r.act('closeAudit', closeAudit, { expectOk: true });
  r.checkpoint('after audit');
}

// ---------------------------------------------------------------- policies: one turn of play
function turn(r: SoakRun) {
  switch (r.policy) {
    case 'idle': return defend(r, 'auto');
    case 'casual': simSpend(r, { ...REAL_PLAYER }); return defend(r, 'auto');
    case 'real': {
      if (r.open('board_meetings') && r.c.boardMeeting && (r.c.boardMeeting.held > 0 || r.c.boardMeeting.offer) && !r.c.boardMeeting.active) {
        if (!r.c.boardMeeting.offer) r.act('openEnvelope', x => openEnvelope(x, r.now));
        r.act('chooseDirective(0)', x => chooseDirective(x, 0));
      }
      simSpend(r, { ...REAL_PLAYER, forks: 'smart', nudges: 'smart' });
      if (r.open('remodel') && !r.c.raid && r.chance(0.2)) { const n = frontier(r.c); r.act(`autoRemodel(${n})`, x => autoRemodel(x, n, r.now)); }
      return defend(r, 'auto');
    }
    case 'dedicated': simSpend(r, { crew: 'dedicated', temps: true, rollout: true, directors: true }); return defend(r, 'auto');
    case 'buyall': buyEverything(r); r.checkpoint('after buying'); return defend(r, r.chance(0.5) ? 'auto' : 'first');
    case 'random': {
      const taps = 1 + Math.floor(r.rng.nextFloat() * 6);
      for (let i = 0; i < taps; i++) { const a = weighted(r, r.chance(0.5) ? purchases(r) : otherTaps(r)); if (a) r.act(a.label, a.fn); }
      r.checkpoint('after taps');
      if (r.chance(0.7)) defend(r, 'random', { reloadChance: 0.005 });
      return;
    }
    case 'chaos': {
      const taps = Math.floor(r.rng.nextFloat() * 5);
      for (let i = 0; i < taps; i++) { const a = weighted(r, r.chance(0.4) ? purchases(r) : otherTaps(r)); if (a) r.act(a.label, a.fn); }
      if (r.chance(0.3)) buyEverything(r);
      if (r.chance(0.2)) structural(r);
      if (r.chance(0.05)) { r.skew(-r.rng.nextFloat() * 2 * HOUR_MS); r.act('collectAll(clock wound back)', c => collectAll(c, r.now)); } // the device clock set back
      if (r.chance(0.03)) { r.skew((1 + Math.floor(r.rng.nextFloat() * 3)) * DAY_MS); r.act('collectAll(clock jumped forward)', c => collectAll(c, r.now)); }
      r.checkpoint('after chaos taps');
      return defend(r, r.chance(0.5) ? 'random' : 'auto', { reloadChance: 0.02, abandonChance: 0.01 });
    }
  }
}

// ---------------------------------------------------------------- the matrix
interface Entry { run: string; policy: PolicyId; start: string; seed: string }
export function matrix(config: SoakConfig): Entry[] {
  const all: Entry[] = [];
  for (const policy of config.policies) {
    for (const seed of config.seeds) all.push({ run: `${policy}|fresh:${seed}`, policy, start: `fresh:${seed}`, seed });
    if (config.savePolicies.includes(policy)) for (const save of config.saves) all.push({ run: `${policy}|save:${save}`, policy, start: `save:${save}`, seed: `${config.seeds[0] ?? 'soak'}:${save}` });
  }
  const only = config.only;
  const picked = only ? all.filter(e => only.includes(e.run)) : all;
  return config.shard ? picked.filter((_, i) => i % config.shard!.count === config.shard!.index) : picked;
}
function startCompany(config: SoakConfig, e: Entry): { c: CompanyState; now: number } {
  if (e.start.startsWith('fresh:')) return { c: newPlayerCompany(e.seed, EPOCH), now: EPOCH };
  const file = e.start.slice('save:'.length);
  const c = decodeSave(readFileSync(`${config.fixtureDir}/${file}`, 'utf8') as string);
  // The fixtures were played on the simulator's clock (ms from 0). Their real age carries into the ceiling check.
  const stamps = [...c.dungeons.map(d => d.lastClaim), c.lastActive ?? 0].filter(t => Number.isFinite(t));
  const age = Math.max(0, ...stamps);
  return { c, now: EPOCH + age + 60_000 };
}

export function runSoak(config: SoakConfig): SoakResult {
  const sink = new Sink(config);
  const runs: RunSummary[] = [];
  const startedAt = new Date().toISOString();
  mkdirSync(config.outDir, { recursive: true });
  for (const e of matrix(config)) {
    const t0 = Date.now();
    let start: { c: CompanyState; now: number };
    try { start = startCompany(config, e); } catch (err) {
      const r0 = new SoakRun(e.run, e.policy, e.start, e.seed, newPlayerCompanyCached(), EPOCH, sink);
      r0.finding('load', 'critical', `starting company did not load: ${(err as Error).message}`, 'load');
      continue;
    }
    const r = new SoakRun(e.run, e.policy, e.start, e.seed, start.c, start.now, sink);
    const before = sink.findings.size;
    const target = e.start.startsWith('fresh:') ? config.days : config.saveDays;
    const { sessionsPerDay, sessionMin } = POLICIES[e.policy].schedule;
    const gap = DAY_MS / sessionsPerDay;
    let truncated = false, sessions = 0;
    r.checkpoint('start', true);
    // Session k of the run starts at start + k × gap; play until its minutes are used, then the phone sleeps.
    for (let k = 0; ; k++) {
      const sessionStart = start.now + k * gap;
      if ((sessionStart - start.now) / DAY_MS >= target) break;
      if (Date.now() - t0 > config.runBudgetMs) { truncated = true; break; }
      if (r.now < sessionStart) r.now = sessionStart; // the offline gap (chaos's clock may be ahead or behind)
      r.clockMax = Math.max(r.clockMax, r.now);
      appOpen(r);
      const end = r.now + sessionMin * 60_000;
      for (let guard = 0; r.now < end && guard < 10_000 && Date.now() - t0 <= config.runBudgetMs; guard++) {
        const steps = r.step;
        turn(r);
        if (r.step === steps) r.advance(30); // a turn that did nothing still takes a moment
      }
      r.checkpoint('session end');
      sessions += 1;
    }
    r.reload('end of run');
    r.fullCheck('end of run');
    const c = r.c;
    const summary: RunSummary = {
      run: e.run, policy: e.policy, start: e.start, seed: e.seed,
      days: Number(Math.min(target, sessions / sessionsPerDay).toFixed(2)), targetDays: target, truncated, wallMs: Date.now() - t0,
      steps: r.step, actions: r.actions, refusals: r.refusals, raids: r.raids, wins: r.wins, roundTrips: r.roundTrips, checks: r.checks,
      activeHours: Number((r.activeSec / 3600).toFixed(1)),
      final: { rank: c.rank, frontier: frontier(c), deepest: Math.max(0, ...c.dungeons.filter(d => d.cleared).map(d => d.n)), monsters: c.monsters.length, gold: c.gold, buyouts: c.buyouts ?? 0, division: c.division ?? 'hq' },
      findings: sink.findings.size - before,
    };
    runs.push(summary);
    config.onRun?.(summary);
  }
  const { onRun: _drop, ...cfg } = config;
  return { startedAt, config: cfg, policies: Object.fromEntries(POLICY_IDS.map(p => [p, POLICIES[p].note])), runs, findings: [...sink.findings.values()], refusals: sink.refusals, slowest: sink.slow,
    timeByAction: Object.fromEntries([...sink.time].sort((a, b) => b[1].ms - a[1].ms).map(([k, v]) => [k, { n: v.n, ms: Math.round(v.ms) }])) };
}
let cachedFresh: CompanyState | null = null;
const newPlayerCompanyCached = () => (cachedFresh ??= newPlayerCompany('soak-fallback', EPOCH));

/** Write the result for tools/soak/report.mjs. */
export function writeResult(config: SoakConfig, result: SoakResult): string {
  const name = config.shard ? `engine-${config.shard.index}of${config.shard.count}.json` : 'engine.json';
  const path = `${config.outDir}/${name}`;
  writeFileSync(path, JSON.stringify(result, null, 1));
  return path;
}
