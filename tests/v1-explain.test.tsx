// @vitest-environment jsdom
// v1.0 B7 and B8 (docs/43 C6 and C7): every system is explained when it opens, and the juice checklist. B7: a Handbook
// page for the Town, Branch Offices, Silent Partners, board shapes and Renovate, Arrange posts and the Competitor
// Analysis meta, plus Package A's three (hidden until their feature exists); an unlock memo whose "Show me" lands on a
// highlighted control; old saves file the new memos silently. B8: the permanent-supervisor moment, and the promotion
// and Case File cues checked by ear (the `onSfx` hook). Presentation only: no rule changes.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { newDungeon } from '../src/v04/engine/dungeon';
import {
  EXPLAIN_MARK, FEATURE_UNLOCKS, announceMark, baselineUnlocks, featureUnlock, needsAnyBaseline, nextLocked, pendingAnnouncements, setShowAllFeatures, type FeatureId,
} from '../src/v04/engine/unlocks';
import { HANDBOOK, LIMITS, PACKAGE_A_PAGE_IDS, PAGE_IDS, PLACEHOLDER, V1_EXPLAIN_PAGE_IDS, HANDBOOK_SOURCE, type PageId } from '../src/v04/ui/help/handbook';
import { Explainer, setExplainerVisit } from '../src/v04/ui/help/Help';
import { HandbookDrawer } from '../src/v04/ui/help/HandbookDrawer';
import { currentWords } from '../src/v04/ui/help/copyRules'; // v1.0 S6
import { ECON_V2 } from '../src/v04/engine/econV2';
import { partnerRules } from '../src/v04/engine/buyout'; // v1.0 W8 C10: the drawer is its own chunk
import { prefetchScreens } from '../src/v04/ui/lazyScreens';
import { PAGE_FEATURE, pageHidden, pageLock } from '../src/v04/ui/help/seen';
import { STARS } from '../src/v04/engine/stars';
import { PROJECTS } from '../src/v04/engine/projects';
import { claimGuide, releaseGuide, resetGuide } from '../src/v04/ui/guide/queue';
import { SPOT_LINE_MAX, SpotlightHost, currentTour, endTour, preloadSpotlight, startTour } from '../src/v04/ui/guide/Spotlight';
import { PENDING_TOURS, departmentTour } from '../src/v04/ui/guide/tours';
import { archiveOf } from '../src/v04/ui/polish/memoLog';
import { targetOfWhere } from '../src/v04/ui/rooms';
import { TownScreen } from '../src/v04/ui/town/TownScreen';
import { BranchOfficesRoom } from '../src/v04/ui/hq/BranchOfficesRoom';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { StaffingPlan } from '../src/v04/ui/StaffingPlan';
import { UnlockCard } from '../src/v04/ui/Unlocks';
import { overlays } from '../src/v04/ui/shell/overlay';
import { chestMoment, claimMoment, permanentMoment, type RewardMoment } from '../src/v04/ui/reward/moments';
import { RewardReveal } from '../src/v04/ui/reward/RewardReveal';
import { RewardHost } from '../src/v04/ui/reward/RewardHost'; // v1.0 W8 C10: the host stays in the first-load chunk
import { InterimOffice } from '../src/v04/ui/InterimSupervisor';
import { onSfx, setSoundEnabled, type Sfx } from '../src/v04/ui/sound';
import { setMotionChoice } from '../src/v04/ui/system/feel';
import { Ceremony, PROMOTION_CUES, PROMOTION_CUES_REDUCED } from '../src/v04/ui/V04App';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const json = { ...JSON.parse(readFileSync('src/v04/content/help/handbook-text.json', 'utf8')), ...JSON.parse(readFileSync('src/v04/content/help/handbook-pages.json', 'utf8')) } /* v1.0 S6: handbook.json in two parts */ as { pages: { id: string; title: string; body: string; example: string }[]; drafts: { pages: string[] } };
const noop = () => {};
const emoji = /\p{Extended_Pictographic}/u;
const NEW_PAGES: readonly PageId[] = [...V1_EXPLAIN_PAGE_IDS, ...PACKAGE_A_PAGE_IDS];
const EXPLAIN_ONLY = FEATURE_UNLOCKS.filter(f => f.explainOnly).map(f => f.id);
/** A company with Dungeon `n` cleared (and the next one open), past the guided raid. */
function clearedTo(c: CompanyState, n: number, raids = n * 6): CompanyState {
  const dungeons = Array.from({ length: n + 1 }, (_, i) => (i < c.dungeons.length ? c.dungeons[i]! : newDungeon(c.seed, i + 1, 0))).map(d => (d.n <= n ? { ...d, cleared: true, raidsWon: 10 } : d));
  return { ...c, dungeons, counters: { ...c.counters, raids, raidsWon: raids } };
}
const started = (seed: string) => baselineUnlocks({ ...newCompany(seed, 0), seen: ['orientation', 'orientation-offer', 'forks', 'cards', 'managers'] });

