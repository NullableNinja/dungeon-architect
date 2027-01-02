// H1 fh-h1-014 (the lead, docs/103 M2): the road with forks, the reroll, the gift unlocks, boss gear, and Auto's rules.
import { describe, expect, it } from 'vitest';
import { DESTINATIONS, GEAR, rolledKind } from './content';
import { GIFTS, LOCKED_GIFTS, STARTER_GIFTS, drawOffer, eligible, giftPool } from './gifts';
import { autoStep, bestMatch, forkChoice } from './auto';
import { choose, dayRoad, fight, newTrip, pick, reroll, resolve, roll } from './trip';
import { deserializeTrip, newExpeditionProfile, serializeTrip, settleTrip, totalRanks } from './save';
import type { TripCombatPort, TripState } from './types';

const TRAVELER = { id: 'hero-1', classId: 'knight', level: 1 };
const win: TripCombatPort = { fight: t => ({ won: true, traveler: { hp: t.hp - 5, energy: t.energy }, rescuesUsed: 0, log: [] }) };
const lose: TripCombatPort = { fight: () => ({ won: false, traveler: { hp: 0, energy: 0 }, rescuesUsed: 0, log: [] }) };
const reload = (s: TripState) => deserializeTrip(serializeTrip(s))!;
const trip = (o: Partial<Parameters<typeof newTrip>[0]> = {}) => newTrip({ destination: 'road', traveler: TRAVELER, job: 'stormcaller', seed: 'm2', ...o });
/** Jump to the start of `day` (the day before it done). */
const onDay = (s: TripState, day: number): TripState => ({ ...s, day: day - 1, phase: { t: 'ready' } });
const d = DESTINATIONS.road!;
const rolledDay = (fork: boolean) => Array.from({ length: 30 }, (_, i) => i + 1).find(n =>
  ![...d.giftDays, ...d.eventDays, ...d.discoveryDays, ...d.battleDays, ...d.eliteDays, ...d.bossDays].includes(n) && d.forkDays.includes(n) === fork)!;

describe('M2 §10 the roll moves along the day\'s road', () => {
  it('a plain rolled day walks the roll along one road, and its landing is the day', () => {
    const day = rolledDay(false);
    for (let r = 1; r <= 6; r++) {
      const s = roll(onDay(trip(), day), r);
      expect(s.phase).toMatchObject({ t: 'travel', day, roll: r, kind: rolledKind(r) });
      if (s.phase.t !== 'travel') throw 0;
      expect(s.phase.path).toHaveLength(r);
    }
    const road = dayRoad(trip(), day);
    expect(road.nodes.filter(n => n.id !== road.start)).toHaveLength(d.roadLength);
  });
  it('a fork day pauses with both landings; choosing spends the roll on that branch; a reload keeps the fork', () => {
    const day = rolledDay(true);
    const s = roll(onDay(trip(), day), 2);
    expect(s.phase.t).toBe('fork');
    if (s.phase.t !== 'fork') throw 0;
    expect(s.phase.kinds).toEqual([rolledKind(2), d.altRoad[1]]);
    expect(s.phase.kinds[0]).not.toBe(s.phase.kinds[1]);
    expect(s.phase).toMatchObject({ at: 'start', stepsLeft: 2, landings: ['a2', 'b2'], pathA: [[], ['a1', 'a2'], ['b1', 'b2']] });
    expect(reload(s)).toEqual(s);
    expect(roll(s, 3)).toBe(s);
    const b = choose(s, 1);
    expect(b.phase).toMatchObject({ t: 'travel', day, roll: 2, kind: d.altRoad[1] });
    if (b.phase.t !== 'travel') throw 0;
    expect(b.phase.path).toHaveLength(2);
    expect(choose(b, 0)).toBe(b);
    expect(b.day).toBe(s.day); // the day was spent once, at the roll
  });
  it('every roll on a fork day offers two different landings', () => {
    for (let r = 1; r <= 6; r++) expect(rolledKind(r)).not.toBe(d.altRoad[r - 1]);
  });
  it('fixed days ignore forks (the landmark is the day)', () => {
    const s = roll(onDay(trip(), d.bossDays[0]!), 4);
    expect(s.phase).toMatchObject({ t: 'travel', kind: 'boss' });
  });
});

describe('M2 §4 one free reroll per trip', () => {
  const atShrine = (): TripState => resolve(roll(onDay(trip({ job: 'vanguard' }), d.giftDays[0]!), 1));
  it('redraws a gift offer once, all eligible and new where the pool allows', () => {
    const s = atShrine();
    expect(s.phase.t).toBe('offer'); expect(s.rerolls).toBe(1);
    if (s.phase.t !== 'offer') throw 0;
    const before = s.phase.offer.options;
    const r = reroll(s);
    expect(r.rerolls).toBe(0);
    if (r.phase.t !== 'offer') throw 0;
    expect(r.phase.offer.options).toHaveLength(2);
    expect(r.phase.offer.options.some(o => before.includes(o))).toBe(false);
    expect(r.phase.offer.options.every(o => eligible(o, r.gifts, r.pool))).toBe(true);
    expect(reroll(r)).toBe(r);
    expect(reload(r)).toEqual(r);
  });
  it('does nothing outside a gift offer', () => {
    const s = trip();
    expect(reroll(s)).toBe(s);
  });
});

