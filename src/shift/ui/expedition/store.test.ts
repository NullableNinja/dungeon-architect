// K1, M2 Expedition shell: the trip store (who moves next, the Auto policy, saves, banking once).
import { describe, expect, it } from 'vitest';
import { TRIP_KEY } from '../../../expedition/engine/save';
import type { TripCombatPort, TripState } from '../../../expedition/engine/types';
import type { KV } from '../store';
import { applyTrip, bankTrip, loadExpeditionProfile, resumeTrip, saveTrip, startTrip, tripStep, tripWaitMs } from './store';
import { RECRUITS, mastery } from './travelers';

const memKV = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };
const win: TripCombatPort = { fight: t => ({ won: true, traveler: { hp: t.hp, energy: 0 }, rescuesUsed: 0, log: [] }) };
const lose: TripCombatPort = { fight: () => ({ won: false, traveler: { hp: 0, energy: 0 }, rescuesUsed: 0, log: [] }) };
const fresh = () => startTrip(RECRUITS[0]!, 'stormcaller', 0, 'test');
let forksByPlayer = 0;
/** Play with Auto on and the policy as given, answering offers with the first option when the game waits. */
function play(s: TripState, combat: TripCombatPort, policy = false): { s: TripState; picksByPlayer: number; picksByPolicy: number } {
  let picksByPlayer = 0, picksByPolicy = 0; forksByPlayer = 0;
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    const step = tripStep(s, true, policy);
    if (step) { const before = s; s = applyTrip(s, step, combat); if (before.phase.t === 'offer') picksByPolicy++; continue; }
    if (s.phase.t === 'fork') { forksByPlayer++; s = applyTrip(s, { t: 'choose', branch: 0 }, combat); continue; }
    expect(s.phase.t).toBe('offer'); // with Auto on, only a fork or an offer is left to the player mid-trip
    picksByPlayer++; s = applyTrip(s, { t: 'pick', option: 0 }, combat);
  }
  return { s, picksByPlayer, picksByPolicy };
}

describe('the trip store', () => {
  it('the game walks and fights by itself; Auto rolls and walks forks; a gift or event always waits for the player', () => {
    const s = fresh();
    expect(tripStep(s, false, false)).toBeNull();
    expect(tripStep(s, true, false)).toEqual({ t: 'auto', buildMatch: false });
    const travel = applyTrip(s, { t: 'roll' }, win);
    expect(tripStep(travel, false, false)).toEqual(travel.phase.t === 'fork' ? null : { t: 'resolve' });
    const { s: end, picksByPlayer, picksByPolicy } = play(s, win);
    expect(end.phase).toEqual({ t: 'report', result: 'clear' });
    expect(picksByPlayer).toBeGreaterThan(0);
    expect(picksByPolicy).toBe(0);
  });
  it('the policy "take the build match" lets Auto take gifts; road events still wait for the player', () => {
    const { s: end, picksByPolicy, picksByPlayer } = play(fresh(), win, true);
    expect(end.phase.t).toBe('report');
    expect(picksByPolicy).toBeGreaterThan(0);
    expect(picksByPlayer).toBe(2); // the road's two events (lunch, broth): Auto stops at events (the lead)
    const event: TripState = { ...fresh(), phase: { t: 'offer', day: 8, offer: { kind: 'event', id: 'lunch', options: ['feast', 'share'] } } };
    expect(tripStep(event, true, true)).toBeNull();
    const gift: TripState = { ...fresh(), phase: { t: 'offer', day: 2, offer: { kind: 'gift', options: ['frost', 'arc_jump'] } } };
    expect(tripStep(gift, true, false)).toBeNull();
    expect(tripStep(gift, true, true)).toEqual({ t: 'auto', buildMatch: true });
    expect(applyTrip(gift, { t: 'auto', buildMatch: true }, win).gifts).toContain('arc_jump'); // plays with Opening Thunder
  });
  it('a fork always waits for the player, Auto or not (DA-067); reroll spends the one free reroll', () => {
    let s = fresh(), fork: TripState | null = null;
    for (let i = 0; i < 300 && !fork && s.phase.t !== 'report'; i++) {
      if (s.phase.t === 'fork') { fork = s; break; }
      s = applyTrip(s, tripStep(s, true, true) ?? ({ t: 'pick', option: 0 } as const), win);
    }
    expect(fork, 'a fork on the road').not.toBeNull();
    expect(tripStep(fork!, false, false)).toBeNull();
    expect(tripStep(fork!, true, true), 'Auto pauses at a fork').toBeNull();
    const took = applyTrip(fork!, { t: 'choose', branch: 1 }, win);
    expect(took.phase).toMatchObject({ t: 'travel', kind: (fork!.phase as { kinds: string[] }).kinds[1] }); // the engine's fork: kinds of the two landings
    const gift: TripState = { ...fresh(), phase: { t: 'offer', day: 2, offer: { kind: 'gift', options: ['frost', 'arc_jump'] } } };
    expect(gift.rerolls).toBe(1);
    const rerolled = applyTrip(gift, { t: 'reroll' }, win);
    expect(rerolled.rerolls).toBe(0);
    expect(rerolled.phase).toMatchObject({ t: 'offer' });
    expect(applyTrip(rerolled, { t: 'reroll' }, win)).toBe(rerolled); // none left
  });
  it('leave early only between days: home with the spoils, no clear reward', () => {
    let s = applyTrip(fresh(), { t: 'roll' }, win);
    expect(applyTrip(s, { t: 'leave' }, win)).toBe(s); // mid-day: nothing
    s = applyTrip(s, { t: 'resolve' }, win);
    while (s.phase.t !== 'ready') s = applyTrip(s, s.phase.t === 'battle' ? { t: 'fight' } : s.phase.t === 'fork' ? { t: 'choose', branch: 0 } : s.phase.t === 'travel' ? { t: 'resolve' } : { t: 'pick', option: 0 }, win);
    const home = applyTrip(s, { t: 'leave' }, win);
    expect(home.phase).toEqual({ t: 'report', result: 'leave' });
    expect(home.earned.gold).toBe(s.earned.gold);
  });
  it('saves every step, resumes exactly, and banks a report once (a loss keeps what was collected)', () => {
    const kv = memKV();
    let s = fresh();
    for (let i = 0; i < 6; i++) { const step = tripStep(s, true, false) ?? ({ t: 'pick', option: 0 } as const); s = applyTrip(s, step, lose); saveTrip(kv, s); if (s.phase.t === 'report') break; }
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
