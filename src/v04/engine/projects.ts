/**
 * Package A 07 (docs/proposals/pkg-A §07, approved by Tommy 2026-12-25): Special Projects.
 *
 * Two raid variants on the existing engine. They walk the real floor plan (`board.walk`), fight the real posts with the
 * real crew builder (`shift.buildCrew`) and the battle engine unchanged (`battle.simulateBattle`); the raid state
 * machine (raid.ts) is not used or changed, and `company.raid` stays free.
 *  - **Hostile Takeover** (a damage race): one corporate raider with a huge HP pool walks your best dungeon (where the crew works now) for
 *    three laps. Traps and crew fights knock HP off him and every point is banked; milestones at 10 / 25 / 50 / 75 /
 *    100% of his HP open crates as they are reached. There is no loss path. Board approvals: 3 at most, +1 a day.
 *  - **Overtime** (endless): one board, floor after floor; each floor's party is 8% stronger than the last. The crew
 *    fights the three boss rooms with its stamina (HP) carried between floors. Each floor won adds pay to the bank;
 *    "Clock out" pays the bank, and so does the floor the crew cannot hold. Overtime shifts: 3 at most, +1 a day.
 * Ethics (fixed): tickets refill and wait (never lost, capped at 3), nothing is bought, no paid retry, banked rewards
 * are kept, the modes never rotate away. Everything is deterministic from the company seed and the run number.
 */
import { createRng } from '../../engine/rng';
import type { CompanyState } from './company';
import { earnBones } from './currency'; // v1.0 E9 currency merge
import { TUNING } from './data';
import { finiteCap } from './finite';
import { RAID, bonesPerAction, partiesToClear, trapDamagePct } from './data05';
import { dungeonOf, gatesFor, layoutOf, stationedIn, type DungeonState, type Post } from './dungeon';
import { walk } from './board';
import { activeDivision } from './divisions';
import { generateRaidParty, isSustainless, type Hero } from './heroes';
import { heroCombatants, postMonsters, type RaidState } from './raid';
import { buildCrew } from './shift';
import { simulateBattle, type BattleMods, type BattleResult } from './battle';
import { openChest, type ChestId } from './treasury';
import type { BossGate, ItemInstance } from './types';

export type ProjectId = 'takeover' | 'overtime';
export const PROJECTS = {
  /** Dungeon whose clear opens Special Projects. */
  /**
   * Doc 44 tuning: at the D3 clear the 3 h companies broke the board-bites probe (with the stars, smart forks +4.2).
   * Doc 44 §9 (v0.18 re-tune, the lead's lever (a)): the D4 clear → the D6 clear.
   */
  opensAt: 6,
  /**
   * 3 at most, +1 a day (approved). A company starts with `start` of each (doc 44 tuning: with all three at the unlock the
   * simulator's player ran six projects at once and the 8–12 h frontier win rate rose from 59.5% to 84.8%).
   */
  tickets: { cap: 3, perDay: 1, start: 1 },
  takeover: {
    laps: 3,
    /** His HP: this many times the full HP of the dungeon's champion party (1: the whole party in one suit). */
    hpMult: 1,
    milestones: [10, 25, 50, 75, 100] as const,
    /** Doc 44 tuning (the 8–12 h band, with the star tuning): the proposal's mock paid supply, supply, rare, rare, legendary. */
    crates: ['supply', 'supply', 'supply', 'rare', 'rare'] as const satisfies readonly ChestId[],
    /** A turn limit, so a lap-limited raid always ends (a stuck walk or a looping corridor). */
    maxTurns: 90,
  },
  overtime: {
    /** Each floor's party is this much stronger than the last (proposal: +8% a floor). */
    floorStepPct: 8,
    /** Floor 1's party at this share of its raid's strength (the climb starts below the frontier). */
    startPct: 100,
    /** The night shift's parties have walked the traps already: they reach the crew at this share of their HP. */
    arrivePct: 50,
    /** Floor 1 is a raid-1 party from this many dungeons back (the climb starts below the frontier and passes it). */
    baseRaid: 1, dungeonsBack: 4,
    /** Floors are fought at the boss rooms only (the board's rooms and traps are behind them: `arrivePct`). */
    rooms: false as boolean,
    /**
     * A floor's pay: souls in downed heroes of the dungeon (`RAID.soulsPerHero`), bones in bone-actions of the dungeon.
     * Doc 44 §9 (v0.18 re-tune): 4 souls a floor carried the 8–12 h frontier win rate over its band on the Crew economy
     * (roaming 70.3%, dedicated 73.7%); the shift's souls were the cause (12-seed attribution), so 1 a floor.
     */
    soulsPerFloor: 1, bonesPerFloor: 6,
    /** A Supply Crate on every Nth floor. */
    crateEvery: 8, crate: 'supply' as ChestId,
    /** Pay grows this much a floor (doc 44 §9 re-tune: 8 → 0, flat pay a floor; the party still grows `floorStepPct`). */
    payStepPct: 0,
    /** A hard ceiling so an unbeatable crew still ends a shift (no infinite loop; the bank is paid). */
    maxFloors: 200,
  },
} as const;

