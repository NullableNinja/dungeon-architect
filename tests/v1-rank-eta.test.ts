// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { setCaps } from '../src/v04/engine/caps';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { MAX_RANK } from '../src/v04/engine/data';
import { RAID } from '../src/v04/engine/data05';
import { LONG_CLIMB_MINUTES, etaText, promotionEta, rankGoalLine, trainToPromotion } from '../src/v04/engine/promotion';
import { decodeSave } from '../src/v04/engine/save';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { simulatePacing } from '../src/v04/engine/simulate';
import { V2_ACTIVE } from './econGate';

/** v1 E8 (lead, for Q2's rank guard): the rank card's goal line names the next rank with a time estimate. */
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'));
const atDungeon = (c: CompanyState, n: number): CompanyState => ({ ...c, milestones: { ...c.milestones, cleared: n - 1 } });
afterEach(() => setCaps(null));

describe('etaText', () => {
  it('reads as a person would say it', () => {
    expect([0, 0.4, 3.2, 12, 38, 57, 61, 150, 599, 1778, Infinity].map(etaText)).toEqual([
      'under a minute', 'under a minute', 'about 3 min', 'about 10 min', 'about 40 min', 'about 55 min', 'about 1 h', 'about 2.5 h', 'about 10 h', 'about 30 h', 'a long while']);
  });
});

describe('promotionEta and rankGoalLine', () => {
  it('a fresh company: rank 2 after the training gold and the first review raid', () => {
    const c = newCompany('eta-fresh');
    const e = promotionEta(c)!;
    expect(e.rank).toBe(2);
    expect(e.gold).toBe(Math.max(0, trainToPromotion(c, true).cost - c.gold));
    expect(e.raids).toBeGreaterThanOrEqual(1);
    expect(e.minutes).toBeGreaterThanOrEqual(e.raids * RAID.raidMinutesTarget);
    expect(rankGoalLine(c)).toMatch(/^Rank 2: about \d+ (min|h) of training and review raids$/);
  });
  it('ready now: the line says so', () => {
    const base = newCompany('eta-ready');
    const c = { ...base, gold: 1e12, counters: { ...base.counters, raidsWon: 10_000 } };
    expect(promotionEta(c)!.minutes).toBe(0);
    expect(rankGoalLine(c)).toBe('Rank 2 is ready: file for promotion');
  });
  it('with the caps on, a capped rank shows the dungeon reason instead of an estimate', () => {
    setCaps(true);
    const c = { ...load('1h') }; // rank 2 at D2: rank 3 opens at D3
    expect(promotionEta(c)).toBeNull();
    expect(rankGoalLine(c)).toBe('Rank 3 opens at Dungeon 3');
    expect(rankGoalLine(atDungeon(c, 3))).toMatch(/^Rank 3: about /);
  });
  // Today's economy: the 20 h golden save is an old-economy save; forcing v2 onto it reads v2 income against its old
  // gold (Q2, ship config), which is not a state a player can reach. The v2 twin below builds a real v2 company.
  it.skipIf(V2_ACTIVE)('past 4 h the line stops quoting a figure and points at the next dungeon (lead: the 20 h save read "about 29 h")', () => {
    const c = load('20h'); // rank 7, old economy, frontier D13
    expect(promotionEta(c)!.minutes).toBeGreaterThan(LONG_CLIMB_MINUTES);
    expect(rankGoalLine(c)).toBe('Rank 8: a long climb. Clear Dungeon 13 first');
  });
  it('the top of the ladder has no goal line', () => {
    const c = { ...newCompany('eta-top'), rank: MAX_RANK };
    expect(promotionEta(c)).toBeNull();
    expect(rankGoalLine(c)).toBeNull();
  });
  it.each(['fresh', '0.5h', '1h', '3h', '8h', '20h', 'v022-40h'])('%s: a finite estimate built from the engine’s own training prices', f => {
    const c = load(f), e = promotionEta(c);
    if (!e) return; // top of the ladder
    expect(Number.isFinite(e.minutes)).toBe(true);
    expect(e.goldPerHour).toBeGreaterThan(0);
    expect(rankGoalLine(c)).toMatch(new RegExp(`^Rank ${c.rank + 1}`));
  });
  // v2 twin (lead's econGate rule): a company built under economy v2 from fresh.
  it('economy v2: a company built under v2 gets a finite estimate; short ones quote a figure, long ones point at the next dungeon', () => {
    const was = ECON_V2.enabled;
    ECON_V2.enabled = true;
    try {
      for (const h of [1, 2]) {
        const c = simulatePacing('eta-v2', h).company, e = promotionEta(c);
        if (!e) continue; // capped or at the top
        expect(Number.isFinite(e.minutes)).toBe(true);
        expect(e.minutes).toBeGreaterThanOrEqual(0);
        const line = rankGoalLine(c)!;
        if (e.minutes <= 0) expect(line).toMatch(/is ready/);
        else if (e.minutes <= LONG_CLIMB_MINUTES) expect(line).toMatch(new RegExp(`^Rank ${e.rank}: about \\d+(\\.5)? (min|h) of `));
        else expect(line).toMatch(new RegExp(`^Rank ${e.rank}: a long climb`));
      }
    } finally { if (V2_ACTIVE) ECON_V2.enabled = was; else resetEconV2Override(); }
  }, 300_000);
});
