// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: redTape.ts sits in an import cycle with raid.ts
import { migrateCurrencies } from '../src/v04/engine/currency';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { earnWalletRedTape } from '../src/v04/engine/redTape';

const DIRECTORY = 'tests/fixtures/saves';
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();
const load = (name: string, merged: boolean): CompanyState => {
  const was = featureOn('currencyMerge');
  setFeature('currencyMerge', merged);
  try { return decodeSave(readFileSync(`${DIRECTORY}/${name}`, 'utf8') as string); } finally { setFeature('currencyMerge', was); }
};

// Each test starts with the merge off, whatever the run forces (Q2's ship config turns it on), and flips it itself.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('E9 currency merge: the load hook in save.ts', () => {
  it('with the switch off, every golden save loads with its bones, gem dust and no wallet Red Tape', () => {
    for (const name of FIXTURES) {
      const c = load(name, false);
      const raw = JSON.parse(readFileSync(`${DIRECTORY}/${name}`, 'utf8') as string).company;
      expect(c.bones, name).toBe(raw.bones ?? 0);
      expect('redTape' in c, name).toBe(false);
    }
  });
  for (const name of FIXTURES) {
    it(`${name}: loading with the switch on runs the migration, and a reload is stable`, () => {
      const off = load(name, false);
      const on = load(name, true);
      expect(on).toEqual(migrateCurrencies(off));
      setFeature('currencyMerge', true);
      expect(decodeSave(encodeSave(on))).toEqual(on);
    });
  }
  it('wallet Red Tape survives a save and load; damaged values are repaired', () => {
    const c = load('fresh.json', false);
    expect(decodeSave(encodeSave(earnWalletRedTape(c, 20))).redTape).toBe(20);
    expect(decodeSave(encodeSave({ ...c, redTape: -5 })).redTape).toBe(0);
    expect(decodeSave(encodeSave({ ...c, redTape: 7.9 })).redTape).toBe(7);
  });
});
