/**
 * v1.0 E2b (docs/71 §2.2, docs/78 §1.5): the Endless Dungeon's farm run, **Overtime**.
 *
 * One run climbs floor after floor of the player's own Endless board. Each floor, a party starts at START and walks one
 * lap of the board by dice (`board.walk`, forks picked by the seeded die): traps fire when it lands on them, staffed
 * minion rooms fight it, campfires and shrines help it, card shrines deal the crew 1 of 3 run cards. Survivors then
 * meet the mini, mid and final boss rooms in order. The floor is **held** when the whole party is down.
 *  - Each floor's party is `floorStepPct`% stronger than the last (Overtime's 8%); the crew's HP carries between floors.
 *  - Every 10th floor is the corporate raider (Hostile Takeover, merged): one huge HP pool walks one lap; every 25% of
 *    him knocked off banks a crate; he can't be lost, and the run goes on.
 *  - Every 25th floor is the Nemesis (docs/50, moved here): it remembers what beat it last time and brings a counter.
 *  - Pay builds up in the bank (runPay.ts, with its brakes). Clock out any time, or lose a floor, or reach floor 200:
 *    the whole bank is paid. Nothing is ever lost.
 *  - Floors up to your best minus `fastForwardGap` can be fast-forwarded: they are deterministic, so it changes nothing.
 *
 * Reused unchanged: board.walk, battle.simulateBattle, raid.heroCombatants / postMonsters / shrineEffect, shift.buildCrew,
 * heroes.generateRaidParty, nemesis.nemesisHeroes, the board-fatigue floor and trap tables, treasury.openChest,
 * actions.addXp. No battle or raid rule changes. Everything is deterministic from the company seed and the run number.
 */
import { createRng } from '../../../engine/rng';
import type { CompanyState } from '../company';
import { CONTENT } from '../content';
import { trapText } from '../content05';
import { TUNING } from '../data';
import { RAID, TRAP_BASE, boardHit, fatigueFloorPctAt, partiesToClear, trapDamagePct } from '../data05';
import { layoutOf, type DungeonState, type Post } from '../dungeon';
import { walk } from '../board';
import { generateRaidParty, isSustainless, type Hero } from '../heroes';
import { heroCombatants, postMonsters, shrineEffect, type RaidState } from '../raid';
import { buildCrew } from '../shift';
import { simulateBattle, type BattleMods, type BattleResult } from '../battle';
import { stanceAt } from '../stances';
import { talentBonus } from '../talents';
import { openChest, type ChestId } from '../treasury';
import { addXp } from '../actions';
import { counterText, nemesisCause, nemesisHeroes, nemesisIdentity, type NemesisCause } from '../nemesis';
import { BOSS_GATES, type BossGate, type CardEffect, type TrapId } from '../types';
import { floorPay, cappedGold } from './runPay';
import { endlessOpen, farmOf, runSource, withFarm, ENDLESS_OPENS_AT } from './runSource';
import {
  MAX_FLOORS, RUN_TICKETS, emptyBank, newFarm, nextTicketHours, ticketsNow,
  type EndlessFarm, type EndlessRun, type FloorKind, type FloorReport, type FloorStep, type RunEnd, type RunSummary,
} from './runState';

export const ENDLESS_RUN = {
  /** Each floor's party is this much stronger than the last (Overtime's +8%). */
  floorStepPct: 8,
  /**
   * Floor 1 is a raid-1 party from this many dungeons below the tier. Overtime used 4 at 50% HP behind the traps; these
   * parties walk the traps at full HP. Probe on the golden saves (E2b worklog 001): 0 lost floor 1 at 8 h, 4 ran 18–40
   * floors; 3 gives 7–32 floors at 8 h and 20 h, about the 10–25 floor run docs/71 §2.2 aims at.
   */
  dungeonsBack: 3,
  /**
   * Floor 1 is also never above the posted crew (DEMO-2, 2026-12-26: three D13 monsters lost floor 1 at once). The crew's
   * level is the mean of its `crewTop` highest; floor 1 comes from the deepest dungeon whose raid-1 heroes are at most that
   * level (`heroLevel(d, 1)` = 1 + 4(d − 1)) less `crewMargin`, so a first run is a climb, not a wall. Pay still follows the tier, inside the
   * brakes (runPay.ts), so posting a weaker crew only makes the climb shorter.
   */
  crewTop: 3,
  /** ... and this many dungeons below it: the crew walks out to a party it can beat (three posted monsters face 3–4 heroes). */
  crewMargin: 1,
  /**
   * Calibration at Clock in (Q2, 2026-12-26: under economy v2 heroes outgrow their level, so a level match alone let the
   * same crew lose floor 1). Floor 1 is played in scratch, one candidate dungeon at a time from the deepest allowed down,
   * with the party `calibrateFloors` floors stronger than floor 1; the first the crew holds is the run's source (`from`,
   * stored on the run, so the whole run is deterministic). Economy-agnostic: it reads the real fight.
   */
  calibrateFloors: 2,
  /** A run that holds no floor still banks this share of floor 1's gold and its souls (the first run never pays 0). */
  consolationPct: 50,
  /** Every Nth floor is the corporate raider, every Mth the Nemesis (the Nemesis wins a tie: 50, 100…). */
  raiderEvery: 10, nemesisEvery: 25,
  /** The raider: his HP is this many times the tier's whole champion party (docs/71: 3 laps' worth, one lap). */
  raiderHpMult: 3,
  raiderMilestones: [25, 50, 75, 100] as const,
  raiderCrates: ['supply', 'supply', 'rare', 'rare'] as const satisfies readonly ChestId[],
  /** A lap that never closes (a looping corridor) still ends: the party goes to the boss rooms. */
  maxTurns: 40,
  /** Fast-forward reaches at most your best floor minus this (docs/71 §2.2 step 7). */
  fastForwardGap: 5,
  /** Card shrines deal this many cards; only cards the run applies are dealt (stat cards, after-fight patch-ups). */
  offerSize: 3,
} as const;

