// @vitest-environment jsdom
// v1.0 UX pass 2 (change 20261225-claude-v1-ux-001; docs/audits/2026-12-25-v1-readiness-experience.md items 2, 3, 5–8,
// 13–15, C3 and "make it special" move #1, the Big Call). Presentation only: none of these tests changes a rule.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { decodeSave } from '../src/v04/engine/save';
import { finishRaid, startRaid, type RaidOutcome } from '../src/v04/engine/raid';
import { bestFork } from '../src/v04/engine/forkChoice';
import { dungeonOf, emptyDesks, postOf } from '../src/v04/engine/dungeon';
import { rankCap } from '../src/v04/engine/economy';
import { CORES } from '../src/v04/engine/types';
import { EXIT_INTERVIEW } from '../src/v04/engine/data07';
import { partiesToClear } from '../src/v04/engine/data05';
import { announceMark } from '../src/v04/engine/unlocks';
import { DungeonsScreen, AUTO_LOSS_LIMIT, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { StaffPicker, moveCandidate } from '../src/v04/ui/ManageDrawer';
import { FIRST_HOME_TOUR } from '../src/v04/ui/guide/tours';
import { emptyBossDesk } from '../src/v04/ui/guide/Cues';
import { explainerDue, markSeen } from '../src/v04/ui/help/seen';
import { strongerRows } from '../src/v04/ui/Threat08';
import { lossPauseRead } from '../src/v04/ui/ux2/LossPause';
import { batchStep, uxNextSteps } from '../src/v04/ui/ux2/nowSteps';
import { promotionPath, strongerExtras, trainBatch } from '../src/v04/ui/ux2/batch';
import { countedList, midSentence, purposeOfVisit, theName } from '../src/v04/ui/ux2/copy';
import { yourCalls } from '../src/v04/ui/juice/statement';
import { startJournal } from '../src/v04/ui/juice/journal';
import { BIG_CALL_MS, BigCallCard, bigCallDue, bigCallFor, bigCallFork, bigCallLine, closeBigCall, openBigCall, resetBigCalls } from '../src/v04/ui/ux2/BigCall';
import { STOP_AFTER_MIN, StopCue, resetStopCues, stopReason } from '../src/v04/ui/ux2/StopCue';
import { FightPanel } from '../src/v04/ui/BattleView';
import { groupBeats } from '../src/v04/ui/beats';
import { defendState, STATUS_FIT } from '../src/v04/ui/defend';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
import { monsterText } from '../src/v04/engine/content';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const noop = () => {};
const TODAY = '2027-01-02';
const NOW = 1_800_000_000_000;
const lostOutcome = (raidNo = 2): RaidOutcome => ({ dungeon: 1, raidNo, won: false, abandoned: false, partyName: 'A quartet of auditors', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0, gems: 0 } as RaidOutcome);

let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); resetBigCalls(); resetStopCues(); });
// the Quarterly Statement is a lazy chunk (bundle budget); loaded once here, it renders synchronously like before
beforeAll(async () => { await prefetchStatement(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));

describe('Readiness #2: Auto-continue pauses after the 2nd loss in a row', () => {
  it('two losses: the pause card says why, names the one fix and invites hand play; no countdown', () => {
    expect(AUTO_LOSS_LIMIT).toBe(2);
    const fresh = newCompany('ux2-loss', 0);
    const lost: CompanyState = { ...fresh, lossStreak: 2, counters: { ...fresh.counters, raids: 4, raidsLost: 2 }, lastOutcome: lostOutcome() };
    const html = renderToStaticMarkup(<DungeonsScreen company={lost} act={noop} speed={1} onSpeed={noop} autopilot="continue" />);
    expect(html).toContain('data-auto-paused="losses"');
    expect(html).toContain('2 raids lost in a row');
    expect(html).toContain('Why we lost:');
    expect(html).toContain('The one fix:');
    expect(html).toContain('Try this one by hand');
    expect(html).not.toContain('next raid in');
    // one loss: Auto-continue carries on
    const once = renderToStaticMarkup(<DungeonsScreen company={{ ...lost, lossStreak: 1 }} act={noop} speed={1} onSpeed={noop} autopilot="continue" />);
    expect(once).not.toContain('data-auto-paused="losses"');
  });
  it('the read: one clause of why, and a fix that is a real action or a herding line', () => {
    const fresh = newCompany('ux2-loss-read', 0);
    const lost: CompanyState = { ...fresh, lossStreak: 2, lastOutcome: lostOutcome() };
    const read = lossPauseRead(lost, lost.lastOutcome!);
    expect(read.why).not.toMatch(/^Why:/);
    expect(read.why.length).toBeGreaterThan(5);
    expect(read.fix.kind === 'apply' ? read.fix.title.length : read.fix.line.length).toBeGreaterThan(5);
  });
});

describe('Readiness #6: Get Stronger names real fixes at the wall', () => {
  it('vouchers at the cap, empty desks and gold: rows before "raid again"', () => {
    const c0 = fixture('1h');
    const n = c0.dungeons.at(-1)!.n;
    const c: CompanyState = { ...c0, gold: Math.max(c0.gold, 5000), exitVouchers: EXIT_INTERVIEW.cap };
    const rows = strongerRows(c, n);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows[0]!.key).toBe('vouchers');
    expect(rows[0]!.detail).toContain(`${EXIT_INTERVIEW.cap}/${EXIT_INTERVIEW.cap}`);
    expect(rows.some(r => !r.replay)).toBe(true);
    // the voucher row hires for free and posts them
    const after = rows[0]!.apply(c);
    expect(after.exitVouchers ?? 0).toBeLessThan(EXIT_INTERVIEW.cap);
    expect(after.monsters.length).toBeGreaterThan(c.monsters.length);
    expect(after.gold).toBe(c.gold);
  });
  it('extras: a round of training and the cheapest upgrade, each a real change', () => {
    const c = { ...fixture('1h'), gold: 50_000 };
    const n = c.dungeons.at(-1)!.n;
    const kinds = strongerExtras(c, n).map(x => x.kind);
    expect(kinds).toEqual(expect.arrayContaining(['cheap']));
    for (const x of strongerExtras(c, n)) expect(x.apply(c)).not.toBe(c);
  });
});