const DAY = 86_400_000;
const fail = (message: string): never => { throw new Error(message); };

export interface Tickets { approval: number; shift: number; day: number }
export interface TakeoverRun {
  run: number; seed: string; n: number; maxHp: number; dmg: number; laps: number; pos: number; turn: number; gatesDone: number;
  raider: Hero; crewHp: Record<string, number>; milestones: number; done?: true;
  /** v0.22 QA VQ-28: the crew stationed when the run started; only they fight (absent on older saves: anyone posted). */
  crew?: string[];
  last?: TakeoverStep;
}
export interface TakeoverStep { roll: number; path: number[]; tile: number; kind: 'trap' | 'room' | 'gate' | 'heart' | 'quiet' | 'lap'; text: string; hit: number; gate?: BossGate; crate?: { at: number; chest: ChestId; items: number } }
export interface OvertimeRun {
  run: number; seed: string; n: number; floor: number; crewHp: Record<string, number>;
  /** v0.22 QA VQ-28: the crew stationed when the shift started; only they fight (absent on older saves: anyone posted). */
  crew?: string[];
  bank: { souls: number; bones: number; crates: number };
  last?: { floor: number; won: boolean; gate: BossGate | null; souls: number; bones: number; crate: boolean };
  done?: true;
}
export interface ProjectsState {
  tickets: Tickets;
  takeover?: TakeoverRun; overtime?: OvertimeRun;
  /** Best damage share (percent, 0–100) by dungeon, and the deepest Overtime floor by dungeon. */
  best?: { takeover?: Record<string, number>; overtime?: Record<string, number> };
  /** Runs started, and what they paid (the balance runner's sources). */
  runs?: { takeover: number; overtime: number };
  paid?: { crates: number; souls: number; bones: number };
}
declare module './company' {
  interface CompanyState {
    /** Package A 07: Special Projects tickets, runs in progress and bests (optional; repaired). */
    projects?: ProjectsState;
  }
}

// ---------- the gate and the tickets ----------
const hqTrack = (c: CompanyState): DungeonState[] => (activeDivision(c) === 'hq' ? c.dungeons : c.divisions?.hq ?? []);
/** The deepest cleared Headquarters dungeon (0 = none): Special Projects open with the Dungeon 4 clear. */
export const deepestCleared = (c: CompanyState) => hqTrack(c).filter(d => d.cleared).reduce((n, d) => Math.max(n, d.n), 0);
const staffed = (c: CompanyState, d: DungeonState) => (['mini', 'mid', 'final'] as const).some(g => d.bosses[g].some(uid => c.monsters.some(m => m.uid === uid)));
/** "Your best dungeon": the deepest Headquarters dungeon with a crew in its boss rooms (where the crew works now). */
export const bestDungeon = (c: CompanyState) => (activeDivision(c) === 'hq' ? [...c.dungeons].reverse().find(d => staffed(c, d))?.n ?? 0 : 0);
export const projectsOpen = (c: CompanyState) => activeDivision(c) === 'hq' && deepestCleared(c) >= PROJECTS.opensAt;
export const projectsLockLine = `Special Projects open at the Dungeon ${PROJECTS.opensAt} clear.`;
const dayOf = (now: number) => (Number.isFinite(now) ? Math.floor(Math.max(0, now) / DAY) : 0);
/** Tickets now: +1 of each a day up to 3; a clock wound back adds nothing (and never takes any away). */
export function ticketsAt(c: CompanyState, now: number): Tickets {
  const day = dayOf(now);
  const t = c.projects?.tickets;
  if (!t) return { approval: PROJECTS.tickets.start, shift: PROJECTS.tickets.start, day };
  const gained = Math.max(0, day - t.day) * PROJECTS.tickets.perDay;
  const cap = PROJECTS.tickets.cap;
  return { approval: Math.min(cap, t.approval + gained), shift: Math.min(cap, t.shift + gained), day: Math.max(day, t.day) };
}
/** Bank the refill so the stored count is current (call before spending). */
const refilled = (c: CompanyState, now: number): ProjectsState => ({ ...(c.projects ?? { tickets: ticketsAt(c, now) }), tickets: ticketsAt(c, now) });
/** Hours until the next ticket (0 when full). */
export function nextTicketHours(c: CompanyState, now: number, kind: 'approval' | 'shift'): number {
  const t = ticketsAt(c, now);
  if (t[kind] >= PROJECTS.tickets.cap) return 0;
  return Math.max(0, ((t.day + 1) * DAY - now) / 3_600_000);
}

