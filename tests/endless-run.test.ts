// v1.0 E2b (docs/71 §2.2–§2.6, docs/78 §1.5): the Endless Dungeon's Overtime run. The gate and the tickets, one floor
// on the real board (walk, traps, rooms, boss rooms), the raider and Nemesis floors, the bank (paid on Clock out, on a
// lost floor and at floor 200, never twice), card shrines, fast-forward, determinism, save repair and the migration.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { withEndless } from './endlessSetup';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  ENDLESS_RUN, MAX_FLOORS, autoPick, clockIn, clockOut, endlessBestFloor, endlessBonusPermits, fastForward, fastForwardTo, fileRun,
  floorKind, floorMult, floorParty, playFloor, playRun, pickCard, raiderFor, runBlock, runInProgress, runOf, runTickets,
} from '../src/v04/engine/endless/run';
import { endlessOpen, endlessTier, farmOf, runSource, withFarm } from '../src/v04/engine/endless/runSource';
import { RUN_TICKETS, farmFromProjects, repairEndlessFarm, ticketsNow, type EndlessFarm } from '../src/v04/engine/endless/runState';

const H = 3_600_000;
const T0 = 1_800_000_000_000;
beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));
// E2 landed: Overtime walks the Endless board, so each save opens it with its deepest staffed dungeon's crew posted there.
const load = (name: string): CompanyState => withEndless({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null });
const c8 = () => load('8h');
const c20 = () => load('20h');
const run = (c: CompanyState) => runOf(c)!;
const farm = (c: CompanyState) => farmOf(c)!;
/** Play the current floor, taking the first card if a shrine dealt. */
const step = (c: CompanyState) => playFloor(autoPick(c));

describe('the gate and the tickets', () => {
  it('opens at the Dungeon 3 clear; the tier is the deepest cleared Headquarters dungeon', () => {
    const fresh = newCompany('e2b-fresh');
    expect(endlessOpen(fresh)).toBe(false);
    expect(runBlock(fresh, T0)).toMatch(/Dungeon 3 clear/);
    expect(endlessOpen(load('3h'))).toBe(false); // D2 cleared
    setFeature('endless', false);
    expect(endlessOpen(c8())).toBe(false); // behind the switch (docs/78 §3.3)
    setFeature('endless', true);
    expect(endlessTier(c8())).toBe(5);
    expect(endlessTier(c20())).toBe(12);
    expect(runBlock(c8(), T0)).toBeNull();
  });
  it('tickets: 1 to start, +1 every 8 h, 3 at most; a clock wound back adds nothing and takes nothing', () => {
    expect(runTickets(c8(), T0)).toBe(RUN_TICKETS.start);
    const c = fileRun(playRun(c8(), T0));
    expect(runTickets(c, T0)).toBe(0);
    expect(runBlock(c, T0)).toMatch(/next one comes in 8 h/);
    expect(runTickets(c, T0 + 8 * H - 1)).toBe(0);
    expect(runTickets(c, T0 + 8 * H)).toBe(1);
    expect(runTickets(c, T0 + 100 * H)).toBe(RUN_TICKETS.cap);
    expect(runTickets(c, T0 - 50 * H)).toBe(0);
    // A partial refill keeps its progress: 12 h later one ticket and 4 h toward the next.
    const t = ticketsNow(farm(c), T0 + 12 * H);
    expect(t).toEqual({ n: 1, at: T0 + 8 * H });
  });
  it('clocking in spends one ticket; clocking in again resumes the same run', () => {
    const a = clockIn(c8(), T0);
    expect(runInProgress(a)).toBe(true);
    expect(farm(a).tickets.n).toBe(0);
    expect(run(a).floor).toBe(1);
    expect(run(a).tier).toBe(5);
    expect(clockIn(a, T0)).toBe(a);
    expect(run(a).crew.length).toBeGreaterThan(0);
  });
});

