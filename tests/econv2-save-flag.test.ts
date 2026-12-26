// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { ECON_V2, econRepair, resetEconV2Override, useSaveEcon } from '../src/v04/engine/econV2';
import { setFeature } from '../src/v04/engine/features';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { buyoutBlock, investorBuyout, NEW_MARKET_LINE, newMarketLine } from '../src/v04/engine/buyout';
import { partnersEstimate } from '../src/v04/engine/progression';
import { V2_ACTIVE } from './econGate';

// E1b, lead ruling 2026-12-26: economy v2 is for new companies only, and from an Investor Buyout on.
afterEach(() => { setFeature('econV2', null); resetEconV2Override(); useSaveEcon(null); });
const SAVES = 'tests/fixtures/saves';
const golden = (readdirSync(SAVES) as string[]).filter(f => f.endsWith('.json'));
const read = (f: string) => readFileSync(`${SAVES}/${f}`, 'utf8') as string;

describe('the econ: 2 save flag', () => {
  it.skipIf(V2_ACTIVE)('switch off: a new company has no flag and runs today\'s economy', () => {
    const c = newCompany('flag-off');
    expect('econ' in c).toBe(false);
    expect(ECON_V2.enabled).toBe(false);
  });
  it.skipIf(V2_ACTIVE)('switch on: a new company is stamped econ: 2 and runs economy v2, through a save round-trip', () => {
    setFeature('econV2', true);
    const c = newCompany('flag-on');
    expect(c.econ).toBe(2);
    expect(ECON_V2.enabled).toBe(true);
    useSaveEcon(null);
    expect(ECON_V2.enabled).toBe(false);
    const back = decodeSave(encodeSave(c));
    expect(back.econ).toBe(2);
    expect(ECON_V2.enabled).toBe(true);
  });
  it.skipIf(V2_ACTIVE)('switch on: every golden save loads on today\'s economy, unflagged, and re-encodes byte-identically to a switch-off load', () => {
    expect(golden.length).toBeGreaterThan(5);
    for (const f of golden) {
      const off = encodeSave(decodeSave(read(f)));
      setFeature('econV2', true);
      const c = decodeSave(read(f));
      expect(c.econ, f).toBeUndefined();
      expect(ECON_V2.enabled, f).toBe(false);
      expect(encodeSave(c), f).toBe(off);
      setFeature('econV2', null);
    }
  });
  it('a test or the simulator can still force v2 on any save', () => {
    decodeSave(read('20h.json'));
    ECON_V2.enabled = true;
    expect(ECON_V2.enabled).toBe(true);
  });
  it('repair: econ is 2 or absent', () => {
    expect(econRepair({ econ: 2 })).toEqual({ econ: 2 });
    expect(econRepair({ econ: 3, gold: 1 } as { econ?: unknown; gold: number })).toEqual({ gold: 1 });
    expect(econRepair({ gold: 1 } as { econ?: unknown; gold: number })).toEqual({ gold: 1 });
  });
});

describe('an Investor Buyout moves an old save onto economy v2', () => {
  const sellable = (): CompanyState => {
    for (const f of ['state-buyout.json', 'v022-40h.json', '20h.json']) {
      const c = { ...decodeSave(read(f)), raid: null, audit: null };
      if (!buyoutBlock(c)) return c;
    }
    throw new Error('no sellable golden save');
  };
  it.skipIf(V2_ACTIVE)('switch on: the sale stamps econ: 2, v2 is in force after it, and the ceremony line shows before it', () => {
    setFeature('econV2', true);
    const c = sellable();
    expect(c.econ).toBeUndefined();
    expect(ECON_V2.enabled).toBe(false);
    expect(newMarketLine(c)).toBe(NEW_MARKET_LINE);
    expect(partnersEstimate(c).newMarket).toBe(NEW_MARKET_LINE);
    const sold = investorBuyout(c, 0);
    expect(sold.econ).toBe(2);
    expect(ECON_V2.enabled).toBe(true);
    expect(newMarketLine(sold)).toBe('');
  });
  it.skipIf(V2_ACTIVE)('switch off: the sale is today\'s, with no flag and no line', () => {
    const c = sellable();
    expect(newMarketLine(c)).toBe('');
    const sold = investorBuyout(c, 0);
    expect('econ' in sold).toBe(false);
    expect(ECON_V2.enabled).toBe(false);
  });
});
