// v0.8 WP-03 (the first session hooks) and WP-04 (the coach and explainers get out of the way).
import { synergyIncomeMult } from '../src/v04/engine/franchise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { FIRST_SESSION, afterFirstSessionRaid, firstRoomTile, isInterim, stampInterim } from '../src/v04/engine/firstSession';
import { newPlayerCompany, rehearseFirstRaid } from '../src/v04/engine/newPlayer';
import { claimIncome, gatesFor, hireManager, levelUpManager, pendingIncome, stationedIn, totalLevels } from '../src/v04/engine/dungeon';
import { alarmGates, incomePerHour, managerCost, soulsPerHour } from '../src/v04/engine/data05';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { addXp } from '../src/v04/engine/actions';
import { Coach, coachLine } from '../src/v04/ui/help/Coach';
import { Explainer } from '../src/v04/ui/help/Help';
import { CalmContext } from '../src/v04/ui/help/calm';
import { FORKS_AUTO, EXPLAINERS, COACH_IDS } from '../src/v04/ui/help/handbook';
import { coachMarks, coachMoment, coachStep, explainerDue, markAllSeen, markSeen, orientationOfferDue } from '../src/v04/ui/help/seen';
import { V2_ACTIVE } from './econGate';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
// v0.36.1 (DEMO-1, the lead's flip): this file tests the v0.8 orientation, the path with the walkthrough off. With `intro`
// live a new company starts in the Dungeon 1 walkthrough instead (tests/v1-intro-*.test.ts), so pin it off here.
import { afterAll as afterAllIntro, beforeAll as pinIntroOff } from 'vitest';
import { setFeature as setIntro } from '../src/v04/engine/features';
pinIntroOff(() => setIntro('intro', false));
afterAllIntro(() => setIntro('intro', null));

const noop = () => {};
const MIN = 60_000;
const SEEDS = Array.from({ length: 12 }, (_, i) => `v08-first-${i}`);
const d1 = (c: CompanyState) => c.dungeons.find(d => d.n === 1)!;
/** A new player's company with its first raid won and the Interim Supervisor clocked in at `t`. */
function afterFirstWin(seed = 'v08-win', t = 1_000_000): CompanyState {
  const c = startRaid(newPlayerCompany(seed), 1);
  return stampInterim(finishRaid(c, true), t);
}

// v0.36.1: the Dungeon 1 walkthrough is live and replaces this first session (its staged raids, the supervisor at b9,
// one guide voice: tests/v1-intro-*). This file guards the walkthrough-off path, so the switch is pinned off here.
beforeEach(() => { setFeature('intro', false); });
afterEach(() => { setFeature('intro', null); });

