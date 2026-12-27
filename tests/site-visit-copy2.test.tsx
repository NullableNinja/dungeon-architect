// @vitest-environment jsdom
// Competitor Analysis copy, the lines that had no runtime home (change 20261225-claude-ca-copy2-001): the rival dossiers
// on the dossier sheet, the CEOs' phase and victory lines, the elites' intros, the Field Report's headlines and stop
// lines, and the secret rooms' Walk past on the Bullseye door. Each is shown, the same for a given seed and varied
// across seeds, and picked by a hash: no rng stream is drawn, so replays and saves are unchanged.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { VISIT, beginVisit, ceoPhaseQuote, deptAt, eliteIntro, introLine, playOut, resolveDay, rollDay, type FoeSpec, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { AMBUSH_ELITES, REPORT_COPY, RIVALS, copyHash, eliteSpecOf, reportHeadline, reportStopLine } from '../src/v04/engine/siteVisitRivals';
import { EVENTS, walkPast } from '../src/v04/engine/siteVisitEvents';
import { DOOR_WALK_LINE } from '../src/v04/ui/siteVisit/VisitSheets';
import { ELITE_QUOTES } from '../src/v04/engine/siteVisitText';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import type { Act } from '../src/v04/ui/act';
import type { ClassId } from '../src/v04/engine/types';
// @ts-ignore -- Node built-in, test only.
import { readFileSync } from 'node:fs';
import { backStack } from '../src/v04/ui/nav';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeNow = async () => { vi.useRealTimers(); try { return (await axe.run(document.body, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`); } finally { vi.useFakeTimers(); } };
const COPY = JSON.parse(readFileSync('docs/copy/competitor-analysis.json', 'utf8'));
const HOLDS = JSON.parse(readFileSync('tools/copy/competitor-copy-holds.json', 'utf8')).holds as Record<string, string>;

function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, chapters: 8 } };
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
const click = (sel: string) => reactAct(() => { q<HTMLButtonElement>(sel)!.click(); });
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
function advanceUntil(pred: () => boolean, maxMs = 120_000, step = 50): boolean { for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); } return pred(); }
const agent = (cls: ClassId) => ({ card: `card-${cls}`, cls, name: 'Agent Test', look: pickAppearance(cls, 'x') });
const strong = { level: 30, owned: { fireball: 5, ice_shard: 5, meteor: 5, chain_lightning: 5, office_snack_stash: 5, ergonomic_workshop: 5, mandatory_fun_day: 5 } };
function onDay(c: CompanyState, day: number, extra: Partial<SiteVisitState> = {}, chapter = 1): CompanyState {
  const s = beginVisit(c, agent('mage'), 0, { chapter });
  return { ...s, siteVisit: { ...s.siteVisit!, day, stage: 'morning', kinds: Array.from({ length: day - 1 }, () => 'enemy' as const), ...strong, hp: 99_999, ...extra } };
}
const SEEDS = Array.from({ length: 80 }, (_, i) => `copy-seed-${i}`);

describe('copy picks are a hash, never the game\u2019s rng', () => {
  it('copyHash is 32-bit FNV-1a: fixed values, stable across runs', () => {
    expect(copyHash('')).toBe(0x811c9dc5);
    expect(copyHash('a')).toBe(0xe40c292c);
    expect(copyHash('copy-seed-1')).toBe(copyHash('copy-seed-1'));
  });
  it('a played visit is the same with the copy as without it: picks read the seed and change no state', () => {
    const a = playOut(beginVisit(at('copy-replay'), agent('ranger'), 0));
    const before = JSON.stringify(a);
    reportHeadline(a.siteVisit!.seed); reportStopLine(a.siteVisit!.seed); walkPast(a.siteVisit!.seed, 6);
    expect(JSON.stringify(a)).toBe(before);
    expect(JSON.stringify(playOut(beginVisit(at('copy-replay'), agent('ranger'), 0)))).toBe(before);
  }, 60_000);
});

describe('1. rival dossiers on the dossier sheet', () => {
  it('every rival carries the copy\u2019s dossier, and its pin\u2019s sheet shows it under the tagline', async () => {
    for (const r of RIVALS) expect(r.dossier).toBe(COPY.rivals[r.id].dossier);
    expect(new Set(RIVALS.map(r => r.dossier)).size).toBe(8);
    screen(at('copy-dossier'), { auto: false, speed: 1 });
    for (const r of RIVALS) {
      click(`[data-pin="${r.chapter}"]`);
      expect(q('[data-sheet="dossier"] [data-dossier-text]')!.textContent).toBe(r.dossier);
      expect(q('[data-sheet="dossier"] .sv-sheet-sub')!.textContent).toBe(r.line);
      if (r.chapter === 1) expect(await axeNow()).toEqual([]);
      expect(q('[data-dossier-close]')).toBeNull(); // K1 Phase 3.1: under the GO bar its ‹ Back closes the step (the in-page back hides)
      reactAct(() => { backStack.pop(); });
    }
  }, 60_000);
});

describe('2. the CEOs\u2019 phase and victory lines', () => {
  it('maps the copy: phase 2 on the day-30 phase card, phase 3 on the Acting CEO\u2019s, victory when the agent is sent home (holds kept out)', () => {
    let lines = 0;
    for (const r of RIVALS) for (const k of ['phase2', 'phase3', 'victory'] as const) {
      const held = HOLDS[`ceos:${r.id}.${k}`];
      expect(r.ceo.lines?.[k], `${r.id}.${k}`).toBe(held ? undefined : COPY.ceos[r.id][k]);
      if (!held) lines += 1;
    }
    expect(lines).toBe(24); // all 24 lines (PR #80 cleared the last hold, Holdings' phase 2)
    expect(ceoPhaseQuote({ chapter: 1, day: VISIT.bossDay })).toBe(COPY.ceos.brimstone.phase2);
    expect(ceoPhaseQuote({ chapter: 1, day: VISIT.bossDay * 2 })).toBe(COPY.ceos.brimstone.phase3);
    expect(ceoPhaseQuote({ chapter: 8, day: VISIT.bossDay })).toBe(COPY.ceos.holdings.phase2); // was held until PR #80
    expect(new Set(RIVALS.map(r => r.ceo.lines?.victory)).size).toBe(8);
  });
  it('the CEO\u2019s victory line goes into the notes, before the knockout, when it sends the agent home', () => {
    for (const chapter of [1, 4]) {
      const c = onDay(at(`copy-lose-${chapter}`), VISIT.bossDay, { level: 1, owned: {}, hp: 1 }, chapter);
      const out = resolveDay(rollDay(c), 0).siteVisit!;
      expect(out.ended?.home).toBe(true);
      const r = RIVALS[chapter - 1]!;
      const i = out.notes.findIndex(n => n.s === `${r.ceo.name}: "${r.ceo.lines!.victory}"`);
      expect(i, out.notes.map(n => n.s).join(' | ')).toBe(out.notes.length - 2);
      expect(out.notes.every(n => n.s.length <= 200)).toBe(true);
    }
  }, 60_000);
  it('sent home by the CEO: the SENT HOME banner carries the CEO\u2019s victory line, and the beat waits for it', () => {
    vi.useFakeTimers();
    const r = RIVALS[2]!;
    screen(onDay(at('copy-banner'), VISIT.bossDay, { level: 1, owned: {}, hp: 1 }, 3), { auto: true, speed: 1 });
    expect(advanceUntil(() => q('[data-banner]')?.dataset.banner === 'SENT HOME', 120_000)).toBe(true);
    expect(q('[data-banner] [data-ceo-word]')!.textContent).toBe(`\u201c${r.ceo.lines!.victory}\u201d`);
    // At 1× the banner holds past its usual 1.2 s while the line is read (readMs: at least 2.2 s).
    tick(1_800);
    expect(q('[data-banner="SENT HOME"]')).toBeTruthy();
  }, 120_000);
  it('the day-30 phase card quotes the CEO\u2019s phase 2 line and stays up long enough to read it', async () => {
    vi.useFakeTimers();
    screen(onDay(at('copy-ceo'), VISIT.bossDay), { auto: true, speed: 1 });
    expect(advanceUntil(() => !!q('[data-phase-card]'), 240_000)).toBe(true);
    expect(q('[data-phase-card] [data-phase-quote]')!.textContent).toBe(COPY.ceos.brimstone.phase2);
    expect(q('[data-phase-card] .sv-traitline')!.textContent).toMatch(/^Phase 2: Redundancy Round/);
    expect(q('[data-phase-card]')!.getAttribute('aria-label')).toContain(COPY.ceos.brimstone.phase2);
    // At 1× the card waits for the quote and the phase line (readMs over both), not the line alone.
    tick(3_000);
    expect(q('[data-phase-card]')).toBeTruthy();
    expect(await axeNow()).toEqual([]);
  }, 90_000);
});

describe('3. elite intros on the intro card', () => {
  it('every elite and ambush carries its copy intro, keyed by doc 58 id', () => {
    for (const r of RIVALS) for (const e of r.elites) expect(e.intro).toBe(COPY.elites[`${r.id}:${e.day}`].intro);
    for (const e of AMBUSH_ELITES) expect(e.intro).toBe(COPY.elites[`ambush:${e.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '')}`].intro);
    expect(new Set([...RIVALS.flatMap(r => r.elites), ...AMBUSH_ELITES].map(e => e.intro)).size).toBe(22);
  });
  it('an old save\u2019s trait name still finds its elite (trait text and intro); an unknown foe falls back to the shared lines', () => {
    const v = { chapter: 2, day: 10 };
    // "Double delivery" is the trait as saves held it before the copy pass ("Double Delivery").
    const old: FoeSpec = { type: 'ogre_bouncer', scale: 1, hp: 1, hit: 1, role: 'elite', name: 'Night Courier', trait: 'Double delivery' };
    expect(eliteSpecOf(2, old)?.traitText).toBe('strikes twice');
    expect(eliteIntro(v, old)).toBe(COPY.elites['undertow:10'].intro);
    // A renamed elite and trait: its monster and special still find it.
    const e = RIVALS[1]!.elites[0]!;
    expect(eliteIntro(v, { ...old, name: 'Old Courier', trait: 'Old trait', type: e.type, special: e.special })).toBe(e.intro);
    const stranger: FoeSpec = { type: 'goblin_grunt', scale: 1, hp: 1, hit: 1, role: 'elite', name: 'Somebody', trait: 'Nothing' };
    expect(eliteSpecOf(2, stranger)).toBeUndefined();
    expect(eliteIntro(v, stranger)).toBe(ELITE_QUOTES[10 % ELITE_QUOTES.length]);
  });
  it('the day-10 elite\u2019s card quotes its own intro and keeps the trait line; the notes say the same', () => {
    vi.useFakeTimers();
    const h = screen(onDay(at('copy-elite'), 10), { auto: true, speed: 4 });
    expect(advanceUntil(() => !!q('[data-intro="elite"]'), 20_000)).toBe(true);
    const intro = COPY.elites['brimstone:10'].intro;
    expect(q('.sv-intro q')!.textContent).toBe(intro);
    expect(q('.sv-intro .sv-traitline')!.textContent).toBe('Trait: Locked Up, braces behind a shield.');
    const v = h.get().siteVisit!;
    expect(v.notes.some(n => n.s === `Head Caretaker (Locked Up): "${intro}"`)).toBe(true);
    expect(introLine(h.get(), v, v.last!)).toContain(intro);
  }, 60_000);
});

describe('4–5. the Field Report\u2019s headline and stop line', () => {
  it('a headline and a stop line from the copy, the same for a seed and varied across seeds', () => {
    expect(REPORT_COPY.headlines).toEqual(COPY.report.headlines);
    expect(REPORT_COPY.stopLines).toEqual(COPY.report.stopLines);
    for (const s of SEEDS.slice(0, 5)) { expect(reportHeadline(s)).toBe(reportHeadline(s)); expect(reportStopLine(s)).toBe(reportStopLine(s)); }
    expect(new Set(SEEDS.map(reportHeadline)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(SEEDS.map(reportStopLine)).size).toBe(6);
    // Independent picks: the headline does not decide the stop line.
    expect(new Set(SEEDS.map(s => `${reportHeadline(s)}|${reportStopLine(s)}`)).size).toBeGreaterThan(20);
  });
  it('the report keeps its fixed title and stop cue, with the headline under the title and the stop line under the cue', async () => {
    vi.useFakeTimers();
    const seen = new Set<string>();
    for (const seed of ['copy-report-a', 'copy-report-b', 'copy-report-c']) {
      const c = playOut(beginVisit(at(seed), agent('ranger'), 0));
      screen(c, { auto: false, speed: 1 });
      expect(advanceUntil(() => !!q('[data-sheet="report"]'), 5_000)).toBe(true);
      const sheet = q('[data-sheet="report"]')!;
      const vs = c.siteVisit!.seed;
      expect(sheet.querySelector('h2')!.textContent).toBe('Field Report');
      expect(sheet.querySelector('h2')!.nextElementSibling).toBe(sheet.querySelector('[data-report-headline]'));
      expect(sheet.querySelector('[data-report-headline]')!.textContent).toBe(reportHeadline(vs));
      expect(sheet.querySelector('[data-stop-cue]')!.textContent).toMatch(/Good place to stop.*Nothing here expires/);
      expect(sheet.querySelector('[data-stop-cue]')!.nextElementSibling).toBe(sheet.querySelector('[data-stop-copy]'));
      expect(sheet.querySelector('[data-stop-copy]')!.textContent).toBe(reportStopLine(vs));
      seen.add(`${reportHeadline(vs)}|${reportStopLine(vs)}`);
      if (seed.endsWith('a')) expect(await axeNow()).toEqual([]);
      reactAct(() => root.unmount()); root = createRoot(host);
    }
    expect(seen.size).toBeGreaterThan(1);
  }, 180_000);
});

describe('6. the secret rooms\u2019 Walk past on the Bullseye door', () => {
  it('each secret room carries its copy Walk past; the door picks one by visit and day', () => {
    const secrets = EVENTS.filter(e => e.kind === 'secret');
    expect(secrets).toHaveLength(5);
    for (const e of secrets) expect(e.pass).toEqual({ label: COPY.events[e.id].choices[1], effect: COPY.events[e.id].results[1] });
    for (const s of SEEDS.slice(0, 5)) expect(walkPast(s, 6)).toEqual(walkPast(s, 6));
    expect(new Set(SEEDS.map(s => walkPast(s, 6).effect)).size).toBe(5);
    expect(new Set(Array.from({ length: 19 }, (_, d) => walkPast('copy-door', d + 2).effect)).size).toBeGreaterThan(1);
  });
  it('the door\u2019s walk-on button shows the picked Walk past and still walks on', async () => {
    vi.useFakeTimers();
    const s = beginVisit(at('copy-door'), agent('knight'), 0);
    const v: SiteVisitState = { ...s.siteVisit!, day: 6, stage: 'door', door: { kind: 'enemy' }, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy'], picks: [], ...strong, hp: 99_999 };
    const h = screen({ ...s, siteVisit: v }, { auto: false, speed: 1 });
    const pass = walkPast(v.seed, 6);
    const btn = q('[data-door="walk"]')!;
    expect(btn.querySelector('.sv-nm')!.textContent).toBe(pass.label);
    expect(btn.querySelector('.sv-fl')!.textContent).toBe(DOOR_WALK_LINE); // the copy's lines name the room; the door stays neutral
    expect(await axeNow()).toEqual([]);
    click('[data-door="walk"]');
    expect(h.get().siteVisit!.stage).not.toBe('door');
  }, 60_000);
});
