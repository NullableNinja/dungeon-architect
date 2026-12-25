import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { applicants, beginVisit, clockOut, deptAt, fileReport, type Agent, type SiteVisitDept, } from '../src/v04/engine/siteVisit';
import { recruitHero, rosterOf, trainingPoints } from '../src/v04/engine/siteVisitAgents';
import { APPEARANCES, pickAppearance } from '../src/v04/engine/appearances';
import type { ClassId } from '../src/v04/engine/types';

/**
 * v0.22 QA, Vera's half (docs/audits/2026-12-25-v022-qa-vera.md). This file: VQ-02.
 * - VQ-02 (High, change 20261225-claude-qa-vera-002): the same "second copy" applicant could be recruited every visit
 *   for another Training point, so every Training Record was free within minutes.
 */
const NOW = Date.UTC(2026, 11, 25, 12);
function at(seed: string, extra: Partial<SiteVisitDept> = {}): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, NOW)!, ...extra } };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });

describe('VQ-02: a second copy pays its Training point once', () => {
  /** 30 visits that recruit every applicant and clock straight out (no pay, no voucher): the fastest loop there is. */
  const farm = (c0: CompanyState) => {
    let c = c0, dupes = 0, refused = 0;
    for (let visit = 0; visit < 30; visit++) {
      for (const a of applicants(c, NOW)) {
        try { const r = recruitHero(c, a, NOW); c = r.company; if (r.duplicate) dupes++; } catch { refused++; }
      }
      c = fileReport(clockOut(beginVisit(c, agent('rogue', 'walkin-x'), NOW)), NOW);
    }
    const roster = rosterOf(c.siteVisits);
    return { c, dupes, refused, points: roster.reduce((t, a) => t + trainingPoints(c.siteVisits, a), 0), credited: roster.flatMap(a => a.copies ?? []) };
  };
  it('walk-ins (no Case Files card) pay no Training point', () => {
    // Before the fix: 71 points from 87 recruits in 30 instant visits; one agent filed all five records at Seniority 0.
    const r = farm(at('v22-train'));
    expect(r.dupes).toBe(0);
    expect(r.points).toBe(0);
  });
  it('each Case Files card pays once, and the same applicant is refused after that', () => {
    const album = Object.fromEntries((['knight', 'mage', 'cleric'] as const).flatMap(cls => APPEARANCES[cls].map(card => [card, 1])));
    const c0 = { ...at('v22-train-album'), album };
    const r = farm(c0);
    expect(r.dupes).toBeGreaterThan(0);
    expect(new Set(r.credited).size).toBe(r.credited.length);
    expect(r.credited.every(card => album[card] === 1)).toBe(true);
    expect(r.points).toBe(r.dupes);
    // Never more than the distinct Case Files cards on file.
    expect(r.points).toBeLessThanOrEqual(Object.keys(album).length);
    // The credited copies survive a reload: a copy already paid is refused on the reloaded company.
    const back = decodeSave(encodeSave(r.c));
    const held = rosterOf(back.siteVisits).find(a => a.copies?.length)!;
    const card = held.copies![0]!;
    expect(() => recruitHero(back, { card, cls: held.cls, name: 'Copy', look: card }, NOW)).toThrow(/already filed/i);
  });
});
