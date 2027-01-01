// K1, M1 accessibility pass: the status line's sentence for each step (one live line reads each step once).
import { describe, expect, it } from 'vitest';
import { choose, resolve } from '../engine/shift';
import type { ShiftState } from '../engine/types';
import { announcement } from './a11y';
import { SCENARIOS } from './lab';

const lab = (id: string) => SCENARIOS.find(s => s.id === id)!.build();

describe('the status line', () => {
  it('says the fork with its roll, the steps left and both landings', () => {
    expect(announcement(lab('fork-38'))).toBe('Rolled 5, 3 steps left. Choose path A, Sanctuary, or B, Mutation.');
  });
  it('says the move, then the landing and what it did', () => {
    const moved = choose(lab('fork-38'), 0);
    expect(announcement(moved, 'fork')).toBe('Rolled 5: moving 3 steps.');
    expect(announcement(resolve(moved), 'landed')).toBe('Landed on Sanctuary, revive, +38% HP.');
  });
  it('says an offer, a raid, an invasion and the report in words (names, not ids)', () => {
    const s = lab('fork-full');
    const at = (phase: ShiftState['phase']): ShiftState => ({ ...s, phase });
    expect(announcement(at({ t: 'offer', at: 'b3', offer: { kind: 'mutation', options: ['siphon', 'thickhide'] } }))).toBe('Mutation: choose one of 2: Siphon and Thick hide.');
    expect(announcement(at({ t: 'offer', at: 'c1', offer: { kind: 'camp', options: ['recruit', 'rest'], recruit: 'imp_marketing' } }))).toBe('Camp: recruit Imp Marketing Rep, or rest.');
    expect(announcement(at({ t: 'battle', at: 'r1', kind: 'raid', enemies: [{ kind: 'rogue', level: 1 }, { kind: 'ranger', level: 1 }], seed: 'x' }))).toBe('Raid: Rogue and Ranger attack.');
    expect(announcement(at({ t: 'battle', at: 'G', kind: 'invasion', enemies: [{ kind: 'knight', level: 2 }], seed: 'x' }))).toMatch(/^Invasion, lap 1 of 5: Knight\.$/);
    expect(announcement({ ...at({ t: 'report', won: true }), earned: { ...s.earned, gold: 42, ore: 3 } })).toBe('Shift won. 42 Gold and 3 ore banked.');
  });
  it('says where a fresh or resumed shift stands', () => {
    expect(announcement({ ...lab('fork-full'), phase: { t: 'ready' } })).toBe('Lap 1 of 5. Roll when ready.');
    expect(announcement({ ...lab('fork-full'), phase: { t: 'ready' }, log: ['Recruited goblin_shaman for this shift'] }, 'offer')).toBe('Recruited Goblin Shaman for this shift.');
  });
});
