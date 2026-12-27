// @vitest-environment jsdom
// v1.0 W4 guidance and clarity (docs/43 C6): the next-step helper (R-049), the Spotlight and its queue (R-050, R-023),
// Handbook pages and glossary (R-075, R-046), why-can't-I reasons (R-018), choice cues (R-019) and the first session
// (R-007). Presentation only: none of these tests changes a rule.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { newDungeon } from '../src/v04/engine/dungeon';
import { dismissOutcome, startRaid } from '../src/v04/engine/raid';
import { bestFork } from '../src/v04/engine/forkChoice';
import { memoChoices } from '../src/v04/engine/raid';
import { memoQuotes } from '../src/v04/engine/quotes';
import { CONTENT05 } from '../src/v04/engine/content05';
import { forkCues, memoCues } from '../src/v04/engine/choiceCues';
import { NEXT_STEPS_MAX, nextSteps } from '../src/v04/engine/nextStep';
import { fillAllReason, needMore, nextDungeonReason, promotionReason, rollReason } from '../src/v04/engine/whyNot';
import { FEATURE_UNLOCKS, pendingAnnouncements } from '../src/v04/engine/unlocks';
import { GLOSSARY, GLOSSARY_TERMS, LIMITS, PAGE_IDS, PLACEHOLDER, V011_GLOSSARY_TERMS, V011_PAGE_IDS, glossaryLine } from '../src/v04/ui/help/handbook';
import { HandbookDrawer } from '../src/v04/ui/help/HandbookDrawer'; // v1.0 W8 C10: the drawer is its own chunk
import { PAGE_FEATURE, pageLock } from '../src/v04/ui/help/seen';
import { claimGuide, guideFree, releaseGuide, resetGuide } from '../src/v04/ui/guide/queue';
import { SPOT_LINE_MAX, SpotlightHost, currentTour, endTour, preloadSpotlight, startTour } from '../src/v04/ui/guide/Spotlight';
import { DEPARTMENT_TOURS, FIRST_HOME_TOUR, departmentTour, stepTour } from '../src/v04/ui/guide/tours';
import { FirstLossPointer, firstHomeDue } from '../src/v04/ui/guide/Cues';
import { NextStepList } from '../src/v04/ui/guide/NextStep';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { V2_ACTIVE } from './econGate';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2027-01-02';
const NOW = 1_800_000_000_000;
const noop = () => {};
const emoji = /\p{Extended_Pictographic}/u;
/** A free blocker: free and not the "Win raids" fallback. */
const blocker = (s: { free: boolean; id: string }) => s.free && !s.id.startsWith('raid:');

// v1.0 S6 (bundle budget): the Spotlight's overlay is its own chunk; load it once so the host renders it in the same pass.
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // K1: the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await preloadSpotlight(); await prefetchStatement(); }, 60_000); // both lazy chunks loaded once, so they render synchronously as before