// v1.0 W8 C10: the reward reveal is a lazy chunk; load it (as the app's idle prefetch does) before the fake clocks start.
beforeAll(async () => { prefetchScreens(run => run()); await import('../src/v04/ui/reward/RewardReveal'); await import('../src/v04/ui/help/HandbookDrawer'); await new Promise(r => setTimeout(r, 0)); });

// v1.0 S6 (bundle budget): the Spotlight's overlay is its own chunk; load it once so the host renders it in the same pass.
beforeAll(async () => { await preloadSpotlight(); }, 60_000);

describe('B7 Handbook pages', () => {
  it('twelve new pages: registered, within the limits, no emoji, and the house-voice copy in handbook.json is used', () => {
    expect(NEW_PAGES).toHaveLength(12);
    expect(HANDBOOK_SOURCE.rejected).toEqual([]);
    for (const id of NEW_PAGES) {
      expect(PAGE_IDS, id).toContain(id);
      const p = PLACEHOLDER.pages.find(x => x.id === id)!;
      const j = json.pages.find(x => x.id === id)!;
      expect(j, id).toBeTruthy();
      for (const page of [p, j]) {
        expect(page.title.length, id).toBeLessThanOrEqual(LIMITS.pageTitle);
        expect(page.body.length, id).toBeLessThanOrEqual(LIMITS.pageBody);
        expect(page.example.length, id).toBeLessThanOrEqual(LIMITS.pageExample);
        expect(emoji.test(`${page.title} ${page.body} ${page.example}`), id).toBe(false);
      }
      // v1.0 S6 (Q2): under economy v2 the partner pages are the engine-read draft (v2's numbers), not the delivered copy.
      if (ECON_V2.enabled && (id === 'buyout' || id === 'silent_partners')) {
        expect(HANDBOOK.find(x => x.id === id)!.body, id).toContain(`+${partnerRules().sharePct}%`);
        continue;
      }
      expect(HANDBOOK.find(x => x.id === id)).toMatchObject({ title: currentWords(j.title), body: currentWords(j.body) }); // v1.0 S6: in today's words (partners)
      // The delivered copy may be rewritten, but every number in it must be one the engine-read draft states.
      const nums = (s: string) => s.match(/\d[\d,]*/g) ?? [];
      const draft = new Set(nums(`${p.title} ${p.body} ${p.example}`));
      for (const n of nums(`${j.title} ${j.body} ${j.example}`)) expect(draft.has(n), `${id}: ${n}`).toBe(true);
    }
    expect([...json.drafts.pages].sort()).toEqual([...NEW_PAGES].sort()); // marked draft for the narrative owner
  });
  it('each page opens from the Contents once its department is open', () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    const c = setShowAllFeatures(fixture('20h'), true);
    for (const id of V1_EXPLAIN_PAGE_IDS) {
      reactAct(() => root.render(<HandbookDrawer key={id} open onClose={noop} company={c} />));
      const row = document.querySelector(`[data-page="${id}"]`);
      expect(row?.hasAttribute('data-locked'), id).toBe(false);
      reactAct(() => { (row!.querySelector('button') as HTMLButtonElement).click(); });
      expect(document.querySelector('.v6h-page .v6-sheet-title')?.textContent, id).toBe(HANDBOOK.find(p => p.id === id)!.title);
    }
    reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = '';
  });
  it('core pages are always open; the meta waits for Competitor Analysis and Silent Partners for the buyout', () => {
    const fresh = newCompany('explain-hb', 0);
    for (const id of ['town', 'branch_offices', 'board_shapes', 'staffing_board'] as const) expect(pageLock(fresh, id), id).toBeNull();
    expect(pageLock(fresh, 'silent_partners')).toBe('Opens after Dungeon 5');
    for (const id of ['intel_division', 'market_research', 'contract_terms', 'hall_of_records'] as const) {
      expect(PAGE_FEATURE[id]).toBe('site_visits');
      expect(pageLock(fresh, id)).toBe('Opens after 3 wins in Dungeon 4');
    }
  });
  // FQ-01 (docs/audits/2026-12-26-v029-final-qa.md): the split Package A pages waited for FeatureIds that never shipped,
  // so the Handbook showed only the engine-read duplicates. The split pages now show (Takeover and Overtime locked until
  // the Special Projects clear), with numbers that match the engine; the duplicates Performance Stars (performance_stars)
  // and Special Projects are retired.
  it('FQ-01: Stars, Hostile Takeover and Overtime shifts show, with the engine\'s numbers; the duplicates are retired', () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<HandbookDrawer open onClose={noop} company={setShowAllFeatures(fixture('20h'), true)} />));
    for (const id of PACKAGE_A_PAGE_IDS) {
      expect(pageHidden(undefined, id), id).toBe(false);
      const row = document.querySelector(`[data-page="${id}"]`);
      expect(row, id).toBeTruthy();
      expect(row!.hasAttribute('data-locked'), id).toBe(false);
    }
    for (const id of ['performance_stars', 'special_projects'] as const) {
      expect(pageHidden(undefined, id), id).toBe(true);
      expect(document.querySelector(`[data-page="${id}"]`), id).toBeNull();
    }
    expect(document.querySelector('[data-page="petty_cash"]')).toBeTruthy();
    reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = '';
    // Takeover and Overtime wait for the Special Projects clear; Stars count from the first raid.
    const fresh = newCompany('fq01', 0);
    expect(pageLock(fresh, 'stars')).toBeNull();
    for (const id of ['hostile_takeover', 'overtime_shifts'] as const) expect(pageLock(fresh, id), id).toBe(`Opens after Dungeon ${PROJECTS.opensAt}`);
    expect(pageLock(clearedTo(fresh, PROJECTS.opensAt), 'hostile_takeover')).toBeNull();
    // The numbers the pages state are the engine's.
    const page = (id: PageId) => { const h = HANDBOOK.find(x => x.id === id)!; return `${h.body} ${h.example}`; };
    expect(page('stars')).toContain(`${STARS.reviews.join(', ').replace(/, (\d+)$/, ' and $1')} stars`);
    expect(page('stars')).toContain(`${STARS.chests.join(', ').replace(/, (\d+)$/, ' and $1')}`);
    expect(page('stars')).toContain(`Dungeon ${STARS.rewardsFrom}`);
    expect(page('hostile_takeover')).toContain(`${PROJECTS.takeover.laps} laps`);
    expect(page('hostile_takeover')).toContain(PROJECTS.takeover.milestones.join(', ').replace(/, (\d+)$/, ' and $1'));
    expect(page('hostile_takeover')).not.toMatch(/legendary/);
    expect(page('overtime_shifts')).toContain(`${PROJECTS.tickets.cap} at most`);
    for (const steps of Object.values(PENDING_TOURS)) for (const s of steps) expect(s.line.length).toBeLessThanOrEqual(SPOT_LINE_MAX);
  });
});

