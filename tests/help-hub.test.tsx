// @vitest-environment jsdom
// v1.0 S6 (doc 69 step 6): the Menu as the help hub. "What should I do next?" always has an answer read from the real
// game state, the Handbook asks every page as a question, and "Where did it go?" lists only moves in this build.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { staffAll as staffAllH1 } from '../src/v04/engine/staffing'; // H1 (h1-016)
import { renderToStaticMarkup } from 'react-dom/server';
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { hire, tavernRarities } from '../src/v04/engine/actions';
import { hireCostFor } from '../src/v04/engine/roster';
import { postOf, station, unstation } from '../src/v04/engine/dungeon';
import { defendState, frontierOf, previewRaid } from '../src/v04/ui/defend';
import { crewPower, getStronger } from '../src/v04/engine/advice';
import { V2_ACTIVE } from './econGate';
import { bestFix } from '../src/v04/ui/raid/BestFix';
import { levelAllPlan } from '../src/v04/engine/branches';
import { decodeSave } from '../src/v04/engine/save';
import { uxNextSteps } from '../src/v04/ui/ux2/nowSteps';
import { PAGE_IDS, type PageId } from '../src/v04/ui/help/handbookCore';
import { pageHidden } from '../src/v04/ui/help/seen';
import { CHAPTERS, PAGE_TARGET, firstSentence, matches, questionOf } from '../src/v04/ui/help/questions';
import { MOVES, moveLive, movesFor } from '../src/v04/ui/help/moved';
import { setFeature } from '../src/v04/engine/features';
import * as LE from '../src/v04/engine/liveEvents';
import { closeEvents, eventsFrom, openEvents } from '../src/v04/ui/liveEvents/store';
import { whatNext } from '../src/v04/ui/help/whatNext';
import { runStep, stepTarget } from '../src/v04/ui/help/runStep';
import { HelpHub, NextCard } from '../src/v04/ui/help/HelpMenu';
import { HubMore, SearchResults } from '../src/v04/ui/help/HubMore';
import { MovedList } from '../src/v04/ui/help/Moved';
import { LockedChip } from '../src/v04/ui/Unlocks';
import { pageOfFeature } from '../src/v04/ui/help/seen';
import { currentWords } from '../src/v04/ui/help/copyRules';
import { HANDBOOK, SALE_ADVICE, withSaleAdvice } from '../src/v04/ui/help/handbook';
import { pageParts } from '../src/v04/ui/help/questions';
import { HandbookDrawer } from '../src/v04/ui/help/HandbookDrawer';
import { ROOMS } from '../src/v04/ui/rooms';
import type { NextStep } from '../src/v04/engine/nextStep';

const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const NOW = Date.parse('2026-12-26T12:00:00Z'), TODAY = '2026-12-26';
const noop = () => {};
const SAVES = ['fresh', '0.5h', '1h', '3h', '8h', '20h', 'v022-40h', 'state-buyout', 'state-director', 'state-division', 'state-temps'];

