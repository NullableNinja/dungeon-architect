// @vitest-environment jsdom
// S7, M7 groundwork: the region map, the rival ladder and the acquisition sheet on the stand-in region. Every amount is
// Enterprise Revenue through formatRevenue (never Gold); a rival's district opens to an offer only once the player has
// overtaken the rival; an acquisition is always one confirmed tap after a choice (DA-054), never automatic.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatRevenue, formatRevenueShort } from '../../enterprise/sim/economy';
import { Regions, regionsArtUrls } from './Regions';
import { stubQuote, stubRegion } from './stub';
import { ladderOf, type RegionView } from './types';
import { RegionsLive } from './RegionsLive';
import { ENTERPRISE, autoRate, businessIds } from '../../enterprise/sim/economy';
import { newEnterprise, settle } from '../../enterprise/engine/enterprise';
import type { Enterprise } from '../../enterprise/engine/types';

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
    expect(el.querySelector('[data-district="lens"]')!.textContent).toContain(`Worth ${formatRevenue(18e9)}`);
    expect(el.querySelector('[data-ladder="glass"]')!.textContent).toContain(`${formatRevenue(5.5e6)}/s`);
    expect(el.textContent).not.toMatch(/gold/i);
  });

  it('huge amounts: the short name on the tile and the ladder, the full name in the tooltip and for screen readers', () => {
    const v = stubRegion(), big: RegionView = { ...v, districts: v.districts.map(d => (d.id === 'lens' ? { ...d, value: 2.7e27 } : d)), rivals: v.rivals.map(r => (r.id === 'glass' ? { ...r, rate: 1e23 } : r)) };
    const { el } = screen(big);
    expect(formatRevenueShort(2.7e27)).not.toBe(formatRevenue(2.7e27));
    const worth = el.querySelector('[data-district="lens"] .rg-dline .rg-rev')!;
    expect(worth.getAttribute('title')).toBe(formatRevenue(2.7e27));
    expect(worth.querySelector('[aria-hidden="true"]')!.textContent).toBe(formatRevenueShort(2.7e27));
    expect(worth.querySelector('.rg-sr')!.textContent).toBe(formatRevenue(2.7e27));
    const rate = el.querySelector('[data-ladder="glass"] small .rg-rev')!;
    expect(rate.querySelector('[aria-hidden="true"]')!.textContent).toBe(`${formatRevenueShort(1e23)}/s`);
    expect(rate.querySelector('.rg-sr')!.textContent).toBe(`${formatRevenue(1e23)} per second`);
  });

  it("a rival's district is locked (with its overtake rate) until overtaken; only an open district is a button", () => {
    const { el } = screen();
    const lens = el.querySelector('[data-district="lens"]')!;
    expect(lens.textContent).toContain(`Locked · overtake at ${formatRevenue(5.5e6)}/s`);
    expect(lens.querySelector('button')).toBeNull();
    expect([...el.querySelectorAll('[data-district] button')].map(b => (b.closest('[data-district]') as HTMLElement).dataset.district)).toEqual(['boilers']);
    expect(el.querySelector('[data-district="agency"]')!.textContent).toContain('kept as a brand');
  });

  it('only the next rival ahead shows; those further ahead collapse to one line (map and ladder); overtaken and acquired stay', () => {
    const { el } = screen();
    expect(el.querySelector('[data-district="furnace"]')).toBeNull();
    expect(el.querySelector('[data-ladder="foundry"]')).toBeNull();
    expect([...el.querySelectorAll('[data-more-ahead]')].map(e => e.textContent)).toEqual(['1 more district ahead', '1 more rival ahead']); // not the same line twice
    expect(el.querySelector('[data-ladder="you"] .rg-seal.is-you img')!.getAttribute('src')).toContain('/town/headoffice-base'); // the player's own street
    expect([...el.querySelectorAll('[data-ladder]')].map(e => (e as HTMLElement).dataset.ladder)).toEqual(['glass', 'you', 'boiler', 'temps']);
    expect(el.querySelector('[data-ladder="temps"]')!.textContent).toContain('Acquired');
    expect(el.querySelector('[data-ladder="boiler"]')!.textContent).toContain('Overtaken');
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

  it('a refusal from the engine keeps the sheet open, says why, and spends nothing', () => {
    const onAcquire = vi.fn(() => 'Need 12.0M more Revenue.');
    const { el } = screen(stubRegion(), onAcquire);
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-choice="absorb"]')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-sign]')!.click());
    expect(onAcquire).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[data-acquire]')).not.toBeNull();
    expect(el.querySelector('[data-refused]')!.textContent).toBe('Not signed: Need 12.0M more Revenue.');
  });
});

