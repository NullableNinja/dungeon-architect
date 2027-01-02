// @vitest-environment jsdom
// S5, M3: the Enterprise district (placeholder-first over Q2's model): the view and actions, the one Revenue formatter,
// the investor rule ("worth restarting when it doubles profits") at its exact edge, and the district's interactions.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ENTERPRISE, formatRevenue, formatRevenueShort, advance, businessIds, businessName, freshEnterprise, investorOffer, levelsPrice, maxAffordable, type EnterpriseState } from '../sim/economy';
import { awayFromEngine, engineActions, fromEngine } from './index';
import { newEnterprise, tap as engineTap } from '../engine/enterprise';
import type { Enterprise } from '../engine/types';
import { revenueShort } from './revenue';
import { District, LOTS_SHOWN, WelcomeBack, awayFromSim, duration, fromSim, milestonesCrossed, revenue, revenueNum, revenueRate, simActions, type BuyMode } from './index';
import { buyLevels, hireSupervisor, startBatch } from '../sim/economy';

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
  it('the owned business and the next two lots in full, the rest folded; the toggle changes every buy; tapping runs a batch', () => {
    let last: EnterpriseState | null = null;
    render(freshEnterprise(), s => { last = s; });
    const all = businessIds().length;
    expect(host.querySelectorAll('.en-biz')).toHaveLength(1 + LOTS_SHOWN); // biz1 is open on a fresh street
    expect(host.querySelectorAll('[data-more-lots] [data-lot]')).toHaveLength(all - 1 - LOTS_SHOWN);
    expect(host.querySelector('[data-more-lots] summary')!.textContent).toBe(`More lots (${all - 1 - LOTS_SHOWN})`);
    const row = host.querySelector('[data-more-lots] [data-lot]')!;
    expect(row.querySelector('.en-more-name')!.textContent).toBe(businessName(row.getAttribute('data-lot')!));
    expect(row.querySelector('button')!.textContent).toMatch(/^Open · \S+/);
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
    expect(host.querySelector('[data-rule]')!.textContent).toBe('Worth restarting once the offer doubles profits.'); // the amount is on the progress line only
    expect(host.querySelector('[data-progress] p')!.textContent).toMatch(/^Next worthwhile restart: 0\.00 of about \S+ this run$/);
    expect(host.querySelector('[data-progress] [role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('0');
    expect(host.querySelector('[data-grow]')).toBeNull(); // no offer yet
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

describe('the way to the first restart (the lead, Q3\'s Enterprise pass)', () => {
  it('a progress bar toward the worthwhile restart; once an offer exists, its growth a minute', () => {
    let s = { ...freshEnterprise(), cash: 1e7 };
    const must = (r: ReturnType<typeof buyLevels>) => { if (!r.ok) throw new Error(r.reason); return r.state; };
    s = must(buyLevels(s, 'biz1', 25)); s = must(hireSupervisor(s, 'biz1'));
    const v0 = fromSim(s, 1).investors;
    const first = ENTERPRISE.investorAt; // the first investor's threshold (multiplier 1)
    s = { ...s, earned: first * 1.5 };
    const v = fromSim(s, 1).investors, rate = fromSim(s, 1).perSecond;
    expect(v0.offer.gain).toBe(0);
    expect(v.offer.gain).toBeGreaterThan(0);
    expect(v.perMinute).toBe(investorOffer({ ...s, earned: s.earned + rate * 60 }).gain - v.offer.gain);
    render(s);
    const label = host.querySelector('[data-progress] p')!.textContent!;
    expect(label).toMatch(/^Next worthwhile restart: \S+ of about \S+ this run$/);
    expect(Number(host.querySelector('[data-progress] [role="progressbar"]')!.getAttribute('aria-valuenow'))).toBe(Math.round((100 * s.earned) / v.doublesAt));
    expect(host.querySelector('[data-grow]')!.textContent).toMatch(/^The offer grows by (about \d+ investors? a minute|under one investor a minute) at this pace\.$/);
    // Said once, and singular when one.
    expect(host.querySelector('[data-offer]')!.textContent).toBe(`${v.offer.gain} new investor${v.offer.gain === 1 ? '' : 's'} would take profits from ×1.0 to ×${v.offer.multAfter.toFixed(1)}`);
  });
  it('"Restart with 1 investor": singular', () => {
    let s = freshEnterprise();
    // The earned amount at which the offer is exactly one investor.
    let lo = ENTERPRISE.investorAt, hi = lo * 100;
    for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (investorOffer({ ...s, earned: mid }).gain >= 2) hi = mid; else lo = mid; }
    s = { ...s, earned: lo };
    expect(investorOffer(s).gain).toBe(1);
    render(s);
    tap('[data-restart-ask]');
    expect(host.querySelector('[data-restart]')!.textContent).toBe('Restart with 1 investor');
    expect(host.querySelector('[data-offer]')!.textContent).toMatch(/^1 new investor would take profits from ×1\.0 to ×/);
  });
});

describe('long Revenue names in tight spots (Q2-124)', () => {
  it('huge numbers show the short name, with the full name in title and screen-reader text; small ones are plain', () => {
    const big = 2.7e27;
    expect(revenueNum(big)).toBe(formatRevenue(big));
    expect(revenueShort(big)).toBe(formatRevenueShort(big));
    expect(revenueShort(big)).not.toBe(revenueNum(big)); // the case Q2 named: "… octillion" vs "… oct."
    const s = { ...freshEnterprise(), cash: big };
    render(s);
    const head = host.querySelector('[data-revenue] .en-num')!;
    expect(head.getAttribute('title')).toBe(revenueNum(big));
    expect(head.querySelector('[aria-hidden="true"]')!.textContent).toBe(revenueShort(big));
    expect(head.querySelector('.en-sr')!.textContent).toBe(revenueNum(big));
    expect(revenueShort(1500)).toBe(revenueNum(1500)); // K–T unchanged, so no second copy
  });
});

describe('polish: welcome back, milestone beats, partners', () => {
  const must = (r: ReturnType<typeof buyLevels>) => { if (!r.ok) throw new Error(r.reason); return r.state; };
  function company(): EnterpriseState {
    let s = { ...freshEnterprise(), cash: 1e6 };
    s = must(buyLevels(s, 'biz1', 20)); s = must(hireSupervisor(s, 'biz1'));
    s = must(buyLevels(s, 'biz2', 5)); s = must(startBatch(s, 'biz2'));
    return s;
  }
  it('the milestones a purchase crosses', () => {
    expect(milestonesCrossed(20, 30)).toEqual([{ level: 25, text: 'payout ×2 · batches twice as fast' }]);
    expect(milestonesCrossed(30, 60)).toEqual([{ level: 50, text: 'payout ×2' }]);
    expect(milestonesCrossed(1, 2)).toEqual([]);
  });
  it('time away: the lines add up to exactly what the model paid; past 8 h the sheet says what counted', () => {
    const s = company();
    const { state, view } = awayFromSim(s, 3 * 3600);
    expect(view.capped).toBe(false);
    expect(new Set(view.lines.map(l => `${l.id}:${l.how}`))).toEqual(new Set(['biz1:supervised', 'biz2:finished']));
    expect(view.lines.reduce((t, l) => t + l.earned, 0)).toBeCloseTo(view.earned, 6);
    expect(state.cash - s.cash).toBeCloseTo(view.earned, 6);
    const long = awayFromSim(s, 11.5 * 3600).view;
    expect(long).toMatchObject({ capped: true, countedSeconds: 8 * 3600, capHours: 8 });
    expect(duration(11.5 * 3600)).toBe('11 h 30 min');
    expect(duration(45 * 60)).toBe('45 min');
    expect(duration(40)).toBe('40 s');
  });
  it('the welcome-back sheet: time away, the cap when it applied, the total and who earned it; focus and Escape', () => {
    const { view } = awayFromSim(company(), 11.5 * 3600);
    let closed = 0;
    reactAct(() => { root = createRoot(host); root.render(<WelcomeBack away={view} onClose={() => { closed++; }} />); });
    const sheet = document.querySelector('[data-welcome-back]')!;
    expect(sheet.querySelector('.en-away-time')!.textContent).toBe('You were away 11 h 30 min.');
    expect(sheet.querySelector('[data-capped]')!.textContent).toBe("Supervisors work up to 8 h while you're away, so 8 h counted.");
    expect(sheet.querySelector('[data-away-total]')!.textContent).toBe(`+${revenueNum(view.earned)} Revenue`);
    expect(sheet.querySelector('[data-away="biz1"]')!.textContent).toContain('supervised');
    expect(document.activeElement!.textContent).toBe('Back to the district');
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(closed).toBe(1);
  });
  it('the partner line: the bonus waits until the partner opens, then says it is on', () => {
    let last: EnterpriseState | null = null;
    render({ ...freshEnterprise(), cash: 100 }, n => { last = n; });
    expect(host.querySelector('[data-biz="biz1"] .en-partner')!.textContent).toBe('+25% payout once Mushroom Grove opens');
    tap('[data-biz="biz2"] [data-buy]');
    expect(last!.ops.biz2!.level).toBe(1);
    expect(host.querySelector('[data-biz="biz1"] [data-partner="on"]')!.textContent).toBe('Partner Mushroom Grove open: +25% payout');
  });
  it('buying across level 25 flashes the milestone on that façade', () => {
    let s = { ...freshEnterprise(), cash: 1e6 };
    s = must(buyLevels(s, 'biz1', 23)); // level 24
    render(s);
    expect(host.querySelector('[data-beat]')).toBeNull();
    tap('[data-biz="biz1"] [data-buy]');
    expect(host.querySelector('[data-biz="biz1"] [data-beat]')!.textContent).toBe('Lv 25! payout ×2 · batches twice as fast');
  });
});

describe('the seam over H1\'s engine (docs/105)', () => {
  const must = (r: { ok: boolean; state: Enterprise }) => { if (!r.ok) throw new Error('refused'); return r.state; };
  it('fromEngine reads the district settled to now, without changing the state', () => {
    const s = must(engineTap(newEnterprise(0), 'biz1', 0));
    const before = fromEngine(s, 1, 0), later = fromEngine(s, 1, 60_000);
    expect(later.revenue).toBeGreaterThan(before.revenue);
    expect(s.lastSettled).toBe(0); // pure: the read doesn't settle the saved state
    expect(later.businesses).toHaveLength(12);
  });
  it('engineActions settle first and set a new state only when the engine accepts', () => {
    let cur = newEnterprise(0), sets = 0, t = 0;
    const act = engineActions(() => cur, n => { cur = n; sets++; }, () => t);
    act.run('biz1'); expect(sets).toBe(1); expect(cur.econ.ops.biz1!.running).toBe(true);
    act.buy('biz2', 1); expect(sets).toBe(1); // 20 Revenue can't open a 60 business: refused, nothing set
    t = 120_000; act.buy('biz1', 'max');
    expect(sets).toBe(2); expect(cur.lastSettled).toBe(120_000); expect(cur.econ.ops.biz1!.level).toBeGreaterThan(1);
  });
  it('awayFromEngine: the lines add up to exactly what the engine paid; past 8 h it says what counted', () => {
    let e = newEnterprise(0);
    e = { ...e, econ: { ...e.econ, cash: 1e6 } };
    e = { ...e, econ: (buyLevels(e.econ, 'biz1', 20) as { state: EnterpriseState }).state };
    e = { ...e, econ: (hireSupervisor(e.econ, 'biz1') as { state: EnterpriseState }).state };
    e = { ...e, econ: (buyLevels(e.econ, 'biz2', 5) as { state: EnterpriseState }).state };
    e = { ...e, econ: (startBatch(e.econ, 'biz2') as { state: EnterpriseState }).state };
    const { state, view } = awayFromEngine(e, 3 * 3600_000);
    expect(new Set(view.lines.map(l => `${l.id}:${l.how}`))).toEqual(new Set(['biz1:supervised', 'biz2:finished']));
    expect(view.lines.reduce((t, l) => t + l.earned, 0)).toBeCloseTo(view.earned, 4);
    expect(state.econ.cash - e.econ.cash).toBeCloseTo(view.earned, 4);
    expect(state.lastSettled).toBe(3 * 3600_000);
    const long = awayFromEngine(e, 11.5 * 3600_000).view;
    expect(long).toMatchObject({ capped: true, countedSeconds: 8 * 3600, awaySeconds: 11.5 * 3600 });
  });
});