describe('What should I do next?', () => {
  it('has an answer on every golden save, and the same answer for the same state', () => {
    for (const name of SAVES) {
      const c = fixture(name);
      const a = whatNext(c, NOW, TODAY);
      expect(a.step ?? a.kind, name).toBeTruthy();
      if (a.step) { expect(a.step.text.length, name).toBeGreaterThan(3); expect(a.step.why.length, name).toBeGreaterThan(3); }
      expect(a.more.length, name).toBeLessThanOrEqual(2);
      expect(JSON.stringify(whatNext(c, NOW, TODAY)), name).toBe(JSON.stringify(a));
    }
  });
  it('a raid in progress comes first: Defend takes you back', () => {
    for (const name of ['raid-roll', 'raid-fork', 'raid-pick', 'raid-battle', 'raid-build', 'raid-memo']) {
      const a = whatNext(fixture(name), NOW, TODAY);
      expect(a.kind, name).toBe('raid');
      expect(a.step?.text, name).toMatch(/^Finish the raid at /);
      expect(stepTarget(a.step!), name).toEqual({ room: 'dungeons' });
    }
    const c = startRaid(newCompany('s6-raid', 0), 1);
    expect(whatNext(c, NOW, TODAY).kind).toBe('raid');
  });
  it('a report on the board is the second row (the real fix leads), or the answer when nothing else is due', () => {
    const c = fixture('state-outcome');
    const a = whatNext(c, NOW, TODAY);
    const want = (x: CompanyState) => (x.lastOutcome!.won ? 'Start the next raid' : 'See why the raid was lost');
    const row = a.kind === 'report' ? a.step! : a.more[0]!;
    expect(row.id).toBe('read-report');
    expect(row.text).toBe(want(c));
    expect([a.step, ...a.more].filter(s => s?.id.startsWith('raid:'))).toHaveLength(0); // its Next raid stands in for "Win raids"
    const flip: CompanyState = { ...c, lastOutcome: { ...c.lastOutcome!, won: !c.lastOutcome!.won } };
    const b = whatNext(flip, NOW, TODAY);
    expect((b.kind === 'report' ? b.step! : b.more[0]!).text).toBe(want(flip));
    // 3h: 11 monsters idle with a lost report up. The lead's ruling (H1-010): after a loss the odds fix (the engine's
    // `advice:` row) leads; the report is still the second row, and posting the idle monsters stays on the list.
    const h3 = whatNext(fixture('3h'), NOW, TODAY);
    expect(h3.step!.id).toMatch(/^advice:/);
    expect(h3.more[0]!.id).toBe('read-report');
    expect(h3.more.map(m => m.id)).toContain('post-idle');
  });
  // Behaviour, not step ids (I1): the source fix may live in ux2/nowSteps (S2) or here; either way these hold.
  it('Q1-002/003/004: an empty Mini-boss room with nobody idle is staffed in one tap, leaving no boss room empty', () => {
    const c = newCompany('s6-loop', 0);
    expect(c.dungeons[0]!.bosses.mini).toHaveLength(0);
    const a = whatNext(c, NOW, TODAY);
    expect(a.step!.text).toMatch(/Mini-boss room/);
    expect(a.step!.apply).toBeTypeOf('function'); // one tap, in place
    const after = a.step!.apply!(c);
    const d = after.dungeons[0]!;
    expect(d.bosses.mini.length).toBeGreaterThan(0);
    for (const g of ['mid', 'final'] as const) if (c.dungeons[0]!.bosses[g].length) expect(d.bosses[g].length, g).toBeGreaterThan(0);
    expect(a.more.some(m => /Mini-boss room/.test(m.text))).toBe(false); // said once
    expect(whatNext(after, NOW, TODAY).step!.text).not.toMatch(/Mini-boss room/); // the loop is broken
  });
  it('without anyone who can move, it says to hire (Monster Mixer), never a move that empties a room', () => {
    let c = newCompany('s6-loop2', 0);
    const [m1, m2, m3] = c.monsters.map(m => m.uid);
    const rooms = Object.keys(c.dungeons[0]!.rooms).map(Number);
    c = station(station(station(c, 1, { kind: 'boss', gate: 'final' }, [m1!]), 1, { kind: 'boss', gate: 'mid' }, [m2!]), 1, { kind: 'room', tile: rooms[0]! }, [m3!]);
    const a = whatNext(c, NOW, TODAY);
    if (a.step!.apply) { // a move (from the one minion-room guard) is allowed only if it leaves every boss room staffed
      const d = a.step!.apply(c).dungeons[0]!;
      expect(d.bosses.mini.length).toBeGreaterThan(0); expect(d.bosses.mid.length).toBeGreaterThan(0); expect(d.bosses.final.length).toBeGreaterThan(0);
    } else {
      expect(a.step!.text).toMatch(/^Hire/);
      expect(stepTarget(a.step!)).toEqual({ room: 'crew' }); // v1.0 S3: hiring is the Monster Mixer's Recruit section
    }
    const free = c.tavern.candidates.findIndex((t, k) => hireCostFor(c, t, tavernRarities(c)[k]) === 0);
    const hired = hire(c, free);
    expect(postOf(hired, hired.monsters.at(-1)!.uid)).not.toBeNull(); // a hire is posted: one more guard, no new hole
  });
  it('Q1-006: Defend greyed out: one thing only, Defend\'s own fix, and it unblocks Defend', () => {
    let c = newCompany('s6-blocked', 0);
    for (const m of c.monsters) c = unstation(c, m.uid);
    expect(defendState(c).mode).toBe('blocked');
    const a = whatNext(c, NOW, TODAY);
    expect(a.more.some(m => /boss room|Mini-boss|Mid-boss|Dungeon Heart/.test(m.text) && m.id.startsWith('boss-'))).toBe(false);
    expect([a.step, ...a.more].filter(s => s && /^(defend-|relocate:)/.test(s.id))).toHaveLength(1); // one fix, said once
    expect(defendState(a.step!.apply!(c)).mode).not.toBe('blocked');
  });
  it('Q1-013: a raid waiting on a choice says which', () => {
    expect(whatNext(fixture('raid-fork'), NOW, TODAY).step!.why).toMatch(/waiting for you: choose a corridor/);
    expect(whatNext(fixture('raid-pick'), NOW, TODAY).step!.why).toMatch(/waiting for you: pick a card/);
  });
  it('after a loss, says the fix is for that loss', () => {
    const c = { ...fixture('3h'), lossStreak: 2 };
    const a = whatNext(c, NOW, TODAY);
    if (a.kind === 'step') expect(a.context).toBe('Your last 2 raids were lost. Fix this first.');
    expect(whatNext({ ...c, lossStreak: 1 }, NOW, TODAY).context ?? 'Your last raid was lost. Fix this first.').toBe('Your last raid was lost. Fix this first.');
    expect(whatNext({ ...c, lossStreak: 0 }, NOW, TODAY).context).toBeUndefined();
  });
  it('Ready for Dungeon N outranks every other row (doc 70 §3.6.6), in the engine\'s words; a raid still finishes first', () => {
    const c = fixture('3h');
    const ready = { ready: true, next: 4, text: 'Ready for Dungeon 4: your gold goes further there.' };
    const a = whatNext(c, NOW, TODAY, { ready });
    expect(a.kind).toBe('ready');
    expect(a.step!.text).toBe('Ready for Dungeon 4');
    expect(a.step!.why).toBe(ready.text);
    expect(stepTarget(a.step!)).toEqual({ room: 'dungeons' });
    expect(a.more[0]!.id).toBe('read-report'); // the 3h report, then the old first row
    expect(whatNext(c, NOW, TODAY, { ready: { ...ready, ready: false } }).kind).not.toBe('ready');
    expect(whatNext(fixture('raid-roll'), NOW, TODAY, { ready }).kind).toBe('raid');
  });
  it('the walkthrough can hide the answer (hidden means absent); search, settings and help stay', () => {
    const html = renderToStaticMarkup(<HelpHub company={fixture('fresh')} act={noop} go={noop} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
      onSettings={noop} onHandbook={noop} onAtoZ={noop} onClose={noop} onMoved={noop} now={NOW} today={TODAY} showNext={false} />);
    expect(html).not.toContain('data-next-answer');
    expect(html).toContain('Find a room or a rule');
  });
  it('the rows this module writes fit two lines (I1, C7: at most ~90 characters at 390 px; the card clamps the rest)', () => {
    const own = /^(boss-move|free-hire|defend-|resume-raid|read-report|ready:|risky:|branch:)/;
    let blocked = newCompany('s6-why', 0); for (const m of blocked.monsters) blocked = unstation(blocked, m.uid);
    const cases = [...SAVES.map(fixture), fixture('raid-fork'), fixture('state-outcome'), newCompany('s6-why2', 0), blocked];
    let seen = 0;
    for (const c of cases) for (const s of [whatNext(c, NOW, TODAY).step, ...whatNext(c, NOW, TODAY).more]) {
      if (s && own.test(s.id)) { seen++; expect(s.why.length, `${s.id}: ${s.why}`).toBeLessThanOrEqual(90); }
    }
    expect(seen).toBeGreaterThan(3);
  });
  it('says why promotion is not ready yet, when it is not', () => {
    const a = whatNext(newCompany('s6-promo', 0), NOW, TODAY);
    expect(a.waiting!.text).toMatch(/^Promotion · \S+ 0 of 10$/);
    expect(a.waiting!.progress).toBe(0);
  });
  it('the card renders the answer, its cost and one button; nothing to do reads "All caught up"', () => {
    const a = whatNext(fixture('3h'), NOW, TODAY);
    const html = renderToStaticMarkup(<NextCard answer={a} onRun={noop} />);
    expect(html).toContain('What should I do next?');
    if (a.step) { expect(html).toContain('data-next-go'); expect(html).toContain(`data-step="${a.step.id}"`); expect(html).toContain('data-intro="next-step"'); }
    const done = renderToStaticMarkup(<NextCard answer={{ kind: 'caught-up', more: [], waiting: null }} onRun={noop} />);
    expect(done).toContain('All caught up');
    expect(done).not.toContain('data-next-go');
  });
  it('runs a row: a fix in place, a link through go()', () => {
    const acts: unknown[] = [], gone: unknown[] = [];
    const h = { act: (fn: (c: CompanyState) => CompanyState) => { acts.push(fn); }, go: (t: unknown) => { gone.push(t); } };
    const apply: NextStep = { id: 'equip', text: 'Equip 2 upgrades', why: '', cost: 'Free', free: true, go: { apply: true }, apply: c => c };
    runStep(apply, h);
    expect(acts).toHaveLength(1); expect(gone).toHaveLength(0);
    runStep({ id: 'free-hire', text: 'Hire', why: '', cost: 'Free', free: true, go: { tab: 'hire' } }, h);
    expect(gone).toEqual([{ room: 'crew' }]); // v1.0 S3: a free hire goes to the Monster Mixer
    runStep({ id: 'briefing', text: 'Claim', why: '', cost: 'Free', free: true, go: { briefing: true } }, h);
    expect(gone.at(-1)).toEqual({ room: 'hq', sheet: 'briefing' });
    runStep({ id: 'collect', text: 'Collect all', why: '', cost: 'Free', free: true, go: { collect: true } }, h);
    expect(acts).toHaveLength(2);
  });
});

