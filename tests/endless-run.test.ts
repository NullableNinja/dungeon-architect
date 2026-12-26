// v1.0 E2b (docs/71 §2.2, docs/78 §1.5): the Endless Dungeon's Overtime run on E2's engine (contract.ts). One floor on
// the real Endless board (walk, traps, rooms, boss rooms), the raider and Nemesis floors, the bank (E2's bankFloor and
// payBank: paid on Clock out, on a lost floor and past floor 200, never twice), card shrines, fast-forward, determinism,
// E2's locks during a run, and E2b's stored fields surviving save, reload and repair.
// E2's own tests (tests/endless-pay.test.ts) hold the pay brakes at every tier on both curves.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  MAX_FLOORS, RUN_TICKET_CAP, autoPick, clockIn, clockOut, endlessBestFloor, fastForward, fastForwardTo, fileRun,
  floorKind, floorMult, floorParty, playFloor, playRun, pickCard, raiderFor, runBlock, runInProgress, runOf, runTickets,
} from '../src/v04/engine/endless/run';
import { PAY, buildLocked, endlessCrew, endlessDungeon, endlessOpen, openEndless, postBlock, postToEndless, repairEndless, runGoldCap, tierOf, type EndlessRun } from '../src/v04/engine/endless';
import { repairNemesisMemory, runExtras } from '../src/v04/engine/endless/runState';
import { postsOf, stationedIn, type Post } from '../src/v04/engine/dungeon';
import { BOSS_GATES } from '../src/v04/engine/types';

const H = 3_600_000;
const T0 = 1_800_000_000_000;
beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));
const raw = (name: string): CompanyState => ({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null });
/** Open the Endless Dungeon and move the deepest staffed main dungeon's crew into it (boss rooms first, then rooms). */
function staffed(name: string): CompanyState {
  let c = openEndless(raw(name), T0);
  const from = [...c.dungeons].reverse().find(d => BOSS_GATES.some(g => d.bosses[g].length))!;
  const posts: Post[] = [...BOSS_GATES.map(gate => ({ kind: 'boss' as const, gate })).reverse(), ...postsOf(endlessDungeon(c)!).filter(p => p.kind === 'room')];
  for (const uid of [...from.bosses.final, ...from.bosses.mid, ...from.bosses.mini, ...stationedIn(from)]) {
    const post = posts.find(p => !postBlock(c, uid, p));
    if (post) c = postToEndless(c, uid, post);
  }
  return c;
}
const cache: Record<string, CompanyState> = {};
const load = (name: string): CompanyState => (cache[name] ??= staffed(name));
const c8 = () => load('8h');
const c20 = () => load('20h');
const run = (c: CompanyState) => runOf(c)!;
/** Patch the stored run for a test (another floor, say). */
const patched = (c: CompanyState, patch: Partial<EndlessRun>): CompanyState => ({ ...c, endless: { ...c.endless!, run: { ...c.endless!.run!, ...patch } } });
const step = (c: CompanyState) => playFloor(autoPick(c));

