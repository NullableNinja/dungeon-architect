import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import {
  SEASON_PASS, claimSeasonRewards, meritFor, paceTier, recordEventSteps, repairSeasons, seasonPassView, seasonTiers, settleSeason, tiersReached, trackGems,
} from '../src/v04/engine/store/seasonPass';
import { guardStore, repairStore } from '../src/v04/engine/store/state';

const S = 's1-onboarding';
const base = (): CompanyState => ({ ...newCompany('e5-season'), gems: 0 });
/** Play `weeks` weeks claiming `perWeek` steps each. */
function play(c: CompanyState, weeks: number, perWeek: number) {
  for (let w = 1; w <= weeks; w++) c = recordEventSteps(c, S, w, perWeek);
  return c;
}

describe('E5 season pass: doc 73 §11 shape', () => {
  it('30 tiers at 100 Merit, 40 Merit a step, pace 6 tiers a week, double below it', () => {
    expect(SEASON_PASS).toMatchObject({ tiers: 30, meritPerTier: 100, meritPerStep: 40, paceTiersPerWeek: 6, catchUpMult: 2 });
    expect(seasonTiers(S)).toHaveLength(30);
    expect(paceTier(1)).toBe(6);
    expect(paceTier(9)).toBe(30);
    expect(meritFor(0, 1, 1)).toBe(80); // behind: doubled
    expect(meritFor(600, 1, 1)).toBe(40); // on pace: plain
  });
  it('Payroll pays ~100 gems, Executive ~600 gems, and the Executive Track pays no gold', () => {
    expect(trackGems(S, 'payroll')).toBe(100);
    expect(trackGems(S, 'executive')).toBe(600);
    const kinds = seasonTiers(S).flatMap(t => [t.payroll?.kind, t.executive.kind]).filter(Boolean);
    expect(kinds.every(k => ['gems', 'expedite', 'cosmetic', 'layoutSlot'].includes(k!))).toBe(true);
    expect(seasonTiers(S).filter(t => t.executive.kind === 'expedite')).toHaveLength(0);
    expect(seasonTiers(S).filter(t => t.payroll?.kind === 'expedite').map(t => t.payroll)).toEqual([{ kind: 'expedite', minutes: 30 }, { kind: 'expedite', minutes: 30 }]);
    expect(seasonTiers(S).filter(t => t.executive.kind === 'cosmetic')).toHaveLength(5);
  });
  it('pacing: daily finishes by week 3, 15 steps a week by week 5, weekend-only by week 6', () => {
    const week = (perWeek: number) => { let c = base(); for (let w = 1; w <= 7; w++) { c = recordEventSteps(c, S, w, perWeek); if (tiersReached(c.store!.seasons![S]!.merit) >= 30) return w; } return 99; };
    expect(week(30)).toBeLessThanOrEqual(3);
    expect(week(15)).toBeLessThanOrEqual(5);
    expect(week(8)).toBeLessThanOrEqual(6);
  });
});

describe('E5 season pass: claims', () => {
  it('free players claim Payroll only; the Executive Track needs the entitlement', () => {
    let c = play(base(), 2, 30);
    const view = seasonPassView(c, S, 2);
    expect(view.tier).toBeGreaterThanOrEqual(12);
    expect(view.claimable.executive).toEqual([]);
    c = claimSeasonRewards(c, S);
    expect(c.gems).toBe(20 * Math.floor(Math.min(view.tier, 25) / 5));
    expect(seasonPassView(c, S, 2).claimable.payroll).toEqual([]);
    expect(claimSeasonRewards(c, S)).toEqual(c); // idempotent
  });
  it('buying late unlocks every paid reward already reached', () => {
    let c = play(base(), 7, 30);
    c = claimSeasonRewards(c, S);
    const free = c.gems;
    c = { ...c, store: { ...c.store!, seasons: { [S]: { ...c.store!.seasons![S]!, executive: true } } } };
    expect(seasonPassView(c, S, 7).claimable.executive).toHaveLength(30);
    c = claimSeasonRewards(c, S);
    expect(c.gems - free).toBe(600);
    expect(c.store!.seasons![S]!.owned).toHaveLength(6);
    expect(c.store!.seasons![S]!.layoutSlots).toBe(1);
    expect(c.gold).toBe(base().gold); // never gold
  });
  it('season end settles unclaimed rewards by itself, then takes no more Merit', () => {
    let c = play(base(), 3, 15);
    c = settleSeason(c, S);
    expect(c.gems).toBeGreaterThan(0);
    expect(c.store!.seasons![S]!.settled).toBe(true);
    expect(recordEventSteps(c, S, 4, 30)).toBe(c);
    expect(settleSeason(c, S)).toBe(c);
  });
  it('bad input earns nothing; steps cap at a week’s track', () => {
    const c = base();
    expect(recordEventSteps(c, S, 1, Number.NaN)).toBe(c);
    expect(recordEventSteps(c, S, 1, -4)).toBe(c);
    expect(recordEventSteps(c, S, 9, 999).store!.seasons![S]!.merit).toBe(meritFor(0, 9, 30));
  });
});

describe('E5 season pass: save slice', () => {
  it('round-trips through repair and keeps the slice through the migration', () => {
    const c = play(base(), 2, 20);
    expect(repairStore(JSON.parse(JSON.stringify(c.store)))).toEqual(c.store);
    const m = guardStore(c, true);
    expect(m.store!.seasons).toEqual(c.store!.seasons);
    expect(m.store!.migration).toBeDefined();
  });
  it('drops malformed seasons', () => {
    expect(repairSeasons(null)).toBeUndefined();
    expect(repairSeasons({ a: 'x', b: [] })).toBeUndefined();
    expect(repairSeasons({ a: { merit: -5, claimed: { payroll: 99 }, owned: ['x', 'x', 3], executive: 'yes' } })).toEqual({ a: { merit: 0, claimed: { payroll: 30, executive: 0 }, owned: ['x'] } });
  });
});