const fail = (message: string): never => { throw new Error(message); };
export const floorKind = (floor: number): FloorKind => (floor % ENDLESS_RUN.nemesisEvery === 0 ? 'nemesis' : floor % ENDLESS_RUN.raiderEvery === 0 ? 'raider' : 'party');
export const floorMult = (floor: number) => 1 + (ENDLESS_RUN.floorStepPct * (Math.max(1, floor) - 1)) / 100;

// ---------- reads ----------
export const runOf = (c: CompanyState): EndlessRun | undefined => farmOf(c)?.run;
/** A run is in progress (not yet paid): the builder and the crew lock read this (docs/71 §3.4). */
export const runInProgress = (c: CompanyState): boolean => { const r = runOf(c); return !!r && !r.done; };
/** The deepest floor ever held (the milestone boards and the +1 permit per 25 best floors read it). */
export const endlessBestFloor = (c: CompanyState): number => farmOf(c)?.best ?? 0;
/** Permits earned by beating the Nemesis floor the first time (docs/71 §2.3). */
export const endlessBonusPermits = (c: CompanyState): number => farmOf(c)?.firstNemesis ?? 0;
export const runTickets = (c: CompanyState, now: number) => ticketsNow(farmOf(c), now).n;
export const runNextTicketHours = (c: CompanyState, now: number) => nextTicketHours(farmOf(c), now);
/** The furthest floor fast-forward may reach this run (0: none). */
export const fastForwardTo = (c: CompanyState): number => { const r = runOf(c); if (!r || r.done) return 0; const to = endlessBestFloor(c) - ENDLESS_RUN.fastForwardGap; return to > r.floor ? to : 0; };

/** Why a run can't start (null: it can, or one is in progress to resume). */
export function runBlock(c: CompanyState, now: number): string | null {
  if (!endlessOpen(c)) return `The Endless Dungeon opens at the Dungeon ${ENDLESS_OPENS_AT} clear.`;
  if (runInProgress(c)) return null;
  const src = runSource(c);
  if (!src || !src.crew.length) return 'Post a crew in the Endless Dungeon first.';
  if (!BOSS_GATES.some(g => src.d.bosses[g].some(uid => src.crew.includes(uid)))) return 'Post a crew in a boss room first.';
  if (ticketsNow(farmOf(c), now).n <= 0) return `No Overtime ticket left. The next one comes in ${Math.ceil(nextTicketHours(farmOf(c), now))} h.`;
  return null;
}

// ---------- clock in ----------
/** Clock in: spend a ticket and open floor 1 (or return the run in progress). The crew starts at full HP. */
export function clockIn(c: CompanyState, now: number): CompanyState {
  const block = runBlock(c, now); if (block) fail(block);
  if (runInProgress(c)) return c;
  const src = runSource(c)!;
  const farm0: EndlessFarm = farmOf(c) ?? newFarm(now);
  const tickets = ticketsNow(farm0, now);
  const run = farm0.runs + 1;
  const r: EndlessRun = {
    run, seed: `${c.seed}:endless:${run}`, tier: Math.max(1, src.tier), d: src.d, crew: src.crew, floor: 1, crewHp: {},
    cards: [], dealt: [], bank: emptyBank(), log: [],
  };
  r.from = calibrateFrom(c, r);
  const { summary: _filed, ...farm } = farm0;
  return withFarm(c, { ...farm, tickets: { n: tickets.n - 1, at: tickets.at }, runs: run, run: r });
}

