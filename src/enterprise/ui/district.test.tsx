// @vitest-environment jsdom
// S5, M3: the Enterprise district (placeholder-first over Q2's model): the view and actions, the one Revenue formatter,
// the investor rule ("worth restarting when it doubles profits") at its exact edge, and the district's interactions.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { advance, freshEnterprise, investorOffer, levelsPrice, maxAffordable, type EnterpriseState } from '../sim/economy';
import { District, fromSim, revenue, revenueNum, revenueRate, simActions, type BuyMode } from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; });

/** A live district over the sim, as the shell will hold it. */
function Live({ initial, onState }: { initial: EnterpriseState; onState?: (s: EnterpriseState) => void }) {
  const [s, setS] = useState(initial); const [mode, setMode] = useState<BuyMode>(1);
  let cur = s;
  const act = simActions(() => cur, n => { cur = n; setS(n); onState?.(n); });
  return <District view={fromSim(s, mode)} act={act} mode={mode} onMode={setMode} />;
}
const render = (s: EnterpriseState, onState?: (s: EnterpriseState) => void) => reactAct(() => { root = createRoot(host); root.render(<Live initial={s} onState={onState} />); });
const tap = (sel: string) => reactAct(() => { host.querySelector<HTMLButtonElement>(sel)!.click(); });

describe('Revenue, one formatter', () => {
  it('writes Revenue as Revenue (never Gold), with the model\'s suffixes', () => {
    expect(revenue(1_234_567)).toBe('1.23M Revenue');
    expect(revenueRate(4200)).toBe('4.20K/s');
    expect(revenueNum(3.21e9)).toBe('3.21B');
    expect(revenueNum(-5)).toBe('0.00');
  });
});

describe('the view over the model', () => {
  it('a fresh company: the Slime Farm open at level 1 on its façade, the rest empty lots; buy prices by mode', () => {
    const s = freshEnterprise(), v = fromSim(s, 1);
    expect(v.businesses).toHaveLength(12);
    const [slime, grove] = v.businesses;
    expect(slime).toMatchObject({ id: 'biz1', name: 'Slime Farm', level: 1, opened: true });
    expect(slime!.facade).toMatch(/mixer-base/);
    expect(grove!.facade).toMatch(/lot-base/);
    expect(slime!.buy).toEqual({ levels: 1, price: levelsPrice('biz1', 1, 2), affordable: true });
    expect(fromSim(s, 10).businesses[0]!.buy).toEqual({ levels: 10, price: levelsPrice('biz1', 1, 11), affordable: false });
    const max = maxAffordable(s, 'biz1');
    expect(fromSim(s, 'max').businesses[0]!.buy).toEqual({ levels: max.levels, price: max.price, affordable: true });
    expect(slime!.next).toEqual({ level: 25, effect: 'payout ×2 and batches twice as fast' });
    expect(v.investors).toMatchObject({ held: 0, multNow: 1, worthIt: false, offer: { gain: 0 } });
  });
  it('the investor rule sits exactly where the offer doubles profits', () => {
    const base = freshEnterprise({ investors: 10, restarts: 1, lifetime: 0, totalSeconds: 0 });
    const at = fromSim(base, 1).investors.doublesAt;
    const just = { ...base, earned: at }, short = { ...base, earned: at * 0.98 };
    const o = investorOffer(just);
    expect(o.multAfter).toBeGreaterThanOrEqual(2 * o.multNow);
    expect(fromSim(just, 1).investors.worthIt).toBe(true);
    expect(investorOffer(short).multAfter).toBeLessThan(2 * investorOffer(short).multNow);
    expect(fromSim(short, 1).investors.worthIt).toBe(false);
  });
});

describe('the district', () => {
  it('a street of twelve façades; the toggle changes every buy; tapping the open façade runs a batch; buying levels up', () => {
    let last: EnterpriseState | null = null;
    render(freshEnterprise(), s => { last = s; });
    expect(host.querySelectorAll('.en-biz')).toHaveLength(12);
    expect(host.querySelector('[data-revenue]')!.textContent).toBe('20.0 Revenue');
    tap('[data-biz="biz1"] .en-facade');
    expect(last!.ops.biz1!.running).toBe(true);
    expect(host.querySelector('[data-biz="biz1"] .en-status')!.textContent).toMatch(/^Producing/);
    tap('[data-biz="biz1"] [data-buy]');
    expect(last!.ops.biz1!.level).toBe(2);
    tap('[data-mode="10"]');
    expect(host.querySelector('[data-biz="biz1"] [data-buy]')!.textContent).toMatch(/^\+10 Lv/);
    expect(host.querySelector<HTMLButtonElement>('[data-biz="biz1"] [data-buy]')!.disabled).toBe(true);
    expect(host.querySelector('[data-biz="biz2"] [data-buy]')!.textContent).toMatch(/^Open/);
    expect(host.querySelector('[data-biz="biz2"] .en-status')!.textContent).toBe('Empty lot');
  });
  it('a supervisor once affordable: it runs by itself and says so', () => {
    let s = freshEnterprise(); s = { ...s, cash: 1000 };
    let last: EnterpriseState | null = null;
    render(s, n => { last = n; });
    tap('[data-biz="biz1"] [data-super="hire"]');
    expect(last!.ops.biz1!.auto).toBe(true);
    expect(host.querySelector('[data-biz="biz1"] [data-super="hired"]')!.textContent).toMatch(/runs by itself, also while you're away/);
    expect(host.querySelector('[data-biz="biz1"] .en-facade')!.hasAttribute('disabled')).toBe(true);
  });
  it('the investor panel: not yet (with the Revenue it needs), then worth it, and a restart asks once before it starts over', () => {
    render(freshEnterprise());
    expect(host.querySelector('[data-rule]')!.textContent).toMatch(/^Worth restarting when it doubles profits: at about .+ Revenue earned this run \(now 0\.00\)\.$/);
    expect(host.querySelector('[data-restart-ask]')).toBeNull();
    reactAct(() => root!.unmount());
    let s = freshEnterprise(); s = advance({ ...s, earned: 4e9, ops: { ...s.ops } }, 0.001).state;
    let last: EnterpriseState | null = null;
    render(s, n => { last = n; });
    expect(host.querySelector('[data-rule]')!.textContent).toBe('Worth restarting: it at least doubles profits.');
    tap('[data-restart-ask]');
    expect(last).toBeNull(); // nothing yet: it asks first
    tap('[data-restart]');
    expect(last!.restarts).toBe(1);
    expect(last!.investors).toBe(investorOffer(s).gain);
    // Revenue is never shown as Gold: the only mention of Gold is the note that Gold stays through a restart
    expect(host.textContent!.match(/\bGold\b/g)).toHaveLength(1);
    expect(host.querySelector('.en-inv-keep')!.textContent).toMatch(/^Restarting starts the businesses over\. Gold, heroes/);
  });
});