describe('M2 §5 16 gifts from the first trip, 6 unlocked by mastery', () => {
  it('splits the 22 gifts 16 + 6, locked ones by total mastery ranks', () => {
    expect(Object.keys(GIFTS)).toHaveLength(22);
    expect(STARTER_GIFTS).toHaveLength(16);
    expect(Object.keys(LOCKED_GIFTS)).toHaveLength(6);
    expect(STARTER_GIFTS.some(g => g in LOCKED_GIFTS)).toBe(false);
    expect(giftPool(0)).toEqual(STARTER_GIFTS);
    expect(giftPool(99)).toHaveLength(22);
    const needs = Object.values(LOCKED_GIFTS).sort((a, b) => a - b);
    expect(giftPool(needs[0]!)).toHaveLength(17);
  });
  it('offers draw only from the trip\'s pool; a locked scripted offer falls back to a draw', () => {
    for (let seed = 1; seed < 200; seed++) {
      const [opts] = drawOffer(seed, ['opening_thunder', 'retribution', 'ember', 'frost', 'toxic_cloud'], 2, { pool: STARTER_GIFTS });
      expect(opts.every(o => STARTER_GIFTS.includes(o))).toBe(true);
    }
    const s = resolve(roll(onDay(trip({ pool: STARTER_GIFTS }), 12), 1));
    if (s.phase.t !== 'offer') throw 0;
    expect(s.phase.offer.options).not.toContain('arc_jump');
    const full = resolve(roll(onDay(trip(), 12), 1));
    if (full.phase.t !== 'offer') throw 0;
    expect(full.phase.offer.options).toEqual(d.fixedOffers![12]);
  });
  it('the profile\'s pool grows with its mastery ranks', () => {
    const p = { ...newExpeditionProfile(), mastery: { 'a:vanguard': 24, 'a:duelist': 12, 'b:warden': 5 } };
    expect(totalRanks(p)).toBe(3);
  });
});

describe('M2 §9 one gear drop per boss, banked', () => {
  it('a boss win drops one piece of that region\'s gear; settlement banks it once; a loss keeps what dropped', () => {
    const s = fight(resolve(roll(onDay(trip(), d.bossDays[0]!), 1)), win);
    expect(s.earned.gear).toHaveLength(1);
    expect(GEAR[0]).toContain(s.earned.gear![0]!.id);
    expect(s.earned.gear![0]).toMatchObject({ from: 'road:boss0', day: d.bossDays[0] });
    const after = fight(resolve(roll(onDay(s, d.bossDays[1]!), 1)), lose);
    expect(after.phase).toEqual({ t: 'report', result: 'loss' });
    let p = settleTrip(newExpeditionProfile(), after);
    expect(p.gear).toEqual(s.earned.gear);
    expect(settleTrip(p, after)).toBe(p);
    p = settleTrip(p, { ...after, tripId: 'other' });
    expect(p.gear).toHaveLength(2);
  });
  it('an ordinary battle drops no gear', () => {
    const s = fight(resolve(roll(onDay(trip(), d.battleDays[0]!), 1)), win);
    expect(s.earned.gear).toEqual([]);
  });
  it('older saves without the new fields still read', () => {
    const s = trip();
    const { rerolls: _r, ...old } = s;
    const o = { ...old, earned: { gold: 0, xp: 0, finds: [] } };
    const back = deserializeTrip(JSON.stringify(o))!;
    expect(back.rerolls).toBe(0);
    expect(back.earned.gear).toEqual([]);
  });
});

describe('M2 §12 Auto rolls and fights, never picks a gift unless the build-match policy is on', () => {
  const shrine = () => resolve(roll(onDay(trip(), d.giftDays[0]!), 1));
  it('pauses at a gift offer without the policy', () => {
    const s = shrine();
    expect(s.phase.t).toBe('offer');
    expect(autoStep(s, { combat: win })).toBe(s);
  });
  it('with the policy, takes the option that plays with the most of the build', () => {
    const s = shrine();
    const i = bestMatch(s);
    expect(autoStep(s, { combat: win, buildMatch: true })).toEqual(pick(s, i));
  });
  it('rolls, resolves and fights by itself; stops at every road event and every fork (the lead\'s rulings)', () => {
    let s = trip(), events = 0, forks = 0;
    for (let k = 0; k < 400 && s.phase.t !== 'report'; k++) {
      let n = autoStep(s, { combat: win, buildMatch: true });
      if (s.phase.t === 'offer' && s.phase.offer.kind === 'event') { expect(n).toBe(s); events++; n = pick(s, 0); }
      if (s.phase.t === 'fork') { expect(n).toBe(s); forks++; n = choose(s, forkChoice(s)); }
      expect(n).not.toBe(s);
      s = n;
    }
    expect(s.phase).toEqual({ t: 'report', result: 'clear' });
    expect(events).toBe(d.eventDays.length);
    expect(forks).toBeGreaterThan(0);
  });
  it('Auto pauses at a fork; its suggestion sends low HP to camp', () => {
    const day = rolledDay(true);
    const r = [1, 2, 3, 4, 5, 6].find(x => rolledKind(x) === 'camp' || d.altRoad[x - 1] === 'camp')!;
    let s = roll(onDay(trip(), day), r);
    s = { ...s, traveler: { ...s.traveler, hp: 1 } };
    expect(autoStep(s, { combat: win })).toBe(s); // the lead: Auto pauses at a fork
    expect(choose(s, forkChoice(s)).phase).toMatchObject({ t: 'travel', kind: 'camp' });
  });
});