// ---------- shared battle helper (the battle engine unchanged) ----------
const BASE_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: TUNING.reviveHpPct };
/**
 * One fight of `heroes` against the crew at `post`, crew HP carried in `crewHp` (missing = full). Null: nobody posted.
 * v0.22 QA VQ-28 (change 20261225-claude-qa-vera-008): with `shift`, only the crew stationed when the run started fights,
 * so a fresh monster posted mid-run can't stand in at full HP (a crew member moved between posts keeps its HP).
 */
export function projectFight(c: CompanyState, n: number, post: Post, heroes: Hero[], crewHp: Record<string, number>, seed: string, shift?: string[]): BattleResult | null {
  const d = dungeonOf(c, n);
  const uids = postMonsters(d, post.kind === 'boss' ? { kind: 'boss', gate: post.gate } : { kind: 'room', tile: post.tile }).filter(uid => (crewHp[uid] ?? 1) > 0 && (!shift || shift.includes(uid)));
  const crew = buildCrew(c, uids, [], crewHp).map((u, slot) => ({ ...u, slot }));
  if (!crew.length) return null;
  const scratch = { heroes, laps: 0, winded: 0, buffs: { attack: 0, defence: 0, speed: 0, luck: 0 }, info: { champion: false } } as unknown as RaidState;
  const enemies = heroCombatants(scratch);
  if (!enemies.length) return null;
  return simulateBattle({ crew, enemies, seed, mods: { ...BASE_MODS, ...(post.kind === 'room' ? { ambush: true } : {}), ...(n >= TUNING.suddenDeathFromDungeon ? { suddenDeath: true } : {}) } });
}
const carry = (crewHp: Record<string, number>, b: BattleResult) => { const next = { ...crewHp }; for (const u of b.units) if (u.side === 'crew') next[u.id] = b.finalHp[u.id] ?? 0; return next; };