describe('B7 unlock memos', () => {
  it('four explain-only departments: never "Opens after …", always with a tour', () => {
    expect(EXPLAIN_ONLY.sort()).toEqual(['board_shapes', 'branch_offices', 'staffing_board', 'town']);
    const fresh = newCompany('explain-chip', 0);
    for (const id of EXPLAIN_ONLY) {
      expect(nextLocked(fresh, [id]), id).toBeNull();
      expect(departmentTour(id).length, id).toBeGreaterThan(0);
      expect(featureUnlock(id).line.length).toBeLessThanOrEqual(110);
    }
    expect(targetOfWhere('town')).toEqual({ room: 'town' });
  });
  it('a new company meets each one at its moment, in the memo it shares with the departments that open then', () => {
    let c = started('explain-new');
    expect(c.seen).toEqual(expect.arrayContaining([EXPLAIN_MARK]));
    expect(pendingAnnouncements(c)).toEqual([]);
    c = clearedTo(c, 1, 6);
    expect(pendingAnnouncements(c)).toEqual(['traps', 'treasury', 'forge', 'incidents', 'board_shapes']);
    c = { ...c, seen: [...c.seen!, ...pendingAnnouncements(c).map(announceMark)] };
    c = clearedTo(c, 2, 9);
    expect(pendingAnnouncements(c)).toEqual(['red_tape', 'case_files', 'branch_offices', 'staffing_board']);
    c = { ...c, seen: [...c.seen!, ...pendingAnnouncements(c).map(announceMark)] };
    c = { ...c, counters: { ...c.counters, raids: 10 } };
    expect(pendingAnnouncements(c)).toEqual(['daily_briefing', 'town']);
  });
  it('an older save files the ones it already has silently: no card, nothing in Tips & memos; later ones still come', () => {
    for (const name of ['fresh', '3h', '20h']) {
      const old = fixture(name);
      expect(needsAnyBaseline(old), name).toBe(true);
      expect(pendingAnnouncements(old).filter(id => EXPLAIN_ONLY.includes(id)), name).toEqual([]); // nothing before the look
      const looked = baselineUnlocks(old);
      expect(looked.seen, name).toContain(EXPLAIN_MARK);
      expect(pendingAnnouncements(looked).filter(id => EXPLAIN_ONLY.includes(id)), name).toEqual([]);
      expect(archiveOf(looked).filter(e => e.kind === 'memo' && EXPLAIN_ONLY.includes(e.id as FeatureId)), name).toEqual([]);
      expect(baselineUnlocks(looked), name).toBe(looked);
    }
    // The fresh golden save has not reached Dungeon 1's clear: board shapes still come when it does.
    const later = clearedTo(baselineUnlocks(fixture('fresh')), 1, 6);
    expect(pendingAnnouncements(later)).toContain('board_shapes');
  });
  it('one card, never stacked: the memo holds the guidance turn and no explainer shows under it; one explainer a visit', () => {
    resetGuide(); overlays.reset();
    const host = document.createElement('div'); document.body.appendChild(host);
    let root = createRoot(host);
    const base = clearedTo(started('explain-stack'), 5);
    const c = { ...base, souls: 1e9, seen: [...base.seen!, ...['strategy_board', 'buyout', 'board_shapes', 'branch_offices'].map(id => announceMark(id as FeatureId))] };
    claimGuide('memo', 'unlocks');
    reactAct(() => root.render(<>
      <UnlockCard company={c} ids={['branch_offices', 'staffing_board', 'red_tape', 'case_files']} onDone={noop} onShow={noop} />
      <Explainer id="strategy_board" company={c} act={noop} />
    </>));
    expect(document.querySelectorAll('.v8u-memo')).toHaveLength(1);
    expect(document.querySelectorAll('.v8u-item')).toHaveLength(4);
    expect(document.querySelector('.v6h-explainer')).toBeNull();
    reactAct(() => root.unmount()); releaseGuide('memo', 'unlocks'); overlays.reset();
    // At most one explainer a room visit: the second waits for the next visit.
    setExplainerVisit('company:1');
    root = createRoot(host);
    reactAct(() => root.render(<Explainer id="strategy_board" company={c} act={noop} />));
    expect(document.querySelectorAll('.v6h-explainer')).toHaveLength(1);
    reactAct(() => root.unmount()); root = createRoot(host);
    reactAct(() => root.render(<Explainer id="buyout" company={c} act={noop} />));
    expect(document.querySelector('.v6h-explainer')).toBeNull();
    reactAct(() => root.unmount()); root = createRoot(host);
    setExplainerVisit('company:2');
    reactAct(() => root.render(<Explainer id="buyout" company={c} act={noop} />));
    expect(document.querySelectorAll('.v6h-explainer')).toHaveLength(1);
    reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setExplainerVisit(''); resetGuide(); overlays.reset();
  });
});