describe('the Menu as the help hub', () => {
  it('shows search, the answer, quick settings and the help rows as a menu', () => {
    const html = renderToStaticMarkup(<HelpHub company={fixture('3h')} act={noop} go={noop} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
      onSettings={noop} onHandbook={noop} onAtoZ={noop} onClose={noop} onMoved={noop} now={NOW} today={TODAY} />);
    expect(html).toContain('Find a room or a rule');
    expect(html).toContain('What should I do next?'); // the answer is in the first chunk; the rest (./HubMore) is lazy
    const more = renderToStaticMarkup(<HubMore company={fixture('3h')} q="" quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
      onGo={noop} onRule={noop} onHandbook={noop} onMoved={noop} onAtoZ={noop} onSettings={noop} />);
    for (const label of ['Text size', 'Sound', 'Motion']) expect(more).toContain(`data-quick="${label}"`);
    expect(more).toContain('role="menu"');
    for (const id of ['handbook', 'moved', 'everything', 'settings']) expect(more).toContain(`data-menu="${id}"`);
  });
  it('one search finds rooms and rules ("brief" finds the Briefing in both)', () => {
    const html = renderToStaticMarkup(<SearchResults company={fixture('20h')} q="brief" onGo={noop} onRule={noop} />);
    expect(html).toContain('Rooms'); expect(html).toContain('Briefing (today’s three jobs)');
    expect(html).toContain('Rules'); expect(html).toContain('What is the Briefing on the Notice Board?');
    expect(renderToStaticMarkup(<SearchResults company={fixture('20h')} q="qqqzz" onGo={noop} onRule={noop} />)).toContain('data-search-empty');
    // a closed department says when it opens instead of linking
    const fresh = renderToStaticMarkup(<SearchResults company={newCompany('s6-search', 0)} q="treasury" onGo={noop} onRule={noop} />);
    expect(fresh).toContain('data-locked="treasury"');
  });
  it('matches words by their start, ignoring case and punctuation', () => {
    expect(matches('BOARD env', 'What does the Board’s envelope do?')).toBe(true);
    expect(matches('xyz', 'Forge')).toBe(false);
    expect(matches('   ', 'Forge')).toBe(false);
  });
});

