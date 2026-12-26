/**
 * E3 live events (doc 72) · the engine. Numbers are asserted against the designer's reference model
 * (tools/sim/proposals/live-events/liveEvents.ts @ claude/live-events 09bd220).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as REF from '../tools/sim/proposals/live-events/liveEvents';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { dungeonOf } from '../src/v04/engine/dungeon';
import * as LE from '../src/v04/engine/liveEvents';

const DAY0 = '2026-12-28'; // week 0, Monday
const at = (day: string, hour = 10): LE.LocalClock => ({ day, hour });
const addDays = (key: string, n: number) => new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10)) + n * 86_400_000).toISOString().slice(0, 10);

/** Play one raid the way the app does: every action, then the tick. `mult` arms a Multiplier before each roll. */
function playRaid(c0: CompanyState, n: number, clock: LE.LocalClock | null, arm?: (c: CompanyState) => CompanyState): CompanyState {
  const step = (before: CompanyState, fn: (c: CompanyState) => CompanyState) => { const after = fn(before); return clock ? LE.liveEventsTick(before, after, clock, 0) : after; };
  let c = step(c0, x => startRaid(x, n));
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') { if (arm) c = arm(c); c = step(c, x => rollDie(x, 0)); }
    else if (r.stage === 'battle') c = step(c, resolveRaidBattle);
    else if (r.stage === 'pick') c = step(c, x => pickOffer(x, r.offer!.find(isSkillOffer) ?? r.offer![0]!));
    else if (r.stage === 'build') c = step(c, x => chooseBuild(x, 0));
    else if (r.stage === 'memo') c = step(c, x => chooseMemo(x, 0));
    else if (r.stage === 'fork') c = step(c, x => choosePath(x, r.fork!.options[r.turn % r.fork!.options.length]!));
  }
  return c;
}
/** A company with 10 raids played (the opening gate). */
const veteran = (seed = 'e3-test'): CompanyState => ({ ...newCompany(seed, 0), counters: { ...newCompany(seed, 0).counters, raids: 10 } });
/** One roll through the tick, finishing the move at a fork (the first corridor). */
function rollOnce(c: CompanyState): CompanyState {
  let next = LE.liveEventsTick(c, rollDie(c, 0), at(DAY0), 0);
  if (next.raid?.stage === 'fork') next = LE.liveEventsTick(next, choosePath(next, next.raid.fork!.options[0]!), at(DAY0), 0);
  return next;
}
const strip = (c: CompanyState) => { const { liveEvents: _e, ...rest } = c; return rest; };

// Switch-off rule for the currency merge (E9): these tests check the events' own Red Tape tray (`liveEvents.redTape`,
// capped at 60). With `currencyMerge` on, the wallet holds Red Tape instead; tests/red-tape-tray.test.ts covers that.
beforeEach(() => { setFeature('currencyMerge', false); setFeature('liveEvents', true); LE.setRewardUnit({ gold: () => 1000, souls: () => 10 }); });
afterEach(() => { setFeature('currencyMerge', null); setFeature('liveEvents', null); LE.setRewardUnit(null); });