// ---------- the parties ----------
/**
 * Pick floor 1's source dungeon by playing it: from the deepest allowed (`floorFrom`: tier − `dungeonsBack`, never above
 * the crew's level) down to Dungeon 1, the first whose real floor 1 the crew holds, and the same party `calibrateFloors`
 * floors stronger too. Floor 1 itself is then held for sure; Dungeon 1 is the floor (the consolation covers the rest).
 */
export function calibrateFrom(c: CompanyState, r: EndlessRun): number {
  const top = floorFrom(c, r);
  for (let d = top; d > 1; d--) {
    // The run's real floor 1 (same seed, same walk: so floor 1 is held for sure), and the same party a little stronger.
    const real: EndlessRun = { ...r, from: d, floor: 1, crewHp: {}, cards: [], dealt: [] };
    const harder: EndlessRun = { ...real, floor: 1 + ENDLESS_RUN.calibrateFloors, seed: `${r.seed}:calibrate` };
    if (partyFloor(c, real, false).report.held && partyFloor(c, harder, false).report.held) return d;
  }
  return 1;
}
/** The run's regulars on floor f: the same crew of three or more (with a tank or a healer), `floorMult` stronger. */
/** The dungeon floor 1's party comes from: `dungeonsBack` below the tier, and never above the posted crew's level. */
export function floorFrom(c: CompanyState, r: Pick<EndlessRun, 'tier'> & { crew?: readonly string[] }): number {
  const back = Math.max(1, r.tier - ENDLESS_RUN.dungeonsBack);
  const levels = (r.crew ?? []).map(uid => c.monsters.find(m => m.uid === uid)?.level ?? 0).filter(l => l > 0).sort((a, b) => b - a).slice(0, ENDLESS_RUN.crewTop);
  if (!levels.length) return back;
  const level = levels.reduce((t, l) => t + l, 0) / levels.length;
  return Math.max(1, Math.min(back, Math.floor((level - 1) / 4) + 1 - ENDLESS_RUN.crewMargin));
}
export function floorParty(c: CompanyState, r: Pick<EndlessRun, 'run' | 'tier' | 'seed'> & { crew?: readonly string[]; from?: number }, floor: number): Hero[] {
  const from = r.from ?? floorFrom(c, r);
  const total = partiesToClear(from);
  let p = generateRaidParty(`${r.seed}:party:0`, from, 1, total, true, `${r.seed}:gear`);
  for (let k = 1; k < 24 && (p.heroes.length < 3 || isSustainless(p.heroes.map(h => h.classId))); k++) p = generateRaidParty(`${r.seed}:party:${k}`, from, 1, total, true, `${r.seed}:gear`);
  return scaleHeroes(p.heroes, floor);
}
const scaleHeroes = (heroes: Hero[], floor: number): Hero[] => {
  const k = floorMult(floor);
  const s = (v: number) => Math.round(v * k * 10) / 10;
  return heroes.map(h => {
    const maxHp = Math.max(1, Math.round(h.maxHp * k));
    return { ...h, id: `${h.id}:f${floor}`, maxHp, hp: maxHp, gear: [], gold: 0, pending: [], stats: { ...h.stats, hp: s(h.stats.hp), atk: s(h.stats.atk), mag: s(h.stats.mag), def: s(h.stats.def), res: s(h.stats.res) } };
  });
};
/** The raider for floor f: the strongest of the tier's champion party, his HP `raiderHpMult` × that whole party's. */
export function raiderFor(c: CompanyState, r: Pick<EndlessRun, 'run' | 'tier' | 'seed'>, floor: number): { raider: Hero; maxHp: number; baseHp: number } {
  const total = partiesToClear(r.tier);
  const party = generateRaidParty(`${r.seed}:raider`, r.tier, total, total, true, `${r.seed}:gear`);
  const scaled = scaleHeroes(party.heroes, floor);
  const lead = [...scaled].sort((a, b) => b.maxHp - a.maxHp)[0]!;
  const maxHp = Math.max(1, Math.round(scaled.reduce((t, h) => t + h.maxHp, 0) * ENDLESS_RUN.raiderHpMult));
  return { raider: { ...lead, id: 'raider', name: 'Vance Mergers', maxHp, hp: maxHp, stats: { ...lead.stats, hp: maxHp } }, maxHp, baseHp: lead.maxHp };
}
/** The Nemesis's line on its floor: why it is back (docs/71 §2.2 step 4). */
export function nemesisLine(c: CompanyState): string {
  const id = nemesisIdentity(c.seed);
  const m = farmOf(c)?.nemesis;
  if (!m?.last) return `We’re ${id.name}. Head Office sent us to audit your showcase dungeon.`;
  if (m.last.won && m.last.by) return `Last time your ${m.last.by.kind === 'trap' ? trapText(m.last.by.trap).name : 'crew'} stopped us. We brought ${counterText(m.last.by).item}.`;
  if (m.last.won) return 'We reviewed the last audit. This one has a revised plan.';
  return 'We got through last time. The receipt is attached.';
}

