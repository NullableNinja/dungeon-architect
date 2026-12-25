import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { applicants, beginVisit, chooseEvent, clockOut, deptAt, fileReport, shredOffer, type Agent, type SiteVisitDept, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { offerPool } from '../src/v04/engine/siteVisitCore';
import { pickAppearance } from '../src/v04/engine/appearances';
import type { ClassId } from '../src/v04/engine/types';

/**
 * v0.22 QA, Vera's half (docs/audits/2026-12-25-v022-qa-vera.md). This file: VQ-01.
 * - VQ-01 (High, change 20261225-claude-qa-vera-001): an Exclusivity Deal with every active slot maxed dealt an empty
 *   hand; the visit could not leave the pick stage, so Competitor Analysis was locked for good (and after a reload).
 */
const NOW = Date.UTC(2026, 11, 25, 12);
function at(seed: string, extra: Partial<SiteVisitDept> = {}): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, NOW)!, ...extra } };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const put = (c: CompanyState, patch: Partial<SiteVisitState>): CompanyState => ({ ...c, siteVisit: { ...c.siteVisit!, ...patch } });
const MAXED = { throwing_stars: 5, fireball: 5, chain_lightning: 5, ice_shard: 5 };

describe('VQ-01: an empty hand never locks a Site Visit', () => {
  const locked = () => {
    const c = beginVisit(at('v22-soft'), agent('knight'), NOW);
    // Four actives at Lv 5 fill every active slot; a level pick is owed and today's Mystery is M22 (the Exclusivity Deal).
    return chooseEvent(put(c, { owned: { ...c.siteVisit!.owned, ...MAXED }, stage: 'event', event: { id: 'M22' }, picks: ['level'], day: 12 }), 2);
  };
  it('the pact with nothing left to offer lets the picks lapse and the day ends', () => {
    const c = locked();
    const v = c.siteVisit!;
    expect(offerPool(v)).toEqual([]);
    expect(v.stage).toBe('dusk');
    expect(v.picks).toEqual([]);
    expect(v.offer).toBeUndefined();
    // The day still pays, and the visit can be clocked out and filed, then a new one started.
    const filed = fileReport(clockOut(c), NOW);
    expect(filed.siteVisit).toBeFalsy();
  });
  it('a saved visit stuck at an empty hand repairs to the end of the day', () => {
    const c = locked();
    const stuck = put(c, { stage: 'pick', picks: ['level'], offer: [] });
    const back = decodeSave(encodeSave(stuck)).siteVisit!;
    expect(back.stage).not.toBe('pick');
    expect(() => clockOut({ ...stuck, siteVisit: back })).not.toThrow();
  });
  it('a Shred that empties the hand ends the pick instead of dealing nothing', () => {
    const c0 = beginVisit(at('v22-shred-empty'), agent('knight'), NOW);
    const c = put(c0, { owned: { ...c0.siteVisit!.owned, ...MAXED }, stage: 'pick', picks: ['level'], offer: ['x'], shreds: 1, day: 12,
      buffs: [{ k: 'noPassives', v: 1, until: 20 }] });
    // Nothing is in the pool, so the hand on the table is a stray card: shredding it must not leave an empty hand.
    const after = shredOffer({ ...c, siteVisit: { ...c.siteVisit!, offer: ['x'] } }, 0).siteVisit!;
    expect(after.stage === 'pick' ? after.offer!.length : 1).toBeGreaterThan(0);
  });
});
