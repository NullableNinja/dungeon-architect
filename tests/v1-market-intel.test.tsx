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
import { intelHeld, intelSaleGold } from '../src/v04/engine/rivalLadder';
import { decodeSave } from '../src/v04/engine/save';
import { HqDesk } from '../src/v04/ui/hq/HqDesk';
import { MarketIntel, rateText } from '../src/v04/ui/hq/MarketIntel';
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
