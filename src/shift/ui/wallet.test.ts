// K1, M5: one roster for every mode and one Gold wallet: made once (the same units for every mode), Gold each mode banked
// before M5 carried in once, a finished report banked once, and the Guild's party drawn from the roster's heroes.
import { describe, expect, it } from 'vitest';
import { ROSTER_KEY } from '../../roster/engine/save';
import { PROFILE_KEY } from '../engine/save';
import { EXPEDITION_PROFILE_KEY } from '../../expedition/engine/save';
import type { ShiftState } from '../engine/types';
import type { TripState } from '../../expedition/engine/types';
import { crewFromRoster } from '../../roster/adapters/shift';
import { newGuild } from '../../guild/engine/guild';
import type { KV } from './store';
import { bankRoster, sharedRoster } from './wallet';
import { openGuild, withPlan, withRoster } from './guild/store';

const memKV = (): KV => { const m = new Map<string, string>(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } }; };
const shiftAt = (gold: number): ShiftState => ({ phase: { t: 'report', won: true }, shiftId: 'shift-a', earned: { gold, ore: 2, xp: { goblin_grunt: 30 } }, lap: 4, threat: 0,
  crew: [{ id: 'm1', kind: 'goblin_grunt', level: 1, maxHp: 50, hp: 40, energy: 0 }] } as unknown as ShiftState);

describe('the shared roster and the one wallet', () => {
  it('is made once and saved, so every mode sees the same units', () => {
    const kv = memKV();
    const a = sharedRoster(kv).state;
    expect(kv.getItem(ROSTER_KEY)).not.toBeNull();
    expect(sharedRoster(kv).state).toEqual(a);
    expect(a.monsters.map(m => m.id)).toEqual(['m1', 'm2', 'm3']);
    expect(crewFromRoster(a).map(c => c.id)).toEqual(['m1', 'm2', 'm3']);
  });
  it('carries in the Gold each mode banked before the wallet, once', () => {
    const kv = memKV();
    kv.setItem(PROFILE_KEY, JSON.stringify({ v: 1, gold: 40, ore: 0, xp: {}, settled: [], clears: 1, threat: 1 }));
    kv.setItem(EXPEDITION_PROFILE_KEY, JSON.stringify({ v: 1, gold: 30, mastery: {}, finds: [], settled: [], trips: 1, clears: 0, bestDay: 4, gear: [] }));
    expect(sharedRoster(kv).state.gold).toBe(70);
    expect(sharedRoster(kv).state.gold).toBe(70);
  });
  it('banks a finished shift once: Gold and ore into the wallet, XP to the crew member', () => {
    const kv = memKV();
    const r = bankRoster(kv, { shift: shiftAt(25) });
    expect(r.gold).toBe(25); expect(r.materials.ore).toBe(2);
    expect(r.monsters.find(m => m.id === 'm1')!.xp).toBe(30);
    expect(bankRoster(kv, { shift: shiftAt(25) }).gold).toBe(25);
    expect(sharedRoster(kv).state.gold).toBe(25);
  });
  it('skips a run that has not finished', () => {
    const kv = memKV(), before = sharedRoster(kv).state;
    expect(bankRoster(kv, { trip: { phase: { t: 'ready' } } as unknown as TripState })).toEqual(before);
  });
  it("the Guild's adventurers are the roster's heroes; plans are kept; an old party is drawn again at home", () => {
    const kv = memKV(), r = sharedRoster(kv).state;
    const g = openGuild(kv, 1_800_000_000_000, r).state;
    expect(g.roster.map(a => a.id)).toEqual(r.heroes.map(h => h.id));
    expect([...g.party].sort()).toEqual(r.heroes.map(h => h.id).sort());
    const planned = withPlan(g, 'h2', 'aggressive');
    const levelled = { ...r, heroes: r.heroes.map(h => (h.id === 'h2' ? { ...h, level: 3, xp: 30 } : h)) };
    const again = withRoster(planned, levelled);
    expect(again.roster.find(a => a.id === 'h2')).toMatchObject({ level: 3, plan: { preset: 'aggressive' } });
    expect(withRoster(again, levelled)).toBe(again);
    const old = newGuild(1_800_000_000_000, 'old'); // a pre-M5 Guild: its own recruits in the party
    expect(withRoster(old, r).party.every(id => r.heroes.some(h => h.id === id))).toBe(true);
  });
});