describe('the reference numbers (doc 72 §3, §5.2, §7.1)', () => {
  it('hooks match the reference', () => {
    const H = REF.HOOKS;
    expect([LE.HOOKS.tilesPerSticker, LE.HOOKS.bpEventTile, LE.HOOKS.bpJackpot, LE.HOOKS.stubsPerTicket, LE.HOOKS.traySlipBp, LE.HOOKS.trayMax]).toEqual([H.tilesPerSticker, H.bpEventTile, H.bpJackpot, H.stubsPerTicket, H.traySlipBp, H.trayMax]);
    expect(LE.HOOKS.streakBonus).toEqual(H.streakBonus);
    expect(LE.HOOKS.multiplierCost).toEqual(H.overtimeCost);
    expect([LE.HOOKS.redTapePerDay, LE.HOOKS.redTapeCap]).toEqual([H.coffeePerDay, H.coffeeCap]);
    expect([LE.HOOKS.bpRepelFrontier, LE.HOOKS.bpEscapeFrontier, LE.HOOKS.bpRepelElsewhere, LE.HOOKS.bpEscapeElsewhere, LE.HOOKS.bpFirstClear, LE.HOOKS.bpJob]).toEqual([H.bpRepelFrontier, H.bpEscapeFrontier, H.bpRepelElsewhere, H.bpEscapeElsewhere, H.bpFirstClear, H.bpJob]);
    expect([LE.HOOKS.overflowStep, LE.HOOKS.overflowStepGrowth]).toEqual([H.overflowStep, H.overflowStepGrowth]);
  });
  it('the track matches step for step (event Red Tape is the reference "coffee")', () => {
    const ours = LE.TRACK.map(({ redTape, cosmetic, ...s }) => ({ ...s, ...(redTape ? { coffee: redTape } : {}), cosmetic: !!cosmetic }));
    const ref = REF.TRACK.map(({ cosmetic, ...s }) => ({ ...s, cosmetic: !!cosmetic }));
    expect(ours).toEqual(ref);
    expect(LE.TRACK_TOTAL).toBe(REF.TRACK_TOTAL);
    expect(LE.TRACK_TOTAL).toBe(12_000);
    expect(LE.TRACK.reduce((a, s) => a + (s.gems ?? 0), 0)).toBe(10); // G2
  });
  it('prizes match, with no blank and EV 0.099 R', () => {
    const ref = REF.PRIZES.filter(p => p.w > 0).map(({ coffee, stub, ...p }: Record<string, unknown>) => ({ ...p, ...(coffee ? { redTape: coffee } : {}), ...(stub ? { stubs: stub } : {}) }));
    expect(LE.PRIZES).toEqual(ref);
    expect(LE.PRIZE_EV_GOLD).toBeCloseTo(REF.PRIZE_EV_GOLD, 12);
    expect(LE.PRIZE_EV_GOLD).toBeCloseTo(0.099, 3);
    expect(LE.OVERFLOW_ENVELOPE.gold).toBe(REF.OVERFLOW_ENVELOPE.gold);
    expect(LE.OVERFLOW_ENVELOPE.redTape).toBe(REF.OVERFLOW_ENVELOPE.coffee);
  });
  it('drawn prizes follow the printed table', () => {
    const n = 20_000, seen: Record<string, number> = {};
    for (let i = 0; i < n; i++) { const p = LE.drawPrize('s', 'shred_week@0', i); seen[p.id] = (seen[p.id] ?? 0) + 1; }
    for (const p of LE.PRIZES) expect(Math.abs(seen[p.id]! / n - p.w / 100)).toBeLessThan(0.012);
  });
});

describe('stickerText (the eager board labels)', () => {
  it('matches the full event copy', async () => {
    const { STICKER_TEXT } = await import('../src/v04/engine/liveEvents/stickerText');
    for (const [h, t] of Object.entries(LE.EVENT_TEXT)) expect(STICKER_TEXT[h as LE.HeadlineId]).toEqual({ sticker: t.sticker, jackpot: t.jackpot });
  });
});

describe('the calendar (doc 72 §8.3, §9)', () => {
  it('weekPlan matches the reference for 120 weeks', () => {
    for (let w = 0; w < 120; w++) expect(LE.weekPlan(w)).toEqual(REF.weekPlan(w));
  });
  it('weeks before week 0 still have a headline (the reference returned undefined there)', () => {
    for (let w = -20; w < 0; w++) expect([...LE.HEADLINES, 'all_hands']).toContain(LE.weekPlan(w).headline);
    expect(LE.instanceOf(LE.dayNumber('2026-12-26')!)).toBe(''); // still no event before Monday
  });
  it("the preview build's clock reads Monday 2026-12-28 until the real date gets there", () => {
    expect(LE.clockOf(new Date(2026, 11, 26, 15), true)).toEqual({ day: '2026-12-28', hour: 15 });
    expect(LE.clockOf(new Date(2027, 0, 5, 9), true)).toEqual({ day: '2027-01-05', hour: 9 });
    expect(LE.clockOf(new Date(2026, 11, 26, 15), false).day).toBe('2026-12-26');
  });
  it('week 0 starts Monday 2026-12-28 local; the sample season reads as in §8.3', () => {
    expect(LE.weekIndex(LE.dayNumber(DAY0)!)).toBe(0);
    expect(LE.weekIndex(LE.dayNumber('2026-12-27')!)).toBe(-1);
    expect(LE.weekIndex(LE.dayNumber('2027-01-03')!)).toBe(0);
    expect(LE.weekIndex(LE.dayNumber('2027-01-04')!)).toBe(1);
    expect(LE.weekday(LE.dayNumber(DAY0)!)).toBe(0);
    expect(LE.weekIndex(LE.dayNumber(DAY0)!)).toBe(REF.weekIndex(LE.dayNumber(DAY0)!));
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(w => LE.weekPlan(w).headline)).toEqual(['shred_week', 'office_party', 'performance_review', 'budget_season', 'office_party', 'shred_week', 'all_hands', 'office_party']);
    expect(LE.weekPlan(0).flashes).toEqual([{ id: 'fire_drill', day: 2, hour: 16, hours: 1 }, { id: 'casual_friday', day: 4, hour: 18, hours: 48 }]);
  });
  it('rejects a malformed date key', () => { expect(LE.dayNumber('soon')).toBeNull(); });
});