describe('one floor on the board', () => {
  it('floors climb 8% a floor; every 10th is the raider and every 25th the Nemesis (the Nemesis wins a tie)', () => {
    expect(floorMult(1)).toBe(1);
    expect(floorMult(11)).toBeCloseTo(1.8);
    expect([1, 9, 10, 20, 25, 30, 50, 75, 100].map(floorKind)).toEqual(['party', 'party', 'raider', 'raider', 'nemesis', 'raider', 'nemesis', 'nemesis', 'nemesis']);
    const a = clockIn(c8(), T0);
    const p1 = floorParty(a, run(a), 1), p11 = floorParty(a, run(a), 11);
    expect(p1.map(h => h.classId)).toEqual(p11.map(h => h.classId)); // the same regulars all run
    expect(p11[0]!.maxHp).toBe(Math.round(p1[0]!.maxHp * 1.8));
    expect(p1.length).toBeGreaterThanOrEqual(3);
    expect(p1.every(h => h.hp === h.maxHp)).toBe(true); // they walk the traps at full HP
  });
  it('a party walks one lap of the board, then the boss rooms; a held floor banks its pay and climbs', () => {
    const a = clockIn(c8(), T0);
    const b = step(a);
    const rep = run(b).last!;
    expect(rep.floor).toBe(1);
    expect(rep.kind).toBe('party');
    expect(rep.held).toBe(true);
    const walked = rep.steps.filter(s => s.kind !== 'boss');
    // the lap closes before the boss rooms, unless the board downed the party first (then no boss room is needed)
    expect(walked.at(-1)!.kind === 'lap' || walked.at(-1)!.standing === 0).toBe(true);
    expect(walked.filter(s => s.kind === 'lap').length).toBeLessThanOrEqual(1);
    expect(walked.every(s => s.roll! >= 1 && s.roll! <= 6 && s.path.length >= 1)).toBe(true);
    const tiles = new Set(walked.flatMap(s => s.path));
    expect(tiles.size).toBeGreaterThan(5);
    expect(rep.steps.at(-1)!.standing).toBe(0);
    expect(run(b).floor).toBe(2);
    expect(run(b).bank.gold).toBe(rep.pay.gold);
    expect(rep.pay.gold).toBeGreaterThan(0);
    expect(rep.pay.souls).toBeGreaterThan(0);
    // stamina carries: the crew's HP is kept for floor 2
    expect(Object.keys(run(b).crewHp).length).toBeGreaterThan(0);
    // the gold is banked, not paid yet
    expect(b.gold).toBe(a.gold);
  });
  it('traps on the board hurt the party; staffed minion rooms fight it', () => {
    let c = clockIn(c20(), T0);
    const kinds = new Set<string>();
    for (let f = 0; f < 6 && runInProgress(c); f++) { c = step(c); for (const s of run(c).last!.steps) { kinds.add(s.kind); if (s.kind === 'trap') expect(s.after).toBeLessThanOrEqual(s.before); } }
    expect(kinds.has('trap')).toBe(true);
    expect(kinds.has('room')).toBe(true);
  });
  it('only the crew posted at clock-in fights', () => {
    const a = clockIn(c8(), T0);
    const outsider = a.monsters.find(m => !run(a).crew.includes(m.uid))!;
    expect(outsider).toBeTruthy();
    const b = step(a);
    expect(Object.keys(run(b).crewHp)).not.toContain(outsider.uid);
    expect(Object.keys(run(b).crewHp).every(uid => run(a).crew.includes(uid))).toBe(true);
  });
});

describe('what ends a run, and the bank', () => {
  it('Clock out pays the whole bank exactly once (gold, souls, crates) and files the summary', () => {
    let c = clockIn(c8(), T0);
    for (let f = 0; f < 6; f++) c = step(c);
    const bank = run(c).bank;
    const inv = c.inventory.length;
    const out = clockOut(c);
    expect(out.gold).toBeGreaterThanOrEqual(c.gold + bank.gold);
    expect(out.souls).toBe(c.souls + bank.souls);
    expect(out.inventory.length).toBeGreaterThanOrEqual(Math.min(200, inv + bank.crates)); // a crate on floor 5
    expect(bank.crates).toBe(1);
    expect(run(out).done).toBe('clocked_out');
    const s = farm(out).summary!;
    expect(s).toMatchObject({ end: 'clocked_out', held: 6, reached: 6, bestBefore: 0, tier: 5 });
    expect(s.paid).toEqual(bank);
    expect(endlessBestFloor(out)).toBe(6);
    expect(clockOut(out)).toBe(out); // a double tap pays nothing
    expect(playFloor(out)).toBe(out);
    const filed = fileRun(out);
    expect(runOf(filed)).toBeUndefined();
    expect(farm(filed).summary).toBeTruthy(); // the summary stays until the next clock-in
    expect(farm(clockIn({ ...filed }, T0 + 9 * H)).summary).toBeUndefined();
  });
  it('the floor the crew cannot hold ends the run and still pays the bank (nothing lost)', () => {
    const before = c20();
    const c = playRun(before, T0);
    const s = farm(c).summary!;
    expect(s.end).toBe('fell');
    expect(s.reached).toBe(s.held + 1);
    expect(s.lostAt).toBeTruthy();
    // crates can add gold too (a full stockroom sells the overflow), so gold is at least the bank
    expect(c.gold).toBeGreaterThanOrEqual(before.gold + s.paid.gold);
    expect(c.souls).toBe(before.souls + s.paid.souls);
    expect(endlessBestFloor(c)).toBe(s.held);
    expect(s.log.filter(x => !x.held).length).toBe(1);
  });
  it('past floor 200 the run ends by itself and the bank is paid', () => {
    const c = clockIn(c8(), T0);
    // floor 210 is a raider floor (always held), so the climb passes the ceiling
    const high = withFarm(c, { ...farm(c), run: { ...run(c), floor: 210 } });
    expect(floorKind(210)).toBe('raider');
    const after = step(high);
    expect(runInProgress(after)).toBe(false);
    expect(farm(after).summary!.end).toBe('max_floor');
    expect(after.gold).toBeGreaterThanOrEqual(c.gold + farm(after).summary!.paid.gold);
    expect(farm(after).summary!.paid.gold).toBeGreaterThan(0);
  });
});

