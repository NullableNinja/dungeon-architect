// @vitest-environment jsdom
// E3c · the season room: pass claims, the Executive Track locked, opening a Swag Bag, Swap, the calendar, the finale.
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newLiveEvents } from '../src/v04/engine/liveEvents';
import { finaleDay, getSeason, seasonOnTrackStep, seasonStartDay, seasonTick, withSeason } from '../src/v04/engine/liveEvents/season';
import { SeasonScreen, SeasonStrip } from '../src/v04/ui/liveEvents/season/SeasonScreen';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const S1 = seasonStartDay(1);
const base = (): CompanyState => ({ ...newCompany('season-ui'), liveEvents: newLiveEvents(S1 - 2) });

let host: HTMLDivElement | null = null;
afterEach(() => { host?.remove(); host = null; });
function mount(start: CompanyState, day: number) {
  const out = { c: start };
  function Harness() { const [c, set] = useState(start); out.c = c; return <SeasonScreen company={c} localDay={day} now={0} onChange={set} />; }
  host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(<Harness />));
  const q = (sel: string) => host!.querySelector(sel) as HTMLElement | null;
  const all = (sel: string) => [...host!.querySelectorAll(sel)] as HTMLElement[];
  const click = (el: HTMLElement | null | undefined) => { expect(el).toBeTruthy(); act(() => el!.click()); };
  const button = (text: RegExp) => all('button').find(b => text.test(b.textContent ?? ''));
  return { out, q, all, click, button };
}

describe('the season room', () => {
  it('before Season 1 says when it starts, without a countdown', () => {
    const html = renderToStaticMarkup(<SeasonScreen company={base()} localDay={S1 - 2} now={0} onChange={() => {}} />);
    expect(html).toContain('Season 1 starts Monday 28 Dec');
    expect(renderToStaticMarkup(<SeasonStrip company={base()} localDay={S1 - 2} />)).toContain('Starts Monday 28 Dec');
  });
  it('the strip says when the season runs until, in plain ink', () => {
    const c = seasonTick(base(), S1 + 9, 0);
    const html = renderToStaticMarkup(<SeasonStrip company={c} localDay={S1 + 9} />);
    expect(html).toContain('Season 1 · Onboarding Season');
    expect(html).toContain('Week 2 of 7 · runs until 14 Feb');
    expect(html).not.toMatch(/last chance|hurry/i);
  });
  it('claims a reached Payroll tier; the Executive Track is shown and locked', () => {
    const u = mount(seasonOnTrackStep(base(), S1, 3), S1);
    expect(u.all('.is-exec')).toHaveLength(30);
    expect(u.q('.sz-tier--head')!.textContent).toContain('Executive Track');
    expect(u.q('.sz-tier--head .k-lockchip')!.textContent).toContain('Comes with the app');
    expect(u.q('[data-tier="1"] .is-exec')!.getAttribute('aria-label')).toContain('Comes with the app');
    expect(u.q('[data-tier="1"] .is-exec button')).toBeNull();
    const gems = u.out.c.gems;
    u.click(u.q('[data-tier="1"] .sz-claim'));
    expect(u.out.c.gems).toBe(gems + 9);
    expect(u.q('[data-season-note]')!.textContent).toContain('Tier 1');
    expect(u.q('[data-tier="1"]')!.textContent).toContain('Claimed');
    expect(u.q('[data-tier="2"] .sz-claim')).toBeNull();
  });
  it('opens a Swag Bag into the album with a skippable reveal', () => {
    const c0 = seasonTick(base(), S1, 0);
    const u = mount({ ...c0, liveEvents: { ...c0.liveEvents!, swag: 2 } }, S1);
    u.click(u.button(/^Album$/));
    expect(u.all('[data-page]')).toHaveLength(4);
    expect(u.q('[data-page="0"]')!.textContent).toContain('featured ×2');
    u.click(u.button(/Open a Swag Bag/));
    expect(u.all('[data-reveal]')).toHaveLength(3);
    expect(u.out.c.liveEvents!.swag).toBe(1);
    u.click(u.button(/Open the next bag/));
    expect(u.out.c.liveEvents!.swag).toBe(0);
    u.click(u.button(/^Done$/));
    expect(u.q('[aria-label="Swag Bag opened"]')).toBeNull();
    expect(u.all('.sz-sticker:not(.is-missing)').length).toBeGreaterThan(0);
  });
  it('swaps Swap Points for a chosen missing sticker', () => {
    let c = seasonTick(base(), S1, 0);
    c = withSeason(c, { ...getSeason(c)!, swapPoints: 30 });
    const u = mount(c, S1);
    u.click(u.button(/^Album$/));
    u.click(u.button(/^Swap$/));
    expect(u.q('[data-swap="8"]')!.hasAttribute('disabled')).toBe(true); // a 5★ costs 45
    u.click(u.q('[data-swap="0"]'));
    expect(getSeason(u.out.c)!.swapPoints).toBe(20);
    expect(getSeason(u.out.c)!.albums.onboarding!.have[0]).toBe(1);
  });
  it('shows the 7-week calendar with the encores and the All-Hands', () => {
    const u = mount(seasonTick(base(), S1 + 15, 0), S1 + 15);
    u.click(u.button(/^Calendar$/));
    const weeks = u.all('[data-week]').map(w => w.textContent ?? '');
    expect(weeks).toHaveLength(7);
    expect(weeks[0]).toContain('Shred Week');
    expect(weeks[4]).toContain('The Office Party (encore)');
    expect(weeks[6]).toContain('The All-Hands + season finale');
    expect(u.q('[data-week="3"]')!.className).toContain('is-now');
  });
  it('The Year in Review opens after the finale and closes for good', () => {
    const c = seasonTick(seasonOnTrackStep(base(), S1, 10), finaleDay(1), 0);
    const u = mount(c, finaleDay(1));
    expect(u.q('[data-finale="1"]')!.textContent).toContain('Tier 4 of 30');
    expect(u.q('[data-finale="1"]')!.textContent).toContain('4 unclaimed tiers');
    u.click(u.button(/On to The Restructuring/));
    expect(u.q('[data-finale]')).toBeNull();
    expect(getSeason(u.out.c)!.pendingFinale).toBeUndefined();
  });
});