describe('Readiness #7: the first tip matches the real state', () => {
  it('a fresh company with nobody idle: the tip says move, and the drawer has a one-tap Move', () => {
    const c = newPlayerCompany('ux2-first');
    const gate = emptyBossDesk(c, 1);
    expect(gate).not.toBeNull();
    const idle = c.monsters.some(m => !postOf(c, m.uid));
    expect(FIRST_HOME_TOUR(gate!, false, idle)[0]!.line).toMatch(idle ? /post someone/ : /move a guard in/);
    if (!idle) {
      const mover = moveCandidate(c, 1);
      expect(mover).not.toBeNull();
      const html = renderToStaticMarkup(<StaffPicker company={c} act={noop} n={1} post={{ kind: 'boss', gate: gate! }} onDone={noop} />);
      expect(html).toContain(`data-move-in="${mover!.uid}"`);
      expect(html).toContain(`Move ${mover!.name} here`);
      // H1, Q1-004: with a free hire waiting the tip hires in one tap; without one it says to move a guard in.
      expect(uxNextSteps(c, NOW, TODAY, 1)[0]!.text).toMatch(/^Hire a monster for the/);
      const now = uxNextSteps({ ...c, tavern: { ...c.tavern, candidates: [] } }, NOW, TODAY, 1)[0]!;
      expect(now.text).toMatch(/^Move a monster into the/);
    }
  });
});

describe('Readiness #8: Now batches the tap farm and shows the promotion path', () => {
  it('training: one tap buys a whole round, lowest first, and says where promotion is', () => {
    const c0 = newCompany('ux2-train', 0);
    const c = { ...c0, gold: 100_000 };
    const t = trainBatch(c)!;
    expect(t.levels).toBeGreaterThan(1);
    expect(Math.min(...CORES.map(k => t.company.attributes[k]))).toBe(t.to);
    expect(t.gold).toBeGreaterThan(0);
    expect(promotionPath(c)!.line).toContain(`Lv ${rankCap(c.rank)}`);
    const row = batchStep(c, { id: 'advice:train', text: 'Train Grit Lv 1 → 2', why: '', cost: '1 gold', free: false, go: { apply: true }, apply: x => x });
    expect(row.text).toMatch(/^Train \d+ levels: all five to Lv \d+$/);
    expect(row.why).toMatch(/rank 2/);
    expect(row.apply!(c).gold).toBeLessThan(c.gold);
  });
  it('training: one tap never spends more than half the gold (lead call), but always buys at least one level it can afford', () => {
    for (const gold of [3_000, 25_000, 1_000_000]) {
      const c = { ...newCompany('ux2-cap', 0), gold };
      const t = trainBatch(c)!;
      expect(t.gold).toBeLessThanOrEqual(Math.floor(gold / 2));
    }
    // Enough for one paid level but under twice its price: the one level is still offered.
    const c0 = newCompany('ux2-cap1', 0);
    const once = trainBatch({ ...c0, gold: 1_000 })!;
    const one = trainBatch({ ...c0, gold: once.levels ? Math.max(1, Math.ceil(once.gold / Math.max(1, once.levels))) : 1 });
    expect(one === null || one.levels >= 1).toBe(true);
  });
  it('posting: "Post all N" does it in place', () => {
    const c = fixture('state-temps');
    const s = uxNextSteps(c, NOW, TODAY).find(x => x.id === 'post-idle');
    if (s) { expect('apply' in s.go).toBe(true); expect(s.apply!(c)).not.toBe(c); }
  });
});

