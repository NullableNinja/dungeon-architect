// @vitest-environment jsdom
// Package D §6 (prototype 04): the one Odometer (rolling digits, transform only, the final value is what assistive tech
// and tests read) and the collect choreography (the engine pays one frame after the paint; the wallet holds its number
// until the first chit lands; reduced motion drops the travel but keeps the sound).
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdOdometer, isHeld, Odometer, odoText, plan, resetOdometerHolds, rollMs } from '../src/v04/ui/system/Odometer';
import { afterPaint, collect, spendFloat } from '../src/v04/ui/system/collect';
import { recentPress, setMotionChoice } from '../src/v04/ui/system/feel';
import { onSfx } from '../src/v04/ui/sound';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { resetOdometerHolds(); setMotionChoice(null); vi.useRealTimers(); document.body.innerHTML = ''; });

describe('the numbers it shows', () => {
  it('shows whole digits below 100K and the game abbreviation above (a +27 visibly rolls)', () => {
    expect(odoText(45_000)).toBe('45,000');
    expect(odoText(45_027)).toBe('45,027');
    expect(odoText(99_999.9)).toBe('99,999');
    expect(odoText(100_000)).toBe('100.0K');
    expect(odoText(410_800)).toBe('410.8K');
    expect(odoText(0)).toBe('0');
    expect(odoText(-0.4)).toBe('0');
  });
  it('rolls 400 + 160·log10|Δ| ms up, capped at 1,200; 250 ms down; nothing for no change', () => {
    expect(rollMs(0)).toBe(0);
    expect(rollMs(1)).toBe(400);
    expect(rollMs(27)).toBe(629);
    expect(rollMs(410_800)).toBe(1200);
    expect(rollMs(-37_300)).toBe(250);
  });
  it('plans each digit column: forward from the first lap up, back from the third lap down, a lap for the low digits', () => {
    // 45,000 → 45,027: the ones roll 0 → 7 with one extra lap (Δ = 27 ≥ 10), the tens 0 → 2
    expect(plan('45,000', '45,027', true)).toEqual([{ at: 0, from: 0, to: 17 }, { at: 1, from: 0, to: 2 }]);
    // a spend: 1,250 → 1,200 rolls the tens back from the third lap, and the ones run a lap back (Δ = 50 ≥ 10)
    expect(plan('1,250', '1,200', false)).toEqual([{ at: 0, from: 20, to: 10 }, { at: 1, from: 25, to: 20 }]);
    // a new shape (the unit letter changes) rolls every digit up from 0
    expect(plan('99,999', '100.0K', true).map(r => r.from)).toEqual([0, 0, 0, 0]);
    for (const r of [...plan('9', '8', true), ...plan('8', '9', false)]) { expect(r.to).toBeGreaterThanOrEqual(0); expect(r.to).toBeLessThan(30); }
  });
});

