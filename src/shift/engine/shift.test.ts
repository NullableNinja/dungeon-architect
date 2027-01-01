import { describe, expect, it } from 'vitest';
import { HOLLOWS, validateBoard } from './boards';
import { choose, fight, newShift, pick, resolve, roll, tileAt } from './shift';
import { deserialize, newProfile, serialize, settle } from './save';
import type { CombatPort, ShiftState } from './types';

const CREW = [
  { id: 'c0', kind: 'goblin_grunt', level: 1, maxHp: 120 },
  { id: 'c1', kind: 'slime_intern', level: 1, maxHp: 140 },
  { id: 'c2', kind: 'imp_marketing', level: 1, maxHp: 110 },
];
/** Deterministic stub: the crew wins and each member loses 10 HP and gains 20 energy (trap charges reduce the loss). */
const winCombat: CombatPort = { fight: (crew, _e, _seed, _m, traps) => ({ won: true, log: ['stub fight'], crew: crew.map(c => ({ id: c.id, hp: c.hp - Math.max(0, 10 - traps * 5), energy: c.energy + 20 })) }) };
const loseCombat: CombatPort = { fight: crew => ({ won: false, log: [], crew: crew.map(c => ({ id: c.id, hp: 0, energy: 0 })) }) };
const reload = (s: ShiftState) => deserialize(serialize(s))!;

describe('M1 board', () => {
  it('is valid', () => expect(validateBoard(HOLLOWS)).toEqual([]));
});

describe('DA-067 acceptance (handoff §10)', () => {
  it('roll 5 → fork after 2 with 3 left; reload keeps everything; choose spends exactly 3; resolves once; pays once', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'acc' });
    s = { ...s, crew: s.crew.map((c, i) => i === 0 ? { ...c, hp: Math.round(c.maxHp * 0.38) } : c) };   // commander at 38%
    s = roll(s, 5);
    expect(s.phase.t).toBe('fork');
    if (s.phase.t !== 'fork') throw 0;
    expect(s.phase.stepsLeft).toBe(3);
    expect(s.phase.landings).toEqual(['a3', 'b3']);
    expect(tileAt(s, 'a3')).toBe('sanctuary'); expect(tileAt(s, 'b3')).toBe('mutation');
    // Close and reopen: same roll, remaining steps, HP, energy and options.
    const r = reload(s);
    expect(r).toEqual(s);
    // Rolling again while paused is impossible.
    expect(roll(r, 6)).toBe(r);
    // Choose the sanctuary: exactly 3 steps.
    let a = choose(r, 0);
    expect(a.phase.t).toBe('landed');
    if (a.phase.t !== 'landed') throw 0;
    expect(a.phase.path).toEqual(['a1', 'a2', 'a3']);
    const hpBefore = a.crew[0]!.hp;
    a = resolve(a);
    expect(a.crew[0]!.hp).toBe(hpBefore + Math.round(120 * 0.38));
    expect(resolve(a)).toBe(a);                       // resolves once
    // The other branch offers a mutation instead.
    const b = resolve(choose(r, 1));
    expect(b.phase.t).toBe('offer');
  });

  it('settlement pays once, even after reload', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'pay' });
    s = resolve(roll(s, 1));                           // n1 treasure
    s = { ...s, phase: { t: 'report', won: true } };
    let p = settle(newProfile(), s);
    const gold = p.gold;
    p = settle(p, reload(s));
    expect(p.gold).toBe(gold);
    expect(gold).toBeGreaterThan(0);
  });
});

describe('shift flow', () => {
  it('a roll that reaches the gate stops there and triggers the lap invasion; a win advances the lap and changes the board', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'gate' });
    s = { ...s, at: 'l3' };                           // two steps before the gate
    s = roll(s, 6);
    expect(s.phase.t === 'landed' && s.phase.at).toBe('G');
    s = resolve(s);
    expect(s.phase.t === 'battle' && s.phase.kind).toBe('invasion');
    const before = tileAt(s, 'a1');
    s = fight(s, winCombat);
    expect(s.lap).toBe(1);
    expect(tileAt(s, 'a1')).not.toBe(before);          // lap change applied
  });

  it('HP and energy carry between fights; losing the final gate keeps earned rewards', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'carry' });
    s = { ...s, at: 'b1', phase: { t: 'landed', roll: 1, at: 'b2', path: ['b2'] } };
    s = fight(resolve(s), winCombat);
    expect(s.crew[0]!.hp).toBe(110); expect(s.crew[0]!.energy).toBe(20);
    const gold = s.earned.gold; expect(gold).toBeGreaterThan(0);
    s = { ...s, at: 'l4', phase: { t: 'ready' } };
    s = fight(resolve(roll(s, 1)), loseCombat);
    expect(s.phase).toEqual({ t: 'report', won: false });
    expect(settle(newProfile(), s).gold).toBe(gold);
  });

  it('camp recruits a temporary ally; mutation picks are kept for the shift', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'camp' });
    s = { ...s, phase: { t: 'landed', roll: 1, at: 'a2', path: ['a2'] }, at: 'a2' };
    s = pick(resolve(s), 0);
    expect(s.crew.some(c => c.temp)).toBe(true);
    s = { ...s, phase: { t: 'landed', roll: 1, at: 'b3', path: ['b3'] }, at: 'b3' };
    s = pick(resolve(s), 1);
    expect(s.mutations.length).toBe(1);
  });

  it('is deterministic for a seed', () => {
    const play = () => { let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'det' }); for (let i = 0; i < 40; i++) { if (s.phase.t === 'ready') s = roll(s); else if (s.phase.t === 'fork') s = choose(s, i % 2); else if (s.phase.t === 'landed') s = resolve(s); else if (s.phase.t === 'offer') s = pick(s, 0); else if (s.phase.t === 'battle') s = fight(s, winCombat); } return s; };
    expect(play()).toEqual(play());
  });
  it('a fork whose paths all land on the same tile does not pause', () => {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'same-landing' });
    s = { ...s, at: 'n1' };
    s = roll(s, 6); // n1 → F1 (1 step), 5 left: both 4-tile branches carry on to J1
    expect(s.phase.t).toBe('landed');
    expect(s.at).toBe('J1');
    expect((s.phase as { path: string[] }).path.length).toBe(6);
  });
});
