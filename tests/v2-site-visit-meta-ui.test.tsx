// @vitest-environment jsdom
// Competitor Analysis v2, phases P9–P11 (docs/58 §9–§13, §15): the department's tabs (the Intelligence Division, Market
// Research, the Hall of Records), Contract Terms on the dossier, the Field Report v2 (timeline, best moment, count-ups,
// Spend Intel), the mode chip with Watch and skip to the next choice, the notes ticker and its diary, Second Opinion,
// the share card's layout, and the Liaison hooks on Home and HQ. axe clean.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi, afterAll, beforeAll } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { beginVisit, deptAt, playOut, reportOf, type SiteVisitDept, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import { MarketIntelChip } from '../src/v04/ui/siteVisit/Liaison';
import { LiaisonWall } from '../src/v04/ui/siteVisit/LiaisonWall';
import { VISIT_CARD_SIZE, layoutVisitCard } from '../src/v04/ui/siteVisit/visitShareCard';
import { momentLine, shareInput } from '../src/v04/ui/siteVisit/FieldReport';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';
import { setFeature as pinRivalLadder } from '../src/v04/engine/features';
// v0.36.1 put the rival ladder live: a visit is then a ladder trip and its card names the C2 firm. These tests cover the classic campaign's card (Brimstone et al.), so they pin it off.
beforeAll(() => pinRivalLadder('rivalLadder', false));
afterAll(() => pinRivalLadder('rivalLadder', null));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeNow = async () => { vi.useRealTimers(); try { return (await axe.run(document.body, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`); } finally { vi.useFakeTimers(); } };
const EMOJI = /\p{Extended_Pictographic}/u;

function at(seed: string, extra: Partial<SiteVisitDept> = {}): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, ...extra } };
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
  return { get: () => c, set: (fn: (x: CompanyState) => CompanyState) => { c = fn(c); render(); } };
}
const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T & HTMLElement>(sel);
const qa = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const click = (sel: string) => reactAct(() => { q<HTMLButtonElement>(sel)!.click(); });
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
function advanceUntil(pred: () => boolean, maxMs = 120_000, step = 50): boolean { for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); } return pred(); }
const agent = (cls: ClassId) => ({ card: `card-${cls}`, cls, name: 'Agent Test', look: pickAppearance(cls, 'x') });

describe('the department\u2019s tabs (docs/58 §9, §11.2, §12, §13.1)', () => {
  it('the Intelligence Division: four columns of six, a node sheet with one buy button, Intel only', async () => {
    const h = screen(at('ui-div', { intelPoints: 200 }), { auto: false, speed: 1 });
    expect(qa('[data-tab]').map(b => b.dataset.tab)).toEqual(['map', 'intel', 'briefs', 'records']);
    click('[data-tab="intel"]');
    expect(qa('[data-node]')).toHaveLength(24);
    expect(qa('.sv-bp-col')).toHaveLength(4);
    expect(q('[data-node="fo_1"]')!.dataset.state).toBe('next');
    expect(q('[data-node="fo_2"]')!.dataset.state).toBe('locked');
    expect(q('.sv-bp-foot')!.textContent).toMatch(/never makes the mode pay more gold than a raid/);
    const gold = h.get().gold;
    click('[data-node="fo_1"]');
    expect(q('[data-sheet="node"] h2')!.textContent).toBe('Fitness Allowance');
    click('[data-buy-node="fo_1"]');
    expect(h.get().siteVisits!.tree).toEqual({ fo: 1 });
    expect([h.get().siteVisits!.intelPoints, h.get().gold]).toEqual([155, gold]);
    expect(q('[data-node="fo_1"]')!.dataset.state).toBe('owned');
    click('[data-node="fo_3"]');
    expect(q<HTMLButtonElement>('[data-buy-node="fo_3"]')!.disabled).toBe(true);
    expect(q('[data-node-block]')!.textContent).toMatch(/top-down/);
    expect(await axeNow()).toEqual([]);
    expect(EMOJI.test(document.body.textContent ?? '')).toBe(false);
  });
  it('Market Research: the trays, a done brief claimed for Intel, the Industry Report; the Hall of Records', async () => {
    const day = Math.floor(Date.now() / 86_400_000);
    const h = screen(at('ui-briefs', { briefs: { daily: [{ u: 0, k: 'ceo', n: 1, p: 1, intel: 25, done: true }], weekly: [], nextDay: day + 1, nextWeek: Math.floor((day + 3) / 7), dealt: 1 }, best: { 1: 31, 2: 12 }, chapters: 2, hall: { terms: { 1: 2 } } }), { auto: false, speed: 1 });
    expect(q('[data-tab="briefs"] .sv-dot')).toBeTruthy();
    click('[data-tab="briefs"]');
    expect(q('[data-brief="ceo"]')!.textContent).toMatch(/Beat a CEO.*\+25 Intel/);
    expect(q('[data-brief="industry"]')!.textContent).toMatch(/Industry Report, week \d+: a .* at .*, reach day 20/);
    const before = h.get().siteVisits!.intelPoints ?? 0;
    click('[data-claim="0"]');
    expect(h.get().siteVisits!.intelPoints).toBe(before + 25);
    expect(q('[data-brief="ceo"]')).toBeNull();
    expect(await axeNow()).toEqual([]);
    click('[data-tab="records"]');
    expect(q('[data-hall-of-records]')!.textContent).toMatch(/Your best day/);
    expect(q('.sv-hall-big b')!.textContent).toBe('31');
    expect(q('[data-hall-rival="1"]')!.textContent).toMatch(/Day 31/);
    expect(q('[data-hall-rival="1"]')!.textContent).toMatch(/Contract Terms on a CEO win/);
    expect(await axeNow()).toEqual([]);
  });
  it('Contract Terms on a beaten rival\u2019s dossier go with the next visit there', () => {
    const h = screen(at('ui-terms', { chapters: 2, stars: { 1: 1 } }), { auto: false, speed: 1 });
    click('[data-pin="2"]');
    expect(q('[data-contract-terms]')).toBeNull(); // not beaten yet
    click('[data-dossier-close]'); // the lead's ruling (docs/43): the visit keeps its own labelled backs
    click('[data-pin="1"]');
    expect(qa('[data-term]')).toHaveLength(5);
    click('[data-term="foes"]'); click('[data-term="toll"]');
    expect(q('[data-terms-line]')!.textContent).toMatch(/2 clauses: \+20% Intel/);
    click('[data-choose-agent]');
    click('[data-start-visit]');
    expect(h.get().siteVisit!.terms).toEqual(['foes', 'toll']);
    expect(q('[data-next-day]')).toBeTruthy(); // the visit screen is up
  });
});

describe('the Site Visit screen, P10 (docs/58 §13)', () => {
  it('one mode chip: Watch hands off until the Field Report and never starts another visit; skip to the next choice stops at a pick', async () => {
    vi.useFakeTimers();
    const h = screen(beginVisit(at('ui-mode'), agent('mage'), 0), { auto: false, speed: 1 });
    expect(q('[data-mode-chip]')!.textContent).toBe('Manual1x');
    expect(q('[data-auto-toggle]')).toBeNull();
    // Skip to the next choice: plays on by itself until a choice (the first pick).
    click('[data-skip-choice]');
    expect(q('[data-skip-choice]')!.getAttribute('aria-pressed')).toBe('true');
    expect(advanceUntil(() => !!q('[data-sheet="pick"]'), 30_000)).toBe(true);
    expect(q('[data-skip-choice]')!.getAttribute('aria-pressed')).toBe('false');
    expect(h.get().siteVisit!.stage).toBe('pick');
    // Watch.
    click('[data-mode-chip]');
    expect(q('[data-sheet="mode"]')).toBeTruthy();
    expect(await axeNow()).toEqual([]);
    click('[data-watch-toggle]');
    expect(q('[data-watching]')!.textContent).toMatch(/Watching/);
    expect(advanceUntil(() => h.get().siteVisit!.day >= 3, 120_000, 100)).toBe(true);
    click('[data-take-over]');
    expect(q('[data-watching]')).toBeNull();
    expect(JSON.parse(window.localStorage.getItem('dungeon-architect:site-visit:prefs')!)).toEqual({ auto: false, speed: 1 }); // Watch is never sticky
  }, 120_000);
  it('the notes ticker sits over the scene; Diary opens every note; the ghost pin shows your best here', async () => {
    vi.useFakeTimers();
    const start = beginVisit(at('ui-ticker', { best: { 1: 47 } }), agent('rogue'), 0);
    screen(start, { auto: true, speed: 4 });
    expect(advanceUntil(() => (q('[data-ticker] ol')?.children.length ?? 0) > 0, 20_000)).toBe(true);
    expect(q('.sv-scene [data-ticker]')).toBeTruthy();
    expect(q('.sv-notes')).toBeNull();
    expect(q('[data-ghost-pin]')!.textContent).toBe('Your best: 47');
    click('[data-diary]');
    expect(q('[data-sheet="diary"]')).toBeTruthy();
    expect(qa('[data-diary-list] li').length).toBeGreaterThan(0);
    expect(await axeNow()).toEqual([]);
    click('[data-diary-close]');
    expect(q('[data-sheet="diary"]')).toBeNull();
  });
  it('Second Opinion: with Auto off and the node, a landed roll offers it once', () => {
    vi.useFakeTimers();
    const s = beginVisit(at('ui-op', { tree: { an: 6 } }), agent('knight'), 0);
    const h = screen({ ...s, siteVisit: { ...s.siteVisit!, day: 2, stage: 'morning', kinds: ['start'], picks: [] } }, { auto: false, speed: 2 });
    click('[data-next-day]');
    expect(advanceUntil(() => !!q('[data-opinion]'), 10_000)).toBe(true);
    click('[data-opinion]');
    expect(h.get().siteVisit!.face2).toBeGreaterThanOrEqual(1);
    expect(q('[data-opinion]')).toBeNull();
    expect(q('[data-second]')).toBeTruthy();
  });
  it('the Field Report v2: the stamp, the timeline, the best moment, counting rewards, the stop cue; Spend Intel files and opens the Division', async () => {
    vi.useFakeTimers();
    const c = playOut(beginVisit(at('ui-report'), agent('ranger'), 0));
    const r = reportOf(c, Date.now());
    const h = screen(c, { auto: false, speed: 1 });
    expect(advanceUntil(() => !!q('[data-sheet="report"]'), 5_000)).toBe(true);
    expect(qa('[data-timeline] i')).toHaveLength(c.siteVisit!.kinds.length);
    expect(q('[data-timeline]')!.getAttribute('aria-label')).toMatch(/^Timeline, \d+ days:/);
    expect(q('[data-best-moment]')!.textContent).toContain(momentLine(r)!);
    expect(q('[data-stop-cue]')!.textContent).toMatch(/Good place to stop.*Nothing here expires/);
    tick(3_000);
    expect(q('[data-report="intel-points"] [data-count]')!.textContent).toBe(`${r.intelPoints}`);
    expect(await axeNow()).toEqual([]);
    expect(EMOJI.test(document.body.textContent ?? '')).toBe(false);
    click('[data-spend-intel]');
    expect(h.get().siteVisit).toBeUndefined();
    expect(q('[data-intel-division]')).toBeTruthy();
    expect(q('[data-tab="intel"]')!.getAttribute('aria-current')).toBe('page');
    tick(60_000);
    expect(h.get().siteVisit).toBeUndefined(); // a hard stop
  }, 60_000);
});

describe('the share card (docs/58 §13.6) and the Liaison hooks (§9.3)', () => {
  it('lays out a 1080×1350 card, inside its bounds, deterministically, with the Merger first and no tracking', () => {
    const c = playOut(beginVisit(at('ui-share'), agent('mage'), 0));
    const r = reportOf(c, 0);
    const { input, art } = shareInput({ ...r, build: ['burnout', ...(r.build ?? [])] });
    expect(input.cards[0]).toBe('burnout');
    const ops = layoutVisitCard(input, art);
    expect(JSON.stringify(layoutVisitCard(input, art))).toBe(JSON.stringify(ops));
    for (const o of ops) if (o.op !== 'text') { expect(o.x).toBeGreaterThanOrEqual(0); expect(o.y).toBeGreaterThanOrEqual(0); expect(o.x + o.w).toBeLessThanOrEqual(VISIT_CARD_SIZE.w); expect(o.y + o.h).toBeLessThanOrEqual(VISIT_CARD_SIZE.h); }
    const text = ops.filter(o => o.op === 'text').map(o => (o as { text: string }).text).join(' ');
    expect(text).toMatch(/BRIMSTONE SOLUTIONS/);
    expect(text).not.toMatch(/https?:|utm_/);
    expect(layoutVisitCard(input, {}).some(o => o.op === 'image')).toBe(false); // no art: paper shapes only
  });
  it('Market Intelligence shows the party after next on Home; the HQ wall shows trophies, defectors and the certificate', () => {
    const c = at('ui-li', { tree: { li: 6 }, chapters: 3, best: { 1: 33, 2: 30 } });
    reactAct(() => root.render(<><MarketIntelChip company={c} n={4} raidNo={4} total={10} cleared={false} /><LiaisonWall company={c} /></>));
    expect(q('[data-market-intel]')!.textContent).toMatch(/After that/);
    expect(qa('[data-trophy-wall] li')).toHaveLength(2);
    expect(qa('[data-headhunted] li')).toHaveLength(2);
    expect(q('[data-annual-review]')!.textContent).toMatch(/day 33/);
    reactAct(() => root.render(<MarketIntelChip company={at('ui-li')} n={4} raidNo={4} total={10} cleared={false} />));
    expect(q('[data-market-intel]')).toBeNull();
  });
});