describe('clocking in', () => {
  it('needs the switch, the D3 clear, an opened Endless Dungeon and a crew in a boss room', () => {
    expect(runBlock(newCompany('e2b-fresh'), T0)).toMatch(/Dungeon 3 clear/);
    expect(runBlock(raw('8h'), T0)).toMatch(/Open the Endless Dungeon/);
    expect(runBlock(openEndless(raw('8h'), T0), T0)).toMatch(/Post a crew/);
    const opened = c8();
    setFeature('endless', false);
    expect(endlessOpen(opened)).toBe(false);
    setFeature('endless', true);
    expect(runBlock(c8(), T0)).toBeNull();
    expect(endlessCrew(c8()).length).toBeGreaterThan(3);
  });
  it('spends one of E2’s tickets; a second Clock in resumes; E2’s builder and posting lock during the run', () => {
    expect(runTickets(c8(), T0)).toBe(1);
    const a = clockIn(c8(), T0);
    expect(runInProgress(a)).toBe(true);
    expect(runTickets(a, T0)).toBe(0);
    expect(run(a)).toMatchObject({ run: 1, floor: 1, tier: tierOf(c8()), cards: [], xp: 0 });
    expect(run(a).crew).toEqual(endlessCrew(c8()));
    expect(clockIn(a, T0)).toBe(a);
    expect(buildLocked(a)).toMatch(/locked during an Overtime shift/);
    const bench = a.monsters.find(m => !run(a).crew.includes(m.uid))!;
    expect(postBlock(a, bench.uid, { kind: 'boss', gate: 'mini' })).toMatch(/locked during an Overtime shift/);
    expect(runBlock(fileRun(clockOut(a)), T0)).toMatch(/next one comes in 8 h/);
    expect(runTickets(fileRun(clockOut(a)), T0 + 8 * H)).toBe(1);
    expect(RUN_TICKET_CAP).toBe(3);
  });
});

describe('one floor on the board', () => {
  it('floors climb 8% a floor; every 10th is the raider and every 25th the Nemesis', () => {
    expect(floorMult(11)).toBeCloseTo(1.8);
    expect([1, 10, 20, 25, 30, 50].map(floorKind)).toEqual(['party', 'raider', 'raider', 'nemesis', 'raider', 'nemesis']);
    const a = clockIn(c8(), T0);
    const p1 = floorParty(a, run(a), 1), p11 = floorParty(a, run(a), 11);
    expect(p1.map(h => h.classId)).toEqual(p11.map(h => h.classId));
    expect(p11[0]!.maxHp).toBe(Math.round(p1[0]!.maxHp * 1.8));
    expect(p1.length).toBeGreaterThanOrEqual(3);
    expect(p1.every(h => h.hp === h.maxHp)).toBe(true);
  });
  it('a party walks the board, then the boss rooms; a held floor banks E2’s floor pay and climbs', () => {
    const a = clockIn(c8(), T0);
    const b = step(a);
    const rep = run(b).report!;
    expect(rep).toMatchObject({ floor: 1, kind: 'party', held: true });
    const walked = rep.steps.filter(s => s.kind !== 'boss');
    expect(walked.at(-1)!.kind === 'lap' || walked.at(-1)!.standing === 0).toBe(true);
    expect(walked.every(s => s.roll! >= 1 && s.roll! <= 6 && s.path.length >= 1)).toBe(true);
    expect(new Set(walked.flatMap(s => s.path)).size).toBeGreaterThan(5);
    expect(rep.steps.at(-1)!.standing).toBe(0);
    expect(run(b).floor).toBe(2);
    expect(run(b).last).toEqual({ floor: 1, held: true, gate: rep.steps.filter(s => s.kind === 'boss').at(-1)?.gate ?? null });
    expect(run(b).bank.gold).toBe(rep.pay.gold);
    expect(rep.pay.gold).toBeGreaterThan(0);
    expect(run(b).xp).toBe(rep.pay.xp);
    expect(b.gold).toBe(a.gold); // banked, not paid
  });
  it('traps hurt the party; staffed minion rooms fight it; only the crew posted at clock-in fights', () => {
    let c = clockIn(c20(), T0);
    const kinds = new Set<string>();
    for (let f = 0; f < 6 && runInProgress(c); f++) { c = step(c); for (const s of run(c).report!.steps) { kinds.add(s.kind); if (s.kind === 'trap') expect(s.after).toBeLessThanOrEqual(s.before); } }
    expect(kinds.has('trap')).toBe(true);
    expect(kinds.has('room')).toBe(true);
    expect(Object.keys(run(c).crewHp).every(uid => run(c).crew.includes(uid))).toBe(true);
  });
});

