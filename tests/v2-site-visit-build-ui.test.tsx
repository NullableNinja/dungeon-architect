// @vitest-environment jsdom
// Competitor Analysis v2 P7 (docs/58 §6, §13): the build on the screen. A Merger proposal is the first card of the
// hand, marked Merger; filing it plays the Merger scene (a popup in the one overlay queue) before the day goes on; the
// Epic pity meter is on the pick sheet; a long press shreds a card; the menu holds the Auto-pick preset; the agent's
// pins are on the applicants sheet. axe clean; no text under 12 px is set in the new rules (siteVisit.css).
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { beginVisit, deptAt, maxHpOf, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { drawOffer } from '../src/v04/engine/siteVisitCore';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeNow = async () => { vi.useRealTimers(); try { return (await axe.run(document.body, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`); } finally { vi.useFakeTimers(); } };

function at(seed: string, days = 0): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  const dept = deptAt(base, 0)!;
  return { ...base, siteVisits: { ...dept, agents: days ? Object.fromEntries(Object.keys(album).map(k => [k, { days, best: 0 }])) : {} } };
}
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); overlays.reset(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); window.localStorage.clear(); overlays.reset(); });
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
const click = (el: Element | null) => reactAct(() => { (el as HTMLElement).click(); });
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
function advanceUntil(pred: () => boolean, maxMs = 60_000, step = 50): boolean { for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); } return pred(); }
/** A visit at a pick with this build (the hand dealt by the engine). */
function atPick(c0: CompanyState, owned: Record<string, number>, extra: Partial<SiteVisitState> = {}): CompanyState {
  const s = beginVisit(c0, { card: 'card-mage', cls: 'mage', name: 'Agent Test', look: pickAppearance('mage', 'x') }, 0);
  const v: SiteVisitState = { ...s.siteVisit!, day: 8, stage: 'pick', picks: ['level'], offerN: 0, level: 8, owned, kinds: Array.from({ length: 7 }, () => 'enemy' as const), ...extra };
  v.hp = maxHpOf(v);
  v.offer = drawOffer(v);
  return { ...s, siteVisit: v };
}

describe('the build on the Site Visit screen (docs/58 §6, §13)', () => {
  it('a Merger proposal leads the hand; filing it plays the Merger scene in the overlay queue, then the day goes on', async () => {
    vi.useFakeTimers();
    overlays.request('sheet:hq-company', 'sheet'); // the visit is opened over HQ, whose own sheet holds the lane
    const s = screen(atPick(at('ui-merge'), { fireball: 5, espresso_policy: 1, paper_cut: 2 }, { epicPity: 3 }), { auto: false, speed: 1 });
    const card = q('[data-sheet="pick"] [data-card]')!;
    expect(card.dataset.card).toBe('burnout');
    expect(card.hasAttribute('data-merger')).toBe(true);
    expect(card.textContent).toMatch(/Merger/);
    expect(card.textContent).toMatch(/Inferno \+ Espresso Policy/);
    // The visible Epic pity.
    expect(q('[data-pity]')!.dataset.pity).toBe('3');
    expect(q('[data-pity]')!.getAttribute('aria-label')).toMatch(/Epic odds 3.4 times normal/);
    expect(await axeNow()).toEqual([]);
    click(card);
    tick(500);
    expect(advanceUntil(() => !!q('[data-sheet="merger"]'), 2000)).toBe(true);
    expect(overlays.isShown('sv:merger')).toBe(true);
    expect(q('[data-sheet="merger"] h2')!.textContent).toBe('Merger approved: Burnout');
    expect(q('[data-merger-effect]')!.textContent).toMatch(/every 2nd swing/);
    expect(s.get().siteVisit!.owned.burnout).toBe(1);
    expect(advanceUntil(() => q('.sv-merge')?.dataset.step === 'done', 3000)).toBe(true);
    expect(await axeNow()).toEqual([]);
    // Nothing moves on until it is filed.
    expect(q('[data-next-day]')!.hasAttribute('disabled')).toBe(true);
    click(q('[data-merger-ok]'));
    expect(q('[data-sheet="merger"]')).toBeNull();
    expect(overlays.isShown('sv:merger')).toBe(false);
    expect(q('[data-next-day]')!.hasAttribute('disabled')).toBe(false);
    // The build row leads with the Merger.
    expect(q('.sv-build-row li')!.hasAttribute('data-merged')).toBe(true);
  });
  it('Auto files a Merger by itself after its scene', () => {
    vi.useFakeTimers();
    const s = screen(atPick(at('ui-merge-auto'), { throwing_stars: 5, team_building: 1 }), { auto: true, speed: 4 });
    expect(advanceUntil(() => !!q('[data-sheet="merger"]'), 8000)).toBe(true);
    expect(advanceUntil(() => !q('[data-sheet="merger"]'), 8000)).toBe(true);
    expect(s.get().siteVisit!.owned.star_performer).toBe(1);
  });
  it('a long press shreds a card; the set tag shows how much of the set is held', () => {
    vi.useFakeTimers();
    const s = screen(atPick(at('ui-shred'), { blood_donation: 1, office_thistles: 1 }, { shreds: 1, offer: undefined }), { auto: false, speed: 1 });
    const first = q('[data-sheet="pick"] [data-card]')!;
    const id = first.dataset.card!;
    reactAct(() => { first.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
    tick(700);
    expect(s.get().siteVisit!.shredded).toEqual([id]);
    expect(s.get().siteVisit!.shreds).toBe(0);
    const sets = [...document.querySelectorAll<HTMLElement>('[data-sheet="pick"] [data-set]')];
    for (const t of sets) expect(t.textContent).toMatch(/\d\/4$|[A-Za-z]$/);
  });
  it('the menu holds the Auto-pick preset; it is saved with the visit and the department', () => {
    vi.useFakeTimers();
    const s = screen(atPick(at('ui-preset'), { fireball: 1 }), { auto: false, speed: 1 });
    click(q('[data-menu]'));
    expect(q('[data-preset="balanced"]')!.getAttribute('aria-pressed')).toBe('true');
    click(q('[data-preset="survival"]'));
    expect(s.get().siteVisit!.preset).toBe('survival');
    expect(s.get().siteVisits!.preset).toBe('survival');
    expect(q('[data-preset="survival"]')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('the applicants sheet pins cards to a senior agent, in a sheet in the overlay queue', async () => {
    vi.useFakeTimers();
    const s = screen(at('ui-pins', 15 * 6), { auto: false, speed: 1 }); // Seniority 3: one pin
    click(q('.sv-pin[data-pin="1"]'));
    click(q('[data-choose-agent]'));
    expect(q('[data-pins]')!.dataset.pins).toBe('0');
    click(q('[data-pin-open]'));
    expect(q('[data-sheet="pins"]')).toBeTruthy();
    expect(overlays.isShown('sv:pins')).toBe(true);
    click(q('[data-pin-card="meteor"]'));
    click(q('[data-pin-save]'));
    const card = Object.keys(s.get().album ?? {}).find(k => s.get().siteVisits!.agents[k]?.pins);
    expect(card && s.get().siteVisits!.agents[card]!.pins).toEqual(['meteor']);
    expect(q('[data-pins]')!.dataset.pins).toBe('1');
    expect(await axeNow()).toEqual([]);
  });
});