// ---------- one floor ----------
const BASE_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: TUNING.reviveHpPct };
type Buffs = RaidState['buffs'];
interface Walker { heroes: Hero[]; buffs: Buffs; winded: number; crewHp: Record<string, number>; trapHp: Partial<Record<TrapId, number>>; stance?: string }
const cardEffects = (ids: string[]): CardEffect[] => ids.flatMap(id => { const card = CONTENT.cards.find(x => x.id === id); return card ? [shrineEffect(card.effect)] : []; });
const RUN_CARDS = () => CONTENT.cards.filter(card => card.effect.type === 'stat_pct' || card.effect.type === 'heal_after_wave');
const hpOf = (heroes: Hero[]) => heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);
const standing = (heroes: Hero[]) => heroes.filter(h => h.hp > 0).length;

/** One fight of the walker against the run's crew at `post` (null: nobody of the run's crew is standing there). */
function fightAt(c: CompanyState, r: EndlessRun, w: Walker, post: Post, seed: string): BattleResult | null {
  const d = r.d;
  const uids = postMonsters(d, post.kind === 'boss' ? { kind: 'boss', gate: post.gate } : { kind: 'room', tile: post.tile }).filter(uid => r.crew.includes(uid) && (w.crewHp[uid] ?? 1) > 0);
  const t = talentBonus(c);
  const level = post.kind === 'room' ? d.tiles[post.tile]?.level ?? 1 : 1;
  const mult = post.kind === 'room' ? 1 + (RAID.roomLevelBonusPct + t.roomLevelBonusPct) * (level - 1) / 100 : 1;
  const crew = buildCrew(c, uids, cardEffects(r.cards), w.crewHp, mult).map((u, slot) => ({ ...u, slot }));
  if (!crew.length) return null;
  const scratch = { heroes: w.heroes, laps: 0, winded: w.winded, buffs: w.buffs, info: { champion: false } } as unknown as RaidState;
  const enemies = heroCombatants(scratch);
  if (!enemies.length) return null;
  const stance = stanceAt(d, post);
  w.stance = stance;
  return simulateBattle({ crew, enemies, seed, mods: {
    ...BASE_MODS, ...(post.kind === 'room' ? { ambush: true } : {}), ...(stance !== 'balanced' ? { stance } : {}),
    fatigueFloorPct: fatigueFloorPctAt(r.tier), ...(r.tier >= TUNING.suddenDeathFromDungeon ? { suddenDeath: true } : {}),
  } });
}
/** Carry a finished fight: both sides' HP, and the after-fight patch-up cards for the crew still standing. */
function settle(r: EndlessRun, w: Walker, b: BattleResult): void {
  const heal = cardEffects(r.cards).filter(e => e.type === 'heal_after_wave').reduce((t, e) => t + e.value, 0);
  for (const u of b.units) {
    if (u.side !== 'crew') continue;
    let hp = b.finalHp[u.id] ?? 0;
    if (heal > 0 && hp > 0) hp = Math.min(u.maxHp, Math.round(hp + u.maxHp * heal / 100));
    w.crewHp[u.id] = hp;
  }
  w.heroes = w.heroes.map(h => ({ ...h, hp: Math.max(0, b.finalHp[h.id] ?? h.hp), pending: [] }));
}

/** Walk one lap; `land` resolves each landing and returns false to stop the walk (the party is down). */
function walkLap(r: EndlessRun, salt: string, land: (tile: number, roll: number, path: number[], turn: number) => boolean): void {
  const layout = layoutOf(r.d);
  let pos = 0;
  for (let turn = 1; turn <= ENDLESS_RUN.maxTurns; turn++) {
    const rng = createRng(r.seed, `${salt}:roll:${turn}`);
    const roll = 1 + Math.floor(rng.nextFloat() * 6);
    let step = walk(layout, pos, roll);
    const path: number[] = [];
    for (let guard = 0; step.stop && guard < 8; guard++) {
      path.push(...step.path);
      const options = step.stop.options;
      step = walk(layout, step.stop.at, step.stop.steps, options[Math.floor(rng.nextFloat() * options.length)]);
    }
    path.push(...step.path);
    const home = path.findIndex(i => i === 0 || i === layout.end);
    const walked = home >= 0 ? path.slice(0, home + 1) : path;
    pos = walked.at(-1) ?? pos;
    if (home >= 0) { land(-1, roll, walked, turn); return; }
    if (!land(pos, roll, walked, turn)) return;
  }
}

