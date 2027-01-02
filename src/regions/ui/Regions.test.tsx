// @vitest-environment jsdom
// S7, M7 groundwork: the region map, the rival ladder and the acquisition sheet on the stand-in region. Every amount is
// Enterprise Revenue through formatRevenue (never Gold); a rival's district opens to an offer only once the player has
// overtaken the rival; an acquisition is always one confirmed tap after a choice (DA-054), never automatic.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatRevenue } from '../../enterprise/sim/economy';
import { Regions, regionsArtUrls } from './Regions';
import { stubQuote, stubRegion } from './stub';
import { ladderOf, type RegionView } from './types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('the ladder', () => {
  it('ranks the player and the rivals by Revenue/s; only rivals at or above the player carry "overtake at"', () => {
    const rows = ladderOf(stubRegion());
    expect(rows.map(r => [r.rank, r.id])).toEqual([[1, 'foundry'], [2, 'glass'], [3, 'you'], [4, 'boiler'], [5, 'temps']]);
    expect(rows.filter(r => r.overtakeAt !== undefined).map(r => [r.id, r.overtakeAt])).toEqual([['foundry', 9.8e6], ['glass', 5.5e6]]);
  });
  it('a tie keeps the player below the rival (overtaking means passing)', () => {
    const v = stubRegion(); const tied: RegionView = { ...v, you: { ...v.you, rate: 5.5e6 } };
    const rows = ladderOf(tied);
    expect(rows.findIndex(r => r.id === 'glass')).toBeLessThan(rows.findIndex(r => r.id === 'you'));
    expect(rows.find(r => r.id === 'glass')!.overtakeAt).toBe(5.5e6);
  });
});

describe('the region screen', () => {
  let root: Root | null = null, host: HTMLElement | null = null;
  const render = (el: React.ReactElement) => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); reactAct(() => root!.render(el)); return host; };
  afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; });
  const screen = (view = stubRegion(), onAcquire = vi.fn()) => ({ el: render(<Regions view={view} quoteFor={id => (id === 'boilers' ? stubQuote() : null)} onAcquire={onAcquire} />), onAcquire });

  it('shows every amount through formatRevenue, never Gold', () => {
    const { el } = screen();
    expect(el.querySelector('[data-district="furnace"]')!.textContent).toContain(`Worth ${formatRevenue(41e9)}`);
    expect(el.querySelector('[data-ladder="foundry"]')!.textContent).toContain(`${formatRevenue(9.8e6)}/s`);
    expect(el.textContent).not.toMatch(/gold/i);
  });

  it("a rival's district is locked (with its overtake rate) until overtaken; only an open district is a button", () => {
    const { el } = screen();
    const furnace = el.querySelector('[data-district="furnace"]')!;
    expect(furnace.textContent).toContain(`Locked · overtake at ${formatRevenue(9.8e6)}/s`);
    expect(furnace.querySelector('button')).toBeNull();
    expect([...el.querySelectorAll('[data-district] button')].map(b => (b.closest('[data-district]') as HTMLElement).dataset.district)).toEqual(['boilers']);
    expect(el.querySelector('[data-district="agency"]')!.textContent).toContain('kept as a brand');
  });

  it('the acquisition: nothing on render; Sign waits for a choice; one confirmed tap acquires with that choice', () => {
    const { el, onAcquire } = screen();
    expect(onAcquire).not.toHaveBeenCalled();
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    const sheet = el.querySelector('[data-acquire="boilers"]')!;
    expect(sheet.getAttribute('role')).toBe('dialog');
    expect(document.activeElement?.id).toBe('rg-acq-h'); // the title, so no choice looks preselected
    expect(sheet.querySelectorAll('[aria-checked="true"]')).toHaveLength(0);
    expect(sheet.textContent).toContain(`Price${formatRevenue(1.2e9)}`);
    expect(sheet.textContent).toContain(`After the deal${formatRevenue(2.6e9 - 1.2e9)}`);
    const sign = sheet.querySelector<HTMLButtonElement>('[data-sign]')!;
    expect(sign.getAttribute('aria-disabled')).toBe('true');
    reactAct(() => sign.click());
    expect(onAcquire).not.toHaveBeenCalled();
    reactAct(() => sheet.querySelector<HTMLButtonElement>('[data-choice="brand"]')!.click());
    expect(sheet.querySelector('[data-choice="brand"]')!.getAttribute('aria-checked')).toBe('true');
    expect(sign.getAttribute('aria-disabled')).toBeNull();
    reactAct(() => sign.click());
    expect(onAcquire).toHaveBeenCalledTimes(1);
    expect(onAcquire).toHaveBeenCalledWith('boilers', 'brand');
    expect(el.querySelector('[data-acquire]')).toBeNull();
  });

  it('Not now and Escape close the sheet with nothing spent', () => {
    const { el, onAcquire } = screen();
    const open = () => reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    open(); reactAct(() => el.querySelector<HTMLButtonElement>('[data-choice="absorb"]')!.click());
    reactAct(() => [...el.querySelectorAll<HTMLButtonElement>('.rg-btn')].find(b => b.textContent === 'Not now')!.click());
    expect(el.querySelector('[data-acquire]')).toBeNull();
    open(); reactAct(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(el.querySelector('[data-acquire]')).toBeNull();
    expect(onAcquire).not.toHaveBeenCalled();
  });

  it('a short wallet: Sign stays disabled even with a choice, and the sheet says how much is missing', () => {
    const v = stubRegion(); const { el, onAcquire } = screen({ ...v, you: { ...v.you, cash: 6e8 } });
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-choice="absorb"]')!.click());
    const sign = el.querySelector<HTMLButtonElement>('[data-sign]')!;
    expect(sign.getAttribute('aria-disabled')).toBe('true');
    reactAct(() => sign.click());
    expect(onAcquire).not.toHaveBeenCalled();
    expect(el.querySelector('.rg-note')!.textContent).toBe(`Not enough Revenue: ${formatRevenue(1.2e9 - 6e8)} short.`);
  });

  it('names its art (district facades and rival seals) for a build list', () => {
    const urls = regionsArtUrls(stubRegion());
    expect(urls.some(u => u.includes('/town/headoffice-base'))).toBe(true);
    expect(urls.some(u => u.includes('/competitor/logo_slagworks'))).toBe(true);
  });
});