describe('WP-03: a new company’s first raid', () => {
  it('stages dungeon 1: Spikes on tiles 2–5, the Grunt in the room nearest START, Slime and Shaman at the Heart', () => {
    for (const seed of SEEDS) {
      const c = newPlayerCompany(seed), d = d1(c);
      expect(d.firstSession).toBe(true);
      const spikes = d.tiles.findIndex((t, i) => i >= 2 && i <= 5 && t.kind === 'trap' && t.trap === 'spikes');
      expect(spikes, seed).toBeGreaterThanOrEqual(2);
      const grunt = c.monsters.find(m => m.type === 'goblin_grunt')!;
      const room = firstRoomTile(d)!;
      expect(d.rooms[String(room)]).toEqual([grunt.uid]);
      expect(d.bosses.final.map(uid => c.monsters.find(m => m.uid === uid)!.type).sort()).toEqual(['goblin_shaman', 'slime_intern']);
      expect(gatesFor(d)).toEqual([4, 8, 12]);
      // The board keeps the template's tile counts.
      const count = (dd: typeof d, kind: string) => dd.tiles.filter(t => t.kind === kind).length;
      const plain = newCompany(c.seed).dungeons[0]!;
      for (const kind of ['trap', 'minion_room', 'campfire', 'vault', 'corridor']) expect(count(d, kind), kind).toBe(count(plain, kind));
    }
  });
  it('ends in 12 or fewer rolls, is won, and shows a room fight and a trap hit, whichever way the player herds', () => {
    const runs = SEEDS.flatMap(seed => (['outer', 'landing'] as const).map(p => rehearseFirstRaid(newPlayerCompany(seed), p)));
    for (const run of runs) {
      expect(run.rolls).toBeLessThanOrEqual(12);
      expect(run.won).toBe(true);
      expect(run.roomFights).toBeGreaterThan(0);
      expect(run.trapHits).toBeGreaterThan(0);
    }
  });
  it('is deterministic for a seed', () => {
    expect(encodeSave(newPlayerCompany('same'))).toBe(encodeSave(newPlayerCompany('same')));
  });
  it('leaves companies made without the option (tests, simulator, existing saves) exactly as before', () => {
    const c = newCompany('plain'), d = d1(c);
    expect(d.firstSession).toBeUndefined();
    expect(gatesFor(d)).toEqual(alarmGates(1));
    expect(d.bosses.final).toHaveLength(3);
    expect(Object.values(d.rooms).flat()).toEqual([]);
    const old = decodeSave(encodeSave(c));
    expect(d1(old).firstSession).toBeUndefined();
    expect(d1(old).manager).toBeNull();
  });
  it('only the first raid is short: a loss returns dungeon 1 to the normal alarm, and a later win still hires the interim', () => {
    const lost = finishRaid(startRaid(newPlayerCompany('lose'), 1), false);
    expect(gatesFor(d1(lost))).toEqual(alarmGates(1));
    expect(d1(lost).manager).toBeNull();
    const won = finishRaid(startRaid({ ...lost, lastOutcome: null }, 1), true);
    expect(isInterim(d1(won))).toBe(true);
    expect(d1(won).firstSession).toBeUndefined();
  });
});