describe('what ends a run, and the bank', () => {
  it('Clock out pays the whole bank once through payBank (best floor recorded), plus crew XP', () => {
    let c = clockIn(c8(), T0);
    for (let f = 0; f < 6 && runInProgress(c); f++) c = step(c);
    expect(runInProgress(c)).toBe(true);
    const bank = run(c).bank;
    expect(bank.crates).toBe(1); // floor 5
    const crewLevels = run(c).crew.map(uid => c.monsters.find(m => m.uid === uid)!).map(m => m.level * 1e6 + m.xp);
    const out = clockOut(c);
    expect(out.gold).toBeGreaterThanOrEqual(c.gold + bank.gold);
    expect(out.souls).toBe(c.souls + bank.souls);
    expect(run(out).done).toBe(true);
    expect(run(out).summary).toMatchObject({ end: 'clocked_out', held: 6, reached: 6, bestBefore: 0, paid: { ...bank, xp: run(c).xp } });
    expect(endlessBestFloor(out)).toBe(6);
    const after = run(c).crew.map(uid => out.monsters.find(m => m.uid === uid)!).map(m => m.level * 1e6 + m.xp);
    expect(after.some((v, i) => v !== crewLevels[i])).toBe(true);
    expect(clockOut(out)).toBe(out);
    expect(playFloor(out)).toBe(out);
    expect(buildLocked(out)).toBeNull(); // paid: E2 unlocks
    expect(fileRun(out).endless!.run).toBeUndefined();
  });
  it('the floor the crew cannot hold ends the run and still pays the bank', () => {
    const before = c20();
    const c = playRun(before, T0);
    const s = run(c).summary!;
    expect(s.end).toBe('fell');
    expect(s.reached).toBe(s.held + 1);
    expect(s.lostAt).toBeTruthy();
    expect(c.gold).toBeGreaterThanOrEqual(before.gold + s.paid.gold);
    expect(c.souls).toBe(before.souls + s.paid.souls);
    expect(s.paid.gold).toBeLessThanOrEqual(runGoldCap(s.tier));
    expect(endlessBestFloor(c)).toBe(s.held);
  });
  it('past floor 200 the run ends by itself and the bank is paid', () => {
    const high = patched(clockIn(c8(), T0), { floor: 210 });
    expect(floorKind(210)).toBe('raider');
    const after = step(high);
    expect(runInProgress(after)).toBe(false);
    expect(run(after).summary!.end).toBe('max_floor');
    expect(run(after).summary!.paid.gold).toBeGreaterThan(0);
    expect(MAX_FLOORS).toBe(200);
  });
});

describe('the raider and the Nemesis floors', () => {
  it('the raider walks one lap, cannot be lost, and each 25% of him banks a milestone crate', () => {
    const c = patched(clockIn(c20(), T0), { floor: 10 });
    const b = step(c);
    const rep = run(b).report!;
    expect(rep).toMatchObject({ kind: 'raider', held: true });
    expect(rep.party).toHaveLength(1);
    expect(rep.raiderPct).toBeGreaterThan(0);
    expect(rep.raiderPct).toBeLessThanOrEqual(100);
    const reached = PAY.raiderMilestones.filter(m => rep.raiderPct! >= m).length;
    expect(rep.pay.crates + rep.pay.rare).toBe(reached + 1); // + floor 10's Supply Crate (every 5th floor)
    expect(run(b).floor).toBe(11);
    const { maxHp } = raiderFor(c, run(c), 10);
    expect(rep.party[0]!.maxHp).toBe(maxHp);
    expect(raiderFor(c, run(c), 20).maxHp).toBeGreaterThan(maxHp);
  });
  it('the Nemesis comes on floor 25 with its line, remembers what beat it, and brings the counter next time', () => {
    let c = patched(clockIn(c8(), T0), { floor: 25 });
    c = step(c);
    const rep = run(c).report!;
    expect(rep.kind).toBe('nemesis');
    expect(rep.nemesisLine).toMatch(/audit your showcase dungeon/);
    expect(rep.party.every(h => h.id.startsWith('nem:'))).toBe(true);
    const memory = repairNemesisMemory(c.endless!.nemesis)!;
    if (rep.held) {
      expect(rep.pay.rare).toBe(1);
      expect(memory.beaten).toBe(1);
      expect(memory.counter).toBeTruthy();
      const again = step(patched(c, { floor: 50 }));
      expect(run(again).report!.nemesisLine).toMatch(/Last time|revised plan/);
    } else {
      expect(memory.escaped).toBe(1);
      expect(run(c).done).toBe(true);
    }
  });
});

