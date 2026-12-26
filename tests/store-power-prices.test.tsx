// @vitest-environment jsdom
// E5, the lead's ruling after DEMO-2 (the Treasury's Executive search listed contracts at 150 / 600 gems in the
// preview): with the Store on, no gem price appears on any power item. Contracts are paid in souls, chests in gold,
// and the Store's own gem items are convenience, time or looks only.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { CHESTS, chestPrice } from '../src/v04/engine/treasury';
import { contractTerms } from '../src/v04/engine/store/gemRules';
import { frontierSoulsPerWin } from '../src/v04/engine/store/frontier';
import { GEM_ITEMS } from '../src/v04/engine/store/catalog';
import { abbreviate } from '../src/v04/engine/format';
import { HiringContractCard } from '../src/v04/ui/RosterUi';
import { walletGuide } from '../src/v04/ui/CurrencySheet';

const golden = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string);
const atFrontier = (c: CompanyState, n: number): CompanyState => ({ ...c, dungeons: Array.from({ length: n }, (_, k) => ({ ...c.dungeons[0]!, n: k + 1 })) });
const noop = (() => {}) as never;
const GEM_PRICE = /\d[\d.,]*[KMB]?\s*gems?\b/i;

afterEach(() => setFeature('store', null));

describe('E5: no gem price on a power item with the Store on', () => {
  it('the engine prices every contract in souls and every chest in gold', () => {
    setFeature('store', true);
    for (const n of [1, 5, 11, 13]) {
      const c = atFrontier(golden('20h'), n);
      for (const kind of ['legendary', 'mythic'] as const) expect(contractTerms(c, kind).currency, `D${n} ${kind}`).toBe('souls');
      for (const chest of CHESTS) { expect(chest.currency, chest.id).toBe('gold'); expect(chestPrice(c, chest.id)).toBeGreaterThan(0); }
    }
  });
  it('the Executive search card (Treasury and Tavern) shows souls, never gems (the DEMO-2 repro: 20h)', () => {
    setFeature('store', true);
    for (const c of [golden('20h'), atFrontier(golden('20h'), 11)]) {
      const html = renderToStaticMarkup(<HiringContractCard company={c} act={noop} />);
      const buttons = [...html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m => m[1]!);
      expect(buttons.length).toBe(2);
      for (const b of buttons) expect(b, b).not.toMatch(GEM_PRICE);
      expect(html).not.toMatch(GEM_PRICE);
      expect(html).toMatch(/souls/);
    }
    const d11 = renderToStaticMarkup(<HiringContractCard company={atFrontier(golden('20h'), 11)} act={noop} />);
    expect(d11).toContain(`Sign · ${abbreviate(600 * frontierSoulsPerWin(11))} souls`);
  });
  it('before D11 the Mythic Contract says when it opens instead of a price', () => {
    setFeature('store', true);
    const html = renderToStaticMarkup(<HiringContractCard company={atFrontier(golden('20h'), 5)} act={noop} />);
    expect(html).toContain('Mythic Contracts open at Dungeon 11.');
  });
  it('the Store’s own gem items are never power', () => {
    for (const item of GEM_ITEMS) {
      expect(['convenience', 'time', 'cosmetic', 'endless', 'event']).toContain(item.bucket);
      expect(item.pvp).toBe('none');
      expect(item.random).toBe(false);
      expect(item.id).not.toMatch(/contract|chest|monster|gear|recruit|soul/);
    }
  });
  it('the wallet’s gem page lists no power item to spend on, and no supervisor gems', () => {
    setFeature('store', true);
    const g = walletGuide(golden('20h'), 'gems');
    expect(g.spend.map(r => r.label)).toEqual(['Change a career path']);
    expect(g.earn.map(r => r.label)).not.toContain('Supervisors');
    setFeature('store', false);
    expect(walletGuide(golden('20h'), 'gems').spend.map(r => r.label)).toContain('Hiring and Mythic Contracts');
  });
  it('with the switch off the shipped card is unchanged (150 / 600 gems)', () => {
    const html = renderToStaticMarkup(<HiringContractCard company={golden('20h')} act={noop} />);
    expect(html).toContain('Sign · 150 gems');
    expect(html).toContain('Sign · 600 gems');
  });
});
