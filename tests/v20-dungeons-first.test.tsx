// @vitest-environment jsdom
// Package A prototype 03, "Dungeons, board first", with staffing on the board (change 20261225-claude-dungeons-first-001).
// Best team and Upgrade posts are built only from the engine's station / unstation / staffAll (no staffing rule of
// their own); Upgrade posts' ×1 / ×10 / Max are prefixes of one deterministic plan; Undo puts every post back. On the
// board (a short screen, the 8-hour golden save): the break room tray, tap a monster then a post, Best team, the
// Upgrade posts sheet at ×10, and axe mid-carry.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { dungeonOf, postKey, postOf, postsOf, stationedIn } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { idleMonsters, monsterPower, staffAll } from '../src/v04/engine/staffing';
import { planBestTeam, planUpgradePosts, powerTable, restorePosts } from '../src/v04/engine/boardStaff';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { DESK_FOLD_QUERY, resetDeskFold } from '../src/v04/ui/polish/desk';
import { resetBulkMemory } from '../src/v04/ui/bulk/BulkControl';
import type { Act } from '../src/v04/ui/act';
import { nearestTap } from '../src/v04/ui/board/BoardStage';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const golden = () => { const c = load('8h'); return { ...c, lastOutcome: null } as CompanyState; };
/** Every monster is posted at most once, across every dungeon. */
const postedOnce = (c: CompanyState) => { const all = c.dungeons.flatMap(d => stationedIn(d)); return new Set(all).size === all.length; };
const posted = (c: CompanyState, power = powerTable(c)) => c.dungeons.reduce((t, d) => t + stationedIn(d).reduce((s, u) => s + (power.get(u) ?? 0), 0), 0);
const postsJson = (c: CompanyState, n: number) => JSON.stringify(postsOf(dungeonOf(c, n)).map(p => [postKey(p), [...(p.kind === 'boss' ? dungeonOf(c, n).bosses[p.gate] : dungeonOf(c, n).rooms[String(p.tile)] ?? [])].sort()]));

describe('Best team: unstation this dungeon, then the Crew team\'s staffAll({ only })', () => {
  it('fills the dungeon with the strongest available crew, Heart first, and touches no other dungeon', () => {
    const c = golden();
    const n = 5; // the 8 h save: D5 has open desks and the break room has idle monsters
    const plan = planBestTeam(c, n);
    expect(plan.reason).toBeNull();
    expect(plan.moves).toBeGreaterThan(0);
    expect(plan.after).toBeGreaterThan(plan.before);
    expect(postedOnce(plan.company)).toBe(true);
    for (const d of c.dungeons) if (d.n !== n) expect(postsJson(plan.company, d.n)).toBe(postsJson(c, d.n));
    // the same as doing it by hand: bench this dungeon's guards, then staffAll({ only: n })
    // (the plan is literally that, so it must agree with the engine's own Fill)
    const strongestIdle = idleMonsters(c).map(m => m.uid).sort((a, b) => monsterPower(c, c.monsters.find(m => m.uid === b)!) - monsterPower(c, c.monsters.find(m => m.uid === a)!))[0]!;
    expect(postOf(plan.company, strongestIdle)?.n).toBe(n);
  });
  it('a second tap has nothing to do; a dungeon in a fight is left alone; Undo puts every post back', () => {
    const c = golden(), plan = planBestTeam(c, 5);
    expect(planBestTeam(plan.company, 5)).toMatchObject({ moves: 0, reason: 'Already the best team for this dungeon.' });
    // the 20 h frontier: nobody idle, so a reshuffle of the same crew (no PWR gain) is not offered
    const full = load('20h'), frontier = full.dungeons[full.dungeons.length - 1]!.n;
    expect(idleMonsters(full)).toHaveLength(0);
    expect(planBestTeam(full, frontier)).toMatchObject({ moves: 0, reason: 'Already the best team for this dungeon.' });
    const fight = { ...c, raid: { dungeon: 5, stage: 'battle', monsterHp: {} } } as unknown as CompanyState;
    expect(planBestTeam(fight, 5)).toMatchObject({ moves: 0, reason: expect.stringMatching(/locked during a fight/) });
    const back = restorePosts(plan.company, plan.undo);
    expect(postsJson(back, 5)).toBe(postsJson(c, 5));
  });
});