describe('R-049 the next-step helper', () => {
  it('8 h golden save (a loss waiting): the odds fix first, then "Post 9 idle monsters", then the empty Chair, all free', () => {
    const rows = nextSteps(fixture('8h'), NOW, TODAY);
    expect(rows.length).toBe(NEXT_STEPS_MAX);
    // H1 (20261226-claude-h1-010, the lead's ruling): after a lost raid the fix that moves the odds most comes first.
    expect(rows[0]).toMatchObject({ id: 'advice:staff', text: 'Best team: swap in stronger monsters', free: true, cost: 'Free', go: { apply: true } });
    expect(rows[1]).toMatchObject({ id: 'post-idle', text: 'Post 9 idle monsters', free: true, cost: 'Free', go: { staffing: true } });
    expect(rows[2]).toMatchObject({ text: 'Seat a Director in the Chair', free: true });
    expect(rows.every(r => r.free)).toBe(true);
  });
  it('never ranks a paid upgrade above a free blocker, on every golden save', () => {
    for (const name of ['fresh', '0.5h', '1h', '3h', '8h', '20h', 'state-outcome', 'state-buyout', 'state-director', 'state-temps']) {
      const rows = nextSteps(fixture(name), NOW, TODAY, 6);
      expect(rows.length, name).toBeGreaterThan(0);
      const firstPaid = rows.findIndex(r => !r.free);
      if (firstPaid >= 0) expect(rows.slice(firstPaid).some(blocker), name).toBe(false);
      for (const r of rows) {
        expect(emoji.test(`${r.text} ${r.why}`), name).toBe(false);
        if (!r.free) expect(r.apply ?? r.go, `${name}: ${r.id}`).toBeTruthy();
      }
    }
  });
  it('a fresh company is pointed at the empty Mini-boss room before the free hire (R-007, JUN-04)', () => {
    const rows = nextSteps(fixture('fresh'), NOW, TODAY);
    expect(rows[0]).toMatchObject({ text: 'Post someone in the Mini-boss room', go: { boss: 'mini', n: 1 } });
    expect(rows[1]).toMatchObject({ id: 'free-hire', text: 'Hire a monster' });
  });
  it.skipIf(V2_ACTIVE)('a paid row applies the very fix Get Stronger offers, and the list renders with Go buttons', () => {
    const c = fixture('3h');
    const rows = nextSteps(c, NOW, TODAY, 6);
    const paid = rows.find(r => !r.free)!;
    expect(paid.cost).toMatch(/gold|souls/);
    expect(paid.apply!(c)).not.toBe(c);
    const html = renderToStaticMarkup(<NextStepList steps={rows} onRun={noop} />);
    expect(html).toContain('Everything else is optional. Raiding always works.');
    expect(html.match(/class="vg-next-go"/g)?.length).toBe(rows.length);
  });
  it('rows that need a pointer have one', () => {
    const idle = nextSteps(fixture('8h'), NOW, TODAY).find(r => r.id === 'post-idle');
    expect(stepTour(idle!).map(s => s.target)).toEqual(['[data-staffing-chip]', '[data-fill-all]']);
    const [boss] = nextSteps(fixture('fresh'), NOW, TODAY);
    expect(stepTour(boss!)[0]!.target).toBe('[data-boss-room="mini"]');
  });
});

