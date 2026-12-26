// Live events, stream E3b: playing a rotation game on the company through the events core (E3): one ticket per play,
// grants paid through `grant` at R, the persistent `plays` counter as the stream index (a reload never re-draws), the
// week's game from the headline, Casual Friday's free pull and Rain Check, and the slice's repair.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import * as LE from '../src/v04/engine/liveEvents';
import '../src/v04/engine/liveEvents/events/register';
import { casualFridayOn, casualRainCheckOpen, currentGame, playGame, repairGames, startCasualRainCheck, casualFridayHoursLeft, noteCasualFriday } from '../src/v04/engine/liveEvents/events/play';
import { PRIZE_TABLE, sumGrants } from '../src/v04/engine/liveEvents/events';
import { decodeSave, encodeSave } from '../src/v04/engine/save';

beforeEach(() => LE.setRewardUnit({ gold: () => 1000, souls: () => 10 }));
afterEach(() => LE.setRewardUnit(null));

// Week 0 (Mon 2026-12-28) is Shred Week; week 1 (Mon 2027-01-04) The Office Party; week 2 Performance Review; week 3 Budget Season.
const with_ = (instance: string, tickets = 10): CompanyState => ({ ...newCompany('e3b-play', 0), liveEvents: { ...LE.newLiveEvents(LE.dayNumber('2027-01-04')!), instance, tickets } });
const clock = (day: string, hour = 12): LE.LocalClock => ({ day, hour });

describe('playGame', () => {
  it('picks the week\'s game from the headline', () => {
    expect(currentGame(with_('office_party@1'))).toBe('party_floor');
    expect(currentGame(with_('performance_review@2'))).toBe('expense_reports');
    expect(currentGame(with_('budget_season@3'))).toBe('budget_wheel');
    expect(currentGame(with_('all_hands@6'))).toBe('party_floor');
    expect(currentGame(with_('shred_week@0'))).toBe('vending');
    expect(currentGame(with_(''))).toBe('vending');
  });
  it('spends one ticket, counts a game, and pays gold at R through the core', () => {
    const c = with_('performance_review@2');
    const r = playGame(c, 'expense_reports', clock('2027-01-12'));
    const ev = r.company.liveEvents!;
    expect(ev.tickets).toBe(9); expect(ev.plays).toBe(1); expect(ev.counts.games).toBe(1);
    const tier = (r.play as { tier: 'small' }).tier;
    expect(r.company.gold - c.gold).toBe(Math.round(PRIZE_TABLE[tier].goldR * 1000));
    expect(r.paid.gold).toBe(r.company.gold - c.gold);
  });
  it('refuses without a ticket', () => {
    expect(() => playGame(with_('office_party@1', 0), 'party_floor', clock('2027-01-05'))).toThrow(/No Raffle Tickets/);
  });
  it('a reload never re-draws: the saved company plays exactly the same next play (save → load round trip)', () => {
    const c = with_('office_party@1');
    const a = playGame(c, 'party_floor', clock('2027-01-05'));
    const reloaded = decodeSave(encodeSave(a.company));
    expect(reloaded.liveEvents!.plays).toBe(1);
    expect(reloaded.liveEvents!.games).toEqual(a.company.liveEvents!.games);
    const b1 = playGame(a.company, 'party_floor', clock('2027-01-05'));
    const b2 = playGame(reloaded, 'party_floor', clock('2027-01-05'));
    expect(b2.play).toEqual(b1.play);
    expect(b2.company.liveEvents!.games!.party_floor).toEqual(b1.company.liveEvents!.games!.party_floor);
  });
  it('the Party Floor keeps its place across plays; stubs fold into tickets; Red Tape stops at the tray', () => {
    let c = with_('office_party@1', 30);
    for (let i = 0; i < 25; i += 1) {
      const r = playGame(c, 'party_floor', clock('2027-01-05'));
      const s = sumGrants(r.grants);
      expect(r.company.liveEvents!.stubs).toBeLessThan(5);
      expect(r.company.liveEvents!.redTape).toBeLessThanOrEqual(LE.HOOKS.redTapeCap);
      void s; c = r.company;
    }
    expect(c.liveEvents!.games!.party_floor!.laps).toBeGreaterThan(0);
  });
});

