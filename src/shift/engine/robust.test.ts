// H1 (M1 robustness, the lead): reading a save back never throws, and the engine's transitions hold their invariants
// over 500 random seeds and random choices, through production combat.
import { describe, expect, it } from 'vitest';
import { int, seedFrom } from './rng';
import { choose, fight, newShift, pick, resolve, roll } from './shift';
import { deserialize, newProfile, readProfile, readShift, serialize, settle, SHIFT_MIGRATIONS } from './save';
import type { ShiftState } from './types';
import { crewMaxHp, shiftCombat } from '../combat';
import { starterCrew } from '../sim/report';

const fresh = () => newShift({ boardId: 'hollows', crew: starterCrew(1), seed: 'robust' });
const text = (s: ShiftState) => serialize(s);
const edit = (s: ShiftState, f: (o: Record<string, unknown>) => void) => { const o = JSON.parse(text(s)); f(o); return JSON.stringify(o); };

describe('reading a save back', () => {
  const s = fresh();
  it('a good save round-trips', () => {
    expect(readShift(text(s))).toEqual({ state: s });
    expect(deserialize(text(s))).toEqual(s);
  });
  it('names why it can\'t resume: empty, corrupt, partial, old or future version, a board that is gone, a bad shape', () => {
    expect(readShift(null).failure).toBe('empty');
    expect(readShift('').failure).toBe('empty');
    expect(readShift('not json').failure).toBe('corrupt');
    expect(readShift('[1,2]').failure).toBe('corrupt');
    expect(readShift(text(s).slice(0, 40)).failure).toBe('corrupt'); // a write cut short
    expect(readShift(edit(s, o => { o.v = 2; })).failure).toBe('version'); // from a newer build
    expect(readShift(edit(s, o => { o.v = 0; })).failure).toBe('version'); // older, with no migration
    expect(readShift(edit(s, o => { delete o.v; })).failure).toBe('version');
    expect(readShift(edit(s, o => { o.boardId = 'gone'; })).failure).toBe('board');
    expect(readShift(edit(s, o => { o.at = 'nowhere'; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { (o.crew as { hp: number }[])[0]!.hp = -5; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { o.crew = []; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { o.phase = { t: 'dancing' }; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { o.mutations = ['telepathy']; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { o.tiles = { nowhere: 'raid' }; })).failure).toBe('shape');
    expect(readShift(edit(s, o => { o.phase = { t: 'fork', roll: 5, stepsLeft: 3, at: 'F1', landings: ['a3', 'gone'], pathA: [] }; })).failure).toBe('shape');
  });
  it('an older version migrates when a migration exists', () => {
    SHIFT_MIGRATIONS[0] = old => ({ ...old, v: 1 });
    try { expect(readShift(edit(s, o => { o.v = 0; })).state).toEqual(s); } finally { delete SHIFT_MIGRATIONS[0]; }
  });
  it('never throws on garbage: every field dropped or retyped gives a state or null', () => {
    const base = JSON.parse(text(s)) as Record<string, unknown>;
    const junk: unknown[] = [null, 0, -1, 1e309, 'x', [], {}, true, [null], { t: 'ready' }];
    for (const key of Object.keys(base)) {
      for (const v of [undefined, ...junk]) {
        const o = { ...base }; if (v === undefined) delete o[key]; else o[key] = v;
        expect(() => readShift(JSON.stringify(o))).not.toThrow();
      }
    }
    for (const v of junk) expect(() => readShift(JSON.stringify(v))).not.toThrow();
  });
  it('the profile: garbage gives a new profile; a good one round-trips; bad XP entries are dropped', () => {
    for (const t of [null, '', 'x', '[]', '{"v":2}', '{"v":1,"gold":"lots"}']) expect(readProfile(t)).toEqual(newProfile());
    const p = { ...newProfile(), gold: 40, ore: 2, xp: { goblin_grunt: 12 }, settled: ['a'], clears: 1 };
    expect(readProfile(JSON.stringify(p))).toEqual(p);
    expect(readProfile(JSON.stringify({ ...p, xp: { goblin_grunt: 12, bad: 'x', neg: -3 } })).xp).toEqual({ goblin_grunt: 12 });
  });
});

/** One random step: the phase's own action with a random choice (an invalid index sometimes, to test the guards). */
function randomStep(s: ShiftState, r: number): { next: ShiftState; r: number } {
  const [x, n] = int(r, 1000);
  switch (s.phase.t) {
    case 'ready': return { next: roll(s), r: n };
    case 'fork': return { next: choose(s, x % 3), r: n }; // index 2 is not a branch: the same state comes back
    case 'landed': return { next: resolve(s, { maxHpOf: crewMaxHp }), r: n };
    case 'offer': return { next: pick(s, x % 3), r: n };
    case 'battle': return { next: fight(s, shiftCombat), r: n };
    default: return { next: s, r: n };
  }
}

describe('the engine over 500 random shifts (production combat)', () => {
  it('every transition is pure, seq rises by one on change, HP stays in range, saves round-trip, nothing sticks, settle is idempotent', () => {
    let steps = 0;
    for (let k = 0; k < 500; k++) {
      let s = newShift({ boardId: 'hollows', crew: starterCrew(1 + (k % 4)), seed: `prop-${k}` });
      let r = seedFrom(`choices-${k}`);
      let i = 0;
      for (; i < 3000 && s.phase.t !== 'report'; i++) {
        const before = text(s);
        const { next, r: r2 } = randomStep(s, r);
        expect(text(s), 'the input state is not changed').toBe(before);
        expect(randomStep(s, r).next, 'the same input gives the same output').toEqual(next);
        if (next !== s) expect(next.seq, 'seq rises by one').toBe(s.seq + 1);
        for (const c of next.crew) {
          expect(c.hp).toBeGreaterThanOrEqual(0); expect(c.hp).toBeLessThanOrEqual(c.maxHp);
          expect(c.energy).toBeGreaterThanOrEqual(0); expect(c.energy).toBeLessThanOrEqual(100);
        }
        expect(readShift(text(next)).state, 'every state saves and resumes').toEqual(next);
        // Actions that don't fit the phase change nothing.
        if (next.phase.t !== 'ready') expect(roll(next)).toBe(next);
        if (next.phase.t !== 'battle') expect(fight(next, shiftCombat)).toBe(next);
        if (next.phase.t !== 'landed') expect(resolve(next)).toBe(next);
        s = next; r = r2; steps++;
      }
      expect(s.phase.t, `shift ${k} reaches its report`).toBe('report');
      const once = settle(newProfile(), s);
      expect(settle(once, s), 'settle is idempotent').toBe(once);
      expect(settle(newProfile(), { ...s, phase: { t: 'ready' } })).toEqual(newProfile());
    }
    expect(steps).toBeGreaterThan(500 * 20);
  }, 300_000);
});