/** Play a party floor (or the Nemesis floor). Mutates nothing it was given; returns the new run and its report. */
function partyFloor(c: CompanyState, r0: EndlessRun, nemesis: boolean): { r: EndlessRun; report: FloorReport } {
  const r: EndlessRun = { ...r0, dealt: [...r0.dealt] };
  const memory = farmOf(c)?.nemesis;
  const counter: NemesisCause | undefined = nemesis ? memory?.counter : undefined;
  const base = floorParty(c, r, r.floor);
  const heroes = nemesis ? nemesisHeroes(base, memory?.beaten ?? 0, counter).map(h => ({ ...h, id: `nem:${h.id}` })) : base;
  const w: Walker = { heroes, buffs: { attack: 0, defence: 0, speed: 0, luck: 0 }, winded: 0, crewHp: { ...r.crewHp }, trapHp: {} };
  const steps: FloorStep[] = [];
  const burnt: number[] = [];
  const t = talentBonus(c);
  let lostAt: FloorReport['lostAt'];
  const push = (s: Omit<FloorStep, 'after' | 'standing'>) => steps.push({ ...s, after: hpOf(w.heroes), standing: standing(w.heroes) });
  walkLap(r, `f${r.floor}`, (tile, roll, path, turn) => {
    const before = hpOf(w.heroes);
    if (tile < 0) { push({ roll, path, tile: path.at(-1) ?? 0, kind: 'lap', text: 'The party finishes the lap and heads for the boss rooms.', before }); return false; }
    const at = r.d.tiles[tile];
    const rng = createRng(r.seed, `f${r.floor}:land:${turn}`);
    if (at?.kind === 'trap' && at.trap) {
      const trap = at.trap;
      const pct = trapDamagePct(trap, at.level) * t.trapDamageMult * (counter?.kind === 'trap' && counter.trap === trap ? 0.5 : 1);
      const status = TRAP_BASE[trap].status;
      w.heroes = w.heroes.map(h => {
        if (h.hp <= 0) return h;
        const hp = boardHit(h.hp, h.maxHp, Math.max(1, Math.round(h.maxHp * pct / 100)), r.tier);
        const gets = status && (status !== 'freeze' || rng.nextFloat() * 100 < 50 + 3 * at.level);
        w.trapHp[trap] = (w.trapHp[trap] ?? 0) + (h.hp - hp);
        return { ...h, hp, pending: gets && !h.pending.includes(status!) ? [...h.pending, status!] : h.pending };
      });
      push({ roll, path, tile, kind: 'trap', text: `${trapText(trap).name} (lv ${at.level})! ${trapText(trap).description}`, before });
    } else if (at?.kind === 'minion_room') {
      const b = fightAt(c, r, w, { kind: 'room', tile }, `${r.seed}:f${r.floor}:room:${tile}:${turn}`);
      // Winded (raid rule, v0.8 WP-01): +1 after every room fight the party survives, cleared after the next boss fight.
      if (b) { settle(r, w, b); w.winded = Math.min(RAID.windedMax, w.winded + 1); push({ roll, path, tile, kind: 'room', text: 'Your minions spring out of the room!', before }); }
      else push({ roll, path, tile, kind: 'quiet', text: 'An empty minion room. Nobody was on shift.', before });
    } else if (at?.kind === 'campfire' && !burnt.includes(tile)) {
      burnt.push(tile);
      let revived = false;
      w.heroes = w.heroes.map(h => {
        if (h.hp > 0) return { ...h, hp: Math.min(h.maxHp, h.hp + Math.round(h.maxHp * RAID.campfireHealPct / 100)) };
        if (!revived) { revived = true; return { ...h, hp: Math.round(h.maxHp * RAID.campfireRevivePct / 100) }; }
        return h;
      });
      push({ roll, path, tile, kind: 'campfire', text: 'The party warms up at a campfire. It burns out.', before });
    } else if (at?.kind === 'shrine') {
      const stat = (['attack', 'defence', 'speed', 'luck'] as const)[Math.floor(rng.nextFloat() * 4)]!;
      w.buffs = { ...w.buffs, [stat]: w.buffs[stat] + RAID.shrineBuffPct };
      push({ roll, path, tile, kind: 'shrine', text: `A shrine blesses the party: ${stat} +${RAID.shrineBuffPct}%.`, before });
    } else if (at?.kind === 'card_shrine' && !r.dealt.includes(tile) && !r.offer) {
      r.dealt.push(tile);
      const pool = RUN_CARDS().filter(card => !r.cards.includes(card.id));
      const offer: string[] = [];
      for (let g = 0; offer.length < ENDLESS_RUN.offerSize && g < 50 && pool.length; g++) { const pick = pool[Math.floor(rng.nextFloat() * pool.length)]!.id; if (!offer.includes(pick)) offer.push(pick); }
      if (offer.length) r.offer = offer;
      push({ roll, path, tile, kind: 'card', text: 'Card shrine! Your crew can learn a trick before the next floor.', before });
    } else push({ roll, path, tile, kind: 'quiet', text: 'An empty corridor. The party walks on, nervously.', before });
    return standing(w.heroes) > 0;
  });
  // the boss rooms, in order
  let gate: BossGate | null = null;
  for (const g of BOSS_GATES) {
    if (!standing(w.heroes)) break;
    gate = g;
    const before = hpOf(w.heroes);
    const b = fightAt(c, r, w, { kind: 'boss', gate: g }, `${r.seed}:f${r.floor}:boss:${g}`);
    if (!b) { push({ roll: null, path: [], tile: -1, kind: 'boss', gate: g, text: `The ${g === 'final' ? 'final' : g === 'mid' ? 'mid' : 'mini'} boss room is unstaffed. They stroll past.`, before }); continue; }
    settle(r, w, b);
    w.winded = 0;
    push({ roll: null, path: [], tile: -1, kind: 'boss', gate: g, text: standing(w.heroes) ? 'They fight their way through the boss room.' : 'The boss room holds. The party is down.', before });
  }
  const held = !standing(w.heroes);
  if (!held) lostAt = gate ?? 'board';
  const report: FloorReport = {
    floor: r.floor, kind: nemesis ? 'nemesis' : 'party', held, steps,
    party: heroes.map(h => ({ id: h.id, name: h.name, classId: h.classId, look: h.look, maxHp: h.maxHp })),
    pay: { gold: 0, souls: 0, xp: 0, crates: 0, rare: 0 },
    ...(nemesis ? { nemesisLine: nemesisLine(c) } : {}),
    ...(nemesis && held ? { beatenBy: nemesisCause({ nemesis: { visit: 1, retry: false, trapHp: w.trapHp, stance: (w.stance ?? 'balanced') as never }, heroes }) } : {}),
    ...(lostAt ? { lostAt } : {}),
  };
  return { r: { ...r, crewHp: w.crewHp }, report };
}