describe('the question-first Handbook', () => {
  it('asks every page the Contents show exactly once, as a question', () => {
    const rows = CHAPTERS.flatMap(ch => ch.rows);
    setFeature('liveEvents', true); // every page that can ever show (a v1.0 feature's page shows with its switch)
    let shown: PageId[];
    try { shown = PAGE_IDS.filter(id => !pageHidden(undefined, id)); } finally { setFeature('liveEvents', null); }
    expect(rows.map(r => r.page).sort()).toEqual([...shown].sort());
    for (const r of rows) expect(r.q, r.page).toMatch(/\?$/);
    for (const id of shown) expect(questionOf(id), id).toBeTruthy();
  });
  it('the live events page (E3\'s copy) shows only with its switch, and leaves no empty chapter or search hit', () => {
    expect(pageHidden(undefined, 'live_events')).toBe(true);
    const book = () => { const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
      reactAct(() => root.render(<HandbookDrawer open onClose={noop} />)); const html = document.body.innerHTML; reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; return html; };
    expect(book()).toContain('data-chapter="raids"');
    expect(book()).not.toContain('data-chapter="events"');
    expect(renderToStaticMarkup(<SearchResults company={fixture('3h')} q="live events" onGo={noop} onRule={noop} />)).not.toContain('What are live events?');
    setFeature('liveEvents', true);
    try {
      expect(pageHidden(undefined, 'live_events')).toBe(false);
      expect(book()).toContain('What are live events?');
      const p = HANDBOOK.find(x => x.id === 'live_events')!;
      expect(p.body.length).toBeLessThanOrEqual(420); expect(p.example.length).toBeLessThanOrEqual(160);
    } finally { setFeature('liveEvents', null); }
  });
  it('every Go there leads to a real room', () => {
    for (const [id, t] of Object.entries(PAGE_TARGET)) expect(ROOMS, id).toContain(t!.room);
  });
  it('the answer line is the first sentence of the page', () => {
    expect(firstSentence('One party raids at a time. Each turn they roll.')).toBe('One party raids at a time.');
    expect(firstSentence('No full stop')).toBe('No full stop');
  });
});