describe('R-050 / R-023 the Spotlight and one guidance queue', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { resetGuide(); endTour(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; endTour(); resetGuide(); });

  it('every tiered department has a micro-tour, one short line a step, no emoji', () => {
    for (const f of FEATURE_UNLOCKS.filter(x => x.rule.kind !== 'always')) {
      const steps = departmentTour(f.id);
      expect(steps.length, f.id).toBeGreaterThan(0);
      for (const s of steps) {
        expect(s.line.length, f.id).toBeLessThanOrEqual(SPOT_LINE_MAX);
        expect(emoji.test(s.line), f.id).toBe(false);
        expect(() => document.querySelector(s.target), f.id).not.toThrow();
      }
    }
    expect(Object.keys(DEPARTMENT_TOURS).length).toBe(FEATURE_UNLOCKS.filter(x => x.rule.kind !== 'always').length);
    expect(FIRST_HOME_TOUR('mini')[0]!.line.length).toBeLessThanOrEqual(SPOT_LINE_MAX);
  });
  it('one voice at a time: a claim holds the turn until it is released', () => {
    expect(claimGuide('explainer', 'forks')).toBe(true);
    expect(guideFree('spotlight', 'x')).toBe(false);
    expect(claimGuide('memo', 'unlocks')).toBe(false);
    releaseGuide('memo', 'unlocks'); // not the holder: no effect
    expect(guideFree('memo', 'unlocks')).toBe(false);
    releaseGuide('explainer', 'forks');
    expect(claimGuide('memo', 'unlocks')).toBe(true);
  });
  it('dims, rings the control, says one line; Next, Done and Skip work; focus moves to the chip and back', () => {
    const target = document.createElement('button');
    target.className = 'spot-target';
    target.textContent = 'Target';
    document.body.appendChild(target);
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    target.getBoundingClientRect = () => ({ left: 40, top: 500, width: 120, height: 48, right: 160, bottom: 548, x: 40, y: 500, toJSON: () => ({}) });
    document.elementFromPoint = () => target;
    const ended: boolean[] = [];
    reactAct(() => root.render(<SpotlightHost />));
    reactAct(() => startTour({ id: 't', steps: [{ target: '.spot-target', line: 'First line.' }, { target: '.spot-target', line: 'Second line.' }], onEnd: d => ended.push(d) }));
    const chip = () => document.querySelector('.vg-spot-chip');
    expect(chip()?.textContent).toContain('First line.');
    expect(document.querySelector('.vg-spot-ring')).toBeTruthy();
    expect(document.querySelector('.vg-spot-count [aria-hidden]')?.textContent).toBe('1/2'); // v1.0 W5: "Step 1 of 2" is screen-reader text
    expect(target.getAttribute('aria-describedby')).toBe(document.querySelector('.vg-spot-line')?.id);
    expect(document.activeElement?.className).toBe('vg-spot-next');
    reactAct(() => { (document.querySelector('.vg-spot-next') as HTMLButtonElement).click(); });
    expect(chip()?.textContent).toContain('Second line.');
    expect(document.querySelector('.vg-spot-next')?.textContent).toBe('Done');
    reactAct(() => { (document.querySelector('.vg-spot-next') as HTMLButtonElement).click(); });
    expect(chip()).toBeNull();
    expect(ended).toEqual([true]);
    expect(document.activeElement).toBe(opener);
    // Skip ends a tour early.
    reactAct(() => startTour({ id: 'u', steps: [{ target: '.spot-target', line: 'Skip me.' }], onEnd: d => ended.push(d) }));
    reactAct(() => { (document.querySelector('[aria-label="Skip tip"]') as HTMLButtonElement).click(); });
    expect(currentTour()).toBeNull();
    expect(ended).toEqual([true, false]);
  });
  it('a tour waits while another guidance surface has the turn', () => {
    const target = document.createElement('button');
    target.className = 'spot-target';
    document.body.appendChild(target);
    target.getBoundingClientRect = () => ({ left: 0, top: 100, width: 50, height: 50, right: 50, bottom: 150, x: 0, y: 100, toJSON: () => ({}) });
    document.elementFromPoint = () => target;
    claimGuide('explainer', 'forks');
    reactAct(() => root.render(<SpotlightHost />));
    reactAct(() => startTour({ id: 'w', steps: [{ target: '.spot-target', line: 'Wait for it.' }] }));
    expect(document.querySelector('.vg-spot-chip')).toBeNull();
    reactAct(() => releaseGuide('explainer', 'forks'));
    expect(document.querySelector('.vg-spot-chip')?.textContent).toContain('Wait for it.');
  });

  // K1 (the lead's ruling, 2026-12-27, after Tommy's memo came back three times): "Show me" files everything the memo
  // carried and starts the Spotlight; the departments it did not carry wait in the Notice Board inbox and no pop-up
  // memo comes back for them after the tour.
  it('V04App: "Show me" files the memo, starts that department\u2019s Spotlight, and no memo comes back after the tour', async () => {
    const { V04App } = await import('../src/v04/ui/V04App');
    const base = newCompany('v10-showme', 0);
    const d1 = { ...base.dungeons[0]!, cleared: true, raidsWon: 5 };
    const c: CompanyState = { ...base, dungeons: [d1, newDungeon(base.seed, 2, 0)], counters: { ...base.counters, raids: 6, raidsWon: 5 },
      seen: ['orientation', 'orientation-offer', 'forks', 'cards', 'managers', 'unlocks:baseline'] };
    expect(pendingAnnouncements(c)).toEqual(['traps', 'treasury', 'forge', 'incidents']);
    localStorage.setItem(V04_SAVE_KEY, encodeSave(c, 0));
    const settle = async (ms: number) => { await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
    reactAct(() => root.render(<V04App />));
    await settle(900);
    const show = document.querySelector<HTMLButtonElement>('button[aria-label="Show me Trap building"]');
    expect(show).toBeTruthy();
    reactAct(() => show!.click());
    await settle(10);
    expect(currentTour()?.tour.id).toBe('dept:traps');
    window.dispatchEvent(new Event('pagehide'));
    const saved = decodeSave(localStorage.getItem(V04_SAVE_KEY)!);
    expect(pendingAnnouncements(saved)).toEqual(['treasury', 'forge']); // the memo carried Traps and Incidents (one building)
    expect(saved.seen).toEqual(expect.arrayContaining(['unlockq:treasury', 'unlockq:forge'])); // queued to the Blacksmith and the inbox
    expect(document.querySelector('button[aria-label="Show me Treasury"]')).toBeNull();
    reactAct(() => endTour());
    await settle(900);
    expect(document.querySelector('button[aria-label="Show me Treasury"]')).toBeNull(); // never comes back as a pop-up
    localStorage.clear();
  }, 30_000); // renders the whole V04App; under a loaded runner the import alone can pass 5 s, and a timeout here skips its cleanup and breaks the next test
});