describe('WP-03: the Interim Supervisor', () => {
  it('appears after the first raid won, and earns nothing until the app clocks it in', () => {
    const won = finishRaid(startRaid(newPlayerCompany('interim'), 1), true);
    expect(isInterim(d1(won))).toBe(true);
    expect(pendingIncome(won, d1(won), 10 * 3_600_000).gold).toBe(0);
    const stamped = stampInterim(won, 5_000);
    expect(d1(stamped).lastClaim).toBe(5_000);
    expect(stampInterim(stamped, 9_999)).toBe(stamped);
  });
  it.skipIf(V2_ACTIVE)('earns 25% of a supervisor’s gold and souls, no gems, gear or XP; a 10-minute absence pays gold', () => {
    const won = afterFirstWin(), d = d1(won);
    const t0 = d.lastClaim;
    const c = { ...won, lastActive: t0 + 60 * MIN }; // v1.0 readiness #1: a present player (away, pay tapers after 30 minutes)
    const ten = pendingIncome(c, d, t0 + 10 * MIN);
    expect(ten.gold).toBeGreaterThan(0);
    const hour = pendingIncome(c, d, t0 + 60 * MIN);
    const staff = stationedIn(d).length;
    const full = incomePerHour(1, totalLevels(d), staff, d.tiles.filter(t => t.kind === 'minion_room' || t.kind === 'trap').length, 1);
    expect(hour.gold).toBe(Math.floor(full * synergyIncomeMult(d) * FIRST_SESSION.interimPct / 100)); // v0.9: synergies pay on every board
    expect(hour.souls).toBe(Math.floor(soulsPerHour(1, 1) * 0.25));
    expect(hour.gemDust).toBe(0);
    expect(hour.items).toBe(0);
    expect(hour.xp).toBe(0);
    const banked = claimIncome(c, 1, t0 + 10 * MIN, addXp);
    expect(banked.gold).toBe(c.gold + ten.gold);
    expect(banked.gems).toBe(c.gems);
    // The normal offline cap applies.
    expect(pendingIncome(c, d, t0 + 100 * 3_600_000).hours).toBe(8);
  });
  // Economy v2 twin (lead ruling 2026-12-26, Q2 20261226-claude-v1-q2-032): E8's away floor (awayPay.ts, Q1-025) lifts a
  // paying supervisor's gold to a share of the frontier's raid pay, so today's exact gold no longer holds under v2.
  it('under economy v2 the Interim still earns at least 25% of a supervisor\u2019s gold and exactly 25% of its souls, no gems, gear or XP', () => {
    ECON_V2.enabled = true;
    try {
      const won = afterFirstWin(), d = d1(won), t0 = d.lastClaim;
      const c = { ...won, lastActive: t0 + 60 * MIN };
      const hour = pendingIncome(c, d, t0 + 60 * MIN);
      const full = incomePerHour(1, totalLevels(d), stationedIn(d).length, d.tiles.filter(t => t.kind === 'minion_room' || t.kind === 'trap').length, 1);
      expect(hour.gold).toBeGreaterThanOrEqual(Math.floor(full * synergyIncomeMult(d) * FIRST_SESSION.interimPct / 100));
      expect(hour.souls).toBe(Math.floor(soulsPerHour(1, 1) * 0.25));
      expect([hour.gemDust, hour.items, hour.xp]).toEqual([0, 0, 0]);
      expect(claimIncome(c, 1, t0 + 10 * MIN, addXp).gold).toBe(c.gold + pendingIncome(c, d, t0 + 10 * MIN).gold);
    } finally { resetEconV2Override(); }
  });
  it('cannot be promoted; on clear, “Make it permanent” is free and gives a level-1 supervisor', () => {
    const c = afterFirstWin();
    expect(() => levelUpManager({ ...c, gold: 1e9 }, 1)).toThrow(/permanent/);
    expect(() => hireManager(c, 1, d1(c).lastClaim + MIN)).toThrow(/Clear/);
    const cleared: CompanyState = { ...c, gold: 0, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, cleared: true } : d)) };
    const t = d1(c).lastClaim + 60 * MIN;
    const owed = pendingIncome(cleared, d1(cleared), t).gold;
    const hired = hireManager(cleared, 1, t);
    expect(d1(hired).manager).toEqual({ level: 1 });
    expect(hired.gold).toBe(owed); // free: only the interim's banked pay arrives (managerCost(1) = 400 is waived)
    expect(managerCost(1)).toBe(400);
    expect(pendingIncome(hired, d1(hired), t + 60 * MIN).gemDust).toBeGreaterThan(0);
  });
  it('survives a save round trip, and malformed interim marks are repaired away', () => {
    const c = afterFirstWin();
    const back = decodeSave(encodeSave(c));
    expect(d1(back).manager).toEqual(d1(c).manager);
    const raw = JSON.parse(encodeSave(c));
    const target = raw.company ?? raw;
    const dungeon = (target.dungeons as { n: number; manager: Record<string, unknown>; firstSession?: unknown }[]).find(x => x.n === 1)!;
    dungeon.manager = { level: 1, interim: 'yes', since: -4 };
    dungeon.firstSession = 'maybe';
    const fixed = decodeSave(JSON.stringify(raw));
    expect(d1(fixed).manager).toEqual({ level: 1 });
    expect(d1(fixed).firstSession).toBeUndefined();
  });
  it('afterFirstSessionRaid ignores losses and dungeons without the mark', () => {
    const c = newPlayerCompany('x');
    expect(afterFirstSessionRaid(c, 1, false)).toBe(c);
    const plain = newCompany('y');
    expect(afterFirstSessionRaid(plain, 1, true)).toBe(plain);
  });
});

describe('WP-04: the coach is four one-line chips', () => {
  const raid = () => startRaid(newPlayerCompany('coach'), 1);
  it('has 4 steps: roll, fork, battle, report', () => {
    expect([...COACH_IDS]).toEqual(['roll', 'fork', 'battle', 'report']);
  });
  it('the roll chip is one line with a count and Skip, and no Next button', () => {
    const html = renderToStaticMarkup(<Coach company={raid()} act={noop} />);
    expect(html).toContain('data-step="roll"');
    expect(html).toContain('1/4');
    expect(html).not.toContain('>Next<');
    expect(html).not.toContain('role="dialog"');
  });
  it('a chip belongs to its moment, so it goes when the player acts', () => {
    const c = raid();
    const moment = coachMoment(c, 'roll');
    expect(moment).not.toBeNull();
    const rolled = { ...c, raid: { ...c.raid!, turn: 1 } };
    expect(coachMoment(rolled, 'roll')).not.toBe(moment);
    expect(coachMoment({ ...c, raid: { ...c.raid!, stage: 'fork' as const } }, 'roll')).toBeNull();
    // Showing the roll chip marks it; the next roll shows nothing until a fork or a fight.
    const seen = markAllSeen(c, coachMarks('roll'));
    expect(coachStep(seen)).toBeNull();
    expect(coachStep({ ...seen, raid: { ...seen.raid!, stage: 'battle' as const } })).toBe('battle');
  });
  it('the report chip ends the orientation and, after a first win, names the Interim Supervisor', () => {
    const won = afterFirstWin('coach-report');
    expect(coachStep(won)).toBe('report');
    expect(coachLine(won, 'report')).toMatch(/Interim Supervisor/);
    const done = markAllSeen(won, coachMarks('report'));
    expect(coachStep(done)).toBeNull();
    expect(orientationOfferDue({ ...done, counters: { ...done.counters, raids: 3 } })).toBe(false);
  });
});