describe('Where did it go?', () => {
  it('lists only moves in this build, each to a real room or marked retired', () => {
    const c = fixture('20h');
    const rows = movesFor(c);
    expect(rows.every(moveLive)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
    for (const m of MOVES) if (m.target) expect(ROOMS, m.id).toContain(m.target.room);
    const html = renderToStaticMarkup(<MovedList company={c} onGo={noop} />);
    expect(html).toContain('Nothing you earned was lost.');
    for (const m of rows) expect(html).toContain(`data-moved="${m.id}"`);
    for (const m of MOVES.filter(x => !moveLive(x))) expect(html).not.toContain(`data-moved="${m.id}"`); // the merge map waits for its streams
  });
  it('names each move by the one approved name (six buildings), and the Notice Board rows open the page', () => {
    const c = fixture('20h');
    const now = movesFor(c).map(m => m.now).join(' | ');
    for (const name of ['Monster Mixer', 'Blacksmith', 'Head Office', 'Notice Board', 'Investor Buyout', 'Competitor Analysis']) expect(now, name).toContain(name);
    for (const retired of ['Memo from the Board', 'Company HQ', 'HQ ›', 'Crew ›']) expect(now, retired).not.toContain(retired);
    expect(MOVES.find(m => m.id === 'daily-briefing')?.target).toEqual({ room: 'notices' });
  });
  it('a merge-map row appears when its v1.0 switch is turned on', () => {
    const c = fixture('20h');
    expect(movesFor(c).some(m => m.id === 'overtime')).toBe(false);
    setFeature('endless', true); setFeature('currencyMerge', true);
    try {
      const ids = movesFor(c).map(m => m.id);
      for (const id of ['overtime', 'hostile-takeover', 'nemesis', 'bones']) expect(ids, id).toContain(id);
      // S6 (six buildings): Competitor Analysis stays at the Tavern, so no row sends it to the Endless Dungeon.
      expect(MOVES.some(m => m.was === 'Competitor Analysis')).toBe(false);
    } finally { setFeature('endless', null); setFeature('currencyMerge', null); }
  });
});

describe('today\'s words in the Handbook (partners; gold once the currency merge is on)', () => {
  it('shares are partners always; bones turn to gold only with the switch', () => {
    expect(currentWords('Each share adds +2% gold, XP, bones and monster stats.', false)).toBe('Each partner adds +2% gold, XP, bones and monster stats.');
    expect(currentWords('Each share adds +2% gold, XP, bones and monster stats.', true)).toBe('Each partner adds +2% gold, XP and monster stats.');
    expect(currentWords('Spend bones and gold to reach level 100.', true)).toBe('Spend gold to reach level 100.');
    expect(currentWords('Spend bones at the Forge', true)).toBe('Spend gold at the Forge');
    expect(currentWords('Spend bones at the Forge', false)).toBe('Spend bones at the Forge');
    expect(currentWords('A trap hits for a share of their max HP.', true)).toBe('A trap hits for a share of their max HP.'); // not a partner
  });
  it('no Handbook page says shares', () => {
    for (const p of HANDBOOK) expect(`${p.title} ${p.body} ${p.example}`, p.id).not.toMatch(/\bshares\b/i);
  });
  it('a page splits into the answer, two short lines and the rest', () => {
    expect(pageParts('One. Two. Three. Four.')).toEqual({ lead: 'One.', short: 'Two. Three.', rest: 'Four.' });
    expect(pageParts('Only one.')).toEqual({ lead: 'Only one.', short: '', rest: '' });
  });
});

describe('Q1-012: a lock chip says why', () => {
  it('"Opens after…" carries a "?" to the department\'s Handbook page', () => {
    const c = newCompany('s6-lock', 0);
    const html = renderToStaticMarkup(<LockedChip company={c} ids={['traps']} />);
    expect(html).toContain('data-locked="traps"');
    expect(html).toContain('aria-label="What is this department?"'); // its own name: "Help: Traps" would shadow the real button's
    expect(html).toContain('aria-describedby="v8u-chip-traps"');
    expect(pageOfFeature('traps')).toBe('traps');
    expect(pageOfFeature('merging')).toBe('ranked_monsters');
    expect(pageOfFeature('buyout')).toBe('buyout');
  });
});

describe('the sale advice (doc 70 §3.4)', () => {
  it('is added to the buyout pages only under economy v2', () => {
    expect(withSaleAdvice('buyout', 'Sell.', true)).toBe(`Sell. ${SALE_ADVICE}`);
    expect(withSaleAdvice('silent_partners', 'Sell.', true)).toContain('doubles your partners’ bonus');
    expect(withSaleAdvice('buyout', 'Sell.', false)).toBe('Sell.');
    expect(withSaleAdvice('forge', 'Forge.', true)).toBe('Forge.');
  });
});

describe('Q1 what-next spec: "Finish the raid" is one tap', () => {
  it('Go on resume-raid reopens the raid through onResume (no stop on the Dungeons room)', () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    let resumed = 0; const gone: unknown[] = [];
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    reactAct(() => root.render(<HelpHub company={fixture('raid-roll')} act={noop} go={t => gone.push(t)} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
      onSettings={noop} onHandbook={noop} onAtoZ={noop} onClose={noop} onMoved={noop} now={NOW} today={TODAY} onResume={() => { resumed++; }} />));
    expect(host.querySelector('[data-next-answer]')!.getAttribute('data-step')).toBe('resume-raid');
    reactAct(() => host.querySelector<HTMLButtonElement>('[data-next-go]')!.click());
    expect(resumed).toBe(1);
    expect(gone).toHaveLength(0);
    reactAct(() => root.unmount()); host.remove();
  });
});

