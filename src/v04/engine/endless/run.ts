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
 * heroes.generateRaidParty, nemesis.nemesisHeroes, the board-fatigue floor and trap tables, actions.addXp. E2's
 * contract (engine/endless/contract.ts) supplies the board, crew, tickets, pay with its cap, and payBank. No battle or raid rule changes. Everything is deterministic from the company seed and the run number.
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
import { addXp } from '../actions';
import { counterText, nemesisCause, nemesisHeroes, nemesisIdentity } from '../nemesis';
import { BOSS_GATES, type BossGate, type CardEffect, type TrapId } from '../types';
import type { NemesisCause } from '../nemesis';
import type { EndlessRun } from './contract';
import { emptyBank } from './contract';
import { ENDLESS, endlessDungeon, endlessLockLine, endlessOpen } from './state';
import { endlessCrew, shiftOn } from './lock';
import { nextTicketHours, spendTicket, ticketsNow } from './tickets';
import { PAY, bankFloor, floorKind } from './pay';
import { payBank } from './payout';
import {
  MAX_FLOORS, repairNemesisMemory, runExtras,
  type EndlessNemesisMemory, type FloorReport, type FloorStep, type OvertimeRun, type RunEnd, type RunSummary,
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
  /** The raider: his HP is this many times the tier's whole champion party (docs/71: 3 laps' worth, one lap). */
  raiderHpMult: 3,
  /** Crew XP a held floor: this share of a won raid's XP at the tier (banked, paid with the bank). */
  xpShare: 0.25,
  /** A lap that never closes (a looping corridor) still ends: the party goes to the boss rooms. */
  maxTurns: 40,
  /** Fast-forward reaches at most your best floor minus this (docs/71 §2.2 step 7). */
  fastForwardGap: 5,
  /** Card shrines deal this many cards; only cards the run applies are dealt (stat cards, after-fight patch-ups). */
  offerSize: 3,
} as const;

const fail = (message: string): never => { throw new Error(message); };
export { floorKind };
export const floorMult = (floor: number) => 1 + (ENDLESS_RUN.floorStepPct * (Math.max(1, floor) - 1)) / 100;
const floorXp = (tier: number) => Math.max(1, Math.round(RAID.xpPerRaid * RAID.xpDungeonGrowth ** (Math.max(1, tier) - 1) * ENDLESS_RUN.xpShare));

// ---------- reads ----------
/** The run in `company.endless.run`, with E2b's fields checked (undefined: none). */
export const runOf = (c: CompanyState): OvertimeRun | undefined => { const r = c.endless?.run; return r ? runExtras(r) : undefined; };
const withRun = (c: CompanyState, r: OvertimeRun | undefined, extra: { nemesis?: EndlessNemesisMemory } = {}): CompanyState => {
  const { run: _old, ...e } = c.endless!;
  return { ...c, endless: { ...e, ...extra, ...(r ? { run: r as EndlessRun } : {}) } };
};
/** A run is in progress (not yet paid): E2's builder and crew lock read the same (`shiftOn`). */
export const runInProgress = (c: CompanyState): boolean => shiftOn(c);
export const endlessBestFloor = (c: CompanyState): number => c.endless?.best ?? 0;
const nemesisOf = (c: CompanyState) => repairNemesisMemory(c.endless?.nemesis);
export const runTickets = (c: CompanyState, now: number) => ticketsNow(c, now).count;
export const runNextTicketHours = (c: CompanyState, now: number) => nextTicketHours(c, now);
export const RUN_TICKET_CAP = ENDLESS.tickets.cap;
/** The furthest floor fast-forward may reach this run (0: none). */
export const fastForwardTo = (c: CompanyState): number => { const r = runOf(c); if (!r || r.done) return 0; const to = endlessBestFloor(c) - ENDLESS_RUN.fastForwardGap; return to > r.floor ? to : 0; };

/** Why a run can't start (null: it can, or one is in progress to resume). */
export function runBlock(c: CompanyState, now: number): string | null {
  if (!endlessOpen(c)) return endlessLockLine;
  if (!c.endless) return 'Open the Endless Dungeon first.';
  if (runInProgress(c)) return null;
  const d = endlessDungeon(c)!;
  const crew = endlessCrew(c);
  if (!crew.length) return 'Post a crew in the Endless Dungeon first.';
  if (!BOSS_GATES.some(g => d.bosses[g].some(uid => crew.includes(uid)))) return 'Post a crew in a boss room first.';
  if (ticketsNow(c, now).count <= 0) return `No Overtime ticket left. The next one comes in ${Math.max(1, Math.ceil(nextTicketHours(c, now)))} h.`;
  return null;
}

