// S5, building levels (docs/92; the lead via E9): the engine enforces the Tavern's gate on the rival ladder, so GO, Auto and
// old saves can't step past it. beginVisit (both entry points), setFarm and farmPay. Identity while `buildingLevels` is off.
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newCompany } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { LADDER } from '../src/v04/engine/rivalLadder';
import { LADDER_PER_CLASS, classOfLevel, ladderGateLine, ladderOpenClasses } from '../src/v04/engine/ladderGate';
import { beginVisit, type Agent } from '../src/v04/engine/siteVisit';
import { farmPay, setFarm } from '../src/v04/engine/rivalLadderFarm';
import type { ClassId } from '../src/v04/engine/types';

const was = { b: featureOn('buildingLevels'), l: featureOn('rivalLadder') };
afterEach(() => { setFeature('buildingLevels', was.b); setFeature('rivalLadder', was.l); });
function at(seed: string, tavern: number, best = 200): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  return { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'], buildings: { tavern: { level: tavern } }, rivalLadder: { best, current: 1 } } as CompanyState;
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });

describe('the engine gates the ladder by the Tavern level', () => {
  it('levels per classification match the ladder engine', () => {
    expect(LADDER_PER_CLASS).toBe(LADDER.perClass);
    expect([1, 100, 101, 200, 201, 1000].map(classOfLevel)).toEqual([0, 0, 1, 1, 2, 9]);
  });
  it('switch off: identity: every level runs, every cleared level farms', () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', false);
    const c = at('gate-off', 1);
    expect(ladderGateLine(c, 999)).toBeNull();
    expect(beginVisit(c, agent('knight'), 0, { ladder: 201 }).siteVisit?.ladder).toBe(201);
    expect(setFarm(c, 200, 0).rivalLadder?.farm?.level).toBe(200);
  });
  it('switch on, Tavern Lv 2 (classes 1–2 open): level 200 runs, 201 throws "Opens at Tavern Lv 3"', () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', true);
    const c = at('gate-on', 2);
    expect(beginVisit(c, agent('knight'), 0, { ladder: 200 }).siteVisit?.ladder).toBe(200);
    expect(() => beginVisit(c, agent('knight'), 0, { ladder: 201 })).toThrow('Opens at Tavern Lv 3');
    // the next level by default (current) is gated the same way
    expect(() => beginVisit({ ...c, rivalLadder: { best: 200, current: 250 } } as CompanyState, agent('mage'), 0)).toThrow('Opens at Tavern Lv 3');
    // Tavern Lv 3 opens it
    expect(beginVisit(at('gate-on3', 3), agent('knight'), 0, { ladder: 201 }).siteVisit?.ladder).toBe(201);
  });
  it('Farm: a farm past the gate (a stale save) earns nothing (no throw)', () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', true);
    const c = at('farm-gate', 2);
    expect(setFarm(c, 150, 0).rivalLadder?.farm?.level).toBe(150);
    expect(() => setFarm(c, 250, 0)).toThrow(); // past best (and past the gate)
    const stale = { ...c, rivalLadder: { best: 200, current: 1, farm: { level: 250, since: 0 } } } as CompanyState;
    expect(farmPay(stale, 8 * 3_600_000)).toEqual({ hours: 0, trips: 0, gold: 0, intel: 0 });
  });
  it('the lead\'s ruling: earned progress is never locked (best in class 4 at Tavern Lv 1 → classes 1–4 open, 5+ gated)', () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', true);
    const c = at('earned', 1, 350);
    expect(ladderOpenClasses(c)).toBe(4);
    expect(beginVisit(c, agent('knight'), 0, { ladder: 400 }).siteVisit?.ladder).toBe(400);
    expect(() => beginVisit(c, agent('knight'), 0, { ladder: 401 })).toThrow('Opens at Tavern Lv 3');
    const farming = setFarm(c, 350, 0);
    expect(farming.rivalLadder?.farm?.level).toBe(350);
    const pay = farmPay(farming, 8 * 3_600_000); // a farm on an earned level pays (trips and Intel; gold is capped by the away pay)
    expect(pay.trips).toBeGreaterThan(0); expect(pay.intel).toBeGreaterThan(0);
    expect(ladderOpenClasses(at('none', 1, 0))).toBe(0);
    // a best on a class's last level opens that class, not the next
    expect(ladderOpenClasses(at('edge', 1, 400))).toBe(4);
    expect(ladderGateLine(at('edge', 1, 400), 401)).toMatch(/^Opens at Tavern Lv /);
    // the Tavern still opens more than reached; off is 10
    expect(ladderOpenClasses(at('tav', 4, 50))).toBe(8);
    setFeature('buildingLevels', false);
    expect(ladderOpenClasses(at('off', 1, 0))).toBe(10);
  });
});