describe('B7 "Show me" lands on a highlighted control', () => {
  let host: HTMLDivElement, root: Root, rect: typeof Element.prototype.getBoundingClientRect, efp: typeof document.elementFromPoint;
  beforeEach(() => {
    resetGuide(); endTour(); overlays.reset();
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    rect = Element.prototype.getBoundingClientRect; efp = document.elementFromPoint;
    Element.prototype.getBoundingClientRect = () => ({ left: 20, top: 200, width: 120, height: 48, right: 140, bottom: 248, x: 20, y: 200, toJSON: () => ({}) });
    // The control at the ring's centre is the step's own target (jsdom has no layout).
    document.elementFromPoint = () => { const r = currentTour(); return r ? document.querySelector(r.tour.steps[r.index]!.target) : null; };
  });
  afterEach(() => {
    reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; endTour(); resetGuide();
    Element.prototype.getBoundingClientRect = rect; document.elementFromPoint = efp;
  });
  const lands = (id: FeatureId, screen: ReactElement) => {
    reactAct(() => root.render(<>{screen}<SpotlightHost /></>));
    reactAct(() => startTour({ id: `dept:${id}`, steps: departmentTour(id) }));
    const first = departmentTour(id)[0]!;
    const lit = document.querySelector('[data-spotlit="true"]');
    expect(lit, id).toBeTruthy();
    expect(lit, id).toBe(document.querySelector(first.target));
    expect(document.querySelector('.vg-spot-ring'), id).toBeTruthy();
    expect(document.querySelector('.vg-spot-line')?.textContent, id).toBe(first.line);
    return lit as HTMLElement;
  };
  const c8 = () => setShowAllFeatures(fixture('8h'), false);

  it('the Town: the Elevator, then the directory', async () => {
    // the compact Town's line is a lazy chunk (docs/93): let it load before the tour looks for its Dungeons tab
    await reactAct(async () => { root.render(<TownScreen company={c8()} now={0} today="2027-01-02" onGo={noop} />); await import('../src/v04/ui/town/Compact'); await new Promise(r => setTimeout(r, 0)); });
    lands('town', <TownScreen company={c8()} now={0} today="2027-01-02" onGo={noop} />);
    reactAct(() => { (document.querySelector('.vg-spot-next') as HTMLButtonElement).click(); });
    expect(document.querySelector('[data-spotlit="true"]')).toBe(document.querySelector('.tw-district'));
  });
  it('Branch Offices: its section on Head Office (the six buildings; the Company drawer is gone)', () => {
    expect(lands('branch_offices', <BranchOfficesRoom company={c8()} act={noop} />).hasAttribute('data-branch-offices')).toBe(true);
  });
  it('Arrange posts: the Staffing plan chip, then (after tapping it) the Arrange posts button', async () => {
    const chip = lands('staffing_board', <StaffingPlan company={c8()} act={noop} />);
    reactAct(() => { chip.click(); });
    await reactAct(async () => { await new Promise(r => setTimeout(r, 150)); });
    expect(document.querySelector('[data-arrange-open]')).toBeTruthy();
    expect(document.querySelector('[data-spotlit="true"]')).toBe(document.querySelector('[data-arrange-open]'));
  });
  it('board shapes: the floor plan itself; Renovate and Silent Partners ride on the Remodel and Buyout tours', () => {
    const board = document.createElement('div'); board.className = 'v5-board-viewport'; host.after(board);
    lands('board_shapes', <span />);
    expect(departmentTour('remodel').map(s => s.target)).toContain('[data-remodel-more]');
    expect(readFileSync('src/v04/ui/FranchiseEditor.tsx', 'utf8')).toContain('data-remodel-more');
    expect(departmentTour('buyout').some(s => /Silent Partners/.test(s.line))).toBe(true);
  });
});