// ---------- Hostile Takeover ----------
/** The raider for dungeon n: the strongest member of its champion party, his HP `hpMult` × that whole party's. */
export function raiderFor(c: CompanyState, n: number, run: number): { raider: Hero; maxHp: number; baseHp: number } {
  const total = partiesToClear(n);
  const party = generateRaidParty(`${c.seed}:takeover:${n}:${run}`, n, total, total);
  const lead = [...party.heroes].sort((a, b) => b.maxHp - a.maxHp)[0]!;
  const partyHp = party.heroes.reduce((t, h) => t + h.maxHp, 0);
  const maxHp = Math.max(1, Math.round(partyHp * PROJECTS.takeover.hpMult));
  return { raider: { ...lead, id: 'raider', name: 'Vance Mergers', maxHp, hp: maxHp, gear: [], gold: 0, pending: [], stats: { ...lead.stats, hp: maxHp } }, maxHp, baseHp: lead.maxHp };
}
export const takeoverPct = (r: Pick<TakeoverRun, 'dmg' | 'maxHp'>) => Math.min(100, (100 * r.dmg) / Math.max(1, r.maxHp));
export const takeoverBest = (c: CompanyState, n: number) => c.projects?.best?.takeover?.[String(n)] ?? 0;
/** Why a Takeover can't start (null: it can). */
export function takeoverBlock(c: CompanyState, now: number): string | null {
  if (!projectsOpen(c)) return projectsLockLine;
  if (c.raid) return 'Finish the raid in progress first.';
  if (c.projects?.takeover && !c.projects.takeover.done) return null;
  if (!bestDungeon(c)) return 'Post a crew in a boss room first.';
  if (c.projects?.overtime && !c.projects.overtime.done) return 'Clock out of Overtime first.';
  if (ticketsAt(c, now).approval <= 0) return `No Board approval left. The next one comes in ${Math.ceil(nextTicketHours(c, now, 'approval'))} h.`;
  return null;
}
/** Spend a Board approval and send the raider into your best dungeon (where the crew works now) (or resume the one in progress). */
export function startTakeover(c: CompanyState, now: number): CompanyState {
  const block = takeoverBlock(c, now); if (block) fail(block);
  if (c.projects?.takeover && !c.projects.takeover.done) return c;
  const p = refilled(c, now);
  const n = bestDungeon(c);
  const run = (p.runs?.takeover ?? 0) + 1;
  const { raider, maxHp } = raiderFor(c, n, run);
  const t: TakeoverRun = { run, seed: `${c.seed}:takeover:${run}`, n, maxHp, dmg: 0, laps: 0, pos: 0, turn: 0, gatesDone: 0, raider, crewHp: {}, milestones: 0, crew: stationedIn(dungeonOf(c, n)) };
  return { ...c, projects: { ...p, tickets: { ...p.tickets, approval: p.tickets.approval - 1 }, takeover: t, runs: { takeover: run, overtime: p.runs?.overtime ?? 0 } } };
}
/** One roll of the Takeover: walk, land, bank the damage, open any milestone crate. */
export function takeoverRoll(c: CompanyState): CompanyState {
  const t0 = c.projects?.takeover ?? fail('No Hostile Takeover in progress.');
  if (t0!.done) return c;
  let t: TakeoverRun = { ...t0!, turn: t0!.turn + 1 };
  const d = dungeonOf(c, t.n);
  const layout = layoutOf(d);
  const rng = createRng(t.seed, `roll:${t.turn}`);
  const roll = 1 + Math.floor(rng.nextFloat() * 6);
  let step = walk(layout, t.pos, roll);
  if (step.stop) step = walk(layout, t.pos, roll, step.stop.options[t.turn % step.stop.options.length]);
  const lapped = step.path.filter(i => i === 0).length;
  t = { ...t, laps: t.laps + lapped, pos: step.path.at(-1) ?? t.pos };
  const gates = gatesFor(d);
  const finale = t.laps >= PROJECTS.takeover.laps || t.turn >= PROJECTS.takeover.maxTurns;
  let hit = 0, kind: TakeoverStep['kind'] = 'quiet', text = 'He admires the carpet. Nothing banked.', gate: BossGate | undefined;
  const fightAt = (post: Post, label: string) => {
    const b = projectFight(c, t.n, post, [t.raider], t.crewHp, `${t.seed}:b:${t.turn}`, t.crew);
    if (!b) return null;
    const left = Math.max(0, b.finalHp['raider'] ?? t.raider.hp);
    const lost = Math.max(0, t.raider.hp - left);
    t = { ...t, crewHp: carry(t.crewHp, b), raider: { ...t.raider, hp: Math.max(1, left) } };
    text = `${label}: the crew takes ${lost.toLocaleString('en-US')} HP off him.`;
    return lost;
  };
  if (finale) {
    gate = 'final'; kind = 'heart';
    hit = fightAt({ kind: 'boss', gate: 'final' }, 'The Dungeon Heart') ?? 0;
    if (!hit) text = 'The Heart is empty. He takes the corner office.';
  } else if (t.gatesDone < 2 && t.turn >= gates[t.gatesDone]!) {
    gate = t.gatesDone === 0 ? 'mini' : 'mid'; kind = 'gate';
    hit = fightAt({ kind: 'boss', gate }, gate === 'mini' ? 'Supervisor on Duty' : 'Management Escalation') ?? 0;
    if (!hit) text = 'The boss room is unstaffed. He strolls past.';
    t = { ...t, gatesDone: t.gatesDone + 1 };
  } else {
    const tile = d.tiles[t.pos];
    if (tile?.kind === 'trap' && tile.trap) {
      kind = 'trap';
      const base = raiderFor(c, t.n, t.run).baseHp;
      hit = Math.max(1, Math.round((trapDamagePct(tile.trap, tile.level) / 100) * base * (1 + (tile.level - 1) * 0.1)));
      t = { ...t, raider: { ...t.raider, hp: Math.max(1, t.raider.hp - hit) } };
      text = `A trap files a grievance against him: ${hit.toLocaleString('en-US')} HP.`;
    } else if (tile?.kind === 'minion_room') {
      kind = 'room';
      hit = fightAt({ kind: 'room', tile: t.pos }, 'The crew holds a very physical meeting') ?? 0;
      if (!hit) text = 'An empty meeting room. He books it for later.';
    } else if (lapped) { kind = 'lap'; text = `Lap ${Math.min(PROJECTS.takeover.laps, t.laps)} of ${PROJECTS.takeover.laps}. He checks his watch.`; }
  }
  // bank the damage (the cap is his HP: 100% is the last milestone)
  t = { ...t, dmg: Math.min(t.maxHp, t.dmg + hit) };
  let next: CompanyState = c;
  let crate: TakeoverStep['crate'];
  const reached = PROJECTS.takeover.milestones.filter(m => takeoverPct(t) >= m).length;
  for (let k = t.milestones; k < reached; k++) {
    const chest = PROJECTS.takeover.crates[k]!;
    const opened = openChest(next, chest, { free: true });
    next = opened.company;
    crate = { at: PROJECTS.takeover.milestones[k]!, chest, items: opened.items.length };
    next = { ...next, projects: { ...next.projects!, paid: { crates: (next.projects!.paid?.crates ?? 0) + 1, souls: next.projects!.paid?.souls ?? 0, bones: next.projects!.paid?.bones ?? 0 } } };
  }
  t = { ...t, milestones: Math.max(t.milestones, reached), ...(finale || t.dmg >= t.maxHp ? { done: true as const } : {}), last: { roll, path: step.path, tile: t.pos, kind, text, hit, ...(gate ? { gate } : {}), ...(crate ? { crate } : {}) } };
  return { ...next, projects: { ...next.projects!, takeover: t } };
}
/** File a finished Takeover: record the best and clear the run (the crates were paid as they were reached). */
export function fileTakeover(c: CompanyState): CompanyState {
  const t = c.projects?.takeover;
  if (!t || !t.done) return c;
  const best = { ...(c.projects!.best?.takeover ?? {}) };
  best[String(t.n)] = Math.max(best[String(t.n)] ?? 0, Math.round(takeoverPct(t) * 10) / 10);
  const { takeover: _done, ...rest } = c.projects!;
  return { ...c, projects: { ...rest, best: { ...(rest.best ?? {}), takeover: best } } };
}
/**
 * The simulator's clock for project runs (doc 44 §9): `playTakeover` and `playOvertime` (the simulator's player) count
 * a person's time at simulate.ts's SECONDS rates (copied, since simulate.ts imports this file). The screens show no
 * battle, only its result: a Takeover turn is one Roll with its landing (5 s), an Overtime floor one Clock in and its
 * result (6 s, a choice). The drivers take the seconds after each raid and charge them to active play. The screens
 * play through `takeoverRoll` and `clockIn` and are not counted.
 */