describe("Tommy's playtest: Risky leads with the best fix; a branch that pays back within the hour ranks", () => {
  // Q2 (lead's rule): the 1h save is an old-economy save; on v2's prices Get Stronger offers nothing it can afford, so this
  // runs on today's economy only and the v2 twin below checks the order alone.
  it.skipIf(V2_ACTIVE)('when the next raid reads Risky, a free power fix leads, then the engine\'s best fix (Get Stronger\'s pick)', () => {
    // H1 (h1-016, one odds read everywhere): 0.5h's next raid reads Even on the whole-raid read (50%); 1h's reads Risky
    // (0%). Its lost report is cleared so the after-a-loss row (h1-010) does not lead, and its one idle monster is posted
    // so the free post-idle row does not either; 5,000 gold so Get Stronger has a fix to compare with.
    const c = { ...staffAllH1(fixture('1h')).company, lastOutcome: null, gold: 5000 };
    const base = { ...c, lastOutcome: null };
    expect(previewRaid(base, frontierOf(base).n)?.threat).toBe('risky');
    const a = whatNext(c, NOW, TODAY);
    // The lead's final rule (23:14): a free power fix leads a Risky raid when one exists ("Equip 1 upgrade · Free" on 1h),
    // then Risky's bestFix, then chores.
    expect(a.step!.id).toMatch(/^equip/);
    expect(a.step!.free).toBe(true);
    const r = a.more[0]!;
    expect(r.id).toBe('risky:best-fix');
    expect(r.why).toMatch(/^The next raid reads Risky\./);
    expect(r.text).toBe(bestFix(c, frontierOf(base).n)!.title); // S2's one source: the raid card, Defend and Dungeons say the same
    expect(r.text).toBe(getStronger(base, frontierOf(base).n).find(x => x.kind !== 'replay')!.title);
    expect(crewPower(r.apply!(c), frontierOf(base).n)).toBeGreaterThan(crewPower(c, frontierOf(base).n));
  });
  it.runIf(V2_ACTIVE)('economy v2: a Risky raid leads with a free power fix, then bestFix; Get Stronger agrees when it has a fix', () => {
    const c = { ...staffAllH1(fixture('1h')).company, lastOutcome: null, gold: 5000 };
    const base = { ...c, lastOutcome: null }, n = frontierOf(base).n;
    const a = whatNext(c, NOW, TODAY);
    const rows = [a.step!, ...a.more];
    expect(['collect', 'briefing'].includes(a.step!.id) || a.step!.id.startsWith('chair:')).toBe(false);
    const best = bestFix(c, n);
    const r = rows.find(x => x.id === 'risky:best-fix');
    if (r) { expect(r.text).toBe(best!.title); if (r !== a.step) expect(a.step!.free).toBe(true); }
    const gs = getStronger(base, n).find(x => x.kind !== 'replay');
    if (gs && best) expect(best.title).toBe(gs.title);
  });
  it('after a loss the odds fix leads; a Risky raid without one leads with a free power fix, then the best fix (lead rulings)', () => {
    // 8h has a lost report up: by the lead's ruling (H1-010) the engine's odds fix leads, never a second Risky pick on top.
    const h8 = whatNext(fixture('8h'), NOW, TODAY);
    expect(h8.step!.id).toMatch(/^advice:/);
    expect([h8.step, ...h8.more].filter(s => s?.id.startsWith('risky:'))).toHaveLength(0);
    // 20h reads Risky with no lost report.
    const c20 = fixture('20h'), b20 = { ...c20, lastOutcome: null };
    const h20 = whatNext(c20, NOW, TODAY);
    expect(previewRaid(b20, frontierOf(b20).n)?.threat).toBe('risky');
    // The lead's final rule: a free power fix (here Equip) leads, Risky's bestFix second; never Collect or the Chair.
    expect(h20.step!.id).toMatch(/^(post-idle|boss-|free-hire|relocate:|equip|train-free)/);
    // Here bestFix is that same Equip, so it is shown once, never twice; otherwise Risky's fix is the second row.
    const best = bestFix(c20, frontierOf(b20).n)!.title;
    if (h20.step!.text === best) expect([h20.step, ...h20.more].filter(s => s?.id === 'risky:best-fix')).toHaveLength(0);
    else expect([h20.more[0]!.id, h20.more[0]!.text]).toEqual(['risky:best-fix', best]);
    expect(['collect', 'briefing'].includes(h20.step!.id) || h20.step!.id.startsWith('chair:')).toBe(false);
  });
  it('a calm state (no Risky read, no loss) leads with a free power fix ahead of chores such as Collect', () => {
    const a = whatNext(newCompany('s6-calm', 0), NOW, TODAY);
    expect(['collect', 'briefing'].includes(a.step!.id)).toBe(false);
  });
  it('a Branch Office buy that pays back within an hour ranks among the rows, with its gain and payback', () => {
    const c = fixture('20h');
    const plan = levelAllPlan(c, 1, NOW, 1);
    const a = whatNext(c, NOW, TODAY);
    const row = [a.step, ...a.more].find(r => r?.id.startsWith('branch:'));
    if (!plan.buys.length) { expect(row).toBeUndefined(); return; } // nothing pays back within the hour (e.g. under economy v2's prices)
    expect(row).toBeTruthy();
    if (!row) return;
    expect(row.text).toMatch(/^(Level up|Hire|Promote) the .+ (branch|supervisor)$/);
    expect(row.why).toMatch(/^\+\S+ gold an hour\. Pays back in (\d+ min|1 h)\.$/);
    const after = row.apply!(c);
    expect(after.gold).toBeLessThan(c.gold);
  });
});