describe('the one-line mount', () => {
  it('the preview clock reads Season 1 before it opens, and agrees with the real date after', async () => {
    const { seasonDay } = await import('../src/v04/ui/liveEvents/season/SeasonRoom');
    const before = new Date(2026, 11, 26, 12), after = new Date(2027, 0, 5, 12);
    expect(seasonDay(before, true)).toBe(S1);
    expect(seasonDay(before, false)).toBe(S1 - 2);
    expect(seasonDay(after, true)).toBe(seasonDay(after, false));
  });
  it('SeasonRoom starts the season for a company whose events have started', async () => {
    const { SeasonRoom } = await import('../src/v04/ui/liveEvents/season/SeasonRoom');
    let out = base();
    function H() { const [c, set] = useState(out); out = c; return <SeasonRoom company={c} onChange={set} now={new Date(2027, 0, 5, 12).getTime()} />; }
    host = document.createElement('div'); document.body.append(host);
    act(() => createRoot(host!).render(<H />));
    expect(getSeason(out)?.season).toBe(1);
    expect(host.querySelector('[data-season-room="1"]')).toBeTruthy();
  });
});

describe('the preview test kit', () => {
  it('only the preview shows it; it starts events, grants 5 bags and 400 Merit, and the album opens', async () => {
    const { SeasonRoom, previewKit } = await import('../src/v04/ui/liveEvents/season/SeasonRoom');
    const plain = newCompany('kit');
    expect(renderToStaticMarkup(<SeasonRoom company={plain} onChange={() => {}} preview={false} now={0} />)).not.toContain('data-preview-kit');
    const now = new Date(2026, 11, 26, 12).getTime();
    let out = plain;
    function H() { const [c, set] = useState(out); out = c; return <SeasonRoom company={c} onChange={set} preview now={now} />; }
    host = document.createElement('div'); document.body.append(host);
    act(() => createRoot(host!).render(<H />));
    const grant = [...host.querySelectorAll('[data-preview-kit] button')][0] as HTMLElement;
    act(() => grant.click());
    expect(out.liveEvents!.swag).toBe(5);
    expect(out.liveEvents!.tickets).toBe(6);
    expect(getSeason(out)!.merit).toBe(400);
    expect(getSeason(out)!.season).toBe(1);
    expect(previewKit(out, S1, now).liveEvents!.swag).toBe(10);
  });
});