/** Play the raider floor: one lap, every point of his HP banked, a crate at each milestone. He can't be lost. */
function raiderFloor(c: CompanyState, r0: EndlessRun): { r: EndlessRun; report: FloorReport } {
  const r: EndlessRun = { ...r0 };
  const { raider, maxHp, baseHp } = raiderFor(c, r, r.floor);
  const w: Walker = { heroes: [raider], buffs: { attack: 0, defence: 0, speed: 0, luck: 0 }, winded: 0, crewHp: { ...r.crewHp }, trapHp: {} };
  const steps: FloorStep[] = [];
  const t = talentBonus(c);
  // His HP never drops below 1 (he walks on); every point knocked off is banked, up to his whole pool.
  let dealt = 0;
  const knock = (lost: number) => { dealt = Math.min(maxHp, dealt + lost); w.heroes = [{ ...w.heroes[0]!, hp: Math.max(1, w.heroes[0]!.hp - lost) }]; };
  const push = (s: Omit<FloorStep, 'after' | 'standing'>) => steps.push({ ...s, after: w.heroes[0]!.hp, standing: 1 });
  const fight = (post: Post, seed: string) => {
    const before = w.heroes[0]!.hp;
    const b = fightAt(c, r, w, post, seed);
    if (!b) return null;
    settle(r, w, b);
    const lost = Math.max(0, before - w.heroes[0]!.hp);
    dealt = Math.min(maxHp, dealt + lost);
    w.heroes = [{ ...w.heroes[0]!, hp: Math.max(1, w.heroes[0]!.hp) }];
    return lost;
  };
  walkLap(r, `f${r.floor}`, (tile, roll, path, turn) => {
    const before = w.heroes[0]!.hp;
    if (tile < 0) { push({ roll, path, tile: path.at(-1) ?? 0, kind: 'lap', text: 'He finishes the lap and heads for the boss rooms.', before }); return false; }
    const at = r.d.tiles[tile];
    if (at?.kind === 'trap' && at.trap) {
      const hit = Math.max(1, Math.round((trapDamagePct(at.trap, at.level) * t.trapDamageMult / 100) * baseHp * (1 + (at.level - 1) * 0.1)));
      knock(hit);
      push({ roll, path, tile, kind: 'trap', text: `A trap files a grievance against him: ${hit.toLocaleString('en-US')} HP.`, before });
    } else if (at?.kind === 'minion_room') {
      const lost = fight({ kind: 'room', tile }, `${r.seed}:f${r.floor}:room:${tile}:${turn}`);
      push({ roll, path, tile, kind: lost === null ? 'quiet' : 'room', text: lost === null ? 'An empty meeting room. He books it for later.' : `The crew holds a very physical meeting: ${lost.toLocaleString('en-US')} HP.`, before });
    } else push({ roll, path, tile, kind: 'quiet', text: 'He admires the carpet.', before });
    return true;
  });
  for (const g of BOSS_GATES) {
    const before = w.heroes[0]!.hp;
    const lost = fight({ kind: 'boss', gate: g }, `${r.seed}:f${r.floor}:boss:${g}`);
    push({ roll: null, path: [], tile: -1, kind: 'boss', gate: g, text: lost === null ? 'The boss room is unstaffed. He strolls past.' : `The boss room takes ${lost.toLocaleString('en-US')} HP off him.`, before });
  }
  const pct = Math.min(100, (100 * dealt) / maxHp);
  const report: FloorReport = {
    floor: r.floor, kind: 'raider', held: true, steps, raiderPct: Math.round(pct * 10) / 10,
    party: [{ id: raider.id, name: raider.name, classId: raider.classId, look: raider.look, maxHp }],
    pay: { gold: 0, souls: 0, xp: 0, crates: 0, rare: 0 },
  };
  return { r: { ...r, crewHp: w.crewHp }, report };
}