describe('B8 the juice checklist', () => {
  let clock = Date.now() + 86_400_000;
  let host: HTMLDivElement, root: Root, heard: [number, Sfx][], off: () => void, t0: number;
  beforeEach(() => {
    vi.useFakeTimers(); clock += 3_600_000; vi.setSystemTime(clock); setSoundEnabled(true); overlays.reset(); // each test an hour later: past every cue's repeat gap
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    heard = []; t0 = Date.now(); off = onSfx(s => heard.push([Date.now() - t0, s]));
  });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; off(); setMotionChoice(null); vi.useRealTimers(); });
  const run = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
  const interim = () => {
    const base = newCompany('explain-interim', 0);
    const d = { ...base.dungeons[0]!, cleared: true, raidsWon: 5, manager: { level: 1, interim: true as const, since: 0 } };
    return { ...base, dungeons: [d] } as CompanyState;
  };

  it('making a supervisor permanent has a moment: the PERMANENT stamp lands with review_stamp', () => {
    const before = interim();
    let after = before;
    const act: Act = fn => { after = fn(after); };
    reactAct(() => root.render(<><InterimOffice company={before} act={act} d={before.dungeons[0]!} income={{ gold: 0, souls: 0, gems: 0, xp: 0 } as never} now={0} /><RewardHost /></>));
    reactAct(() => { (Array.from(document.querySelectorAll('button')).find(b => /Make it permanent/.test(b.textContent ?? '')) as HTMLButtonElement).click(); });
    run(10);
    expect(after.dungeons[0]!.manager).toMatchObject({ level: 1 });
    expect((after.dungeons[0]!.manager as { interim?: boolean }).interim).toBeUndefined();
    const dialog = document.querySelector('.rw-reveal');
    expect(dialog?.getAttribute('aria-label')).toBe('Supervisor made permanent');
    expect(dialog?.querySelector('.rw-kicker')?.textContent).toBe('Supervisor');
    expect(dialog?.querySelector('.rw-stamp')?.textContent).toBe('PERMANENT');
    expect(dialog?.getAttribute('data-done')).toBe('false'); // it animates: rise, then the stamp
    run(300);
    expect(heard.map(h => h[1])).toContain('review_stamp');
    expect(permanentMoment(after, after, 1)).toBeNull(); // only the change from interim makes a moment
  });
  it('the supervisor moment respects reduced motion: the finished card at once, the stamp cue at 0 ms', () => {
    setMotionChoice('reduced');
    const before = interim();
    const after = { ...before, dungeons: [{ ...before.dungeons[0]!, manager: { level: 1 } }] } as CompanyState;
    const m = permanentMoment(before, after, 1)!;
    reactAct(() => root.render(<RewardReveal moment={m} onClose={noop} />));
    expect(document.querySelector('.rw-reveal')?.getAttribute('data-done')).toBe('true');
    expect(document.querySelector('.rw-reveal')?.getAttribute('data-skip')).toBe('true');
    run(0);
    expect(heard).toEqual([[0, 'review_stamp']]);
  });
  it('the promotion letter makes its own sound: paper, the seal, the PROMOTED stamp; reduced: the stamp', () => {
    reactAct(() => root.render(<Ceremony rank={2} onClose={noop} />));
    run(1000);
    expect(heard.map(h => h[1])).toEqual(PROMOTION_CUES.map(c => c[1]));
    expect(heard.at(-1)![0]).toBeGreaterThanOrEqual(900);
    reactAct(() => root.unmount()); heard.length = 0; root = createRoot(host);
    vi.setSystemTime(Date.now() + 5_000); t0 = Date.now(); // past review_stamp's repeat gap
    setMotionChoice('reduced');
    reactAct(() => root.render(<Ceremony rank={3} onClose={noop} />));
    run(50);
    expect(heard.map(h => h[1])).toEqual(PROMOTION_CUES_REDUCED.map(c => c[1]));
  });
  it('a Case File page claim plays: the CASE CLOSED stamp and the gem tally ticks', () => {
    const before = newCompany('explain-case', 0);
    const m = claimMoment(before, { ...before, gems: before.gems + 25 }, { key: 'page:x:knight', title: 'Knight page complete', stamp: 'CASE CLOSED' })!;
    reactAct(() => root.render(<RewardReveal moment={m} onClose={noop} />));
    run(2500);
    const names = heard.map(h => h[1]);
    expect(names).toContain('stamp');
    expect(names.filter(n => n === 'coin_tick').length).toBeGreaterThan(0);
    expect(document.querySelector<HTMLImageElement>('.rw-stamp img')?.getAttribute('src')).toContain('stamp_case_closed'); // doc 48 A4: the inked stamp
  });
});