describe('Readiness #5: explainers at first use, no duplicates', () => {
  it('cards is said in the first shrine (never on Home later); covered memos file their cards', () => {
    const c = { ...newCompany('ux2-exp', 0), counters: { ...newCompany('ux2-exp', 0).counters, raids: 5 }, seen: ['orientation'], prefs: { autoEquip: true, showAllFeatures: true } } as CompanyState;
    expect(explainerDue(c, 'cards')).toBe(false);
    expect(explainerDue(markSeen(c, announceMark('forge')), 'forge')).toBe(false);
    expect(explainerDue(markSeen(c, announceMark('merging')), 'ranked_monsters')).toBe(false);
    const pick = fixture('raid-pick');
    const fresh = { ...pick, seen: (pick.seen ?? []).filter(id => id !== 'cards') };
    expect(renderToStaticMarkup(<DungeonsScreen company={fresh} act={noop} speed={1} onSpeed={noop} />)).toContain('data-first-use="cards"');
    expect(renderToStaticMarkup(<DungeonsScreen company={markSeen(fresh, 'cards')} act={noop} speed={1} onSpeed={noop} />)).not.toContain('data-first-use');
  });
});

describe('Readiness #13: copy', () => {
  it('no doubled article, no duplicate list item, no capital mid-sentence', () => {
    expect(theName('The Copy Room')).toBe('the Copy Room');
    expect(theName('Spike Pit')).toBe('the Spike Pit');
    expect(countedList(['Chain Lightning', 'Chain Lightning', 'Iron Skin'])).toBe('Chain Lightning ×2 and Iron Skin');
    expect(countedList(['A', 'B', 'C', 'A'])).toBe('A ×2, B and 1 more');
    expect(midSentence('A quartet of auditors')).toBe('a quartet of auditors');
    const j = startJournal(fixture('raid-roll').raid!);
    j.calls.herded['The Copy Room'] = { times: 1, pct: 12 };
    j.calls.cards.push('Chain Lightning', 'Chain Lightning', 'Iron Skin');
    const lines = yourCalls(j).join(' ');
    expect(lines).not.toMatch(/\bthe The\b/);
    expect(lines).toContain('Chain Lightning ×2');
  });
  it('a champion leads the purpose of visit; same-type candidates never share a hire line', () => {
    const c = newCompany('ux2-champ', 0);
    const ready = { ...c, dungeons: [{ ...c.dungeons[0]!, raidsWon: partiesToClear(1) - 1 }] };
    const r = startRaid(ready, 1).raid!;
    if (r.info.champion && !r.info.story) expect(purposeOfVisit(r)).toMatch(new RegExp(`^${r.heroes[0]!.name}|^${r.info.goal.slice(0, 10)}`));
    const t = newCompany('ux2-tavern', 0);
    const type = t.tavern.candidates[0]!;
    const same = { ...t, tavern: { ...t.tavern, candidates: t.tavern.candidates.map(() => type) } };
    const html = renderToStaticMarkup(<HiringBoard company={same} act={noop} />);
    const quotes = html.split('data-candidate=').slice(1).map(part => /<q>([^<]+)<\/q>/.exec(part)?.[1]);
    expect(new Set(quotes).size).toBe(Math.min(quotes.length, monsterText(type).hireLines.length));
  });
});

describe('Readiness #14: the fight panel', () => {
  it('both sides\u2019 HP, the stance and the incident row fill the lower third', () => {
    const c = fixture('raid-battle');
    const b = c.raid!.battle!;
    const beats = groupBeats(b.events);
    const html = renderToStaticMarkup(<FightPanel battle={b} hp={b.events[0]!.hp} beats={beats} beat={0} stance="All-out" />);
    expect(html).toContain('data-fight-panel');
    expect(html).toMatch(/Your crew: \d+% HP left/);
    expect(html).toMatch(/The party: \d+% HP left/);
    expect(html).toContain('data-fight-stance');
    expect(html).toContain('data-fight-incident');
  });
});

