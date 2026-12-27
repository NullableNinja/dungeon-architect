// @vitest-environment jsdom
// S5 · Head Office · Market Intel (the lead's "Sell market intel", E9 035/037): one tap sells all Intel held (Max) for
// the engine's gold. Shown only while the rival ladder is on; its section has a jump chip and a data-section id.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { HQ_BONUSES, hqBonusCost, intelHeld, intelSaleGold } from '../src/v04/engine/rivalLadder';
import { decodeSave } from '../src/v04/engine/save';
import { HqDesk } from '../src/v04/ui/hq/HqDesk';
import { MarketIntel, hqBonusRows, rateText } from '../src/v04/ui/hq/MarketIntel';
import { hqGroups } from '../src/v04/ui/rooms';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2026-12-25';
const withIntel = (c: CompanyState, n: number): CompanyState => ({ ...c, siteVisits: { ...c.siteVisits!, intelPoints: n } });
async function mount(node: React.ReactNode) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(node));
  return { host, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}
afterEach(() => setFeature('rivalLadder', false));

describe('Market Intel on Head Office', () => {
  it('appears only with the rival ladder on, with its jump chip', async () => {
    const c = withIntel(load('v022-40h'), 500), now = Date.now();
    for (const on of [false, true]) {
      setFeature('rivalLadder', on);
      const r = await mount(<HqDesk company={c} act={() => {}} now={now} today={TODAY} groups={hqGroups(c, now, TODAY)} onGo={() => {}} onAtoZ={() => {}} />);
      expect(!!r.host.querySelector('#ho-intel[data-section="intel"] [data-market-intel]'), String(on)).toBe(on);
      expect([...r.host.querySelectorAll('[data-ho-jump]')].some(b => b.textContent === 'Market Intel'), String(on)).toBe(on);
      await r.done();
    }
  });
  it('one tap sells everything held for the engine\'s gold', async () => {
    setFeature('rivalLadder', true);
    let c = withIntel(load('v022-40h'), 500);
    const pay = intelSaleGold(c, 500), gold = c.gold;
    expect(pay).toBeGreaterThan(0);
    const r = await mount(<MarketIntel company={c} act={fn => { c = fn(c); }} />);
    const btn = r.host.querySelector<HTMLButtonElement>('[data-sell-intel]')!;
    expect(btn.textContent).toContain('Sell all · 500 Intel');
    expect(btn.disabled).toBe(false);
    await rAct(async () => { btn.click(); });
    expect(intelHeld(c)).toBe(0);
    expect(c.gold).toBe(gold + pay);
    await r.done();
  });
  it('with no Intel the button is disabled and says how to earn it', async () => {
    setFeature('rivalLadder', true);
    const r = await mount(<MarketIntel company={withIntel(load('v022-40h'), 0)} act={() => { throw new Error('no sale'); }} />);
    const btn = r.host.querySelector<HTMLButtonElement>('[data-sell-intel]')!;
    expect(btn.disabled || btn.getAttribute('aria-disabled') === 'true').toBe(true);
    expect(r.host.textContent).toContain('Site Visits and ladder trips earn it');
    await r.done();
  });
  it('reads the rate as whole gold from 10 up, else two decimals', () => {
    expect(rateText(0.456)).toBe('0.46');
    expect(rateText(12.9)).toBe('12');
  });
});

describe('the Head Office Intel bonuses (buyHqBonus) in Market Intel', () => {
  const withHq = (c: CompanyState, hq: Record<string, number>): CompanyState => ({ ...c, rivalLadder: { best: 0, current: 1, ...c.rivalLadder, hq } as CompanyState['rivalLadder'] });
  it('one row per bonus with level, effect and price, cheapest first; a maxed bonus goes last with no price', () => {
    const c = load('v022-40h');
    const rows = hqBonusRows(c);
    expect(rows.map(r => r.id).sort()).toEqual(Object.keys(HQ_BONUSES).sort());
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.price!).toBeGreaterThanOrEqual(rows[i - 1]!.price!);
    for (const r of rows) expect(r.price).toBe(hqBonusCost(c, r.id));
    const maxed = hqBonusRows(withHq(c, { fieldwork: HQ_BONUSES.fieldwork.max }));
    expect(maxed.at(-1)).toMatchObject({ id: 'fieldwork', price: null });
  });
  it('Buy +1 spends the price and adds a level; unaffordable and maxed rows are disabled', async () => {
    setFeature('rivalLadder', true);
    const cheapest = hqBonusRows(load('v022-40h'))[0]!;
    let c = withIntel(load('v022-40h'), cheapest.price!);
    const r = await mount(<MarketIntel company={c} act={fn => { c = fn(c); }} />);
    const rows = [...r.host.querySelectorAll('[data-hq-bonus]')].map(e => e.getAttribute('data-hq-bonus'));
    expect(rows).toEqual(hqBonusRows(c).map(x => x.id));
    const row = r.host.querySelector(`[data-hq-bonus="${cheapest.id}"]`)!;
    expect(row.textContent).toContain(`${cheapest.name} · Lv 0/${cheapest.max}`);
    expect(row.textContent).toContain(HQ_BONUSES[cheapest.id].line);
    await rAct(async () => { row.querySelector<HTMLButtonElement>('[data-buy-bonus]')!.click(); });
    expect(c.rivalLadder?.hq?.[cheapest.id]).toBe(1);
    expect(intelHeld(c)).toBe(0);
    await r.done();
    const poor = await mount(<MarketIntel company={withIntel(load('v022-40h'), 0)} act={() => { throw new Error('no buy'); }} />);
    for (const b of poor.host.querySelectorAll<HTMLButtonElement>('[data-buy-bonus]')) expect(b.disabled || b.getAttribute('aria-disabled') === 'true').toBe(true);
    expect(poor.host.textContent).toMatch(/Needs \d/);
    await poor.done();
    const top = await mount(<MarketIntel company={withHq(withIntel(load('v022-40h'), 99999), { ledger: HQ_BONUSES.ledger.max, fieldwork: HQ_BONUSES.fieldwork.max })} act={() => { throw new Error('no buy'); }} />);
    expect([...top.host.querySelectorAll('[data-buy-bonus]')].every(b => (b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(top.host.textContent).toContain('Top level');
    await top.done();
  });
});
