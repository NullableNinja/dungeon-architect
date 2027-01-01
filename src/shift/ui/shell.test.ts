// K1, M1 shell (docs/99): the store's pure half, the roster, the Test Lab's scenarios and the placeholder combat.
import { describe, expect, it } from 'vitest';
import { board, nextLapChanges, resolve, roll } from '../engine/shift';
import { newProfile, settle, SHIFT_KEY } from '../engine/save';
import type { ShiftState } from '../engine/types';
import { placeholderCombat } from './combat';
import { isFork, SCENARIOS } from './lab';
import { crewFor, xpToNext } from './roster';
import { crewMaxHp } from '../combat';
import { apply, bank, gameStep, loadProfile, loadShift, resumeShift, saveShift, startShift, waitMs, type Action, type KV } from './store';

const memKV = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };
const CREW = crewFor(newProfile(), 'goblin_grunt', ['slime_intern', 'goblin_shaman']);
/** Play a shift to its report the way the shell does: the game's own steps, Auto's rolls, and fixed player choices. */
function playOut(s: ShiftState, kv?: KV): { s: ShiftState; steps: Action['t'][] } {
  const steps: Action['t'][] = [];
  for (let i = 0; i < 2000 && s.phase.t !== 'report'; i++) {
    const a: Action = gameStep(s, true) ?? (s.phase.t === 'fork' ? { t: 'choose', branch: i % 2 } : { t: 'pick', option: 0 });
    const next = apply(s, a, placeholderCombat);
    if (next === s) throw new Error(`stuck at ${s.phase.t}`);
    s = next; steps.push(a.t); if (kv) saveShift(kv, s);
  }
  return { s, steps };
}

describe('who advances each phase (no GO, nothing opens on its own)', () => {
  it('the game resolves a landing and runs a fight; Auto rolls; a fork, an offer and the report wait for the player', () => {
    const s = startShift(CREW, 'who');
    expect(gameStep(s, false)).toBeNull();
    expect(gameStep(s, true)).toEqual({ t: 'roll' });
    const fork = roll(s, 5);
    expect(fork.phase.t).toBe('fork');
    expect(gameStep(fork, true)).toBeNull();
    expect(gameStep(roll(s, 1), true)).toEqual({ t: 'resolve' });
    const landedRaid = { ...s, phase: { t: 'battle' as const, at: 'b2', kind: 'raid' as const, enemies: [{ kind: 'rogue', level: 1 }], seed: 'x' } };
    expect(gameStep(landedRaid, false)).toEqual({ t: 'fight' });
    expect(gameStep({ ...s, phase: { t: 'offer', at: 'a2', offer: { kind: 'camp', options: ['rest'], recruit: 'imp_marketing' } } }, true)).toBeNull();
    expect(gameStep({ ...s, phase: { t: 'report', won: true } }, true)).toBeNull();
  });
  it('speed changes only the waits: 2× halves each wait, and the same seed plays the same shift', () => {
    const s = roll(startShift(CREW, 'speed'), 1);
    expect(waitMs(s, 2)).toBe(Math.round(waitMs(s, 1) / 2));
    const a = playOut(startShift(CREW, 'same')), b = playOut(startShift(CREW, 'same'));
    expect(b.steps).toEqual(a.steps);
    expect(b.s).toEqual(a.s);
  });
});

describe('saves: after every transition, resume exactly, bank once', () => {
  it('the saved shift after each step is exactly the state; a reload resumes it', () => {
    const kv = memKV();
    const { s } = playOut(startShift(CREW, 'save'), kv);
    expect(loadShift(kv)).toEqual(s);
    expect(kv.map.has(SHIFT_KEY)).toBe(true);
  });
  it('a reload mid-fork resumes at the fork with its steps left', () => {
    const kv = memKV(); const fork = roll(startShift(CREW, 'midfork'), 5); saveShift(kv, fork);
    const back = loadShift(kv)!;
    expect(back.phase).toEqual(fork.phase);
    expect(apply(back, { t: 'choose', branch: 0 }, placeholderCombat).phase.t).toBe('landed');
  });
  it('a finished shift banks once, however often the report is reached or reloaded', () => {
    const kv = memKV(); const { s } = playOut(startShift(CREW, 'bank'));
    const once = bank(kv, s); const twice = bank(kv, s);
    expect(twice).toEqual(once);
    expect(loadProfile(kv).settled.filter(id => id === s.shiftId)).toHaveLength(1);
    expect(loadProfile(kv).gold).toBe(s.earned.gold);
    expect(settle(once, s)).toBe(once);
  });
});