describe('<Odometer>', () => {
  it('exposes only the final value as text; the digit columns are aria-hidden and carry no text', () => {
    const html = renderToStaticMarkup(<Odometer value={45_027} className="v8-odo" />);
    const box = document.createElement('div'); box.innerHTML = html;
    expect(box.textContent).toBe('45,027');
    expect(box.querySelector('.ds-odo-face')!.getAttribute('aria-hidden')).toBe('true');
    expect(box.querySelectorAll('.ds-odo-col')).toHaveLength(5);
    expect(box.querySelector('.v8-odo')).not.toBeNull();
  });
  it('holds its number while a collect is in the air, then shows the new value', async () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<Odometer value={100} hold="gold" />));
    const release = holdOdometer(['gold']);
    await rAct(async () => root.render(<Odometer value={500} hold="gold" />));
    expect(host.querySelector('.ds-sr')!.textContent).toBe('100');
    expect(host.querySelector('[data-held]')).not.toBeNull();
    await rAct(async () => release());
    expect(host.querySelector('.ds-sr')!.textContent).toBe('500');
    expect(isHeld('gold')).toBe(false);
    await rAct(async () => root.unmount());
  });
  it('a hold always lets go on its own', () => {
    vi.useFakeTimers();
    holdOdometer(['souls'], 1500);
    expect(isHeld('souls')).toBe(true);
    vi.advanceTimersByTime(1501);
    expect(isHeld('souls')).toBe(false);
  });
  it('ticks while it rolls and lands with odometer_land; a spend ticks down', async () => {
    vi.useFakeTimers();
    const heard: string[] = []; const off = onSfx(s => heard.push(s));
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    setMotionChoice('full');
    await rAct(async () => root.render(<Odometer value={45_000} sound />));
    await rAct(async () => root.render(<Odometer value={45_027} sound />));
    vi.advanceTimersByTime(1300);
    expect(heard.filter(s => s === 'odometer_tick').length).toBeGreaterThanOrEqual(2);
    expect(heard).toContain('odometer_land');
    expect(host.querySelector('.ds-sr')!.textContent).toBe('45,027');
    heard.length = 0;
    await rAct(async () => root.render(<Odometer value={7_700} sound />));
    expect(host.querySelector('.ds-odo')!.getAttribute('data-dir')).toBe('down');
    vi.advanceTimersByTime(400);
    expect(heard).toEqual(['odometer_tick', 'odometer_tick']);
    off(); await rAct(async () => root.unmount());
  });
});

describe('collect: source, travel, landing, settle', () => {
  beforeEach(() => { (window as { requestAnimationFrame?: unknown }).requestAnimationFrame = (f: FrameRequestCallback) => window.setTimeout(() => f(performance.now()), 16); });
  it('pays one frame after the paint, holds the wallet until the first chit lands, then lets go', () => {
    vi.useFakeTimers();
    setMotionChoice('full');
    document.body.innerHTML = '<div class="v4-wallet"><button data-currency="gold">g</button><button data-currency="souls">s</button></div><button id="pill">Collect</button>';
    const pay = vi.fn();
    const run = collect({ from: document.getElementById('pill'), gold: 400_000, souls: 52 }, pay);
    expect(pay).not.toHaveBeenCalled(); // the press and the burst are painted first
    expect(isHeld('gold') && isHeld('souls')).toBe(true);
    expect(document.querySelector('.ds-float')).toBeNull(); // jsdom cannot animate: the float is dropped, not left behind
    vi.advanceTimersByTime(20);
    expect(pay).toHaveBeenCalledTimes(1);
    expect(isHeld('gold')).toBe(true);
    vi.advanceTimersByTime(run.landAt);
    expect(isHeld('gold')).toBe(false); // the first landing starts the odometer
    expect(run.doneAt).toBeLessThanOrEqual(450 + 9 * 30);
  });
  it('reduced motion: no travel and no hold, the engine still pays after the paint, the sound stays', () => {
    vi.useFakeTimers();
    setMotionChoice('reduced');
    const heard: string[] = []; const off = onSfx(s => heard.push(s));
    const pay = vi.fn();
    const run = collect({ from: null, gold: 27 }, pay);
    expect(isHeld('gold')).toBe(false);
    expect(document.querySelector('.ds-chit')).toBeNull();
    vi.advanceTimersByTime(20);
    expect(pay).toHaveBeenCalledTimes(1);
    expect(run.doneAt).toBe(300);
    expect(heard).toContain('coin_tick');
    off();
  });
  it('afterPaint waits for a frame and a task', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    afterPaint(fn);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(17);
    expect(fn).toHaveBeenCalled();
  });
  it('a spend floats at the control that was just pressed (and nowhere when nothing was)', () => {
    document.body.innerHTML = '<button id="buy">Train</button>';
    expect(() => spendFloat(recentPress(), 37_300)).not.toThrow();
    spendFloat(null, 37_300);
    expect(document.querySelector('.ds-float')).toBeNull();
  });
});