describe('R-075 / R-046 Handbook pages and the glossary', () => {
  it('eight new pages within the limits, in PAGE_IDS, no emoji; each opens with its department', () => {
    expect(V011_PAGE_IDS.length).toBe(8);
    for (const id of V011_PAGE_IDS) {
      expect(PAGE_IDS).toContain(id);
      const p = PLACEHOLDER.pages.find(x => x.id === id)!;
      expect(p.title.length, id).toBeLessThanOrEqual(LIMITS.pageTitle);
      expect(p.body.length, id).toBeLessThanOrEqual(LIMITS.pageBody);
      expect(p.example.length, id).toBeLessThanOrEqual(LIMITS.pageExample);
      expect(emoji.test(`${p.title} ${p.body} ${p.example}`), id).toBe(false);
    }
    for (const term of V011_GLOSSARY_TERMS) {
      expect(GLOSSARY_TERMS).toContain(term);
      expect(glossaryLine(term.toLowerCase())).toBe(GLOSSARY[term]);
      expect(GLOSSARY[term].length, term).toBeLessThanOrEqual(LIMITS.glossary);
    }
  });
  it('locks a page until its department opens ("Opens after …"), core pages never', () => {
    const fresh = newCompany('v10-hb', 0);
    expect(pageLock(fresh, 'raids')).toBeNull();
    expect(pageLock(fresh, 'red_tape')).toBe('Opens after Dungeon 2');
    expect(pageLock(fresh, 'divisions')).toBe('Opens after Dungeon 10') // v0.10 balance R-011: Divisions at the D10 clear;
    expect(pageLock(fixture('8h'), 'remodel')).toBeNull();
    for (const id of Object.keys(PAGE_FEATURE)) expect(PAGE_IDS as readonly string[]).toContain(id);
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<HandbookDrawer open onClose={noop} company={fresh} />));
    const row = (id: string) => document.querySelector(`[data-page="${id}"]`);
    expect(row('remodel')?.getAttribute('data-locked')).toBe('true');
    expect(row('remodel')?.querySelector('button')?.getAttribute('aria-disabled')).toBe('true');
    expect(row('remodel')?.textContent).toContain('Opens after 4 wins in Dungeon 5'); // v0.10 balance R-011: Remodel at 4 wins in D5
    expect(row('raids')?.hasAttribute('data-locked')).toBe(false);
    reactAct(() => { (row('remodel')!.querySelector('button') as HTMLButtonElement).click(); });
    expect(document.querySelector('.v6h-page')).toBeNull(); // a locked page does not open
    reactAct(() => { (row('raids')!.querySelector('button') as HTMLButtonElement).click(); });
    expect(document.querySelector('.v6h-page')).toBeTruthy();
    reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = '';
  });
  it('the glossary is mounted on jargon (the statement, the Staffing plan, Remodel, the Temp Agency)', () => {
    for (const [file, word] of [['results/Statement', 'Theft'] /* Package A 06: the statement moved to ui/results/ */, ['StaffingPlan', 'Temp'] /* v1.0 S3: "PWR" retired for "Power" (Lane 2 L1) */, ['FranchiseEditor', 'Synergy'], ['TempAgency', 'Temp']] as const) {
      expect(readFileSync(`src/v04/ui/${file}.tsx`, 'utf8'), file).toContain(`<Term word="${word}"`);
    }
  });
});

describe('R-018 why can\u2019t I?', () => {
  it('names the gap in plain words', () => {
    const c = newCompany('v10-why', 0);
    expect(promotionReason(c)).toMatch(/^Train every attribute to 10 \(5 to go: .+ 0\/10…\)$/);
    expect(promotionReason({ ...c, attributes: { might: 10, grit: 10, hustle: 10, luck: 10, sorcery: 10 } })).toBe('Win 1 more raid for your review');
    expect(rollReason('fork')).toBe('Choose a corridor');
    expect(rollReason('roll')).toBeNull();
    expect(needMore(10, 21, 'gems')).toBe('Need 11 more gems');
    expect(needMore(30, 21, 'gems')).toBeNull();
    expect(nextDungeonReason(c.dungeons[0]!)).toBe('Clear Basement (0/5) to open Dungeon 2');
    expect(fillAllReason(0, 0)).toBe('Everyone is posted. Hire at the Monster Mixer.');
  });
  it('the Promotion button and the Roll button say why they are disabled', () => {
    const c = newCompany('v10-why-ui', 0);
    // S5 (doc 78): the Career sheet's promotion button is always there; while it is not ready it is disabled and says why.
    expect(renderToStaticMarkup(<CompanyScreen company={c} act={noop} />)).toMatch(/<button[^>]*aria-disabled="true"[^>]*data-promote="true"><span class="k-btn-text"><span class="k-btn-label">File for promotion<\/span><span class="k-btn-sub">Upgrade 50 more levels \(every attribute to Lv 10\)<\/span><\/span><span[^>]*class="ds-sr">Train every attribute/);
    const fork = fixture('raid-fork');
    const html = renderToStaticMarkup(<DungeonsScreen company={fork} act={noop} speed={1} onSpeed={noop} />);
    expect(html).toContain('<span data-why="true">Choose a corridor</span>');
  });
});