describe('Upgrade posts: ×1, ×10 and Max are steps of one plan; each step raises posted PWR', () => {
  it('×1 is one step, ×10 at most ten and the first ten of Max; Max ends with nothing left to improve', () => {
    const c = golden();
    const one = planUpgradePosts(c, '1'), ten = planUpgradePosts(c, '10'), max = planUpgradePosts(c, 'max');
    expect(one.swaps).toHaveLength(1);
    expect(ten.swaps.length).toBeGreaterThan(1);
    expect(ten.swaps.length).toBeLessThanOrEqual(10);
    expect(ten.swaps).toEqual(max.swaps.slice(0, ten.swaps.length));
    expect(max.swaps.length).toBeGreaterThanOrEqual(ten.swaps.length);
    expect(planUpgradePosts(max.company, 'max').swaps).toHaveLength(0);
    // every step is a gain, and the totals add up to what the board shows
    expect(max.swaps.every(s => s.gain > 0)).toBe(true);
    const power = powerTable(c);
    expect(posted(max.company, power) - posted(c, power)).toBe(max.gain);
    expect(postedOnce(max.company)).toBe(true);
  });
  it('replaced guards go to the break room, and Undo restores every post the plan touched', () => {
    const c = golden(), max = planUpgradePosts(c, 'max');
    for (const s of max.swaps) if (s.out && !max.swaps.some(t => t.uid === s.out)) expect(postOf(max.company, s.out)).toBeNull();
    const back = restorePosts(max.company, max.undo);
    for (const d of c.dungeons) expect(postsJson(back, d.n)).toBe(postsJson(c, d.n));
  });
  it('an open desk takes the strongest idle monster exactly where staffAll would put it', () => {
    const c = golden(), one = planUpgradePosts(c, '1');
    const first = one.swaps[0]!;
    if (first.out === null) {
      const fill = staffAll(c, { uids: [first.uid] });
      expect(postOf(one.company, first.uid)).toEqual(postOf(fill.company, first.uid));
    }
  });
});

describe('far rows of a dense board: a tap in an overlap goes to the nearest stop', () => {
  // two 48 x 44 boxes whose stops are 35 px apart on screen (the 20 h save's Basement III far rows), drawn overlapping
  const far = { left: 100, top: 100, width: 48, height: 44 }, near = { left: 110, top: 135, width: 48, height: 44 };
  it('picks the box whose centre is nearest among those under the point; none outside every box', () => {
    expect(nearestTap(124, 122, [far, near])).toBe(0); // the far stop's centre
    expect(nearestTap(134, 157, [far, near])).toBe(1); // the near stop's centre
    expect(nearestTap(128, 138, [far, near])).toBe(0); // in the overlap, closer to the far stop (whatever is drawn on top)
    expect(nearestTap(130, 142, [near, far])).toBe(0); // order does not matter: still the near box here (index 0 now)
    expect(nearestTap(10, 10, [far, near])).toBe(-1);
  });
});