describe('prep: the starter roster at its banked levels', () => {
  it('commander first, levels from banked XP, production HP (one HP scale)', () => {
    const p = { ...newProfile(), xp: { slime_intern: 30 } };
    const crew = crewFor(p, 'slime_intern', ['goblin_grunt', 'imp_marketing']);
    expect(crew.map(c => c.kind)).toEqual(['slime_intern', 'goblin_grunt', 'imp_marketing']);
    expect(crew[0]).toMatchObject({ id: 'c0', level: 3, maxHp: crewMaxHp(crew[0]!.kind, 3) });
    expect(crew[1]).toMatchObject({ level: 1, maxHp: crewMaxHp(crew[1]!.kind, 1) });
    expect(xpToNext(p, 'slime_intern')).toEqual([0, 30]);
    expect(xpToNext(p, 'goblin_grunt')).toEqual([0, 10]);
  });
});

describe('the Test Lab', () => {
  const sc = (id: string) => SCENARIOS.find(x => x.id === id)!.build();
  it('the fork scenarios stop at a fork with 3 steps left, the crew at 38% or full HP', () => {
    const low = sc('fork-38'), full = sc('fork-full');
    for (const s of [low, full]) { expect(isFork(s)).toBe(true); expect(s.phase.t === 'fork' && s.phase.stepsLeft).toBe(3); }
    expect(low.crew.every(c => c.hp === Math.round(c.maxHp * 0.38))).toBe(true);
    expect(full.crew.every(c => c.hp === c.maxHp)).toBe(true);
  });
  it('Final invasion: the last lap, any roll reaches the gate and starts the invasion', () => {
    const s = sc('final');
    expect(s.lap).toBe(board(s).laps - 1);
    const at = resolve(roll(s, 6));
    expect(at.phase.t === 'battle' && at.phase.kind).toBe('invasion');
  });
  it('Lap change: the first lap before the gate previews its tile changes, which apply after the invasion is won', () => {
    const s = sc('lap'); const changes = nextLapChanges(s);
    expect(changes.length).toBeGreaterThan(0);
    const won = apply(resolve(roll(s, 1)), { t: 'fight' }, { fight: crew => ({ won: true, log: [], crew: crew.map(c => ({ id: c.id, hp: c.hp, energy: c.energy })) }) });
    expect(won.lap).toBe(1);
    for (const ch of changes) expect(won.tiles[ch.id]).toBe(ch.set);
  });
});

describe('the placeholder combat (until H1\u2019s adapter)', () => {
  it('is seeded: the same battle gives the same result', () => {
    const crew = startShift(CREW, 'pc').crew; const enemies = [{ kind: 'rogue', level: 2 }];
    expect(placeholderCombat.fight(crew, enemies, 'seed-1', [], 0)).toEqual(placeholderCombat.fight(crew, enemies, 'seed-1', [], 0));
  });
});

describe('resume: a save that cannot be read back opens prep, never a crash (H1 readShift / readProfile)', () => {
  it('a good save resumes exactly; none is simply a fresh prep (no note)', () => {
    const kv = memKV(); const s = SCENARIOS[0]!.build(); saveShift(kv, s);
    expect(resumeShift(kv)).toEqual({ state: s });
    expect(resumeShift(memKV())).toEqual({ state: null });
  });
  it.each([
    ['corrupt', '{not json'],
    ['version', JSON.stringify({ v: 99 })],
    ['board', JSON.stringify({ ...SCENARIOS[0]!.build(), boardId: 'gone' })],
    ['shape', JSON.stringify({ ...SCENARIOS[0]!.build(), crew: [] })],
  ])('%s: no state and the reason, and reading changes nothing', (failure, text) => {
    const kv = memKV(); kv.setItem(SHIFT_KEY, text);
    expect(resumeShift(kv)).toEqual({ state: null, failure });
    expect(kv.getItem(SHIFT_KEY)).toBe(text); // the shell clears it once, after it shows the note
  });
  it('a damaged profile keeps what is sound: bad XP entries dropped, garbage is a new profile', () => {
    const kv = memKV();
    kv.setItem('da:shift:profile:1', JSON.stringify({ ...newProfile(), gold: 40, xp: { goblin_grunt: 30, slime_intern: 'x', imp_marketing: -5 } }));
    expect(loadProfile(kv)).toMatchObject({ gold: 40, xp: { goblin_grunt: 30 } });
    kv.setItem('da:shift:profile:1', '[]');
    expect(loadProfile(kv)).toEqual(newProfile());
  });
});