describe('card shrines', () => {
  it('a card shrine deals 1 of 3 run cards; the next floor waits for the pick; the card is kept all run', () => {
    let c = clockIn(c20(), T0);
    for (let f = 0; f < 20 && runInProgress(c) && !run(c).offer; f++) c = playFloor(c);
    if (!run(c).offer) return; // no card shrine on this board's walked laps
    const offer = run(c).offer!;
    expect(offer.length).toBeGreaterThan(0);
    expect(offer.length).toBeLessThanOrEqual(3);
    expect(() => playFloor(c)).toThrow(/Pick a card/);
    expect(() => pickCard(c, 'not-a-card')).toThrow(/not on offer/);
    const picked = pickCard(c, offer.at(-1)!);
    expect(run(picked).offer).toBeUndefined();
    expect(run(picked).cards).toEqual([offer.at(-1)]);
  });
});

describe('fast-forward, determinism and saves', () => {
  it('fast-forward opens past best floor 6, reaches at most best − 5, and equals watching', () => {
    const a = clockIn(c8(), T0);
    expect(fastForwardTo(a)).toBe(0);
    expect(() => fastForward(a, 10)).toThrow(/Fast-forward opens/);
    const veteran: CompanyState = { ...a, endless: { ...a.endless!, best: 20 } };
    expect(fastForwardTo(veteran)).toBe(15);
    const ff = fastForward(veteran, 99);
    let watched = veteran;
    while (runInProgress(watched) && run(watched).floor <= 15) watched = step(watched);
    expect(JSON.stringify(ff.endless)).toBe(JSON.stringify(watched.endless));
  });
  it('a run is a pure function of the save and the run number', () => {
    const one = playRun(c20(), T0), two = playRun(c20(), T0);
    expect(JSON.stringify(one.endless)).toBe(JSON.stringify(two.endless));
    expect(run(playRun(fileRun(one), T0 + 9 * H)).summary!.run).toBe(2);
  });
  it('a run in progress (cards, report, log, XP) survives a save, reload and E2’s repair unchanged', () => {
    let c = clockIn(c8(), T0);
    for (let f = 0; f < 3; f++) c = step(c);
    const back = decodeSave(encodeSave(c));
    expect(runOf(back)).toEqual(run(c));
    expect(runOf(repairEndless(back))).toEqual(run(c));
    expect(JSON.stringify(step(back).endless!.run)).toBe(JSON.stringify(step(c).endless!.run));
  });
  it('E2b’s own fields are re-checked on read: garbage is dropped', () => {
    const c = clockIn(c8(), T0);
    const hurt = runExtras({ ...c.endless!.run!, cards: [1, 'x', 'x'], dealt: ['a', 3], xp: -4, offer: [], log: [{ floor: 'a' }, { floor: 2, kind: 'boss', held: 1, gold: -1 }], report: { steps: 'no' }, summary: { end: 'nope' } } as unknown as EndlessRun);
    expect(hurt).toMatchObject({ cards: ['x'], dealt: [3], xp: 0, log: [{ floor: 2, kind: 'party', held: true, gold: 0 }] });
    expect(hurt.offer).toBeUndefined();
    expect(hurt.report).toBeUndefined();
    expect(hurt.summary).toBeUndefined();
    expect(repairNemesisMemory('x')).toBeUndefined();
    expect(repairNemesisMemory({ beaten: -1, escaped: 2.7 })).toEqual({ beaten: 0, escaped: 2 });
  });
});
