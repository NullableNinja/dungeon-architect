import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: redTape.ts sits in an import cycle with raid.ts
import { newCompany } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import {
  EVENT_TRAY, applyEventTrayFold, earnEventRedTape, eventRedTape, eventTrayMerged, fillEventTray, foldEventTray, spendEventRedTape, walletRedTape,
} from '../src/v04/engine/redTape';

/** A company holding an events slice with `tray` in the tray and `wallet` in the wallet (other slice fields are E3's). */
const withEvents = (tray: number, wallet?: number): CompanyState =>
  ({ ...newCompany('e9-tray'), ...(wallet !== undefined ? { redTape: wallet } : {}), liveEvents: { redTape: tray, trayDay: 3 } } as unknown as CompanyState);
const trayOf = (c: CompanyState) => (c as unknown as { liveEvents: { redTape: number } }).liveEvents.redTape;
const both = (on: boolean) => { setFeature('currencyMerge', on); setFeature('liveEvents', on); };

afterEach(() => { setFeature('currencyMerge', null); setFeature('liveEvents', null); });

describe('E9 × E3: the event Red Tape tray', () => {
  it('with either switch off, every call acts on the tray exactly as E3 shipped it', () => {
    for (const [merge, events] of [[false, false], [true, false], [false, true]] as const) {
      setFeature('currencyMerge', merge); setFeature('liveEvents', events);
      expect(eventTrayMerged()).toBe(false);
      const c = withEvents(50, 7);
      expect(eventRedTape(c)).toBe(50);
      const earned = earnEventRedTape(c, 25);
      expect(earned.added).toBe(10);
      expect(trayOf(earned.company)).toBe(EVENT_TRAY.cap);
      expect(walletRedTape(earned.company)).toBe(7);
      expect(trayOf(fillEventTray(withEvents(45), 20))).toBe(60);
      expect(trayOf(spendEventRedTape(c, 4)!)).toBe(46);
      expect(spendEventRedTape(c, 51)).toBeNull();
      expect(applyEventTrayFold(c)).toBe(c);
    }
  });
  it('with both on, the wallet is the tray: earns land in full, the Multiplier spends the wallet', () => {
    both(true);
    expect(eventTrayMerged()).toBe(true);
    const c = withEvents(0, 55);
    expect(eventRedTape(c)).toBe(55);
    const earned = earnEventRedTape(c, 25);
    expect(earned.added).toBe(25);
    expect(walletRedTape(earned.company)).toBe(80);
    expect(trayOf(earned.company)).toBe(0);
    expect(walletRedTape(spendEventRedTape(earned.company, 4)!)).toBe(76);
    expect(spendEventRedTape(c, 56)).toBeNull();
  });
  it('with both on, the daily fill tops the wallet up toward 60 and never takes any away', () => {
    both(true);
    expect(walletRedTape(fillEventTray(withEvents(0, 10), 20))).toBe(30);
    expect(walletRedTape(fillEventTray(withEvents(0, 50), 20))).toBe(60);
    expect(walletRedTape(fillEventTray(withEvents(0, 80), 20))).toBe(80);
    expect(walletRedTape(fillEventTray(withEvents(0), 60))).toBe(60);
  });
  it('the fold moves the whole tray into the wallet, once (pure and idempotent)', () => {
    const c = withEvents(42, 5);
    const folded = foldEventTray(c);
    expect(walletRedTape(folded)).toBe(47);
    expect(trayOf(folded)).toBe(0);
    expect(foldEventTray(folded)).toBe(folded);
    expect(foldEventTray(withEvents(0, 5))).toEqual(withEvents(0, 5));
    const noEvents = newCompany('e9-none');
    expect(foldEventTray(noEvents)).toBe(noEvents);
  });
  it('a save loads with its tray folded only when both switches are on', () => {
    const text = encodeSave(withEvents(42, 5));
    both(false);
    const off = decodeSave(text);
    expect(trayOf(off)).toBe(42);
    expect(walletRedTape(off)).toBe(5);
    both(true);
    const on = decodeSave(text);
    expect(trayOf(on)).toBe(0);
    expect(walletRedTape(on)).toBe(47);
    expect(decodeSave(encodeSave(on))).toEqual(on);
  });
});