describe('the preview link for E3\'s entry', () => {
  it('a Season pass button opens the season room and comes back', async () => {
    const { SeasonPreviewLink } = await import('../src/v04/ui/liveEvents/season/SeasonPreviewLink');
    let out = seasonTick(base(), S1, 0);
    function H() { const [c, set] = useState(out); out = c; return <SeasonPreviewLink company={c} act={fn => set(fn)} />; }
    host = document.createElement('div'); document.body.append(host);
    act(() => createRoot(host!).render(<H />));
    const btn = [...host.querySelectorAll('button')].find(b => b.textContent === 'Season pass') as HTMLElement;
    act(() => btn.click());
    expect(host.querySelector('[data-season-room]')).toBeTruthy(); // the real date decides which season state shows
    // With the GO bar on (the default), the shared back closes it: no in-room "Back to events" button (nav case study, phase 3).
    expect([...host.querySelectorAll('button')].some(b => /Back to events/.test(b.textContent ?? ''))).toBe(false);
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(host.querySelector('[data-season-preview-link]')).toBeTruthy();
  });
});

describe('the New in preview entry', () => {
  it('is gated by liveEvents, labelled Season pass, and renders the season room (lazily)', async () => {
    const entry = (await import('../src/v04/ui/liveEvents/season/previewEntry')).default;
    expect(entry).toMatchObject({ id: 'liveEvents', order: 45, label: 'Season pass' });
    host = document.createElement('div'); document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(<>{entry.render({ company: base(), act: () => {}, onClose: () => {} })}</>); });
    for (let i = 0; i < 50 && !host.querySelector('[data-season-room]'); i++) await act(async () => { await new Promise(r => setTimeout(r, 20)); });
    expect(host.querySelector('[data-season-room]')).toBeTruthy(); // lazy: the season chunk loads when the entry opens
  }, 20_000);
  it('the hub finds it', async () => {
    const { PREVIEW_ENTRIES } = await import('../src/v04/ui/preview/PreviewHub');
    expect(PREVIEW_ENTRIES.some(e => e.label === 'Season pass')).toBe(true);
  }, 20_000); // a cold import of every preview entry can pass 5 s when this file runs alone
});

describe('kit polish', () => {
  it('the test kit leads until something is granted, then the pass comes first', async () => {
    const { SeasonRoom } = await import('../src/v04/ui/liveEvents/season/SeasonRoom');
    const now = new Date(2026, 11, 26, 12).getTime();
    let out = newCompany('order');
    function H() { const [c, set] = useState(out); out = c; return <SeasonRoom company={c} onChange={set} preview now={now} />; }
    host = document.createElement('div'); document.body.append(host);
    act(() => createRoot(host!).render(<H />));
    const first = () => host!.firstElementChild as HTMLElement;
    expect(first().hasAttribute('data-preview-kit')).toBe(true);
    act(() => (host!.querySelector('[data-preview-kit] button') as HTMLElement).click());
    expect(first().hasAttribute('data-season-room')).toBe(true);
    expect(host.lastElementChild!.hasAttribute('data-preview-kit')).toBe(true);
  });
  it('the room uses the K1 kit: room head, paper tabs, footer bar with one primary', () => {
    const u = mount(seasonOnTrackStep(base(), S1, 3), S1);
    expect(u.q('.k-head')!.textContent).toContain('Season 1');
    expect(u.all('.k-tabs [role="tab"]')).toHaveLength(3);
    expect(u.all('.k-footbar .k-btn--primary')).toHaveLength(1);
  });
  it('The Year in Review plays E7\'s season_finale cue once', async () => {
    const { playSeasonFinaleCue, seasonCueTesting } = await import('../src/v04/ui/liveEvents/season/cue');
    seasonCueTesting.reset();
    if (!seasonCueTesting.available()) { expect(playSeasonFinaleCue(1)).toBe(false); return; } // E7's music not on this branch
    expect(playSeasonFinaleCue(1)).toBe(true);
    expect(playSeasonFinaleCue(1)).toBe(false);
  });
});
