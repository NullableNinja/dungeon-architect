// Hero Expedition engine (M2 groundwork): the trip's rules with a stub combat port (production combat: ../combat.test.ts).
import { describe, expect, it } from 'vitest';
import { DESTINATIONS, JOBS, MASTERY, TRIP } from './content';
import { GIFTS, drawOffer, eligible, interactsWith } from './gifts';
import { choose, dayKind, fight, leave, newTrip, pick, resolve, roll, startingGifts } from './trip';
import { deserializeTrip, masteryRank, newExpeditionProfile, serializeTrip, settleTrip } from './save';
import type { TripCombatPort, TripState } from './types';

const TRAVELER = { id: 'hero-1', classId: 'knight', level: 1 };
/** Stub: the traveler wins and loses 5 HP. */
const win: TripCombatPort = { fight: t => ({ won: true, traveler: { hp: t.hp - 5, energy: Math.min(100, t.energy + 20) }, rescuesUsed: 0, log: ['stub win'] }) };
const lose: TripCombatPort = { fight: () => ({ won: false, traveler: { hp: 0, energy: 0 }, rescuesUsed: 0, log: [] }) };
const reload = (s: TripState) => deserializeTrip(serializeTrip(s))!;
/** Auto: roll, resolve, first option, fight. */
function step(s: TripState, combat: TripCombatPort): TripState {
  switch (s.phase.t) {
    case 'ready': return roll(s);
    case 'travel': return resolve(s);
    case 'fork': return choose(s, 0);
    case 'offer': return pick(s, 0);
    case 'battle': return fight(s, combat);
    default: return s;
  }
}
const play = (seed: string, combat: TripCombatPort, job = 'vanguard') => {
  let s = newTrip({ destination: 'road', traveler: TRAVELER, job, seed });
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) s = step(s, combat);
  return s;
};