const SIM_TIME = { roll: 5, choice: 6 } as const;
let simSeconds = 0;
/** The project seconds played since the last call (and reset them): the drivers add them to the clock. */
export function takeProjectSeconds(): number { const s = simSeconds; simSeconds = 0; return s; }
/** Play a whole Takeover (the simulator's player; the HUD's "Finish it" rolls `takeoverRoll` itself). */
export function playTakeover(c: CompanyState, now: number): CompanyState {
  let next = startTakeover(c, now);
  for (let guard = 0; guard < PROJECTS.takeover.maxTurns + 2 && !next.projects!.takeover!.done; guard++) {
    next = takeoverRoll(next);
    simSeconds += SIM_TIME.roll;
  }
  return next;
}

// ---------- Overtime ----------
export const floorMult = (floor: number) => (PROJECTS.overtime.startPct / 100) * (1 + (PROJECTS.overtime.floorStepPct * (floor - 1)) / 100);
/** The party on floor f of an Overtime shift in dungeon n (a raid-1 party from `dungeonsBack` dungeons back, `floorMult` stronger). */
export function floorParty(c: CompanyState, n: number, run: number, floor: number): Hero[] {
  const total = partiesToClear(n);
  const from = Math.max(1, n - PROJECTS.overtime.dungeonsBack);
  // One crew of regulars for the whole shift (only their strength climbs): a party of three or more with a tank or a
  // healer, the first such roll for this shift, so the climb reads as the floors and not the luck of the draw.
  let p = generateRaidParty(`${c.seed}:overtime:${n}:${run}:0`, from, PROJECTS.overtime.baseRaid, partiesToClear(from), true, `${c.seed}:overtime:${run}`);
  for (let k = 1; k < 24 && (p.heroes.length < 3 || isSustainless(p.heroes.map(h => h.classId))); k++) p = generateRaidParty(`${c.seed}:overtime:${n}:${run}:${k}`, from, PROJECTS.overtime.baseRaid, partiesToClear(from), true, `${c.seed}:overtime:${run}`);
  const k = floorMult(floor);
  return p.heroes.map(h => ({ ...h, id: `${h.id}:f${floor}` })).map(h => { const maxHp = Math.max(1, Math.round(h.maxHp * k)); return { ...h, maxHp, hp: Math.max(1, Math.round((maxHp * PROJECTS.overtime.arrivePct) / 100)), gear: [], stats: { ...h.stats, hp: Math.round(h.stats.hp * k * 10) / 10, atk: Math.round(h.stats.atk * k * 10) / 10, mag: Math.round(h.stats.mag * k * 10) / 10, def: Math.round(h.stats.def * k * 10) / 10, res: Math.round(h.stats.res * k * 10) / 10 } }; });
}
/** A floor's pay: souls and bones (growing `payStepPct` a floor), a Supply Crate on every `crateEvery`th floor. */
export function floorPay(n: number, floor: number): { souls: number; bones: number; crate: boolean } {
  const grow = 1 + (PROJECTS.overtime.payStepPct * (floor - 1)) / 100;
  return {
    // VQ-31: compounding pay stays finite past the save guard's ceiling.
    souls: Math.max(1, Math.round(finiteCap(PROJECTS.overtime.soulsPerFloor * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (n - 1) * grow))),
    bones: Math.max(1, Math.round(finiteCap(PROJECTS.overtime.bonesPerFloor * bonesPerAction(n) * grow))),
    crate: floor % PROJECTS.overtime.crateEvery === 0,
  };
}
export const overtimeBest = (c: CompanyState, n: number) => c.projects?.best?.overtime?.[String(n)] ?? 0;
/** The crew's stamina: the posted boss crew's HP now, as a percent of full (100 at the start of a shift). */
export function crewStamina(c: CompanyState, run: OvertimeRun | undefined, n: number): number {
  const d = dungeonOf(c, n);
  const uids = (['mini', 'mid', 'final'] as const).flatMap(g => d.bosses[g]).filter(uid => !run?.crew || run.crew.includes(uid)); // VQ-28: the shift's own crew
  const crew = buildCrew(c, uids, [], {});
  const max = crew.reduce((t, u) => t + u.stats.hp, 0);
  if (!max) return 0;
  const now = crew.reduce((t, u) => t + Math.min(u.stats.hp, run?.crewHp[u.id] ?? u.stats.hp), 0);
  return Math.round((100 * now) / max);
}
export function overtimeBlock(c: CompanyState, now: number): string | null {
  if (!projectsOpen(c)) return projectsLockLine;
  if (c.raid) return 'Finish the raid in progress first.';
  if (c.projects?.overtime && !c.projects.overtime.done) return null;
  if (!bestDungeon(c)) return 'Post a crew in a boss room first.';
  if (c.projects?.takeover && !c.projects.takeover.done) return 'Finish the Hostile Takeover first.';
  if (ticketsAt(c, now).shift <= 0) return `No Overtime shift left. The next one comes in ${Math.ceil(nextTicketHours(c, now, 'shift'))} h.`;
  return null;
}
/** Spend a shift and open the lobby on floor 1 (or return the shift in progress). */
export function startOvertime(c: CompanyState, now: number): CompanyState {
  const block = overtimeBlock(c, now); if (block) fail(block);
  if (c.projects?.overtime && !c.projects.overtime.done) return c;
  const p = refilled(c, now);
  const n = bestDungeon(c);
  const run = (p.runs?.overtime ?? 0) + 1;
  const o: OvertimeRun = { run, seed: `${c.seed}:overtime:${run}`, n, floor: 1, crewHp: {}, crew: stationedIn(dungeonOf(c, n)), bank: { souls: 0, bones: 0, crates: 0 } };
  return { ...c, projects: { ...p, tickets: { ...p.tickets, shift: p.tickets.shift - 1 }, overtime: o, runs: { takeover: p.runs?.takeover ?? 0, overtime: run } } };
}
/** The posts a floor's party meets, in order: the three boss rooms (and, with `rooms`, every staffed minion room first). */
export function floorPosts(c: CompanyState, n: number): Post[] {
  const d = dungeonOf(c, n);
  if (!PROJECTS.overtime.rooms) return [{ kind: 'boss', gate: 'mini' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'final' }];
  const rooms: Post[] = d.tiles.map((t, i): Post | null => (t.kind === 'minion_room' && (d.rooms[String(i)] ?? []).length ? { kind: 'room' as const, tile: i } : null)).filter((p): p is Post => !!p);
  return [...rooms, { kind: 'boss', gate: 'mini' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'final' }];
}
/** Clock in: the floor's party walks the crew's rooms and boss rooms. A win banks its pay and climbs; a loss ends the shift (paid). */
export function clockIn(c: CompanyState): CompanyState {
  const o0 = c.projects?.overtime ?? fail('No Overtime shift in progress.');
  if (o0!.done) return c;
  let o = o0!;
  let heroes = floorParty(c, o.n, o.run, o.floor);
  let won = false, at: BossGate | null = null;
  for (const post of floorPosts(c, o.n)) {
    at = post.kind === 'boss' ? post.gate : at;
    const b = projectFight(c, o.n, post, heroes, o.crewHp, `${o.seed}:f${o.floor}:${post.kind === 'boss' ? post.gate : post.tile}`, o.crew);
    if (!b) continue;
    o = { ...o, crewHp: carry(o.crewHp, b) };
    heroes = heroes.map(h => ({ ...h, hp: b.finalHp[h.id] ?? h.hp, pending: [] }));
    if (!heroes.some(h => h.hp > 0)) { won = true; break; }
  }
  const pay = floorPay(o.n, o.floor);
  if (won) {
    o = { ...o, bank: { souls: o.bank.souls + pay.souls, bones: o.bank.bones + pay.bones, crates: o.bank.crates + (pay.crate ? 1 : 0) }, last: { floor: o.floor, won: true, gate: at, ...pay }, floor: o.floor + 1 };
    const next = { ...c, projects: { ...c.projects!, overtime: o } };
    // v0.22 QA VQ-25: past the last floor the shift clocks out (clockOut marks it done; marking it first would skip the pay).
    return o.floor > PROJECTS.overtime.maxFloors ? clockOut(next) : next;
  }
  return clockOut({ ...c, projects: { ...c.projects!, overtime: { ...o, last: { floor: o.floor, won: false, gate: at, souls: 0, bones: 0, crate: false } } } });
}
/** Clock out (or the floor the crew could not hold): pay the whole bank and record the best floor. */
export function clockOut(c: CompanyState): CompanyState {
  const o = c.projects?.overtime;
  // v0.22 QA VQ-25 (change 20261225-claude-qa-vera-006): a finished shift has been paid (a lost floor clocks out by
  // itself); a second Clock out, a double tap in one React batch or a stale tap, pays nothing.
  if (!o || o.done) return c;
  let next: CompanyState = earnBones({ ...c, souls: c.souls + o.bank.souls }, o.bank.bones); // v1.0 E9: gold with the merge on
  const items: ItemInstance[] = [];
  for (let k = 0; k < o.bank.crates; k++) { const opened = openChest(next, PROJECTS.overtime.crate, { free: true }); next = opened.company; items.push(...opened.items); }
  const reached = Math.max(0, o.floor - 1);
  const best = { ...(next.projects!.best?.overtime ?? {}) };
  best[String(o.n)] = Math.max(best[String(o.n)] ?? 0, reached);
  const paid = next.projects!.paid ?? { crates: 0, souls: 0, bones: 0 };
  return { ...next, projects: { ...next.projects!, overtime: { ...o, done: true }, best: { ...(next.projects!.best ?? {}), overtime: best }, paid: { crates: paid.crates + o.bank.crates, souls: paid.souls + o.bank.souls, bones: paid.bones + o.bank.bones } } };
}
/** Leave the filed shift's summary. */
export function fileOvertime(c: CompanyState): CompanyState {
  if (!c.projects?.overtime?.done) return c;
  const { overtime: _o, ...rest } = c.projects;
  return { ...c, projects: rest };
}
/** Play a whole shift, clocking out after `stopAt` floors (the simulator's player). */
export function playOvertime(c: CompanyState, now: number, stopAt = Infinity): CompanyState {
  let next = startOvertime(c, now);
  for (let guard = 0; guard < PROJECTS.overtime.maxFloors + 2 && !next.projects!.overtime!.done; guard++) {
    const clocking = next.projects!.overtime!.floor <= stopAt;
    next = clocking ? clockIn(next) : clockOut(next);
    if (clocking) simSeconds += SIM_TIME.choice;
  }
  return next;
}
/** The simulator's player: spend every ticket on a whole run and file it. */
export function settleProjects(c: CompanyState, now: number): CompanyState {
  if (!projectsOpen(c) || c.raid) return c;
  let next = c;
  for (let g = 0; g < PROJECTS.tickets.cap && !takeoverBlock(next, now) && ticketsAt(next, now).approval > 0 && !next.projects?.takeover; g++) next = fileTakeover(playTakeover(next, now));
  for (let g = 0; g < PROJECTS.tickets.cap && !overtimeBlock(next, now) && ticketsAt(next, now).shift > 0 && !next.projects?.overtime; g++) next = fileOvertime(playOvertime(next, now));
  return next;
}