describe('the switch and the replay (doc 78 §3.3; doc 72 §10)', () => {
  it('with the switch off the tick is the identity and no slice appears', () => {
    setFeature('liveEvents', false);
    const c = veteran();
    const played = playRaid(c, 1, at(DAY0));
    expect(played.liveEvents).toBeUndefined();
    expect(played).toEqual(playRaid(c, 1, null));
  });
  it('with the switch on every raid plays out exactly as without events', () => {
    for (const seed of ['e3-a', 'e3-b', 'e3-c']) {
      const c = veteran(seed);
      const plain = playRaid(c, 1, null);
      const evented = playRaid(c, 1, at(DAY0), x => (x.liveEvents ? LE.setMultiplier(x, x.liveEvents.redTape >= 4 ? 5 : 1) : x));
      expect(evented.liveEvents).toBeDefined();
      const { gold: g1, souls: s1, gems: m1, ...a } = strip(plain), { gold: g2, souls: s2, gems: m2, ...b } = strip(evented);
      expect(b).toEqual(a); // the raid, its log, its outcome, the crew: untouched
      expect([g2, s2, m2]).toEqual([g1, s1, m1]); // nothing is paid until a claim
    }
  });
  it('the tick is fail-safe: a broken slice never breaks an action', () => {
    const c = veteran();
    const broken = { ...c, liveEvents: { ...LE.newLiveEvents(LE.dayNumber(DAY0)!), counts: null } } as unknown as CompanyState;
    const after = startRaid(broken, 1);
    expect(LE.liveEventsTick(broken, after, at(DAY0), 0)).toBe(after);
  });
  it('the opening gate is 10 raids, 0 in the preview build', () => {
    expect(LE.openAfterRaids(false)).toBe(10);
    expect(LE.openAfterRaids(true)).toBe(0);
  });
  it('events stay closed before 10 raids and before week 0', () => {
    expect(playRaid(newCompany('fresh', 0), 1, at(DAY0)).liveEvents).toBeUndefined();
    expect(playRaid(veteran(), 1, at('2026-12-26')).liveEvents).toBeUndefined();
  });
});