describe('Casual Friday on the company', () => {
  // Week 0 is even: Casual Friday Fri 2027-01-01 18:00 → Sun 2027-01-03 18:00.
  const c0 = with_('shred_week@0', 0);
  it('is on in its window only, and gives one free Vending pull a day without a ticket', () => {
    expect(casualFridayOn(c0, clock('2027-01-01', 17))).toBe(false);
    expect(casualFridayOn(c0, clock('2027-01-01', 18))).toBe(true);
    expect(casualFridayHoursLeft(c0, clock('2027-01-01', 18))).toBe(48);
    expect(casualFridayOn(c0, clock('2027-01-03', 18))).toBe(false);
    const r = playGame(c0, 'vending', clock('2027-01-02', 10), { free: true });
    expect(r.company.liveEvents!.tickets).toBe(0);
    expect(() => playGame(r.company, 'vending', clock('2027-01-02', 11), { free: true })).toThrow(/No free pull/);
    expect(() => playGame(r.company, 'vending', clock('2027-01-03', 9), { free: true })).not.toThrow();
    expect(() => playGame(c0, 'vending', clock('2027-01-01', 12), { free: true })).toThrow(/No free pull/);
  });
  it('the ×5 Multiplier costs 2 during it (the core\'s multiplierCost takes the flag)', () => {
    expect(LE.multiplierCost(5, casualFridayOn(c0, clock('2027-01-02', 9)))).toBe(2);
    expect(LE.multiplierCost(5, casualFridayOn(c0, clock('2027-01-04', 9)))).toBe(4);
  });
  it('a missed window opens a Rain Check before Monday; played or used, it does not', () => {
    expect(casualRainCheckOpen(c0, clock('2027-01-03', 19))).toBe(true);
    const rc = startCasualRainCheck(c0, clock('2027-01-03', 19));
    expect(casualFridayOn(rc, clock('2027-01-03', 23))).toBe(true);
    expect(casualRainCheckOpen(rc, clock('2027-01-03', 20))).toBe(false);
    const played = noteCasualFriday(c0, clock('2027-01-02', 9));
    expect(casualRainCheckOpen(played, clock('2027-01-03', 19))).toBe(false);
  });
});

describe('repair of liveEvents.games', () => {
  it('keeps good game state and Casual Friday, drops junk; absent stays absent', () => {
    expect(repairGames(undefined)).toBeUndefined();
    expect(repairGames({ party_floor: { instance: 'office_party@1', plays: 2, pos: 3, laps: 1 }, casual_friday: { week: 0, played: true }, x: 1 }))
      .toEqual({ party_floor: { instance: 'office_party@1', plays: 2, pos: 3, laps: 1 }, casual_friday: { week: 0, played: true } });
  });
});

describe('registered with the core\'s plug-ins', () => {
  it('Casual Friday reaches the core (casualOn), and the tick notes play in its window', () => {
    const c0 = with_('shred_week@0', 0);
    expect(LE.casualOn(c0, clock('2027-01-02', 9))).toBe(true);
    expect(LE.casualOn(c0, clock('2027-01-05', 9))).toBe(false);
    const ticked = LE.runTickHooks(c0, LE.dayNumber('2027-01-02')!, clock('2027-01-02', 9), 0);
    expect(ticked.liveEvents!.games!.casual_friday).toEqual({ week: 0, played: true });
  });
  it('a malformed games slice is repaired on load, not kept raw', () => {
    const c = with_('office_party@1');
    const bad = { ...c, liveEvents: { ...c.liveEvents!, games: { party_floor: { laps: 2 } } } } as unknown as CompanyState;
    expect(decodeSave(encodeSave(bad)).liveEvents!.games).toBeUndefined();
  });
});
