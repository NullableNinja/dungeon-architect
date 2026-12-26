// VQ29-01 (docs/audits/2026-12-26-v029-final-qa.md): a star-book page for a dungeon the company never reached survived
// save repair, and its chests paid souls at that depth (+3.7e98 at D1000, Infinity at D5000; the next load then reset
// souls to 0). Repair now keeps only pages up to the deepest dungeon the company has reached (its dungeons, or its best
// clear across runs plus one, since the book is kept through an Investor Buyout), claims refuse a page past that, and a
// chest's souls stay finite.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { STAR_IDS, chestSoulsAt, chestsReady, claimStarChest, starParties } from '../src/v04/engine/stars';
import { investorBuyout } from '../src/v04/engine/buyout';

const raw = (f: string) => readFileSync(`tests/fixtures/saves/${f}`, 'utf8') as string;
const forged = (f: string, edit: (j: Record<string, any>) => void): CompanyState => { const j = JSON.parse(raw(f)); edit(j.company); return decodeSave(JSON.stringify(j)); };
const fullBook = (n: number) => ({ p: Object.fromEntries(Array.from({ length: starParties(n) }, (_, k) => [String(k + 1), [...STAR_IDS]])) });

describe('VQ29-01: star pages past the deepest dungeon reached are dropped; chest souls stay finite', () => {
  it('a page for D1000 or D5000 on the 20 h save is dropped on load; a page for a dungeon it has is kept', () => {
    const c0 = decodeSave(raw('20h.json'));
    const deepest = Math.max(...c0.dungeons.map(d => d.n));
    for (const n of [1000, 5000]) {
      const c = forged('20h.json', j => { j.raid = null; j.lastOutcome = null; j.stars = { d: { [String(n)]: fullBook(n), [String(deepest)]: fullBook(deepest) } }; });
      expect(c.stars?.d[String(n)], `D${n}`).toBeUndefined();
      expect(c.stars?.d[String(deepest)], `D${deepest}`).toBeTruthy();
      expect(chestsReady(c, n)).toBe(0);
    }
  });
  it('claims refuse a page past the deepest dungeon reached, even when it is put in place without a load', () => {
    const c0 = decodeSave(raw('20h.json'));
    const c = { ...c0, raid: null, stars: { d: { '5000': fullBook(5000) } } } as CompanyState;
    expect(() => claimStarChest(c, 5000)).toThrow();
  });
  it('the book survives an Investor Buyout (pages for dungeons the new run has not reopened are kept)', () => {
    const c0 = decodeSave(raw('20h.json'));
    const deepest = Math.max(...c0.dungeons.filter(d => d.cleared).map(d => d.n));
    const withBook = { ...c0, raid: null, audit: null, stars: { d: { [String(deepest)]: fullBook(deepest) } } } as CompanyState;
    const sold = investorBuyout(withBook, 0);
    expect(sold.dungeons.length).toBe(1);
    const back = decodeSave(encodeSave(sold));
    expect(back.stars?.d[String(deepest)]).toBeTruthy();
  });
  it('a chest\'s souls are finite at any depth', () => {
    for (const n of [1000, 5000, 100_000]) for (const k of [0, 1, 2]) expect(Number.isFinite(chestSoulsAt(n, k)), `D${n} chest ${k}`).toBe(true);
  });
});