// B8.1 (docs/68): the C7 audit on the golden saves. Each moment that the save can reach is built from that save and must
// make a sound in full motion and in reduced motion; the reveal finishes at once (no animation) only under reduced motion.
describe('B8 the C7 audit on the fresh, 3 h and 20 h saves', () => {
  let clock = Date.now() + 400 * 86_400_000;
  let host: HTMLDivElement, root: Root, heard: Sfx[], off: () => void;
  beforeEach(() => {
    vi.useFakeTimers(); clock += 3_600_000; vi.setSystemTime(clock); setSoundEnabled(true); overlays.reset();
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    heard = []; off = onSfx(s => heard.push(s));
  });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; off(); setMotionChoice(null); vi.useRealTimers(); });
  const reveal = (m: RewardMoment, reduced: boolean) => {
    setMotionChoice(reduced ? 'reduced' : 'full');
    heard.length = 0; vi.setSystemTime(clock += 60_000);
    reactAct(() => root.render(<RewardReveal key={`${m.key}:${reduced}`} moment={m} onClose={noop} />));
    const done = document.querySelector('.rw-reveal')?.getAttribute('data-done');
    reactAct(() => { vi.advanceTimersByTime(4000); });
    return { done, heard: [...heard] };
  };
  for (const name of ['fresh', '3h', '20h']) {
    it(`${name}: chest, merge, Case File and permanent supervisor each sound and animate, with a reduced version`, () => {
      const c = fixture(name);
      const moments: [string, RewardMoment, Sfx][] = [
        ['chest', chestMoment('Supply Crate', c.inventory.slice(0, 3)), 'chest_open'],
        ['merge', { key: `audit-merge:${name}`, kind: 'merger', title: 'Merger approved', rarity: 'rare' }, 'merger_slam'],
        ['case file', claimMoment(c, { ...c, gems: c.gems + 25 }, { key: `audit-page:${name}`, title: 'Knight page complete', stamp: 'CASE CLOSED' })!, 'stamp'],
        ['permanent', { key: `audit-perm:${name}`, kind: 'collect', title: 'Supervisor made permanent', stamp: 'PERMANENT', cue: 'review_stamp' }, 'review_stamp'],
      ];
      for (const [what, m, cue] of moments) {
        const full = reveal(m, false), still = reveal(m, true);
        expect(full.done, `${name} ${what}`).toBe('false');
        expect(full.heard, `${name} ${what}`).toContain(cue);
        expect(still.done, `${name} ${what} reduced`).toBe('true');
        expect(still.heard, `${name} ${what} reduced`).toContain(cue);
      }
    });
    it(`${name}: the next promotion letter sounds, and its reduced version keeps the stamp`, () => {
      const c = fixture(name);
      for (const reduced of [false, true]) {
        setMotionChoice(reduced ? 'reduced' : 'full'); heard.length = 0; vi.setSystemTime(clock += 60_000);
        reactAct(() => root.render(<Ceremony key={String(reduced)} rank={c.rank + 1} onClose={noop} />));
        reactAct(() => { vi.advanceTimersByTime(1500); });
        expect(heard, `${name} reduced=${reduced}`).toEqual((reduced ? PROMOTION_CUES_REDUCED : PROMOTION_CUES).map(x => x[1]));
      }
    });
  }
});