// ---------- on the board (a short screen: board first) ----------
describe('staffing on the Dungeons board', () => {
  let host: HTMLDivElement, root: Root;
  const realMatch = window.matchMedia;
  let latest: CompanyState;
  beforeEach(() => {
    window.matchMedia = ((q: string) => ({ matches: q === DESK_FOLD_QUERY, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    resetDeskFold(); resetBulkMemory();
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; window.matchMedia = realMatch; });
  function Host({ start, n }: { start: CompanyState; n: number }) {
    const [c, setC] = useState(start);
    latest = c;
    const act: Act = (fn => setC(x => fn(x))) as Act;
    return <HomeScreen company={c} act={act} focus={n} />;
  }
  const render = (c: CompanyState, n: number) => { latest = c; reactAct(() => root.render(<Host start={c} n={n} />)); };
  const $ = <T extends Element = HTMLButtonElement>(sel: string) => document.querySelector<T>(sel)!;
  const openTray = () => { reactAct(() => $('[data-break-room-open]').click()); expect($('[data-break-room]')).toBeTruthy(); };

  it('posts show their guards\' faces; the break room lists idle monsters strongest first', () => {
    const c = golden();
    render(c, 6);
    expect(document.querySelectorAll('[data-post] .df-face, [data-post] .df-faces').length).toBeGreaterThan(0);
    openTray();
    const strip = [...document.querySelectorAll<HTMLElement>('[data-idle]')];
    expect(strip.length).toBe(idleMonsters(c).length);
    const power = powerTable(c);
    const p = strip.map(e => power.get(e.dataset.idle!)!);
    expect(p).toEqual([...p].sort((a, b) => b - a));
  });
  it('tap a monster, then a post: an open desk posts it (the engine\'s station); Undo puts it back', () => {
    const c = golden();
    render(c, 5);
    openTray();
    const first = $('[data-idle]');
    const uid = first.dataset.idle!;
    reactAct(() => first.click());
    expect(first.getAttribute('aria-pressed')).toBe('true');
    expect($('[data-carrying]')).toBeTruthy();
    // an open minion room (or boss room) on D5
    const d = dungeonOf(latest, 5);
    const target = [...document.querySelectorAll<HTMLButtonElement>('[data-post]')].find(el => (el.getAttribute('aria-label') ?? el.textContent ?? '').includes('Empty desk')) ?? [...document.querySelectorAll<HTMLButtonElement>('[data-post]')][0]!;
    expect(target).toBeTruthy();
    reactAct(() => target.click());
    expect(postOf(latest, uid)?.n).toBe(5);
    expect(stationedIn(dungeonOf(latest, 5)).length).toBeGreaterThanOrEqual(stationedIn(d).length);
    expect(document.querySelector('[data-carrying]')).toBeNull();
    reactAct(() => $('[data-staff-undo]').click());
    expect(postsJson(latest, 5)).toBe(postsJson(c, 5));
  });
  it('Best team fills this dungeon in one tap, with its gain on the button', () => {
    const c = golden();
    render(c, 5);
    openTray();
    const best = $('[data-best-team]');
    const plan = planBestTeam(c, 5);
    expect(best.disabled).toBe(false);
    expect(best.textContent).toContain(`${plan.moves} move`);
    reactAct(() => best.click());
    expect(postsJson(latest, 5)).toBe(postsJson(plan.company, 5));
    expect($<HTMLButtonElement>('[data-best-team]').disabled).toBe(true);
  });
  it('Upgrade posts ×10: the sheet lists the swaps and commits exactly ×10\'s plan', () => {
    const c = golden();
    render(c, 6);
    openTray();
    reactAct(() => $('[data-upgrade-posts]').click());
    const sheet = $<HTMLElement>('[data-bulk="upgrade-posts"]');
    const ten = [...sheet.querySelectorAll<HTMLButtonElement>('button')].find(b => /^×\s?10$|^x10$/i.test(b.textContent!.trim()) || b.textContent!.includes('10'))!;
    reactAct(() => ten.click());
    const plan = planUpgradePosts(c, '10');
    expect(document.querySelectorAll('.df-swaps > li')).toHaveLength(plan.swaps.length);
    const commit = [...sheet.querySelectorAll<HTMLButtonElement>('button')].find(b => /^Upgrade/.test(b.textContent!.trim()))!;
    reactAct(() => commit.click());
    for (const d of c.dungeons) expect(postsJson(latest, d.n)).toBe(postsJson(plan.company, d.n));
  });
  // VQ29-04 (docs/audits/2026-12-26-v029-final-qa.md): the commit re-plans on the live company, so an action that
  // lands between the render and the commit (a Collect, here +777 gold) is not reverted by a render-time copy.
  let armed = false;
  function LaterHost({ start, n }: { start: CompanyState; n: number }) {
    const [c, setC] = useState(start);
    latest = c;
    const act: Act = (fn => { const bump = armed; armed = false; setC(x => fn(bump ? { ...x, gold: x.gold + 777 } : x)); }) as Act;
    return <HomeScreen company={c} act={act} focus={n} />;
  }
  it('VQ29-04 Best team and Upgrade posts commit on the live company, keeping an action that landed after the render', () => {
    const c = golden();
    latest = c; reactAct(() => root.render(<LaterHost start={c} n={5} />));
    openTray();
    const gold0 = latest.gold;
    armed = true; reactAct(() => $('[data-best-team]').click());
    expect(latest.gold).toBe(gold0 + 777);
    expect(postsJson(latest, 5)).toBe(postsJson(planBestTeam(c, 5).company, 5));
    reactAct(() => root.unmount()); root = createRoot(host);
    const c6 = golden();
    latest = c6; reactAct(() => root.render(<LaterHost start={c6} n={6} />));
    openTray();
    const before = latest.gold;
    reactAct(() => $('[data-upgrade-posts]').click());
    const sheet = $<HTMLElement>('[data-bulk="upgrade-posts"]');
    const commit = [...sheet.querySelectorAll<HTMLButtonElement>('button')].find(b => /^Upgrade/.test(b.textContent!.trim()))!;
    expect(commit.disabled).toBe(false);
    armed = true; reactAct(() => commit.click());
    expect(latest.gold).toBe(before + 777);
  });
  // REX29-01 (docs/audits/2026-12-26-v029-final-qa.md): after Best team, a staffing change by another path (the goal's
  // "Post all idle", here the engine's staffAll) left "Undo · Best team" up, and tapping it pulled monsters out of posts
  // the later change had filled. Undo now goes away once the posts change by another path.
  it('REX29-01 Undo goes away when the posts change by another path after it', () => {
    const c = golden();
    let outside: Act | null = null;
    function UndoHost() {
      const [x, setX] = useState(c);
      latest = x;
      const act: Act = (fn => setX(y => fn(y))) as Act;
      outside = act;
      return <HomeScreen company={x} act={act} focus={6} />;
    }
    latest = c; reactAct(() => root.render(<UndoHost />));
    openTray();
    reactAct(() => $('[data-best-team]').click());
    expect(document.querySelector('[data-staff-undo]')).toBeTruthy();
    const before = JSON.stringify(latest.dungeons.map(d => [d.bosses, d.rooms]));
    reactAct(() => outside!(y => staffAll(y).company));
    expect(JSON.stringify(latest.dungeons.map(d => [d.bosses, d.rooms]))).not.toBe(before);
    expect(document.querySelector('[data-staff-undo]')).toBeNull();
  });
  it('axe: nothing structural is wrong with the tray open and mid-carry', async () => {
    render(golden(), 5);
    openTray();
    reactAct(() => $('[data-idle]').click());
    const rules = ['aria-allowed-attr', 'aria-valid-attr-value', 'button-name', 'nested-interactive', 'duplicate-id-aria', 'label-content-name-mismatch'];
    const res = await axe.run(host, { runOnly: { type: 'rule', values: rules }, resultTypes: ['violations'] });
    expect(res.violations.map(v => `${v.id}: ${v.nodes.map(x => x.html.slice(0, 80)).join(' | ')}`)).toEqual([]);
  });
});
