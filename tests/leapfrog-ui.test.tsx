// @vitest-environment jsdom
// E9 leapfrog (the lead's ruling, 2026-12-27): the two small lazy components the owners drop in. SideGauge (Head Office,
// S5) shows the tug-of-war; ClearanceLine (the Dungeons card) says what a held expansion needs and goes to the Tavern.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { clearanceLevel } from '../src/v04/engine/leapfrogView';
import { stampLeapfrog } from '../src/v04/engine/leapfrogSteps';
import { SideGauge, gaugeText } from '../src/v04/ui/system/SideGauge';
import { ClearanceLine, clearanceText } from '../src/v04/ui/system/ClearanceLine';

void decodeSave;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { setFeature('rivalLadder', true); setFeature('leapfrog', true); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setFeature('rivalLadder', null); setFeature('leapfrog', null); });
const render = (el: React.ReactElement) => reactAct(() => root.render(el));
/** A fresh company with D1 cleared and nothing after it, the heroes started at step 0 and `best` ladder levels. */
const company = (best: number, cleared = 1): CompanyState => {
  const c = newCompany('lf-ui');
  return stampLeapfrog({ ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: d.n <= cleared })), milestones: { cleared }, rivalLadder: { best, current: best + 1, lfBase: 0 } });
};

describe('SideGauge', () => {
  it('shows each side\u2019s steps, who leads, and the five marks with one lit', () => {
    render(<SideGauge company={company(0)} />);
    const g = host.querySelector('[data-side-gauge]')!;
    expect(g.textContent).toContain('1 dungeons cleared');
    expect(g.textContent).toContain('0 rival steps');
    expect(host.querySelector('[data-gauge-text]')!.textContent).toBe(gaugeText(1));
    expect(host.querySelectorAll('[data-mark]').length).toBe(5);
    expect(host.querySelectorAll('[data-mark][data-on]').length).toBe(1);
    expect(host.querySelector('[role="meter"]')!.getAttribute('aria-valuetext')).toBe('Villains lead by 1');
  });
  it('words both sides and even', () => {
    expect([gaugeText(2), gaugeText(0), gaugeText(-1)]).toEqual(['Villains lead by 2', 'Even', 'Heroes lead by 1']);
  });
  it('renders nothing with the switch off', () => {
    setFeature('leapfrog', false);
    render(<SideGauge company={company(0)} />);
    expect(host.innerHTML).toBe('');
  });
});

describe('ClearanceLine', () => {
  it('says the ladder level a held expansion needs and goes to the Tavern', () => {
    const c = company(0, 2); // D2 cleared, heroes at step 0 < 2 − 1: the gate holds D3
    const c2 = { ...c, dungeons: [...c.dungeons, { ...c.dungeons[0]!, n: 2, cleared: true }] };
    const level = clearanceLevel(c2);
    expect(level).not.toBeNull();
    const go = vi.fn();
    render(<ClearanceLine company={c2} onOpen={go} />);
    expect(host.querySelector('[data-clearance-line] span')!.textContent).toBe(clearanceText(level!));
    reactAct(() => (host.querySelector('[data-clearance-go]') as HTMLButtonElement).click());
    expect(go).toHaveBeenCalledOnce();
  });
  it('renders nothing when the gate is not holding, or the switch is off', () => {
    render(<ClearanceLine company={company(0)} onOpen={() => {}} />);
    expect(host.innerHTML).toBe('');
    setFeature('leapfrog', false);
    render(<ClearanceLine company={company(0, 2)} />);
    expect(host.innerHTML).toBe('');
  });
});