describe('E3 live events in "What should I do next?" (doc 72 §7.3)', () => {
  const day = '2026-12-28';
  const opened = (): CompanyState => {
    const base = newCompany('s6-ev', 0); const c = { ...base, counters: { ...base.counters, raids: 10 } };
    return { ...LE.liveEventsTick(c, startRaid(c, 1), { day, hour: 10 }, 0), raid: null };
  };
  it('shows today\'s job, then steps to claim, below the leading fix; Go opens the events hub', () => {
    setFeature('liveEvents', true);
    try {
      const c = opened();
      const a = whatNext(c, NOW, TODAY);
      expect(a.step!.id.startsWith('event:')).toBe(false); // never above the frontier fix
      const row = a.more.find(m => m.id.startsWith('event:'))!;
      expect(row.id).toBe('event:job');
      expect(row.text).toMatch(/^Today's Job: .+ \(\d+ of \d+\)$/);
      const done = { ...c, stats: { ...c.stats, upgrades: 999 }, liveEvents: { ...c.liveEvents!, counts: { stickers: 99, jackpots: 0, repels: 99, multipliers: 99, games: 99, rolls: 0 } } };
      expect(whatNext(done, NOW, TODAY).more.find(m => m.id.startsWith('event:'))!.text).toMatch(/^Shred Week: 1 to claim$/);
      // Go opens the hub from the Menu
      const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
      reactAct(() => root.render(<NextCard answer={{ kind: 'step', step: row, more: [], waiting: null }} onRun={s => { if (s.id.startsWith('event:')) openEvents('week', 'Menu'); }} />));
      reactAct(() => host.querySelector<HTMLButtonElement>('[data-next-go]')!.click());
      expect(eventsFrom()).toBe('Menu');
      reactAct(() => root.unmount()); host.remove(); closeEvents();
    } finally { setFeature('liveEvents', null); }
  });
  it('is absent while the switch is off', () => {
    expect([whatNext(opened(), NOW, TODAY).step, ...whatNext(opened(), NOW, TODAY).more].some(s => s?.id.startsWith('event:'))).toBe(false);
  });
});

describe('doc 72 §7.3: the Menu reads Ready for Dungeon N (V04App passes readyForNext)', () => {
  const noop = () => {};
  it('a ready function is read when the hub opens and ranks Ready first', () => {
    let reads = 0;
    const ready = () => { reads++; return { ready: true, next: 2, text: 'Your crew can take Dungeon 2.' }; };
    const html = renderToStaticMarkup(<HelpHub company={fixture('3h')} act={noop} go={noop} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
      onSettings={noop} onHandbook={noop} onAtoZ={noop} onClose={noop} onMoved={noop} now={NOW} today={TODAY} ready={ready} />);
    expect(reads).toBe(1);
    expect(html).toContain('Ready for Dungeon 2');
  });
  it('V04App passes the engine prompt to HelpMenu', () => {
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).toMatch(/<HelpMenu [^>]*ready=\{readyForNext\}/);
  });
});