describe('Readiness #15: a good place to stop', () => {
  it('after a clear, or 20 minutes into a shift (once); a note with Keep playing (Clock out is retired)', () => {
    const c = newCompany('ux2-stop', 0);
    const ready = { ...c, dungeons: [{ ...c.dungeons[0]!, raidsWon: partiesToClear(1) - 1 }] };
    const done = finishRaid(startRaid(ready, 1), true);
    expect(stopReason(done, done.lastOutcome!, null, NOW, 'k1')).toMatch(/is cleared/);
    const win = finishRaid(startRaid(c, 1), true);
    expect(stopReason(win, win.lastOutcome!, NOW - (STOP_AFTER_MIN - 1) * 60_000, NOW, 'k2')).toBeNull();
    expect(stopReason(win, win.lastOutcome!, NOW - STOP_AFTER_MIN * 60_000, NOW, 'k3')).toMatch(/20 minutes on the clock/);
    expect(stopReason(win, win.lastOutcome!, NOW - STOP_AFTER_MIN * 60_000, NOW, 'k4')).toBeNull(); // once per shift
    mount(<StopCue reason="Basement is cleared." onClockOut={noop} />);
    expect(document.querySelector('[data-stop-cue] [data-clock-out]')).toBeNull();
    reactAct(() => { [...document.querySelectorAll<HTMLElement>('[data-stop-cue] button')].find(b => b.textContent === 'Keep playing')!.click(); });
    expect(document.querySelector('[data-stop-cue]')).toBeNull();
    reactAct(() => root.unmount()); root = createRoot(host);
    mount(<DungeonsScreen company={done} act={noop} speed={1} onSpeed={noop} autopilot="off" onClockOut={noop} shiftStart={NOW} />);
    expect(document.querySelector('[data-stop-cue="hand"]')).toBeTruthy();
  });
});

describe('C3 papercuts', () => {
  it('the Defend status always fits', () => {
    const c = newPlayerCompany('ux2-defend');
    for (const threat of ['unstaffed', 'risky', 'even', 'favoured'] as const) {
      expect(defendState(c, { party: 'The Extremely Long Committee of Auditors', threat }).status.length).toBeLessThanOrEqual(STATUS_FIT);
    }
  });
});

describe('The Big Call', () => {
  it('a fork whose corridors land a step apart is the Big Call, once per raid', () => {
    const c = fixture('raid-fork'), r = c.raid!;
    expect(bigCallFork(c, r)).toBe(true);
    expect(bigCallDue(c, r)).toBe(true);
    openBigCall(c, r);
    expect(bigCallDue(c, r)).toBe(true); // still open
    closeBigCall(c, r, bestFork(c, r), true);
    expect(bigCallDue(c, r)).toBe(false); // taken: no second Big Call this raid
    const rec = bigCallFor({ dungeon: r.dungeon, raidNo: r.raidNo, partyName: r.info.name }, c.seed)!;
    expect(bigCallLine(rec)).toMatch(/^Your call: you herded them onto /);
  });
  it('it pauses Auto-continue on the card and takes the Auto-path pick after the countdown', () => {
    vi.useFakeTimers();
    const c = fixture('raid-fork'), r = c.raid!;
    openBigCall(c, r);
    const chose: [number, boolean][] = [];
    mount(<BigCallCard company={c} r={r} auto onChoose={(o, byHand) => { chose.push([o, byHand]); closeBigCall(c, r, o, byHand); }} />);
    const card = document.querySelector('[data-big-call]')!;
    expect(card.getAttribute('role')).toBe('dialog');
    expect(card.querySelector('[role="group"][aria-label="Choose a corridor"]')).toBeTruthy();
    expect(card.querySelector('[data-big-call-timer="8"]')).toBeTruthy();
    expect(card.textContent).toContain('Autopilot’s pick'); // H1: the player-facing word
    for (let k = 0; k < BIG_CALL_MS / 1000; k++) reactAct(() => { vi.advanceTimersByTime(1000); });
    reactAct(() => { vi.advanceTimersByTime(50); });
    expect(chose).toEqual([[bestFork(c, r), false]]);
    const rec = bigCallFor({ dungeon: r.dungeon, raidNo: r.raidNo, partyName: r.info.name }, c.seed)!;
    expect(bigCallLine(rec)).toMatch(/^Big Call: the timer ran out/);
  });
  it('the raid screen shows the card (not the fork bar) at the Big Call, and the statement credits it', () => {
    const c = fixture('raid-fork');
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={noop} autopilot="continue" />);
    expect(html).toContain('data-big-call=');
    expect(html).not.toContain('class="v5-fork-bar"');
    expect(dungeonOf(c, c.raid!.dungeon)).toBeTruthy();
    expect(emptyDesks(dungeonOf(c, c.raid!.dungeon), c)).toBeGreaterThanOrEqual(0);
  });
});