// ---------- clock in ----------
/** Clock in: spend a ticket and open floor 1 (or return the run in progress). The crew starts at full HP. */
export function clockIn(c: CompanyState, now: number): CompanyState {
  const block = runBlock(c, now); if (block) fail(block);
  if (runInProgress(c)) return c;
  const spent = spendTicket(c, now);
  const run = (spent.endless!.runs ?? 0) + 1;
  const r: OvertimeRun = {
    run, seed: `${c.seed}:endless:${run}`, tier: Math.max(1, endlessDungeon(c)!.n), floor: 1, crew: endlessCrew(c), crewHp: {},
    bank: emptyBank(), cards: [], dealt: [], xp: 0, log: [],
  };
  return withRun({ ...spent, endless: { ...spent.endless!, runs: run } }, r);
}

// ---------- the parties ----------
/** The run's regulars on floor f: the same crew of three or more (with a tank or a healer), `floorMult` stronger. */
export function floorParty(c: CompanyState, r: Pick<OvertimeRun, 'run' | 'tier' | 'seed'>, floor: number): Hero[] {
  const from = Math.max(1, r.tier - ENDLESS_RUN.dungeonsBack);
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
export function raiderFor(c: CompanyState, r: Pick<OvertimeRun, 'run' | 'tier' | 'seed'>, floor: number): { raider: Hero; maxHp: number; baseHp: number } {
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
  const m = nemesisOf(c);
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
/** A run with the board it walks (E2 locks the board during a run, so the live plan is the run's). */
type Live = OvertimeRun & { d: DungeonState };

/** One fight of the walker against the run's crew at `post` (null: nobody of the run's crew is standing there). */
function fightAt(c: CompanyState, r: Live, w: Walker, post: Post, seed: string): BattleResult | null {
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
function settle(r: Live, w: Walker, b: BattleResult): void {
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
function walkLap(r: Live, salt: string, land: (tile: number, roll: number, path: number[], turn: number) => boolean): void {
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
function partyFloor(c: CompanyState, r0: Live, nemesis: boolean): { r: Live; report: FloorReport } {
  const r: Live = { ...r0, dealt: [...r0.dealt] };
  const memory = nemesisOf(c);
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
function raiderFloor(c: CompanyState, r0: Live): { r: Live; report: FloorReport } {
  const r: Live = { ...r0 };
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
 * Play the current floor (docs/71 §2.2). A held floor banks its pay (E2's `bankFloor`, with the shift's gold cap) and
 * climbs; a lost floor (or the climb past floor 200) ends the run and pays the bank. A card deal waiting for a pick must
 * be picked (or `autoPick`ed) first.
 */
export function playFloor(c: CompanyState): CompanyState {
  const r0 = runOf(c) ?? fail('No Overtime run in progress.');
  if (r0!.done) return c;
  if (r0!.offer) fail('Pick a card from the card shrine first.');
  const d = endlessDungeon(c) ?? fail(endlessLockLine);
  const live: Live = { ...r0!, d: d! };
  const kind = floorKind(r0!.floor);
  const { r: played, report } = kind === 'raider' ? raiderFloor(c, live) : partyFloor(c, live, kind === 'nemesis');
  const { d: _d, ...rest } = played;
  let r: OvertimeRun = rest;
  let nemesis = nemesisOf(c);
  if (report.held) {
    const before = r.bank;
    let bank = bankFloor(before, r.tier, r.floor);
    // The raider's milestone crates (Takeover's), opened with the bank.
    const reached = kind === 'raider' ? PAY.raiderMilestones.filter(m => (report.raiderPct ?? 0) >= m).length : 0;
    const supply = PAY.raiderCrates.slice(0, reached).filter(x => x === 'supply').length;
    bank = { ...bank, crates: bank.crates + supply, rareCrates: bank.rareCrates + (reached - supply) };
    const xp = floorXp(r.tier);
    report.pay = { gold: bank.gold - before.gold, souls: bank.souls - before.souls, xp, crates: bank.crates - before.crates, rare: bank.rareCrates - before.rareCrates };
    r = { ...r, bank, xp: r.xp + xp };
  }
  if (kind === 'nemesis') {
    const m = nemesis ?? { beaten: 0, escaped: 0 };
    nemesis = report.held
      ? { beaten: m.beaten + 1, escaped: m.escaped, ...(report.beatenBy ? { counter: report.beatenBy } : {}), last: { floor: r.floor, won: true, ...(report.beatenBy ? { by: report.beatenBy } : {}) } }
      : { ...m, escaped: m.escaped + 1, last: { floor: r.floor, won: false } };
  }
  const gate = report.steps.filter(x => x.kind === 'boss').at(-1)?.gate ?? null;
  r = { ...r, report, last: { floor: r.floor, held: report.held, gate }, log: [...r.log, { floor: r.floor, kind, held: report.held, gold: report.pay.gold, ...(report.raiderPct !== undefined ? { raiderPct: report.raiderPct } : {}) }].slice(-MAX_FLOORS) };
  const extra = nemesis ? { nemesis } : {};
  if (!report.held) { const { offer: _o, ...noOffer } = r; return payOut(withRun(c, noOffer, extra), 'fell'); }
  r = { ...r, floor: r.floor + 1 };
  const next = withRun(c, r, extra);
  return r.floor > MAX_FLOORS ? payOut(next, 'max_floor') : next;
}

// ---------- card shrines ----------
/** Take a card from the shrine's deal (it applies to every fight for the rest of the run). */
export function pickCard(c: CompanyState, id: string): CompanyState {
  const r = runOf(c) ?? fail('No Overtime run in progress.');
  if (!r!.offer?.includes(id)) fail('That card is not on offer.');
  const { offer: _o, ...rest } = r!;
  return withRun(c, { ...rest, cards: [...r!.cards, id] });
}
/** Auto and fast-forward take the first card on offer. */
export const autoPick = (c: CompanyState): CompanyState => { const r = runOf(c); return r?.offer?.length ? pickCard(c, r.offer[0]!) : c; };

// ---------- clock out and pay ----------
/** Clock out: pay the whole bank (E2's `payBank`: gold, souls, crates, best floor, boards) plus the crew's XP. */
export function clockOut(c: CompanyState): CompanyState { return payOut(c, 'clocked_out'); }
function payOut(c: CompanyState, end: RunEnd): CompanyState {
  const r = runOf(c);
  // A finished run has been paid: a second Clock out (a double tap, a stale tap) pays nothing (VQ-25's rule).
  if (!r || r.done) return c;
  const held = r.log.filter(x => x.held).length;
  const deepest = r.log.filter(x => x.held).reduce((m, x) => Math.max(m, x.floor), 0);
  const bestBefore = endlessBestFloor(c);
  const paid = payBank(c, r.bank, deepest);
  let next = paid.company;
  const crew = r.crew.filter(uid => next.monsters.some(m => m.uid === uid));
  if (r.xp > 0 && crew.length) next = addXp(next, crew, r.xp);
  const summary: RunSummary = {
    run: r.run, tier: r.tier, end, held, reached: r.log.at(-1)?.floor ?? 0, bestBefore, paid: { ...r.bank, xp: r.xp },
    items: paid.items.map(i => i.uid), log: r.log, ...(r.report?.lostAt && end === 'fell' ? { lostAt: r.report.lostAt } : {}),
  };
  return withRun(next, { ...r, done: true, summary });
}
/** File the finished run: the results screen has been read. */
export function fileRun(c: CompanyState): CompanyState {
  const r = c.endless?.run;
  if (!r?.done) return c;
  return withRun(c, undefined);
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
/** The simulator's player: clock in, play to `stopAt` floors (or until lost), clock out. */
export function playRun(c: CompanyState, now: number, stopAt = MAX_FLOORS): CompanyState {
  let next = clockIn(c, now);
  for (let guard = 0; guard <= MAX_FLOORS + 1 && runInProgress(next); guard++) next = runOf(next)!.floor > stopAt ? clockOut(next) : playFloor(autoPick(next));
  return next;
}
export { MAX_FLOORS };
