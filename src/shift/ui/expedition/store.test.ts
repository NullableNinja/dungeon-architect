// K1, M2 Expedition shell: the trip store (who moves next, the Auto policy, saves, banking once).
import { describe, expect, it } from 'vitest';
import { TRIP_KEY } from '../../../expedition/engine/save';
import type { TripCombatPort, TripState } from '../../../expedition/engine/types';
import type { KV } from '../store';
import { applyTrip, bankTrip, buildMatch, loadExpeditionProfile, resumeTrip, saveTrip, startTrip, tripStep, tripWaitMs } from './store';
import { RECRUITS, mastery } from './travelers';

const memKV = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };
const win: TripCombatPort = { fight: t => ({ won: true, traveler: { hp: t.hp, energy: 0 }, rescuesUsed: 0, log: [] }) };
const lose: TripCombatPort = { fight: () => ({ won: false, traveler: { hp: 0, energy: 0 }, rescuesUsed: 0, log: [] }) };
const fresh = () => startTrip(RECRUITS[0]!, 'stormcaller', 0, 'test');
/** Play with Auto on and the policy as given, answering offers with the first option when the game waits. */
function play(s: TripState, combat: TripCombatPort, policy = false): { s: TripState; picksByPlayer: number; picksByPolicy: number } {
  let picksByPlayer = 0, picksByPolicy = 0;
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    const step = tripStep(s, true, policy);
    if (step) { if (step.t === 'pick') picksByPolicy++; s = applyTrip(s, step, combat); continue; }
    expect(s.phase.t).toBe('offer'); // the only phase the game leaves to the player mid-trip
    picksByPlayer++; s = applyTrip(s, { t: 'pick', option: 0 }, combat);
  }
  return { s, picksByPlayer, picksByPolicy };
}

describe('the trip store', () => {
  it('the game walks and fights by itself; Auto rolls; a gift or event always waits for the player', () => {
    const s = fresh();
    expect(tripStep(s, false, false)).toBeNull();
    expect(tripStep(s, true, false)).toEqual({ t: 'roll' });
    const travel = applyTrip(s, { t: 'roll' }, win);
    expect(tripStep(travel, false, false)).toEqual({ t: 'resolve' });
    const { s: end, picksByPlayer, picksByPolicy } = play(s, win);
    expect(end.phase).toEqual({ t: 'report', result: 'clear' });
    expect(picksByPlayer).toBeGreaterThan(0);
    expect(picksByPolicy).toBe(0);
  });
  it('the policy "take the build match" picks only a gift that plays with the build, never an event', () => {
    const { s: end, picksByPolicy, picksByPlayer } = play(fresh(), win, true);
    expect(end.phase.t).toBe('report');
    expect(picksByPolicy).toBeGreaterThan(0);
    expect(picksByPlayer).toBeGreaterThan(0); // events, and shrines with no match, still wait
    const offer: TripState = { ...fresh(), phase: { t: 'offer', day: 2, offer: { kind: 'gift', options: ['frost', 'arc_jump'] } } };
    expect(buildMatch(offer)).toBe(1); // the stormcaller holds Opening Thunder: Arc Jump plays with it
    expect(buildMatch({ ...offer, phase: { t: 'offer', day: 2, offer: { kind: 'gift', options: ['frost', 'harvest'] } } })).toBeNull();
    expect(buildMatch({ ...offer, phase: { t: 'offer', day: 8, offer: { kind: 'event', id: 'lunch', options: ['feast', 'share'] } } })).toBeNull();
  });
  it('leave early only between days: home with the spoils, no clear reward', () => {
    let s = applyTrip(fresh(), { t: 'roll' }, win);
    expect(applyTrip(s, { t: 'leave' }, win)).toBe(s); // mid-day: nothing
    s = applyTrip(s, { t: 'resolve' }, win);
    while (s.phase.t !== 'ready') s = applyTrip(s, s.phase.t === 'battle' ? { t: 'fight' } : { t: 'pick', option: 0 }, win);
    const home = applyTrip(s, { t: 'leave' }, win);
    expect(home.phase).toEqual({ t: 'report', result: 'leave' });
    expect(home.earned.gold).toBe(s.earned.gold);
  });
  it('saves every step, resumes exactly, and banks a report once (a loss keeps what was collected)', () => {
    const kv = memKV();
    let s = fresh();
    for (let i = 0; i < 6; i++) { const step = tripStep(s, true, false) ?? { t: 'pick', option: 0 } as const; s = applyTrip(s, step, lose); saveTrip(kv, s); if (s.phase.t === 'report') break; }
    expect(resumeTrip(kv)).toEqual({ state: s });
    const end = play(s, lose).s;
    expect(end.phase).toEqual({ t: 'report', result: 'loss' });
    const once = bankTrip(kv, end), twice = bankTrip(kv, end);
    expect(twice).toEqual(once);
    expect(once.settled).toEqual([end.tripId]);
    expect(once.gold).toBe(end.earned.gold);
    expect(loadExpeditionProfile(kv)).toEqual(once);
  });
  it('a save that cannot be read back is reported (prep shows a note), none is a plain prep', () => {
    const kv = memKV();
    expect(resumeTrip(kv)).toEqual({ state: null });
    kv.setItem(TRIP_KEY, '{nope');
    expect(resumeTrip(kv)).toEqual({ state: null, failed: true });
    kv.setItem('da:expedition:profile:1', JSON.stringify({ v: 1, gold: 5, mastery: { 'recruit-knight:warden': 14, bad: 'x' }, finds: [], settled: [], trips: 1, clears: 0, bestDay: 3 }));
    expect(loadExpeditionProfile(kv).mastery).toEqual({ 'recruit-knight:warden': 14 });
    expect(mastery(loadExpeditionProfile(kv), 'recruit-knight', 'warden')).toEqual({ rank: 1, have: 2, need: 12 });
  });
  it('speed changes only the waits', () => {
    const t = applyTrip(fresh(), { t: 'roll' }, win);
    expect(tripWaitMs(t, 2)).toBe(Math.round(tripWaitMs(t, 1) / 2));
  });
});
