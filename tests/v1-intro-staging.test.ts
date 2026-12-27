// v1.0 E6 (docs/74 §6): the Dungeon 1 staging rules are intro-gated pure functions; every other company is unchanged.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { startRaid } from '../src/v04/engine/raid';
import { layoutOf } from '../src/v04/engine/dungeon';
import {
  INTRO_D1, INTRO_PARTY, WIRING, introSoft, introDefersSupervisor, introForkChoice, introGates, introLoss, introRaidStart, introStaged, introTileKind, introWinGold, skipIntro,
} from '../src/v04/engine/intro';

const withD1 = (c: CompanyState, patch: object): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, ...patch } : d)) });

// The walkthrough on its own: the three acts (live since v0.36.1) are pinned off here; tests/v1-acts*.ts cover the two together
// (the Tavern then waits for Act 2, and the premise carries Act 1's cards).
beforeEach(() => { setFeature('acts', false); });
afterEach(() => { setFeature('acts', null); });

describe('staging off: no change for anyone', () => {
  beforeEach(() => { setFeature('intro', false); });
  afterEach(() => { setFeature('intro', null); });
  it('with the switch off, a new player company is not staged', () => {
    const c = startRaid(newPlayerCompany('stage-off'), 1);
    expect(introStaged(c, 1)).toBe(false);
    expect(introGates(c, 1)).toBeNull();
    expect(introRaidStart(c, 1, false)).toEqual({});
    expect(introTileKind(c, 1, 1, 'vault')).toBe('vault');
    expect(introLoss(c, 1)).toBeNull();
    expect(introWinGold(c, 1, 1, false)).toBeNull();
    expect(introDefersSupervisor(c, 1, false)).toBe(false);
    expect(introForkChoice(c, 1, [3, 9], layoutOf(c.dungeons[0]!))).toBeNull();
    expect(introSoft(c, 1, 2, false)).toBeNull();
  });
});

describe('staging on', () => {
  beforeEach(() => { setFeature('intro', true); });
  afterEach(() => { setFeature('intro', null); });

  it('applies only to Dungeon 1 of a walkthrough company, before the clear, outside replays', () => {
    const c = newPlayerCompany('stage-on');
    expect(introStaged(c, 1, false)).toBe(true);
    expect(introStaged(c, 2, false)).toBe(false);
    expect(introStaged(c, 1, true)).toBe(false);
    expect(introStaged(withD1(c, { cleared: true }), 1, false)).toBe(false);
    expect(introStaged(skipIntro(c), 1, false)).toBe(false);
    expect(introStaged(newCompany('plain', 0, { firstSession: true }), 1, false)).toBe(false);
  });

  it('one alarm at turn 12 to the boss room only', () => {
    const c = newPlayerCompany('stage-gates');
    expect(introGates(c, 1, false)).toEqual([12, 12, 12]);
    expect(introRaidStart(c, 1, false)).toEqual({ gatesDone: 2 });
  });

  it('D2 tiles are corridors in D1; the card shrine waits for raid 3', () => {
    const c = startRaid(newPlayerCompany('stage-tiles'), 1);
    for (const k of INTRO_D1.corridorKinds) expect(introTileKind(c, 1, 1, k)).toBe('corridor');
    expect(introTileKind(c, 1, 2, 'card_shrine')).toBe('corridor');
    expect(introTileKind(c, 1, 3, 'card_shrine')).toBe('card_shrine');
    expect(introTileKind(c, 1, 1, 'trap')).toBe('trap');
    expect(introTileKind(c, 1, 1, 'minion_room')).toBe('minion_room');
  });

  it('forks pick the outer corridor by themselves until raid 4', () => {
    const c = startRaid(newPlayerCompany('stage-fork'), 1);
    const layout = layoutOf(c.dungeons[0]!);
    const branch = layout.branches[0]?.nodes[0];
    const options = branch === undefined ? [5, 6] : [branch, 1];
    const pick = introForkChoice(c, 1, options, layout);
    expect(pick).not.toBeNull();
    if (branch !== undefined) expect(pick).toBe(1);
    expect(introForkChoice(c, 4, options, layout)).toBeNull();
  });

  it('a loss steals nothing and pays 50; wins pay the takings table, the clearing raid adds the bonus', () => {
    const c = startRaid(newPlayerCompany('stage-pay'), 1);
    expect(introLoss(c, 1)).toEqual({ steal: false, gold: 50 });
    expect(introWinGold(c, 1, 1, false)).toBe(280);
    expect(introWinGold(c, 1, 3, false)).toBe(350);
    expect(introWinGold(c, 1, 5, true)).toBe(1600);
    expect(introWinGold(c, 1, 7, false)).toBe(600); // a raid past the table pays its last row
  });

  it('the Acting supervisor waits for the clear', () => {
    const c = startRaid(newPlayerCompany('stage-sup'), 1);
    expect(introDefersSupervisor(c, 1, false)).toBe(true);
    expect(introDefersSupervisor(c, 1, true)).toBe(false);
  });

  it('the D1 party table: raid 1 keeps the teaching win, raids 2–5 softened, retries eased', () => {
    const c = newPlayerCompany('stage-party');
    expect(introSoft(c, 1, 1, false)).toEqual({ dungeon: 1, raid: 1, hpPct: 40, atkPct: 50 });
    for (const n of [2, 3, 4, 5]) expect(introSoft(c, 1, n, false)!.hpPct).toBeLessThan(100);
    const lostOnce = withD1(c, { slotLosses: 1 });
    expect(introSoft(lostOnce, 1, 5, false)!.hpPct).toBe(Math.max(INTRO_PARTY.mercyFloor, 35 - INTRO_PARTY.mercyPct));
    const lostMany = withD1(c, { slotLosses: 9 });
    expect(introSoft(lostMany, 1, 3, false)!.hpPct).toBe(INTRO_PARTY.mercyFloor);
    expect(introSoft(c, 1, 2, true)).toBeNull();
    expect(introSoft(c, 2, 1, false)).toBeNull();
  });

  it('the wiring list names every staging function', () => {
    const text = WIRING.join('\n');
    for (const fn of ['introSoft', 'introRaidStart', 'introGates', 'introForkChoice', 'introTileKind', 'introLoss', 'introWinGold', 'introDefersSupervisor']) expect(text).toContain(fn);
  });
});