// ---------- save repair ----------
const whole = (v: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);
const record = (v: unknown, max: number) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([k, x]) => Number.isInteger(Number(k)) && typeof x === 'number' && Number.isFinite(x) && x >= 0).map(([k, x]) => [k, Math.min(max, x as number)])) : undefined);
/** Keep a well-formed state; a run in progress is kept when its shape is sound (else dropped: the ticket was spent, nothing else is lost). */
/** VQ-28: a saved run's crew list, kept only as unique short strings (anything else: absent, so anyone posted fights). */
const shiftCrewOf = (raw: unknown): { crew?: string[] } => (Array.isArray(raw) ? { crew: [...new Set(raw.filter((u): u is string => typeof u === 'string' && u.length <= 64))].slice(0, 500) } : { crew: undefined });
export function repairProjects(raw: unknown): ProjectsState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const v = raw as Record<string, unknown>;
  const t = (v.tickets ?? {}) as Record<string, unknown>;
  const out: ProjectsState = { tickets: { approval: whole(t.approval, PROJECTS.tickets.cap), shift: whole(t.shift, PROJECTS.tickets.cap), day: whole(t.day) } };
  const tk = v.takeover as TakeoverRun | undefined;
  if (tk && typeof tk === 'object' && typeof tk.seed === 'string' && Number.isFinite(tk.maxHp) && tk.maxHp > 0 && tk.raider && typeof tk.raider === 'object') out.takeover = { ...tk, dmg: Math.min(tk.maxHp, whole(tk.dmg)), milestones: whole(tk.milestones, 5), crewHp: tk.crewHp && typeof tk.crewHp === 'object' ? tk.crewHp : {}, ...shiftCrewOf(tk.crew) };
  const ot = v.overtime as OvertimeRun | undefined;
  if (ot && typeof ot === 'object' && typeof ot.seed === 'string' && Number.isFinite(ot.floor) && ot.bank && typeof ot.bank === 'object') out.overtime = { ...ot, floor: Math.max(1, whole(ot.floor)), bank: { souls: whole(ot.bank.souls), bones: whole(ot.bank.bones), crates: whole(ot.bank.crates, 100) }, crewHp: ot.crewHp && typeof ot.crewHp === 'object' ? ot.crewHp : {}, ...shiftCrewOf(ot.crew) };
  const best = v.best as Record<string, unknown> | undefined;
  if (best && typeof best === 'object') { const tb = record(best.takeover, 100), ob = record(best.overtime, PROJECTS.overtime.maxFloors); if (tb || ob) out.best = { ...(tb ? { takeover: tb } : {}), ...(ob ? { overtime: ob } : {}) }; }
  const runs = v.runs as Record<string, unknown> | undefined;
  if (runs && typeof runs === 'object') out.runs = { takeover: whole(runs.takeover), overtime: whole(runs.overtime) };
  const paid = v.paid as Record<string, unknown> | undefined;
  if (paid && typeof paid === 'object') out.paid = { crates: whole(paid.crates), souls: whole(paid.souls), bones: whole(paid.bones) };
  return out;
}