describe('embedded (the Enterprise screen\'s Regions tab)', () => {
  let root: Root | null = null, host: HTMLElement | null = null;
  afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; });
  const mount = (onAcquire: (id: string, c: 'absorb' | 'brand') => string | void, onSay = vi.fn()) => {
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    reactAct(() => root!.render(<Regions embedded view={stubRegion()} quoteFor={id => (id === 'boilers' ? stubQuote() : null)} onAcquire={onAcquire} onSay={onSay} />));
    return { el: host, onSay };
  };

  it('a section under the host\'s header: no main, no h1, no live region of its own', () => {
    const { el } = mount(() => {});
    const rg = el.querySelector('[data-screen="regions"]')!;
    expect(rg.tagName).toBe('SECTION');
    expect(rg.getAttribute('aria-label')).toBe('Regions');
    expect(el.querySelector('main, h1')).toBeNull();
    expect(el.querySelectorAll('h2').length).toBeGreaterThan(0);
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    expect(el.querySelector('[aria-live], [role="status"], [aria-modal]')).toBeNull();
  });

  it('the sheet sits in the flow in place of the map and ladder; Sign tells the host, and focus returns to the district', () => {
    const { el, onSay } = mount(() => {});
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    expect(el.querySelector('.rg-sheet-wrap')).toBeNull();
    expect(el.querySelector('.rg-sheet.is-inline')).not.toBeNull();
    expect(el.querySelector('.rg-map, .rg-ladder')).toBeNull();
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-choice="brand"]')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-sign]')!.click());
    expect(onSay).toHaveBeenCalledWith('Signed: Fourth district, kept as a brand.');
    expect(el.querySelector('.rg-map')).not.toBeNull();
    expect(document.activeElement?.closest('[data-district]')?.getAttribute('data-district')).toBe('boilers');
  });

  it('a refusal goes to the host\'s live line and stays on the sheet', () => {
    const { el, onSay } = mount(() => 'Already acquired.');
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-district="boilers"] button')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-choice="absorb"]')!.click());
    reactAct(() => el.querySelector<HTMLButtonElement>('[data-sign]')!.click());
    expect(onSay).toHaveBeenCalledWith('Not signed: Already acquired.');
    expect(el.querySelector('[data-refused]')!.textContent).toBe('Not signed: Already acquired.');
  });
});

describe('RegionsLive on the regions engine', () => {
  let root: Root | null = null, host: HTMLElement | null = null;
  afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; });
  const T0 = 5_000_000;
  /** A company whose home street runs supervised at `level` (as H1's engine tests build it). */
  const strong = (level: number, cash: number): Enterprise => {
    const s = newEnterprise(T0);
    return { ...s, econ: { ...s.econ, cash, ops: Object.fromEntries(businessIds().map(id => [id, { level, auto: true, running: true, progress: 0 }])) } };
  };
  const r2 = ENTERPRISE.regions[0]!;
  const passing = (() => { for (let l = 1; l <= ENTERPRISE.maxLevel; l++) if (autoRate(strong(l, 0).econ) >= r2.rival.rate) return l; throw new Error('none'); })();

  it('a new company: every rival district locked at its rating; no offer to make', () => {
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    reactAct(() => root!.render(<RegionsLive state={newEnterprise(T0)} onState={() => {}} now={() => T0} />));
    expect(host.querySelectorAll('[data-district] button')).toHaveLength(0);
    expect(host.querySelector(`[data-district="${r2.id}"]`)!.textContent).toContain(`overtake at ${formatRevenue(r2.rival.rate)}/s`);
  });

  it('overtaken: the engine\'s quote (its own effects text), and Sign hands the host the acquired company', () => {
    const s = settle(strong(passing, r2.acquirePrice * 2), T0 + 1000).state;
    const onState = vi.fn();
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    reactAct(() => root!.render(<RegionsLive state={s} onState={onState} now={() => T0 + 1000} />));
    reactAct(() => host!.querySelector<HTMLButtonElement>(`[data-district="${r2.id}"] button`)!.click());
    const sheet = host.querySelector(`[data-acquire="${r2.id}"]`)!;
    expect(sheet.textContent).toContain(`Price${formatRevenue(r2.acquirePrice)}`);
    expect(sheet.querySelector('[data-choice="brand"]')!.textContent).toMatch(/for good/);
    reactAct(() => sheet.querySelector<HTMLButtonElement>('[data-choice="brand"]')!.click());
    reactAct(() => sheet.querySelector<HTMLButtonElement>('[data-sign]')!.click());
    expect(onState).toHaveBeenCalledTimes(1);
    const next = onState.mock.calls[0]![0] as Enterprise;
    expect(next.econ.regions?.acquired).toContain(r2.id);
    expect(next.econ.regions?.kept?.[r2.id]).toBe('brand');
    expect(host.querySelector('[data-acquire]')).toBeNull();
  });
});