describe('R-019 choice cues', () => {
  it('fork options: one tone each, damage as a share of HP, and exactly Auto-path\u2019s pick', () => {
    const c = fixture('raid-fork'), r = c.raid!;
    const cues = forkCues(c, r);
    expect(cues.length).toBe(r.fork!.options.length);
    expect(cues.filter(x => x.autoPick).length).toBe(1);
    expect(r.fork!.options[cues.findIndex(x => x.autoPick)]).toBe(bestFork(c, r));
    for (const cue of cues) if (cue.share) expect(cue.share).toMatch(/^~\d+% of their HP$/);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={noop} />);
    expect(html).toContain('Autopilot’s pick'); // H1: the player-facing word
    expect(emoji.test(html.replace(/<[^>]+>/g, ''))).toBe(false);
  });
  it('memo options: the quote\u2019s tone, the hero-damage share, and Auto-continue\u2019s pick', () => {
    const c = fixture('raid-memo'), r = c.raid!;
    const memo = CONTENT05.memos.find(m => m.id === r.memo) ?? CONTENT05.memos[0]!;
    const choices = memoChoices(r, memo), quotes = memoQuotes(c, r, choices);
    const cues = memoCues(choices, quotes);
    expect(cues.map(x => x.autoPick)).toEqual(choices.map((_, i) => i === 0));
    cues.forEach((cue, i) => {
      expect(cue.tone).toBe(quotes[i]!.disabled ? 'none' : quotes[i]!.tone);
      if (choices[i]!.effect === 'party_damage') expect(cue.share).toBe(`~${choices[i]!.value}% of their HP`);
    });
  });
});

describe('R-007 the first session', () => {
  it('the first Incident Report opens on the premise; later ones do not', () => {
    const fresh = newCompany('v10-premise', 0);
    const first = startRaid(fresh, 1);
    expect(renderToStaticMarkup(<DungeonsScreen company={first} act={noop} speed={1} onSpeed={noop} />)).toContain('data-premise');
    const later = startRaid(dismissOutcome({ ...first, raid: null, counters: { ...first.counters, raids: 4 } }), 1);
    expect(renderToStaticMarkup(<DungeonsScreen company={later} act={noop} speed={1} onSpeed={noop} />)).not.toContain('data-premise');
  });
  it('the first loss points at the empty boss room; a new company\u2019s first Home is due its Spotlight', () => {
    const fresh = newCompany('v10-loss', 0);
    expect(firstHomeDue(fresh)).toBe(true);
    expect(firstHomeDue({ ...fresh, seen: ['spot:first-home'] })).toBe(false);
    const lost: CompanyState = { ...fresh, counters: { ...fresh.counters, raids: 1, raidsLost: 1 },
      lastOutcome: { dungeon: 1, raidNo: 1, won: false, abandoned: false, partyName: 'P', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0, gems: 0 } };
    const html = renderToStaticMarkup(<FirstLossPointer company={lost} onBack={noop} />);
    expect(html).toContain('data-first-loss="mini"');
    expect(html).toContain('Staff the Mini-boss room');
    expect(renderToStaticMarkup(<FirstLossPointer company={{ ...lost, counters: { ...lost.counters, raidsLost: 2 } }} onBack={noop} />)).toBe('');
  });
  it('autopilot at the loss wall and before a new dungeon invites hand play', () => {
    const fresh = newCompany('v10-hand', 0);
    const lost: CompanyState = { ...fresh, lossStreak: 3, counters: { ...fresh.counters, raids: 5, raidsLost: 3 },
      lastOutcome: { dungeon: 1, raidNo: 2, won: false, abandoned: false, partyName: 'P', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0, gems: 0 } };
    const html = renderToStaticMarkup(<DungeonsScreen company={lost} act={noop} speed={1} onSpeed={noop} autopilot="continue" />);
    expect(html).toContain('Try this one by hand');
    expect(renderToStaticMarkup(<DungeonsScreen company={lost} act={noop} speed={1} onSpeed={noop} autopilot="off" />)).not.toContain('data-hand-play');
  });
});
