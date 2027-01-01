// H1 fh-h1-016 (K1's ask): the checked trip and profile readers, like Defense's readShift and readProfile.
import { describe, expect, it } from 'vitest';
import { readExpeditionProfile, readTrip, serializeTrip, newExpeditionProfile, settleTrip } from './save';
import { fight, newTrip, resolve, roll } from './trip';
import type { TripCombatPort, TripState } from './types';

const win: TripCombatPort = { fight: t => ({ won: true, traveler: { hp: t.hp, energy: t.energy }, rescuesUsed: 0, log: [] }) };
const trip = () => newTrip({ destination: 'road', traveler: { id: 'h', classId: 'knight', level: 1 }, job: 'warden', seed: 'r' });
const J = (x: unknown) => JSON.stringify(x);

describe('readTrip', () => {
  it('round-trips every phase', () => {
    let s: TripState = trip();
    const seen = new Set<string>();
    for (let i = 0; i < 300 && s.phase.t !== 'report'; i++) {
      expect(readTrip(serializeTrip(s)).state).toEqual(s);
      seen.add(s.phase.t);
      s = s.phase.t === 'ready' ? roll(s) : s.phase.t === 'fork' ? { ...s, phase: { t: 'travel', day: s.phase.day, roll: s.phase.roll, kind: s.phase.kinds[0]! } } as TripState
        : s.phase.t === 'travel' ? resolve(s) : s.phase.t === 'offer' ? { ...s, phase: { t: 'ready' } } : fight(s, win);
    }
    expect(readTrip(serializeTrip(s)).state).toEqual(s);
    expect([...seen].sort()).toEqual(['battle', 'fork', 'offer', 'ready', 'travel']);
  });
  it('names why a save can\'t resume, never throwing', () => {
    const s = trip();
    expect(readTrip(null).failure).toBe('empty');
    expect(readTrip('{nope').failure).toBe('corrupt');
    expect(readTrip('[]').failure).toBe('corrupt');
    expect(readTrip(J({ ...s, v: 2 })).failure).toBe('version');
    expect(readTrip(J({ ...s, destination: 'moon' })).failure).toBe('destination');
    expect(readTrip(J({ ...s, day: 31 })).failure).toBe('shape');
    expect(readTrip(J({ ...s, traveler: { ...s.traveler, hp: s.traveler.maxHp + 1 } })).failure).toBe('shape');
    expect(readTrip(J({ ...s, gifts: ['not_a_gift'] })).failure).toBe('shape');
    expect(readTrip(J({ ...s, phase: { t: 'battle', day: 1, kind: 'battle', foes: [], seed: 'x' } })).failure).toBe('shape');
    expect(readTrip(J({ ...s, phase: { t: 'offer', day: 2, offer: { kind: 'gift', options: ['nope'] } } })).failure).toBe('shape');
    expect(readTrip(J({ ...s, phase: { t: 'warp' } })).failure).toBe('shape');
    for (let k = 0; k < 200; k++) { // fuzz: cut the save anywhere
      const text = serializeTrip(s).slice(0, k * 7);
      expect(() => readTrip(text)).not.toThrow();
    }
  });
  it('reads a save from before rerolls and gear with 0 rerolls and no gear', () => {
    const { rerolls: _r, ...old } = trip();
    const r = readTrip(J({ ...old, earned: { gold: 0, xp: 0, finds: [] } }));
    expect(r.state?.rerolls).toBe(0);
    expect(r.state?.earned.gear).toEqual([]);
  });
});

describe('readExpeditionProfile', () => {
  it('round-trips, and anything unreadable is a new profile; bad mastery entries are dropped', () => {
    let s = trip();
    s = { ...s, phase: { t: 'report', result: 'leave' } };
    const p = settleTrip(newExpeditionProfile(), s);
    expect(readExpeditionProfile(J(p))).toEqual(p);
    expect(readExpeditionProfile(null)).toEqual(newExpeditionProfile());
    expect(readExpeditionProfile('{')).toEqual(newExpeditionProfile());
    expect(readExpeditionProfile(J({ ...p, gold: 'x' }))).toEqual(newExpeditionProfile());
    expect(readExpeditionProfile(J({ ...p, mastery: { 'a:b': 5, 'c:d': -3, 'e:f': 'x' } })).mastery).toEqual({ 'a:b': 5 });
    const { gear: _g, ...old } = p;
    expect(readExpeditionProfile(J(old)).gear).toEqual([]);
  });
});