describe('lead ruling (H1 h1-010): after a loss the engine\'s first row is not overridden', () => {
  it('the boss-room override runs only when no loss is waiting', () => {
    const c = newCompany('s6-ruling', 0);
    expect(whatNext(c, NOW, TODAY).step!.id).toMatch(/^boss-move:/); // no loss: the one-tap move
    const lost = { ...c, lossStreak: 1 };
    const a = whatNext(lost, NOW, TODAY);
    expect(a.step!.id.startsWith('boss-move:')).toBe(false); // the engine's own first row leads
    expect(a.step!.id).toBe(uxNextSteps(lost, NOW, TODAY, 1)[0]!.id);
  });
});

describe('H1 h1-013: the strength note heads the hub after a loss', () => {
  const props = { act: noop, go: noop, quick: { textSize: 'normal' as const, sound: true, motion: 'full' as const }, onQuick: noop, onSettings: noop, onHandbook: noop, onAtoZ: noop, onClose: noop, onMoved: noop, now: NOW, today: TODAY };
  it('shows the note line only after a loss and outside a raid', () => {
    const c = fixture('state-outcome');
    let reads = 0;
    const strengthNote = () => { reads++; return { line: 'Long odds: no fix lifts this raid. Train for 12 min, then try.' }; };
    const lost = { ...c, lastOutcome: { ...c.lastOutcome!, won: false } };
    expect(renderToStaticMarkup(<HelpHub company={lost} {...props} strengthNote={strengthNote} />)).toContain('data-strength-note');
    expect(reads).toBe(1);
    const won = { ...c, lastOutcome: { ...c.lastOutcome!, won: true } };
    expect(renderToStaticMarkup(<HelpHub company={won} {...props} strengthNote={strengthNote} />)).not.toContain('data-strength-note');
    expect(renderToStaticMarkup(<HelpHub company={fixture('raid-roll')} {...props} strengthNote={strengthNote} />)).not.toContain('data-strength-note');
    expect(reads).toBe(1); // never read after a win or in a raid
  });
});

describe('H1 h1-017 (Q1-033): with no loss waiting, a free power fix ranks before any paid fix', () => {
  it('the answer never leads with a paid Risky fix while a free fix is on offer', () => {
    const FREE = /^(post-idle|boss-|free-hire|relocate:|defend-|chair:|equip|train-free)/;
    let checked = 0;
    for (const name of SAVES) {
      const c0 = fixture(name);
      const c = { ...c0, lastOutcome: null, lossStreak: 0 };
      const engine = uxNextSteps(c, NOW, TODAY, 3);
      if (!engine.some(r => FREE.test(r.id))) continue;
      checked++;
      const a = whatNext(c, NOW, TODAY);
      if (a.step!.id.startsWith('risky:')) expect(a.step!.text, name).toBe(bestFix(c, frontierOf(c).n)!.title); // bestFix applies free-first by power
      const ids = [a.step!.id, ...a.more.map(m => m.id)];
      const b = ids.findIndex(id => id.startsWith('branch:'));
      if (b > 0) for (const id of ids.slice(1, b)) expect(FREE.test(id) || id === 'risky:best-fix' || id.startsWith('read-report') || id.startsWith('collect'), `${name}: ${id} before the branch`).toBe(true);
    }
    expect(checked).toBeGreaterThan(2);
  });
});
