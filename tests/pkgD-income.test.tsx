// @vitest-environment jsdom
// Package D §6 (prototype 04): income bars on supervisor rows, on Package B's cycle times.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { cycleSeconds } from '../src/v04/engine/branches';
import { IncomeBar, RUNNING_UNDER_S, barPhase, resetIncomeTicks } from '../src/v04/ui/system/IncomeBar';
import { onSfx } from '../src/v04/ui/sound';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { setMotionChoice(null); document.body.innerHTML = ''; resetIncomeTicks(); });

describe('income bars', () => {
  it('phase the loop to the last claim (a negative delay inside one cycle)', () => {
    expect(barPhase(25_000, 0, 20)).toBeCloseTo(-5);
    expect(barPhase(0, 0, 20)).toBeCloseTo(0);
    expect(barPhase(1_000, 5_000, 20)).toBeLessThanOrEqual(0); // a clock behind the claim stays inside the loop
    expect(barPhase(1_000, 5_000, 20)).toBeGreaterThan(-20);
  });
  it('use the engine cycle: one shift amount, its length and a name with the hourly rate', () => {
    const html = renderToStaticMarkup(<IncomeBar cycle={cycleSeconds(1)} perCycle={4100} rate={738_000} now={0} lastClaim={0} />);
    expect(html).toContain('--cycle:20s');
    expect(html).toContain('+4.1K');
    expect(html).toContain('20 s');
    expect(html).toMatch(/aria-label="738(\.0)?K\/h: 4\.1K gold every 20 s"/);
  });
  it('a very short shift is a running shimmer that shows gold a second', () => {
    const html = renderToStaticMarkup(<IncomeBar cycle={RUNNING_UNDER_S / 2} perCycle={300} rate={1_800_000} now={0} lastClaim={0} />);
    expect(html).toContain('data-running="true"');
    expect(html).toContain('/s');
    expect(html).toContain('running');
  });
  it('an idle row says why, and has no fill loop', () => {
    const html = renderToStaticMarkup(<IncomeBar cycle={20} perCycle={1} rate={1} now={0} lastClaim={0} idle="No supervisor: hire one to run shifts" />);
    expect(html).toContain('data-idle="true"');
    expect(html).toContain('No supervisor');
    expect(html).not.toContain('role="img"');
  });
  it('each completed shift pops "+N" (decoration, CSS text) with one soft tick; Reduced motion pops nothing', async () => {
    const heard: string[] = []; const off = onSfx(s => heard.push(s));
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    await rAct(async () => root.render(<IncomeBar cycle={20} perCycle={4100} rate={738_000} now={0} lastClaim={0} index={2} />));
    const fill = host.querySelector('.ds-income > i')!;
    await rAct(async () => { fill.dispatchEvent(new Event('animationiteration', { bubbles: true })); });
    const pop = host.querySelector('.ds-income-pop')!;
    expect(pop.getAttribute('data-text')).toBe('+4.1K');
    expect(pop.getAttribute('aria-hidden')).toBe('true');
    expect(pop.textContent).toBe('');
    expect(heard).toEqual(['coin_tick']);
    setMotionChoice('reduced');
    await rAct(async () => root.render(<IncomeBar cycle={20} perCycle={5000} rate={900_000} now={0} lastClaim={0} index={2} />));
    await rAct(async () => { host.querySelector('.ds-income > i')!.dispatchEvent(new Event('animationiteration', { bubbles: true })); });
    expect(host.querySelector('.ds-income-pop')!.getAttribute('data-n')).toBe('1'); // no new pop
    expect(heard).toEqual(['coin_tick']); // and no tick
    off(); await rAct(async () => root.unmount());
  });
});