/**
 * Play the current floor (docs/71 §2.2). A held floor banks its pay and climbs; a lost floor (or floor 200) ends the
 * run and pays the bank. A card deal waiting for a pick must be picked (or `autoPick`ed) first.
 */
export function playFloor(c: CompanyState): CompanyState {
  const r0 = runOf(c) ?? fail('No Overtime run in progress.');
  if (r0!.done) return c;
  if (r0!.offer) fail('Pick a card from the card shrine first.');
  const kind = floorKind(r0!.floor);
  const { r: r1, report } = kind === 'raider' ? raiderFloor(c, r0!) : partyFloor(c, r0!, kind === 'nemesis');
  let r = r1;
  let farm = farmOf(c)!;
  if (report.held) {
    const pay = floorPay(r.tier, r.floor);
    const gold = cappedGold(r.tier, r.bank.gold, pay.gold);
    const reached = kind === 'raider' ? ENDLESS_RUN.raiderMilestones.filter(m => (report.raiderPct ?? 0) >= m).length : 0;
    const raiderSupply = ENDLESS_RUN.raiderCrates.slice(0, reached).filter(x => x === 'supply').length;
    const raiderRare = reached - raiderSupply;
    const rare = raiderRare + (kind === 'nemesis' ? 1 : 0);
    const crates = (pay.crate ? 1 : 0) + raiderSupply;
    report.pay = { gold, souls: pay.souls, xp: pay.xp, crates, rare };
    r = { ...r, bank: { gold: r.bank.gold + gold, souls: r.bank.souls + pay.souls, xp: r.bank.xp + pay.xp, crates: r.bank.crates + crates, rare: r.bank.rare + rare } };
  }
  if (kind === 'nemesis') {
    const m = farm.nemesis ?? { beaten: 0, escaped: 0 };
    farm = report.held
      ? { ...farm, nemesis: { beaten: m.beaten + 1, escaped: m.escaped, ...(report.beatenBy ? { counter: report.beatenBy } : {}), last: { floor: r.floor, won: true, ...(report.beatenBy ? { by: report.beatenBy } : {}) } }, ...(m.beaten === 0 && !farm.firstNemesis ? { firstNemesis: 1 } : {}) }
      : { ...farm, nemesis: { ...m, escaped: m.escaped + 1, last: { floor: r.floor, won: false } } };
  }
  r = { ...r, last: report, log: [...r.log, { floor: r.floor, kind, held: report.held, gold: report.pay.gold, ...(report.raiderPct !== undefined ? { raiderPct: report.raiderPct } : {}) }].slice(-MAX_FLOORS) };
  if (!report.held && !r.log.some(x => x.held) && r.bank.gold === 0) {
    // DEMO-2: a run that held nothing still banks a consolation, so a first Clock in never pays 0.
    const pay = floorPay(r.tier, 1);
    const gold = Math.max(1, Math.round((pay.gold * ENDLESS_RUN.consolationPct) / 100));
    report.pay = { gold, souls: pay.souls, xp: 0, crates: 0, rare: 0 };
    report.consolation = true;
    r = { ...r, bank: { ...r.bank, gold, souls: r.bank.souls + pay.souls }, log: r.log.map((x, i) => (i === r.log.length - 1 ? { ...x, gold } : x)) };
  }
  if (!report.held) return payOut(withFarm(c, { ...farm, run: { ...r, offer: undefined } }), 'fell');
  r = { ...r, floor: r.floor + 1 };
  const next = withFarm(c, { ...farm, run: r });
  return r.floor > MAX_FLOORS ? payOut(next, 'max_floor') : next;
}