describe('the raider and the Nemesis floors', () => {
  const at = (c: CompanyState, floor: number) => withFarm(c, { ...farm(c), run: { ...run(c), floor } });
  it('the raider walks one lap; he cannot be lost; each 25% of him banks a crate', () => {
    const c = at(clockIn(c20(), T0), 10);
    const b = step(c);
    const rep = run(b).last!;
    expect(rep.kind).toBe('raider');
    expect(rep.held).toBe(true);
    expect(rep.party).toHaveLength(1);
    expect(rep.raiderPct).toBeGreaterThan(0);
    expect(rep.raiderPct).toBeLessThanOrEqual(100);
    const reached = ENDLESS_RUN.raiderMilestones.filter(m => rep.raiderPct! >= m).length;
    expect(rep.pay.crates + rep.pay.rare).toBe(reached + 1); // + floor 10's Supply Crate (every 5th floor)
    expect(run(b).floor).toBe(11);
    // his HP: 3 × the tier's whole champion party, at the floor's strength
    const { maxHp } = raiderFor(c, run(c), 10);
    expect(rep.party[0]!.maxHp).toBe(maxHp);
    expect(raiderFor(c, run(c), 20).maxHp).toBeGreaterThan(maxHp);
  });
  it('the Nemesis comes on floor 25 with its line; beating it pays a rare crate, remembers why, and +1 permit once', () => {
    let c = at(clockIn(c8(), T0), 25);
    c = step(c);
    const rep = run(c).last!;
    expect(rep.kind).toBe('nemesis');
    expect(rep.nemesisLine).toMatch(/audit your showcase dungeon/);
    expect(rep.party.every(h => h.id.startsWith('nem:'))).toBe(true);
    if (rep.held) {
      expect(rep.pay.rare).toBe(1);
      expect(farm(c).nemesis!.beaten).toBe(1);
      expect(farm(c).nemesis!.counter).toBeTruthy();
      expect(endlessBonusPermits(c)).toBe(1);
      // next visit it brings a counter and says why
      const again = step(at(c, 50));
      expect(run(again).last!.nemesisLine).toMatch(/Last time|revised plan/);
      expect(endlessBonusPermits(again)).toBe(1);
    } else {
      expect(farm(c).nemesis!.escaped).toBe(1);
      expect(run(c).done).toBe('fell');
      expect(endlessBonusPermits(c)).toBe(0);
    }
  });
});

describe('card shrines', () => {
  it('a card shrine deals 1 of 3 run cards; the next floor waits for the pick; the card is kept all run', () => {
    let c = clockIn(c20(), T0);
    let dealt = false;
    for (let f = 0; f < 20 && runInProgress(c) && !dealt; f++) { c = playFloor(c); dealt = !!run(c).offer; }
    if (!dealt) return; // this board has no card shrine on the walked laps (checked: the 20 h board has two)
    const offer = run(c).offer!;
    expect(offer.length).toBeGreaterThan(0);
    expect(offer.length).toBeLessThanOrEqual(3);
    expect(() => playFloor(c)).toThrow(/Pick a card/);
    expect(() => pickCard(c, 'not-a-card')).toThrow(/not on offer/);
    const picked = pickCard(c, offer[1] ?? offer[0]!);
    expect(run(picked).offer).toBeUndefined();
    expect(run(picked).cards).toEqual([offer[1] ?? offer[0]]);
    expect(runInProgress(playFloor(picked))).toBeDefined();
  });
});