describe('the hooks (doc 72 §3)', () => {
  it('stickers: round(N/8), never START or the Jackpot, seeded by instance and raid, not the raid stream', () => {
    const c = startRaid(veteran(), 1);
    const d = dungeonOf(c, 1);
    const s = LE.stickersFor(d, 'shred_week@0', c.raid!.seed);
    expect(s.tiles.length).toBe(Math.round(d.tiles.length / 8));
    expect(s.tiles).not.toContain(0);
    expect(s.tiles).not.toContain(s.jackpot);
    expect(LE.stickersFor(d, 'shred_week@0', c.raid!.seed)).toEqual(s);
    expect(LE.stickersFor(d, 'office_party@1', c.raid!.seed)).not.toEqual(s);
  });
  it('a landing pays exactly what the faces promised', () => {
    let c = LE.liveEventsTick(veteran(), startRaid(veteran(), 1), at(DAY0), 0);
    const ev = c.liveEvents!;
    const s = LE.raidStickers(c, ev)!;
    const faces = LE.hotFaces(c, s)!;
    const ticked = rollOnce(c);
    const face = faces.find(f => f.landing === ticked.raid!.pos);
    if (face) expect(ticked.liveEvents!.bp - ev.bp).toBe(face.bp);
    expect(ticked.liveEvents!.bp - ev.bp).toBe(LE.tileValue(s, ticked.raid!.pos));
    expect(ticked.liveEvents!.counts.rolls).toBe(1);
    c = ticked;
    // a second tick on the same state counts nothing again
    expect(LE.liveEventsTick(c, c, at(DAY0), 0).liveEvents!.bp).toBe(c.liveEvents!.bp);
  });
  it('streak, slips and the Multiplier: payLanding', () => {
    const ev = LE.newLiveEvents(1);
    expect(LE.payLanding(ev, 10, 1, false)).toEqual({ bp: 10, streak: 1, slips: 0 });
    expect(LE.payLanding({ ...ev, streak: 1 }, 10, 1, false).bp).toBe(15);
    expect(LE.payLanding({ ...ev, streak: 4 }, 10, 2, false).bp).toBe(40);
    expect(LE.payLanding({ ...ev, slips: 3 }, 40, 5, false).bp).toBe((40 + 15) * 5);
    expect(LE.payLanding({ ...ev, streak: 3, slips: 5 }, 0, 1, true)).toEqual({ bp: 0, streak: 0, slips: 5 });
    expect(LE.payLanding({ ...ev, slips: 1 }, 0, 1, true).slips).toBe(2);
  });
  it('Auto Smart: ×5 at ≥15 expected BP, ×2 at ≥7, only with Red Tape', () => {
    expect(LE.autoPick('smart', 16, 60)).toBe(5);
    expect(LE.autoPick('smart', 16, 3)).toBe(2);
    expect(LE.autoPick('smart', 8, 60)).toBe(2);
    expect(LE.autoPick('smart', 6.9, 60)).toBe(1);
    expect(LE.autoPick('smart', 20, 0)).toBe(1);
    expect(LE.autoPick('always2', 0, 1)).toBe(2);
    expect(LE.autoPick('off', 99, 60)).toBe(1);
  });
  it('the Multiplier spends Red Tape only on a roll that moves, then resets to ×1', () => {
    let c = LE.liveEventsTick(veteran(), startRaid(veteran(), 1), at(DAY0), 0);
    expect(c.liveEvents!.redTape).toBe(20); // the first day's tray
    c = LE.setMultiplier(c, 5);
    const forked = LE.liveEventsTick(c, rollDie(c, 0), at(DAY0), 0);
    expect(forked.raid!.stage).toBe('fork');
    expect(forked.liveEvents!.redTape).toBe(20); // paused at a fork: nothing spent yet
    const ticked = rollOnce(c);
    expect(ticked.liveEvents!.redTape).toBe(16);
    expect(ticked.liveEvents!.mult).toBe(1);
    expect(ticked.liveEvents!.counts.multipliers).toBe(1);
    expect(() => LE.setMultiplier({ ...c, liveEvents: { ...c.liveEvents!, redTape: 3 } }, 5)).toThrow(/4 Red Tape/);
  });
  it('a raid result pays BP at the frontier rates', () => {
    const c = playRaid(veteran(), 1, at(DAY0));
    const o = c.lastOutcome!;
    expect(c.liveEvents!.counts.repels).toBe(o.won ? 1 : 0);
    expect(c.liveEvents!.bp).toBeGreaterThanOrEqual(o.won ? 50 : 20);
  });
});

describe('the tray, the job, the clock guard', () => {
  it('Red Tape: +20 a day, the tray holds 60, three days away loses nothing', () => {
    let c = LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0);
    expect(c.liveEvents!.redTape).toBe(20);
    c = LE.liveEventsTick(c, c, at(addDays(DAY0, 1)), 0);
    expect(c.liveEvents!.redTape).toBe(40);
    c = LE.liveEventsTick(c, c, at(addDays(DAY0, 5)), 0);
    expect(c.liveEvents!.redTape).toBe(60);
  });
  it('the clock guard: a day before maxLocalDay freezes events, nothing lost', () => {
    let c = LE.liveEventsTick(veteran(), veteran(), at(addDays(DAY0, 2)), 0);
    const ev = c.liveEvents!;
    c = LE.liveEventsTick(c, c, at(DAY0), 0);
    expect(c.liveEvents!.redTape).toBe(ev.redTape);
    expect(c.liveEvents!.maxLocalDay).toBe(ev.maxLocalDay);
    expect(c.liveEvents!.jobs).toEqual(ev.jobs);
  });
  it("Today's Job: drawn from the seed and the day, two at most, pays 400 BP + 5 Red Tape", () => {
    let c = LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0);
    const day = LE.dayNumber(DAY0)!;
    expect(c.liveEvents!.jobs).toEqual([LE.drawJob(c, c.liveEvents!, day)]);
    for (let i = 1; i <= 3; i++) c = LE.liveEventsTick(c, c, at(addDays(DAY0, i)), 0);
    expect(c.liveEvents!.jobs.length).toBe(2);
    const j = c.liveEvents!.jobs[0]!;
    expect(() => LE.claimJob(c, 0)).toThrow();
    const done: CompanyState = { ...c, stats: { ...c.stats, upgrades: (c.stats.upgrades ?? 0) + 99 }, liveEvents: { ...c.liveEvents!, redTape: 0, counts: { stickers: 99, jackpots: 0, repels: 99, multipliers: 99, games: 99, rolls: 0 } } };
    const paid = LE.claimJob(done, 0);
    expect(paid.liveEvents!.bp - done.liveEvents!.bp).toBe(400);
    expect(paid.liveEvents!.redTape).toBe(5);
    expect(paid.liveEvents!.jobs).not.toContainEqual(j);
  });
  it('a player who opens mid-week gets a 15-step welcome week; Monday starts a full 30', () => {
    const mid = LE.liveEventsTick(veteran(), veteran(), at(addDays(DAY0, 3)), 0);
    expect(mid.liveEvents!.steps).toBe(15);
    const mon = LE.liveEventsTick(mid, mid, at(addDays(DAY0, 7)), 0);
    expect(mon.liveEvents!.instance).toBe('office_party@1');
    expect(mon.liveEvents!.steps).toBe(30);
  });
});