// ---------- card shrines ----------
/** Take a card from the shrine's deal (it applies to every fight for the rest of the run). */
export function pickCard(c: CompanyState, id: string): CompanyState {
  const r = runOf(c) ?? fail('No Overtime run in progress.');
  if (!r!.offer?.includes(id)) fail('That card is not on offer.');
  const { offer: _o, ...rest } = r!;
  return withFarm(c, { ...farmOf(c)!, run: { ...rest, cards: [...r!.cards, id] } });
}
/** Auto and fast-forward take the first card on offer. */
export const autoPick = (c: CompanyState): CompanyState => { const r = runOf(c); return r?.offer?.length ? pickCard(c, r.offer[0]!) : c; };

// ---------- clock out and pay ----------
/** Clock out: pay the whole bank (gold, souls, crew XP, crates) and record the best floor and the summary. */
export function clockOut(c: CompanyState): CompanyState { return payOut(c, 'clocked_out'); }
function payOut(c: CompanyState, end: RunEnd): CompanyState {
  const farm = farmOf(c);
  const r = farm?.run;
  // A finished run has been paid: a second Clock out (a double tap, a stale tap) pays nothing (VQ-25's rule).
  if (!farm || !r || r.done) return c;
  let next: CompanyState = { ...c, gold: c.gold + r.bank.gold, souls: c.souls + r.bank.souls };
  const crew = r.crew.filter(uid => next.monsters.some(m => m.uid === uid));
  if (r.bank.xp > 0 && crew.length) next = addXp(next, crew, r.bank.xp);
  const items: string[] = [];
  const open = (chest: ChestId, count: number) => { for (let k = 0; k < count; k++) { const o = openChest(next, chest, { free: true }); next = o.company; items.push(...o.items.map(i => i.uid)); } };
  open('supply', r.bank.crates);
  open('rare', r.bank.rare);
  const held = r.log.filter(x => x.held).length;
  const deepest = r.log.filter(x => x.held).reduce((m, x) => Math.max(m, x.floor), 0);
  const summary: RunSummary = { run: r.run, tier: r.tier, end, held, reached: r.log.at(-1)?.floor ?? 0, bestBefore: farm.best, paid: r.bank, items, log: r.log, ...(r.last?.lostAt && end === 'fell' ? { lostAt: r.last.lostAt } : {}) };
  return withFarm(next, {
    ...farm, run: { ...r, done: end }, best: Math.max(farm.best, deepest), summary,
    paid: { gold: farm.paid.gold + r.bank.gold, souls: farm.paid.souls + r.bank.souls, crates: farm.paid.crates + r.bank.crates + r.bank.rare },
  });
}
/** File the finished run: the results screen has been read (the summary stays until the next clock-in). */
export function fileRun(c: CompanyState): CompanyState {
  const farm = farmOf(c);
  if (!farm?.run?.done) return c;
  const { run: _r, ...rest } = farm;
  return withFarm(c, rest);
}

// ---------- fast-forward and the simulator's player ----------
/** Play floors without watching, up to `to` (at most your best minus 5), taking the first card at each deal. */
export function fastForward(c: CompanyState, to: number): CompanyState {
  const limit = fastForwardTo(c);
  if (!limit) fail(`Fast-forward opens once your best floor passes ${ENDLESS_RUN.fastForwardGap + 1}.`);
  const target = Math.min(to, limit);
  let next = c;
  for (let guard = 0; guard <= MAX_FLOORS && runInProgress(next) && runOf(next)!.floor <= target; guard++) next = playFloor(autoPick(next));
  return next;
}
/** The simulator's player: clock in, play to `stopAt` floors (or until lost), clock out, file. */
export function playRun(c: CompanyState, now: number, stopAt = MAX_FLOORS): CompanyState {
  let next = clockIn(c, now);
  for (let guard = 0; guard <= MAX_FLOORS + 1 && runInProgress(next); guard++) next = runOf(next)!.floor > stopAt ? clockOut(next) : playFloor(autoPick(next));
  return next;
}
export { RUN_TICKETS, MAX_FLOORS };