describe('WP-04: explainers wait for calm moments', () => {
  const veteran = (patch: Partial<CompanyState> = {}): CompanyState => {
    const c = newCompany('calm');
    return { ...c, counters: { ...c.counters, raids: 3 }, seen: ['orientation'], prefs: { autoEquip: true, showAllFeatures: true }, ...patch }; // v0.8 rollout: all departments open
  };
  it('forks and cards never interrupt a raid or its statement; they queue for Home', () => {
    const v = veteran();
    const inRaid = startRaid(v, 1);
    expect(explainerDue({ ...inRaid, raid: { ...inRaid.raid!, stage: 'fork' } }, 'forks')).toBe(false);
    expect(explainerDue({ ...inRaid, raid: { ...inRaid.raid!, stage: 'pick' } }, 'cards')).toBe(false);
    expect(explainerDue({ ...v, lastOutcome: finishRaid(inRaid, true).lastOutcome }, 'forks')).toBe(false);
    expect(explainerDue(v, 'forks')).toBe(true);
    // v1.0 UX pass 2 (readiness #5): the cards card is said at the first card shrine (first use), never on Home later;
    // forks wait on Home only for a company whose coach never showed the fork chip (it is the forks card at first use).
    expect(explainerDue(v, 'cards')).toBe(false);
    expect(explainerDue({ ...v, seen: [...(v.seen ?? []), 'coach:fork'] }, 'forks')).toBe(false);
    expect(explainerDue({ ...v, counters: { ...v.counters, raids: 1 } }, 'forks')).toBe(false);
    expect(explainerDue({ ...v, counters: { ...v.counters, raids: 2 } }, 'cards')).toBe(false);
  });
  it('never shows while Auto-path or Auto-continue runs a raid', () => {
    const v = veteran({ rank: 3 });
    const show = (autopilot: string, raidOnScreen: boolean) => renderToStaticMarkup(
      <CalmContext.Provider value={{ autopilot, raidOnScreen }}><Explainer id="blacksmith" company={v} act={noop} /></CalmContext.Provider>);
    expect(show('continue', true)).toBe('');
    expect(show('path', true)).toBe('');
    expect(show('roll', true)).toContain('role="dialog"');
    expect(show('continue', false)).toContain('role="dialog"');
  });
  it('the forks explainer says Auto-path chooses when an autopilot is on', () => {
    const v = veteran();
    const html = (autopilot: string) => renderToStaticMarkup(
      <CalmContext.Provider value={{ autopilot, raidOnScreen: false }}><Explainer id="forks" company={v} act={noop} /></CalmContext.Provider>);
    expect(html('path')).toContain(FORKS_AUTO.title);
    expect(html('path')).toContain('Auto-path chooses for you');
    expect(html('off')).toContain(EXPLAINERS.forks.title);
  });
  it('no “affordable” card for something the player just bought', () => {
    const v = veteran({ rank: 3, souls: 1e9 });
    expect(explainerDue(v, 'treasury', { chestAffordable: true })).toBe(true);
    expect(explainerDue({ ...v, chestsOpened: 1 }, 'treasury', { chestAffordable: true })).toBe(false);
    expect(explainerDue(v, 'strategy_board')).toBe(true);
    expect(explainerDue({ ...v, talents: { ...v.talents, hr: 1 } }, 'strategy_board')).toBe(false);
    expect(explainerDue(markSeen(v, 'treasury'), 'treasury', { chestAffordable: true })).toBe(false);
  });
});