describe('the track and the finale (doc 72 §7.1, §4.1)', () => {
  const opened = () => LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0);
  it('steps, claim, claim all, gold in R at claim time', () => {
    let c = opened();
    c = { ...c, liveEvents: { ...c.liveEvents!, bp: LE.stepThreshold(4) } };
    expect(LE.stepsReached(c.liveEvents!)).toBe(4);
    expect(LE.claimable(c.liveEvents!)).toBe(4);
    const one = LE.claimStep(c);
    expect(one.paid.redTape).toBe(10); // step 1: +10 event Red Tape
    const all = LE.claimAll(one.company);
    expect(all.company.liveEvents!.claimed).toBe(4);
    expect(all.paid.gold).toBe(Math.round(0.14 * 1000)); // step 2: 0.14 R
    expect(all.paid.tickets).toBe(2);
    expect(all.company.liveEvents!.swag).toBe(1);
    expect(() => LE.claimStep(all.company)).toThrow(/Already claimed/);
  });
  it('after step 30 an Overtime Envelope every 600 BP, each 10% dearer', () => {
    expect([1, 2, 3].map(LE.envelopeThreshold)).toEqual([600, 1260, 1986].map(x => expect.closeTo(x, 6)) as unknown as number[]);
    const ev = { ...LE.newLiveEvents(1), bp: LE.TRACK_TOTAL + 1300 };
    expect(LE.envelopesReached(ev)).toBe(2);
  });
  it('the finale pays unclaimed steps on Monday and starts the next headline', () => {
    let c = opened();
    c = { ...c, liveEvents: { ...c.liveEvents!, bp: LE.TRACK_TOTAL } };
    const gems = c.gems;
    c = LE.liveEventsTick(c, c, at(addDays(DAY0, 7)), 0);
    const f = c.liveEvents!.finale!;
    expect(f.instance).toBe('shred_week@0');
    expect(f.paidSteps).toBe(30);
    expect(c.gems - gems).toBe(10);
    expect(f.crates).toEqual(['supply', 'rare', 'legendary']);
    expect(c.liveEvents!.bp).toBe(0);
    expect(LE.dismissFinale(c).liveEvents!.finale).toBeUndefined();
  });
  it('mini-game plays draw tier first from their own stream and pay the table', () => {
    let c = opened();
    c = { ...c, liveEvents: { ...c.liveEvents!, tickets: 3 } };
    const a = LE.playMiniGame(c);
    expect(a.prize).toEqual(LE.drawPrize(c.seed, c.liveEvents!.instance, 0));
    expect(a.company.liveEvents!.tickets).toBe(2);
    expect(a.paid.gold).toBe(Math.round(a.prize.gold * 1000));
    expect(() => LE.playMiniGame({ ...c, liveEvents: { ...c.liveEvents!, tickets: 0 } })).toThrow();
  });
});

