// @vitest-environment jsdom
// Competitor Analysis v2, phase P5 (docs/58 §3.5, §8, §13; change 20261225-claude-ca-v2-p5-001): the screen's campaign
// pieces. An elite's intro names its trait; the Nemesis takes day 20; the CEO's intro gives phase 1 and the boardroom
// rule, the phase card plays between the two chained fights and the bar keeps the CEO's whole HP; the Field Report
// shows the dossier stars and their Intel; filing lands back on the Competitor Map with the next rival open. axe clean.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { beginVisit, deptAt, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeNow = async () => { vi.useRealTimers(); try { return (await axe.run(document.body, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`); } finally { vi.useFakeTimers(); } };
const EMOJI = /\p{Extended_Pictographic}/u;

function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return { ...base, siteVisits: deptAt(base, 0)! };
}
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); window.localStorage.clear(); });
function screen(start: CompanyState, prefs: { auto: boolean; speed: 1 | 2 | 4 }) {
  window.localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify(prefs));
  let c = start;
  const act: Act = fn => { c = fn(c); render(); };
  const view = (x: CompanyState): ReactElement => <SiteVisitScreen company={x} act={act} onClose={() => {}} />;
  const render = () => reactAct(() => root.render(view(c)));
  render();
  return { get: () => c };
}
const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T & HTMLElement>(sel);
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
function advanceUntil(pred: () => boolean, maxMs = 120_000, step = 50): boolean { for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); } return pred(); }
const strong = { level: 30, owned: { fireball: 5, ice_shard: 5, meteor: 5, chain_lightning: 5, office_snack_stash: 5, ergonomic_workshop: 5, mandatory_fun_day: 5 } };
/** A visit standing on the morning of `day` with a strong build (the screen then plays that day under Auto). */
function onDay(c: CompanyState, cls: ClassId, day: number, extra: Partial<SiteVisitState> = {}): CompanyState {
  const s = beginVisit(c, { card: `card-${cls}`, cls, name: 'Agent Test', look: pickAppearance(cls, 'x') }, 0, { chapter: 1 });
  const v = s.siteVisit!;
  return { ...s, siteVisit: { ...v, day, stage: 'morning', kinds: Array.from({ length: day - 1 }, () => 'enemy' as const), ...strong, hp: 99_999, ...extra } };
}

