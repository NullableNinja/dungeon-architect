// @vitest-environment jsdom
// v1 Competitor Analysis (docs/54, change 20261225-claude-site-visit-build-001): the Site Visit screen. The HQ and
// Company entry rows, the applicants, a whole visit played by Auto at 4× (the walk, the d20, fights in the scene, the
// 1-of-3 pick, the sheets, the Field Report), manual play (Next day, a pick that waits, Red Tape), Auto-pick after 2.2 s
// unless tapped, reduced motion, axe (structure, names, roles), no emoji, 44 px targets and 12 px text in the stylesheet.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { PACE } from '../src/v04/engine/siteVisitData';
import { cardEffect, cardName } from '../src/v04/engine/siteVisitText';
import { readMs } from '../src/v04/ui/siteVisit/VisitSheets';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { EVERYTHING, hqGroups } from '../src/v04/ui/rooms';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';
import { backStack } from '../src/v04/ui/nav';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeRun = async (el: Element) => (await axe.run(el, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`);
const EMOJI = /\p{Extended_Pictographic}/u;

function at(seed: string, wins = 3): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  return { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: wins }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
}
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); window.localStorage.clear(); });
function harness(start: CompanyState, view: (c: CompanyState, act: Act) => ReactElement) {
  let c = start;
  const act: Act = fn => { c = fn(c); render(); };
  const render = () => reactAct(() => root.render(view(c, act)));
  render();
  return { get: () => c, set: (fn: (c: CompanyState) => CompanyState) => { c = fn(c); render(); } };
}
/** axe schedules its own timers: run it on real timers at a moment the screen has none pending (a sheet waiting for you). */
async function axeNow(): Promise<string[]> { vi.useRealTimers(); try { return await axeRun(document.body); } finally { vi.useFakeTimers(); } }
const screen = (start: CompanyState, prefs: { auto: boolean; speed: 1 | 2 | 4 }) => {
  window.localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify(prefs));
  const closed = { n: 0 };
  const h = harness(start, (c, act) => <SiteVisitScreen company={c} act={act} onClose={() => { closed.n += 1; }} />);
  return { ...h, closed };
};
const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T & HTMLElement>(sel);
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
/** v2 (docs/58 §3.5): the department opens on the Competitor Map; a pin opens the rival's dossier, then Choose an agent. */
function toApplicants(chapter = 1) {
  reactAct(() => { q<HTMLButtonElement>(`[data-pin="${chapter}"]`)!.click(); });
  reactAct(() => { q<HTMLButtonElement>('[data-choose-agent]')!.click(); });
}
const startHere = () => { if (!q('[data-start-visit]')) toApplicants(); reactAct(() => { q<HTMLButtonElement>('[data-start-visit]')!.click(); }); };
/** Advance in small steps until `pred` (or give up after `maxMs`). */
function advanceUntil(pred: () => boolean, maxMs = 120_000, step = 60): boolean {
  for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); }
  return pred();
}

describe('the entry points: HQ › Company and the Company HQ directory', () => {
  it('the department row appears at the 3rd win in Dungeon 4, with its Spotlight hook', () => {
    harness(at('row-early', 2), (c, act) => <CompanyScreen company={c} act={act} />);
    expect(q('[data-spot="site-visits"]')).toBeNull();
    reactAct(() => root.render(<CompanyScreen company={at('row', 3)} act={() => {}} />));
    const row = q('[data-spot="site-visits"]')!;
    expect(row.textContent).toMatch(/Competitor Analysis/);
    expect(row.textContent).toMatch(/30-day Site Visit · 1 Travel Voucher/);
  });
  it('the HQ directory lists Competitor Analysis under Head office (locked with its rule until then); the A to Z index finds it', () => {
    const row = (c: CompanyState) => hqGroups(c, 0, '2026-12-25').flatMap(g => g.rows).find(r => r.id === 'site_visit')!;
    expect(row(at('hq-early', 2)).locked).toBe('Opens after 3 wins in Dungeon 4');
    const open = row(at('hq', 3));
    expect(open.locked).toBeUndefined();
    expect(open.target).toEqual({ room: 'competitor' }); // S5 (Tommy, 2026-12-26): Competitor Analysis is its own room
    expect(open.note).toBe('1 voucher');
    expect(EVERYTHING.find(e => e.feature === 'site_visits')?.target).toEqual({ room: 'competitor' });
  });
});

describe('the Site Visit screen', () => {
  it('the department: three applicants from Case Files, the voucher tray, and Start (axe clean, no emoji)', async () => {
    const h = screen(at('dept'), { auto: false, speed: 1 });
    const dialog = q('[role="dialog"][aria-label="Competitor Analysis"]')!;
    expect(dialog).toBeTruthy();
    // The Competitor Map: eight pins, the first open and current, the rest locked; the campaign strip.
    const pins = [...document.querySelectorAll<HTMLButtonElement>('[data-pin]')];
    expect(pins).toHaveLength(8);
    expect(pins[0]!.hasAttribute('data-current')).toBe(true);
    expect(pins.slice(1).every(p => p.hasAttribute('data-locked'))).toBe(true);
    expect(q('[data-campaign]')!.textContent).toMatch(/0 of 8 rivals beaten, 0 of 24 stars/);
    expect(await axeRun(document.body)).toEqual([]);
    // A locked rival's dossier shows how to open it and cannot start a visit.
    reactAct(() => { pins[3]!.click(); });
    expect(q('[data-sheet="dossier"]')!.textContent).toMatch(/Gildmaw Capital/);
    expect(q<HTMLButtonElement>('[data-choose-agent]')!.disabled).toBe(true);
    expect(q('[data-dossier-close]')).toBeNull(); // K1 Phase 3.1: under the GO bar its ‹ Back closes the step (the in-page back hides)
    reactAct(() => { backStack.pop(); });
    reactAct(() => { pins[0]!.click(); });
    const dossier = q('[data-sheet="dossier"]')!;
    expect(dossier.textContent).toMatch(/Brimstone Solutions/);
    expect(dossier.textContent).toMatch(/Mortimer Coalbrook/);
    expect(q('[data-ceo-phases]')!.textContent).toMatch(/Phase 2: classified/);
    expect(dossier.querySelectorAll('.sv-objectives li')).toHaveLength(3);
    expect(await axeRun(document.body)).toEqual([]);
    reactAct(() => { q<HTMLButtonElement>('[data-choose-agent]')!.click(); });
    expect(q('[data-sheet="applicants"]')!.textContent).toMatch(/Brimstone Solutions/);
    const apps = [...document.querySelectorAll<HTMLButtonElement>('[data-applicant]')];
    expect(apps).toHaveLength(3);
    expect(apps.map(a => a.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    reactAct(() => { apps[2]!.click(); });
    expect(apps[2]!.getAttribute('aria-pressed')).toBe('true');
    expect(document.body.textContent).toMatch(/1 Travel Voucher/);
    expect(await axeRun(document.body)).toEqual([]);
    expect(EMOJI.test(document.body.textContent ?? '')).toBe(false);
    startHere();
    expect(h.get().siteVisit?.agent.cls).toBe(apps[2]!.dataset.applicant);
    expect(h.get().siteVisit?.stage).toBe('morning');
  });

  it('Auto at 4× plays a whole visit to the Field Report: the walk, the d20, fights in the scene, picks and the sheets', async () => {
    vi.useFakeTimers();
    const h = screen(at('auto4'), { auto: true, speed: 4 });
    startHere();
    const seen = new Set<string>();
    const look = () => {
      if (q('.sv-die')) seen.add('die');
      if (q('.sv-rollchip')) seen.add('chip');
      if (q('.sv-battle')) seen.add('battle');
      if (q('.sv-battle .sv-hpb')) seen.add('hp-bars');
      if (q('[data-sheet="pick"]')) seen.add('pick');
      if (q('[data-sheet="pick"] [data-auto]')) seen.add('auto-highlight');
      if (q('[data-sheet="treasure"]')) seen.add('treasure');
      if (q('[data-sheet="break-room"]')) seen.add('break-room');
      if (q('[data-sheet="shop"]')) seen.add('shop');
      if (q('[data-sheet="mystery"]')) seen.add('mystery');
      if (q('[data-intro]')) seen.add(`intro-${q('[data-intro]')!.dataset.intro}`);
      if (q('[data-banner]')) seen.add('banner');
      if (q('[data-site-visit][data-phase="walk"]')) seen.add('walk');
      if (q('.sv-num')) seen.add('numbers');
      return !!q('[data-sheet="report"]');
    };
    // Onboarding plays from day 1; then the visit jumps to day 7 (an elite on day 10) so the test stays short.
    expect(advanceUntil(() => { look(); return h.get().siteVisit?.stage === 'dusk'; }, 60_000, 50)).toBe(true);
    h.set(c => ({ ...c, siteVisit: { ...c.siteVisit!, day: 7, kinds: ['start', 'enemy', 'treasure', 'enemy', 'shrine', 'enemy'] } }));
    const done = advanceUntil(look, 30 * 60_000, 120);
    expect(done).toBe(true);
    expect(h.get().siteVisit!.stage).toBe('over');
    for (const k of ['die', 'chip', 'battle', 'hp-bars', 'pick', 'auto-highlight', 'walk', 'numbers', 'banner', 'intro-elite']) expect([...seen], k).toContain(k);
    expect(h.get().siteVisit!.day).toBeGreaterThanOrEqual(10);
    // The Field Report: axe clean; filing pays and says it is a good place to stop. The next visit never starts by itself.
    expect(await axeNow()).toEqual([]);
    expect(EMOJI.test(document.body.textContent ?? '')).toBe(false);
    const gold = h.get().gold;
    reactAct(() => { q<HTMLButtonElement>('[data-file-report]')!.click(); });
    expect(h.get().siteVisit).toBeUndefined();
    expect(h.get().gold).toBeGreaterThan(gold);
    expect(q('[data-stop-line]')?.textContent).toMatch(/good place to stop/);
    tick(60_000);
    expect(h.get().siteVisit).toBeUndefined();
  }, 120_000);

  it('Auto off: Next day starts each day, a pick waits for a tap, and Red Tape offers −1 / Keep / +1 after the die lands', async () => {
    vi.useFakeTimers();
    const h = screen(at('manual'), { auto: false, speed: 2 });
    startHere();
    const go = q<HTMLButtonElement>('[data-next-day]')!;
    expect(go.disabled).toBe(false);
    expect(go.textContent).toBe('Start day 1');
    tick(5000);
    expect(q('[data-sheet="pick"]')).toBeNull(); // nothing happens until you tap
    reactAct(() => { go.click(); });
    expect(advanceUntil(() => !!q('[data-sheet="pick"]'), 10_000)).toBe(true);
    tick(PACE.pickMs * 3);
    expect(h.get().siteVisit!.stage).toBe('pick'); // no Auto-pick with Auto off
    expect(await axeNow()).toEqual([]);
    const card = q<HTMLButtonElement>('[data-sheet="pick"] [data-card]')!;
    const id = card.dataset.card!;
    reactAct(() => { card.click(); });
    expect(q('.sv-stamp')?.textContent).toBe('FILED');
    tick(PACE.stampMs + 50);
    expect(h.get().siteVisit!.owned[id]).toBe(1);
    expect(h.get().siteVisit!.stage).toBe('dusk');
    // Day 2 on: tap Next day, the die lands, and Red Tape waits for a choice.
    let nudged = false;
    for (let i = 0; i < 40 && !nudged; i++) {
      const v = h.get().siteVisit!;
      if (v.stage === 'dusk' || v.stage === 'morning') { reactAct(() => { q<HTMLButtonElement>('[data-next-day]')!.click(); }); }
      advanceUntil(() => !!q('.sv-nudge') || ['pick', 'event', 'door', 'dusk', 'over'].includes(h.get().siteVisit!.stage) && !q('[data-site-visit][data-phase="landed"]'), 15_000);
      if (q('.sv-nudge')) {
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('.sv-nudge button')];
        expect(buttons.length).toBeGreaterThanOrEqual(2);
        expect(await axeNow()).toEqual([]);
        const up = buttons.find(b => b.dataset.nudge === '1') ?? buttons.find(b => b.dataset.nudge === '-1')!;
        const before = h.get().siteVisit!.redTape;
        reactAct(() => { up.click(); });
        expect(h.get().siteVisit!.redTape).toBe(before - 1);
        nudged = true;
      }
      // clear whatever the day asked for, by tapping the first choice
      for (let k = 0; k < 6; k++) {
        tick(2000);
        const s = h.get().siteVisit!.stage;
        if (s === 'pick') reactAct(() => { q<HTMLButtonElement>('[data-sheet="pick"] [data-card]')?.click(); });
        else if (s === 'event') reactAct(() => { q<HTMLButtonElement>('.sv-sheet [data-walk]')?.click(); });
        else if (s === 'door') reactAct(() => { q<HTMLButtonElement>('[data-door="walk"]')?.click(); });
        else break;
      }
    }
    expect(nudged).toBe(true);
  }, 120_000);

  it('Auto-pick takes the highlighted card once it has had time to be read unless you tap one first', () => {
    vi.useFakeTimers();
    const h = screen(at('autopick'), { auto: true, speed: 1 });
    startHere();
    expect(advanceUntil(() => !!q('[data-sheet="pick"]'), 10_000, 20)).toBe(true);
    const hi = q('[data-sheet="pick"] [data-auto]')!;
    expect(hi).toBeTruthy();
    // Tommy's playtest: Auto waits long enough to read the highlighted card (230 ms a word, 2.2 s to 6 s at 1x).
    const id = hi.getAttribute('data-card')!;
    const wait = readMs(`${cardName(id)} ${cardEffect(id)}`, 1, PACE.pickMs);
    expect(wait).toBeGreaterThanOrEqual(PACE.pickMs);
    tick(wait - 200);
    expect(q('.sv-stamp')).toBeNull();
    tick(250);
    expect(q('.sv-stamp')?.textContent).toBe('AUTO');
    tick(PACE.stampMs + 50);
    expect(h.get().siteVisit!.owned[hi.getAttribute('data-card')!]).toBe(1);
    // A tap before the bar fills overrules it.
    const h2 = screen(at('autopick-tap'), { auto: true, speed: 1 });
    startHere();
    expect(advanceUntil(() => !!q('[data-sheet="pick"]'), 10_000, 20)).toBe(true);
    const other = [...document.querySelectorAll<HTMLButtonElement>('[data-sheet="pick"] [data-card]')].find(b => !b.hasAttribute('data-auto'))!;
    tick(1000);
    reactAct(() => { other.click(); });
    tick(PACE.pickMs + PACE.stampMs);
    expect(h2.get().siteVisit!.owned[other.dataset.card!]).toBe(1);
  });

  it('the controls: Auto, 1×/2×/4× and the menu (reduced motion, clock out, back to HQ); 44 px and 12 px in the stylesheet', async () => {
    vi.useFakeTimers();
    const h = screen(at('controls'), { auto: false, speed: 1 });
    startHere();
    reactAct(() => { q<HTMLButtonElement>('[data-mode-chip]')!.click(); }); // v2 P10 [C10]: one mode chip opens Auto, Watch, speed and the preset
    const auto = q<HTMLButtonElement>('[data-auto-toggle]')!;
    expect(auto.getAttribute('aria-pressed')).toBe('false');
    reactAct(() => { auto.click(); });
    expect(auto.getAttribute('aria-pressed')).toBe('true');
    expect(q<HTMLButtonElement>('[data-next-day]')!.disabled).toBe(true);
    reactAct(() => { q<HTMLButtonElement>('[data-speed="4"]')!.click(); });
    expect(q('[data-speed="4"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(window.localStorage.getItem('dungeon-architect:site-visit:prefs')!)).toEqual({ auto: true, speed: 4 });
    expect(q('[data-mode-chip]')!.textContent).toBe('Auto4x');
    reactAct(() => { q<HTMLButtonElement>('[data-mode-close]')!.click(); });
    reactAct(() => { q<HTMLButtonElement>('[data-menu]')!.click(); });
    const sw = q<HTMLButtonElement>('[role="switch"]')!;
    reactAct(() => { sw.click(); });
    expect(q('.sv-root')!.classList.contains('sv-rm')).toBe(true);
    expect(await axeNow()).toEqual([]);
    reactAct(() => { q<HTMLButtonElement>('[data-clock-out]')!.click(); });
    expect(h.get().siteVisit!.stage).toBe('over');
    expect(advanceUntil(() => !!q('[data-sheet="report"]'), 10_000)).toBe(true);
    reactAct(() => { q<HTMLButtonElement>('[data-menu]')!.click(); });
    reactAct(() => { q<HTMLButtonElement>('[data-leave]')!.click(); });
    expect(h.closed.n).toBe(1);
    const css = readFileSync('src/v04/ui/siteVisit/siteVisit.css', 'utf8') as string;
    for (const m of css.matchAll(/font-size:\s*([0-9.]+)rem|font: \d{3} ([0-9.]+)rem/g)) expect(Number(m[1] ?? m[2])).toBeGreaterThanOrEqual(0.75);
    expect(css).not.toMatch(/font-size:\s*([0-9]|1[01])px|font: \d{3} ([0-9]|1[01])px/);
    for (const [sel, rule] of [['.sv-icon-btn', 'width: 44px; height: 44px'], ['.sv-seg button', 'height: 46px'], ['.sv-toggle', 'height: 50px'], ['.sv-go', 'height: 54px'], ['.sv-btn', 'min-height: 48px'],
      ['.sv-card-btn', 'min-height: 74px'], ['.sv-nudge button', 'height: 52px'], ['.sv-sw', 'height: 44px'], ['.sv-chip', 'min-height: 44px']] as const) {
      expect(css, sel).toMatch(new RegExp(`${sel.replace(/[.[\]]/g, m => `\\${m}`)} \\{[^}]*${rule}`));
    }
  });
});