describe('plug-in points for E3b and E3c', () => {
  afterEach(() => LE.resetPlugins());
  const opened = () => LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0);
  it('season and games survive a reload, registered or not', () => {
    const c0 = opened();
    const c = { ...c0, liveEvents: { ...c0.liveEvents!, season: { album: [1, 2], merit: 40 }, games: { party_floor: { laps: 2 } } } } as unknown as CompanyState; // E3b: games is typed (RotationState); this test stores a raw shape on purpose
    const back = decodeSave(encodeSave(c)).liveEvents as unknown as Record<string, unknown>;
    expect(back.season).toEqual({ album: [1, 2], merit: 40 });
    expect(back.games).toEqual({ party_floor: { laps: 2 } });
    LE.registerSubSlice('season', raw => ({ ...(raw as object), repaired: true }));
    LE.registerSubSlice('games', () => undefined); // garbage per its owner: dropped
    const again = decodeSave(encodeSave(c)).liveEvents as unknown as Record<string, unknown>;
    expect(again.season).toEqual({ album: [1, 2], merit: 40, repaired: true });
    expect(again.games).toBeUndefined();
  });
  it('tick hooks run after the core tick; a throwing hook changes nothing', () => {
    LE.registerTickHook(c => { throw new Error('boom ' + c.seed); });
    LE.registerTickHook((c, day) => ({ ...c, liveEvents: { ...c.liveEvents!, welcomed: day === LE.dayNumber(DAY0) } }));
    expect(opened().liveEvents!.welcomed).toBe(true);
  });
  it('claim hooks get the track steps claimed (envelopes excluded)', () => {
    const seen: number[] = [];
    LE.registerClaimHook((c, _d, steps) => { seen.push(steps); return c; });
    const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, bp: LE.stepThreshold(3) } };
    LE.claimWithHooks(LE.claimWithHooks(c, false, at(DAY0), 0), true, at(DAY0), 0);
    expect(seen).toEqual([1, 2]);
  });
  it('Casual Friday (a registered check) makes ×5 cost 2 Red Tape on the board', () => {
    LE.registerCasualCheck(() => true);
    let c = LE.liveEventsTick(veteran(), startRaid(veteran(), 1), at(DAY0), 0);
    c = LE.setMultiplier(c, 5, true);
    expect(rollOnce(c).liveEvents!.redTape).toBe(18);
  });
});

describe("bank.ts: event Red Tape through E9's interface (switches off = the tray)", () => {
  it('earn caps at 60 and reports what landed; fill tops up; spend is null when short', () => {
    const c0 = LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0); // tray 20
    expect(LE.eventRedTape(c0)).toBe(20);
    const e = LE.earnEventRedTape(c0, 50);
    expect([LE.eventRedTape(e.company), e.added]).toEqual([60, 40]);
    expect(LE.eventRedTape(LE.fillEventTray(c0, 100))).toBe(60);
    expect(LE.spendEventRedTape(c0, 21)).toBeNull();
    expect(LE.eventRedTape(LE.spendEventRedTape(c0, 4)!)).toBe(16);
    expect(LE.earnEventRedTape(veteran(), 5)).toEqual({ company: veteran(), added: 0 }); // no slice: nothing
  });
  it('a track step pays its Red Tape through the bank, and paid.redTape is what landed', () => {
    const c0 = LE.liveEventsTick(veteran(), veteran(), at(DAY0), 0);
    const c = { ...c0, liveEvents: { ...c0.liveEvents!, redTape: 55, bp: LE.stepThreshold(1) } };
    const g = LE.claimStep(c);
    expect(g.paid.redTape).toBe(5);
    expect(LE.eventRedTape(g.company)).toBe(60);
  });
});

describe('the save slice (doc 78 §3.2)', () => {
  it('absent stays absent; a slice survives a save round trip; garbage is repaired', () => {
    const plain = veteran();
    expect(decodeSave(encodeSave(plain)).liveEvents).toBeUndefined();
    const c = LE.liveEventsTick(plain, plain, at(DAY0), 0);
    expect(decodeSave(encodeSave(c)).liveEvents).toEqual(LE.repairLiveEvents(c.liveEvents));
    expect(LE.repairLiveEvents(c.liveEvents)).toEqual(c.liveEvents);
    expect(LE.repairLiveEvents(null)).toBeUndefined();
    expect(LE.repairLiveEvents('x')).toBeUndefined();
    const bad = LE.repairLiveEvents({ bp: -5, redTape: 900, mult: 3, jobs: [{ kind: 'nope' }, { kind: 'repel', day: 1, target: 3, base: 0 }], claimed: 99, instance: '<script>' })!;
    expect(bad).toMatchObject({ bp: 0, redTape: 60, mult: 1, claimed: 30, instance: '' });
    expect(bad.jobs).toEqual([{ kind: 'repel', day: 1, target: 3, base: 0 }]);
  });
});