describe('the campaign on the Site Visit screen (docs/58 §8, §13)', () => {
  it('an elite\u2019s intro names its trait; the Nemesis takes day 20 with its own intro', () => {
    vi.useFakeTimers();
    screen(onDay(at('ui-elite'), 'mage', 10), { auto: true, speed: 4 });
    expect(advanceUntil(() => !!q('[data-intro]'), 20_000)).toBe(true);
    expect(q('[data-intro]')!.dataset.intro).toBe('elite');
    expect(q('.sv-intro .sv-traitline')!.textContent).toMatch(/Trait: Locked Up, braces behind a shield/);
    expect(q('.sv-intro h3')!.textContent).toBe('Head Caretaker');
    reactAct(() => root.unmount()); root = createRoot(host);
    screen(onDay({ ...at('ui-nem'), nemesis: { met: 1, at: 4, beaten: 0, escaped: 0 } }, 'mage', 20), { auto: true, speed: 4 });
    expect(advanceUntil(() => !!q('[data-intro]'), 20_000)).toBe(true);
    expect(q('[data-intro]')!.dataset.intro).toBe('nemesis');
    expect(q('.sv-intro .sv-kicker')!.textContent).toMatch(/THE NEMESIS/);
  });

  it('the CEO: intro with phase 1 and the rule, the phase card between two fights, the whole-HP bar, CEO DOWN', async () => {
    vi.useFakeTimers();
    const h = screen(onDay(at('ui-ceo'), 'mage', 30), { auto: true, speed: 4 });
    expect(advanceUntil(() => !!q('[data-intro]'), 20_000)).toBe(true);
    expect(q('[data-intro]')!.dataset.intro).toBe('lord');
    expect(q('.sv-intro h3')!.textContent).toBe('Mortimer Coalbrook');
    expect(q('.sv-intro .sv-traitline')!.textContent).toMatch(/Phase 1: Cost Control.*Rule: Lights off/);
    expect(h.get().siteVisit!.last!.phases).toHaveLength(1);
    // Phase 1 plays with the CEO's bar as the top half of its HP.
    expect(advanceUntil(() => !!q('.sv-battle [data-phase-bar]'), 20_000)).toBe(true);
    const width = () => parseFloat((q('.sv-battle [data-role="lord"] .sv-hpb i') as HTMLElement).style.width);
    expect(width()).toBeGreaterThan(95);
    expect(advanceUntil(() => !!q('[data-phase-card]'), 120_000)).toBe(true);
    expect(q('[data-phase-card]')!.textContent).toMatch(/PHASE 2.*Redundancy Round/);
    // axe runs on real timers, which drops the card's pending timer: a tap on the card goes on, as a player can.
    expect(await axeNow()).toEqual([]);
    reactAct(() => { q<HTMLButtonElement>('[data-phase-card]')!.click(); });
    expect(advanceUntil(() => !!q('.sv-battle [data-role="lord"]'), 20_000)).toBe(true);
    expect(width()).toBeLessThanOrEqual(50.5);
    expect(advanceUntil(() => q('[data-banner]')?.dataset.banner === 'CEO DOWN', 120_000)).toBe(true);
    expect(h.get().siteVisit!.tally.bosses).toBe(1);
    expect(h.get().siteVisit!.notes.some(n => /Mortimer Coalbrook: "Who approved this visit/.test(n.s))).toBe(true);
  }, 60_000);

  it('the Field Report shows the dossier stars and their Intel; filing lands on the map with the next rival open', async () => {
    vi.useFakeTimers();
    const start = onDay(at('ui-report'), 'mage', 30);
    const h = screen({ ...start, siteVisit: { ...start.siteVisit!, tally: { ...start.siteVisit!.tally, fixedElites: 2, re: 0.7 } } }, { auto: true, speed: 4 });
    expect(advanceUntil(() => h.get().siteVisit?.stage === 'dusk' && h.get().siteVisit?.day === 30, 200_000)).toBe(true);
    // Clock out at the end of day 30 from the menu.
    advanceUntil(() => q('[data-site-visit]')?.dataset.phase === 'sheet', 20_000);
    reactAct(() => { q<HTMLButtonElement>('[data-menu]')!.click(); });
    reactAct(() => { q<HTMLButtonElement>('[data-clock-out]')!.click(); });
    expect(advanceUntil(() => !!q('[data-sheet="report"]'), 20_000)).toBe(true);
    const report = q('[data-sheet="report"]')!;
    expect(report.textContent).toMatch(/Brimstone Solutions/);
    expect(report.textContent).toMatch(/Their savings are real/);
    expect(report.querySelector('[data-report="stars"]')!.textContent).toMatch(/2\/3/);
    expect(report.querySelector('[data-report="intel-points"]')!.textContent).toMatch(/\+40/);
    expect(q('[data-chapter-opened]')!.textContent).toMatch(/Undertow Logistics/);
    expect(await axeNow()).toEqual([]);
    expect(EMOJI.test(document.body.textContent ?? '')).toBe(false);
    reactAct(() => { q<HTMLButtonElement>('[data-file-report]')!.click(); });
    expect(h.get().siteVisit).toBeUndefined();
    expect(q('[data-stop-line]')!.textContent).toMatch(/40 Intel\. A good place to stop/);
    expect(q('[data-pin="1"] .sv-pin-done')).toBeTruthy();
    expect(q('[data-pin="2"]')!.hasAttribute('data-current')).toBe(true);
    expect(q('.sv-chip-intel')!.getAttribute('aria-label')).toBe('Intel: 40');
    reactAct(() => { q<HTMLButtonElement>('[data-pin="1"]')!.click(); });
    expect(q('[data-ceo-phases]')!.textContent).toMatch(/Phase 2 .Redundancy Round./);
    expect(await axeNow()).toEqual([]);
  }, 120_000);
});