describe('a trip', () => {
  it('starts on day 0 of 30 with one free resurrection and the job\'s gifts', () => {
    const s = newTrip({ destination: 'road', traveler: TRAVELER, job: 'stormcaller', seed: 'a' });
    expect(s.day).toBe(0); expect(s.days).toBe(TRIP.days); expect(s.rescues).toBe(1);
    expect(s.gifts).toEqual(JOBS.stormcaller!.start);
    expect(s.phase.t).toBe('ready');
  });
  it('mastery: at the signature rank the job\'s signature gift joins the start (prerequisites respected)', () => {
    expect(startingGifts('stormcaller', MASTERY.signatureAt - 1)).toEqual(['opening_thunder']);
    expect(startingGifts('stormcaller', MASTERY.signatureAt)).toEqual(['opening_thunder', 'second_wind']);
    expect(startingGifts('vanguard', MASTERY.signatureAt)).toEqual(['bubble']);
  });
  it('one roll spends one day, once; rolling again before the day resolves does nothing', () => {
    const s = roll(newTrip({ destination: 'road', traveler: TRAVELER, job: 'vanguard', seed: 'b' }), 3);
    expect(s.day).toBe(1); expect(s.phase.t).toBe('travel');
    expect(roll(s, 6)).toBe(s);
    const r = resolve(s);
    expect(resolve(r)).toBe(r); // resolves once
  });
  it('the destination\'s table fixes gifts, events, discoveries, elites and bosses; other days follow the roll', () => {
    const d = DESTINATIONS.road!;
    expect(dayKind(d, 10, 1)).toBe('boss'); expect(dayKind(d, 30, 6)).toBe('boss'); expect(dayKind(d, 13, 5)).toBe('elite');
    expect(dayKind(d, 2, 1)).toBe('gift'); expect(dayKind(d, 8, 1)).toBe('event'); expect(dayKind(d, 5, 1)).toBe('discovery');
    expect(dayKind(d, 3, 1)).toBe('battle'); expect(dayKind(d, 3, 4)).toBe('camp'); expect(dayKind(d, 3, 6)).toBe('treasure');
  });
  it('the design\'s test: leaving mid-offer keeps the day, the same offers, current HP and the rescue', () => {
    let s = newTrip({ destination: 'road', traveler: TRAVELER, job: 'stormcaller', seed: 'c' });
    for (let i = 0; i < 400 && !(s.phase.t === 'offer' && s.day === 12); i++) s = step(s, win);
    expect(s.phase.t).toBe('offer'); expect(s.day).toBe(12);
    const r = reload(s);
    expect(r).toEqual(s);
    expect(roll(r, 6)).toBe(r); // no rolling past an offer
    expect(pick(r, 0)).toEqual(pick(s, 0));
  });
  it('offers: two eligible gifts, the first plays with the build when one does; upgrades need their gift', () => {
    expect(eligible('arc_jump', [])).toBe(false); expect(eligible('arc_jump', ['opening_thunder'])).toBe(true);
    expect(interactsWith('arc_jump', ['opening_thunder', 'bubble'])).toEqual(['opening_thunder']);
    const [opts] = drawOffer(12345, ['opening_thunder']);
    expect(opts).toHaveLength(2);
    expect(opts.every(o => eligible(o, ['opening_thunder']))).toBe(true);
    expect(interactsWith(opts[0]!, ['opening_thunder']).length).toBeGreaterThan(0);
    expect(new Set(opts).size).toBe(2);
  });
  it('a won trip clears on day 30 and pays the clear reward; a lost one keeps what it collected', () => {
    const won = play('d', win);
    expect(won.phase).toEqual({ t: 'report', result: 'clear' }); expect(won.day).toBe(30);
    expect(won.earned.xp).toBeGreaterThanOrEqual(TRIP.xpClear);
    const lost = play('d', lose);
    expect(lost.phase).toEqual({ t: 'report', result: 'loss' });
    expect(lost.day).toBeLessThan(30);
    expect(lost.earned.gold).toBeLessThan(won.earned.gold);
  });
  it('is deterministic for a seed, and differs across seeds', () => {
    expect(play('e', win)).toEqual(play('e', win));
    expect(play('e', win).log).not.toEqual(play('f', win).log);
  });
  it('leaving between days heads home with the spoils, no clear reward', () => {
    let s = newTrip({ destination: 'road', traveler: TRAVELER, job: 'vanguard', seed: 'g' });
    for (let i = 0; i < 20; i++) s = step(s, win);
    while (s.phase.t !== 'ready') s = step(s, win);
    const home = leave(s);
    expect(home.phase).toEqual({ t: 'report', result: 'leave' });
    expect(home.earned).toEqual(s.earned);
  });
  it('settlement banks once; mastery XP raises the job\'s rank', () => {
    const s = play('h', win, 'duelist');
    let p = settleTrip(newExpeditionProfile(), s);
    expect(settleTrip(p, s)).toBe(p); // once
    expect(p.gold).toBe(s.earned.gold); expect(p.clears).toBe(1);
    expect(p.mastery['hero-1:duelist']).toBe(s.earned.xp);
    for (let k = 0; k < 10; k++) p = settleTrip(p, play(`h${k}`, win, 'duelist'));
    expect(masteryRank(p, 'hero-1', 'duelist')).toBe(Math.min(MASTERY.maxRank, Math.floor(p.mastery['hero-1:duelist']! / MASTERY.xpPerRank)));
    expect(masteryRank(p, 'hero-1', 'vanguard')).toBe(0);
  });
  it('every gift\'s prerequisites exist and every job\'s gifts are real', () => {
    for (const g of Object.values(GIFTS)) for (const r of g.requires ?? []) expect(GIFTS[r], `${g.id} needs ${r}`).toBeDefined();
    for (const j of Object.values(JOBS)) for (const id of [...j.start, j.signature]) expect(GIFTS[id], `${j.id}: ${id}`).toBeDefined();
  });
});