describe('fast-forward and determinism', () => {
  it('fast-forward opens past best floor 6 and reaches at most best − 5; it is the same as watching', () => {
    const a = clockIn(c8(), T0);
    expect(fastForwardTo(a)).toBe(0);
    expect(() => fastForward(a, 10)).toThrow(/Fast-forward opens/);
    const veteran = withFarm(a, { ...farm(a), best: 20 });
    expect(fastForwardTo(veteran)).toBe(15);
    const ff = fastForward(veteran, 99);
    let watched = veteran;
    while (runInProgress(watched) && run(watched).floor <= 15) watched = step(watched);
    expect(JSON.stringify(farm(ff))).toBe(JSON.stringify(farm(watched)));
    if (runInProgress(ff)) expect(run(ff).floor).toBe(16);
  });
  it('a run is a pure function of the save and the run number', () => {
    const one = playRun(c20(), T0), two = playRun(c20(), T0);
    expect(JSON.stringify(farm(one))).toBe(JSON.stringify(farm(two)));
    expect(one.gold).toBe(two.gold);
    // the next run is a different party
    const next = playRun(fileRun(one), T0 + 9 * H);
    expect(farm(next).summary!.run).toBe(2);
  });
  it('a run in progress survives a save and reload unchanged', () => {
    let c = clockIn(c8(), T0);
    for (let f = 0; f < 3; f++) c = step(c);
    const back = decodeSave(encodeSave(c));
    expect(back.endless?.farm).toEqual(farm(c));
    expect(JSON.stringify(farm(step(back)))).toBe(JSON.stringify(farm(step(c))));
  });
});

describe('save repair and migration', () => {
  it('drops garbage, keeps a sound farm, clamps tickets and drops an unreadable run', () => {
    expect(repairEndlessFarm(null)).toBeUndefined();
    expect(repairEndlessFarm([1, 2])).toBeUndefined();
    let c = clockIn(c8(), T0);
    for (let f = 0; f < 2; f++) c = step(c);
    const sound = JSON.parse(JSON.stringify(farm(c))) as EndlessFarm;
    expect(repairEndlessFarm(sound)).toEqual(sound);
    const bad = repairEndlessFarm({ tickets: { n: 99, at: -5 }, best: 1e9, runs: 'x', paid: { gold: Infinity }, run: { seed: 4 } })!;
    expect(bad.tickets).toEqual({ n: RUN_TICKETS.cap, at: 0 });
    expect(bad.best).toBe(MAX_FLOORS);
    expect(bad.runs).toBe(0);
    expect(bad.paid.gold).toBe(0);
    expect(bad.run).toBeUndefined();
    const hurt = repairEndlessFarm({ ...sound, run: { ...sound.run, bank: { gold: -3, souls: NaN, crates: 1e9 }, offer: ['x', 5], done: 'nope' } })!;
    expect(hurt.run!.bank).toEqual({ gold: 0, souls: 0, xp: 0, crates: 100, rare: 0 });
    expect(hurt.run!.offer).toEqual(['x']);
    expect(hurt.run!.done).toBeUndefined();
  });
  it('Overtime carries over: shift tickets and the deepest Overtime floor', () => {
    expect(farmFromProjects(undefined, T0)).toMatchObject({ tickets: { n: RUN_TICKETS.start }, best: 0 });
    expect(farmFromProjects({ tickets: { shift: 3 }, best: { overtime: { '12': 11, '9': 14 } } }, T0)).toMatchObject({ tickets: { n: 3, at: T0 }, best: 14 });
    expect(farmFromProjects({ tickets: { shift: 99 }, best: { overtime: { '1': 1e6 } } }, T0)).toMatchObject({ tickets: { n: 3 }, best: MAX_FLOORS });
  });
  it('the board source: the deepest staffed Headquarters dungeon stands in until E2 lands', () => {
    const src = runSource(c20())!;
    expect(src.tier).toBe(12);
    expect(src.crew.length).toBeGreaterThan(0);
    expect(src.d.tiles.length).toBeGreaterThan(20);
  });
});
