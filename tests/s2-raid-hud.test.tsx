// @vitest-environment jsdom
// S2 (docs/78 §1.2; docs/69 step 2): the Redesign v2 raid HUD and battle chrome. The first-raid card sits on the board,
// the battle carries a stake line and HP numbers, and the chrome leaves hook points for E6 (coach marks, hidden chips)
// and E3 (board overlays). Presentation only: no rule, save or replay change.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { RaidView, battleStake } from '../src/v04/ui/RaidView';
import { RAID_COACH, coachTarget, registerRaidOverlay, setRaidChromeHidden, useTileScreenPos } from '../src/v04/ui/raid/hooks';
import { overlays } from '../src/v04/ui/shell/overlay';
import { FAMILY, PLATE_H, PLATE_TOP, placeStyle, worldOf, type Camera } from '../src/v04/ui/board/BoardStage';
import { dungeonOf, layoutOf } from '../src/v04/engine/dungeon';
import { oddsN8 } from '../src/v04/ui/RaidView';
import { nextGateRead } from '../src/v04/ui/raid/odds';
import { oddsOf, oddsSim, raidOddsLive, raidOddsStep, ODDS_SIMS } from '../src/v04/engine/odds';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setRaidChromeHidden(null); });
const mount = (c: CompanyState) => reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
const fresh = () => startRaid(newCompany('s2-hud'), 1);
const mid = () => { const c = fresh(); return { ...c, raid: { ...c.raid!, turn: 3 } } as CompanyState; };

describe('S2: the first-raid card', () => {
  it('sits on the board (inside the board box), keeps keyboard focus, with who came, the threat read and Open the doors', () => {
    const c = fresh();
    mount(c);
    const card = document.querySelector('.v5-intro[role="dialog"]')!;
    expect(card.getAttribute('aria-label')).toMatch(/^Incident report/);
    expect(card.getAttribute('aria-modal')).toBe('true'); // R-033: keyboard focus stays in the report
    expect(card.closest('.v5-board-wrap')).toBeTruthy();
    expect(card.querySelector('h2')!.textContent).toBe(c.raid!.info.name);
    // I1 (M1): the threat read is one tap away; the card keeps one odds chip per boss room
    expect(card.querySelector('section[aria-label="Threat read"]')).toBeNull();
    expect(card.querySelectorAll('.s2-first-odds .s2-odds').length).toBeGreaterThan(0);
    expect([...card.querySelectorAll('button')].some(b => /^Threat read/.test(b.textContent ?? ''))).toBe(true);
    // one red primary: Open the doors, or (Risky or worse, I1) the single best fix with Open the doors beside it
    const foot = card.querySelector('.s2-first-foot')!;
    expect(foot.querySelectorAll('.k-btn--primary')).toHaveLength(1);
    if (foot.querySelector('[data-best-fix]')) expect(foot.querySelector('[data-best-fix]')!.textContent).toMatch(/^Best fix: /);
    else expect(card.querySelector('.s2-first-go')!.classList.contains('k-btn--primary')).toBe(true);
    expect([...card.querySelectorAll('button')].some(b => b.textContent === 'Open the doors')).toBe(true);
    // the dock stays live: Roll says it starts the raid
    expect(document.querySelector('.v5-roll')!.textContent).toContain('Start the raid');
  });
});

describe('S2: hook points', () => {
  it('every coach id the HUD shows is on screen (E6)', () => {
    mount(mid());
    for (const id of [RAID_COACH.menu, RAID_COACH.party, RAID_COACH.alarm, RAID_COACH.board, RAID_COACH.roll, RAID_COACH.autopilot, RAID_COACH.speed]) expect(coachTarget(id), id).toBeTruthy();
  });
  it('the in-page ‹ Dungeons (raid.back) shows only without the GO bar; under it the bar’s ‹ Back leaves the raid (K1 Phase 3.1)', () => {
    setFeature('goBar', true);
    mount(mid());
    expect(coachTarget(RAID_COACH.back)).toBeFalsy();
    setFeature('goBar', false);
    mount(mid());
    expect(coachTarget(RAID_COACH.back)).toBeTruthy();
    setFeature('goBar', null);
  });
  it('the walkthrough can hide the Autopilot and Speed chips (E6)', () => {
    setRaidChromeHidden(() => ({ autopilot: true, speed: true }));
    mount(mid());
    expect(document.querySelector('[data-raid-mode-chip]')).toBeNull();
    expect(document.querySelector('[data-raid-speed-chip]')).toBeNull();
    expect(document.querySelector('.v5-roll')).toBeTruthy();
  });
  it('the board marks the room the alarm rings to (raid.boss-room), and E6 can ask for New · Auto and the one-line party card', () => {
    setRaidChromeHidden(() => ({ autoNew: true, partyLine: true }));
    const c = fresh();
    mount(c);
    expect(coachTarget(RAID_COACH.bossRoom)!.className).toContain('next');
    expect(document.querySelector('[data-raid-mode-chip]')!.textContent).toBe('New · AutoOff');
    const card = coachTarget(RAID_COACH.firstCard)!;
    expect(card.classList.contains('s2-first-line')).toBe(true);
    expect(card.querySelector('section[aria-label="Threat read"]')).toBeNull();
    expect([...card.querySelectorAll('button')].some(b => b.textContent === 'Open the doors')).toBe(true);
  });
  it('an overlay registers over the board, inside its box, and unregisters (E3)', () => {
    const c = mid();
    mount(c);
    expect(document.querySelector('[data-raid-overlay-slot]')).toBeNull();
    let off = () => {};
    reactAct(() => { off = registerRaidOverlay('stickers', ({ raid }) => <i data-sticker>{raid.turn}</i>); });
    const slot = document.querySelector('[data-raid-overlay-slot]')!;
    expect(slot.closest('.v5-board-wrap')).toBeTruthy();
    expect(slot.querySelector('[data-raid-overlay="stickers"] [data-sticker]')!.textContent).toBe('3');
    reactAct(() => off());
    expect(document.querySelector('[data-raid-overlay-slot]')).toBeNull();
  });
});

describe('S2: the battle stake line', () => {
  const at = (ctx: NonNullable<CompanyState['raid']>['context']) => ({ ...fresh().raid!, context: ctx });
  it('says what the fight decides, from the engine rules', () => {
    expect(battleStake(at({ kind: 'room', tile: 3 }))).toEqual({ head: 'Room fight.', text: 'It never ends the raid.' });
    const mini = battleStake(at({ kind: 'boss', gate: 'mini' }));
    expect(mini.head).toBe('This fight decides:');
    expect(mini.text).toMatch(/^lose and \S+ walks on to the .+\.$/);
    expect(battleStake(at({ kind: 'boss', gate: 'final' })).text).toMatch(/escapes with the loot\.$/);
  });
});

describe('S2: board seams and the odds scale', () => {
  it('E2 mirrored: every world point flips about the centre line; heights, links and sizes stay', () => {
    const c = fresh(), layout = layoutOf(dungeonOf(c, 1));
    const a = worldOf(layout), m = worldOf(layout, true);
    expect(worldOf(layout, true)).toBe(m); // cached
    expect(m.w).toBe(a.w); expect(m.h).toBe(a.h); expect(m.segs).toBe(a.segs);
    a.stops.forEach((p, i) => { expect(m.stops[i]!.x).toBeCloseTo(a.w - p.x); expect(m.stops[i]!.y).toBe(p.y); });
    expect(m.rooms.final.x).toBeCloseTo(a.w - a.rooms.final.x);
  });
  it('LANGUAGE N8: 4 wins Easy, 2-3 Fair, 1 Risky, 0 Long odds, empty post Empty', () => {
    const w = (crewWins: number, staffed = true) => oddsN8({ staffed, crewWins, sims: 4 }).word;
    expect([w(4), w(3), w(2), w(1), w(0), w(4, false)]).toEqual(['Easy', 'Fair', 'Fair', 'Risky', 'Long odds', 'Empty']);
  });
  it('the gold pill opens the wallet sheet (never a store), and walkthrough names sit beside the coach ids', async () => {
    mount(mid());
    const pill = document.querySelector('.s2-coin[data-currency="gold"]') as HTMLButtonElement;
    expect(pill.getAttribute('aria-label')).toMatch(/^Gold .+\. Open the wallet$/);
    reactAct(() => pill.click());
    // K1 (bundle budget): the wallet sheet is a chunk of its own, loaded on the first tap.
    await vi.waitFor(async () => { await reactAct(async () => { await new Promise(r => setTimeout(r, 10)); }); expect(document.querySelector('[data-wallet-row="gold"]')).toBeTruthy(); }, { timeout: 5000 });
    for (const n of ['roll', 'auto', 'speed', 'boss-room']) expect(document.querySelector(`[data-intro="${n}"]`), n).toBeTruthy();
  });
});

describe('S2: per-tile screen positions for overlays (E3)', () => {
  it('every board stop carries data-tile, and useTileScreenPos is callable inside an overlay', () => {
    const c = mid();
    mount(c);
    expect(document.querySelectorAll('.v5-board-wrap [data-tile]').length).toBeGreaterThan(10);
    let seen: unknown = 'unset';
    function Probe() { const at = useTileScreenPos(); seen = at(0); return null; }
    let off = () => {};
    reactAct(() => { off = registerRaidOverlay('probe', () => <Probe />); });
    expect(seen).toBeNull(); // jsdom lays nothing out; in a browser this is { x, y, w, h, scale }
    reactAct(() => off());
  });
});

import { FEATURES } from '../src/v04/engine/features';
describe('S2 × E6: the walkthrough opens HUD parts beat by beat (absent, not greyed)', () => {
  afterEach(() => { FEATURES.intro = false; });
  it('in Dungeon 1 (intro on, early beat): no odds chip, only the Heart on the alarm, no Red Tape, 1× only', () => {
    FEATURES.intro = true;
    const c0 = startRaid(newCompany('s2-intro'), 1);
    const c = { ...c0, raid: { ...c0.raid!, turn: 3 }, intro: { beat: 'b1' as const } } as CompanyState;
    mount(c);
    expect(document.querySelector('.s2-alarm .s2-odds')).toBeNull();
    expect([...document.querySelectorAll('.s2-stop')].map(e => e.getAttribute('data-gate'))).toEqual(['final']);
    reactAct(() => { (document.querySelector('[data-raid-speed-chip]') as HTMLElement | null)?.click(); });
    const seg = document.querySelector('[data-raid-speed-sheet] [role="group"][aria-label="Speed"]');
    if (seg) expect([...seg.querySelectorAll('button')].map(b => b.textContent)).toEqual(['1×']);
  });
  it('outside the walkthrough everything shows', () => {
    FEATURES.intro = true;
    mount(mid());
    expect(document.querySelectorAll('.s2-stop')).toHaveLength(3);
  });
});

import { bestFix } from '../src/v04/ui/raid/BestFix';
describe('S2 (I1, urgent): a Risky read leads with the single best fix', () => {
  it('the first-raid card shows "Best fix: …" as the one red primary, and one tap applies it', () => {
    const c = fresh();
    const fix = bestFix(c, 1);
    let applied: CompanyState | null = null;
    reactAct(() => root.render(<RaidView company={c} act={((fn: (x: CompanyState) => CompanyState) => { applied = fn(c); }) as never} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
    const btn = document.querySelector<HTMLButtonElement>('[data-best-fix]');
    expect(fix, 'a fresh company has a fix (a free hire or a move)').not.toBeNull();
    expect(btn, 'a fresh first raid reads Risky or worse (an empty boss room)').toBeTruthy();
    expect(btn!.className).toContain('k-btn--primary');
    expect(btn!.textContent).toContain(fix!.title);
    expect(document.querySelector('.s2-first-go')!.className).toContain('k-btn--secondary');
    reactAct(() => btn!.click());
    expect(applied).not.toBeNull();
  });
});

describe('S2 board chrome: the top band never cuts a boss plate (S5 report, the Heart’s note)', () => {
  // The camera targets (360, 500), so a plate there projects to screen y = cy.
  const at = (cy: number, pinPlates = false) => {
    const c: Camera = { tilt: FAMILY.loop.tilt, persp: FAMILY.loop.persp, zoom: 0.65, cx: 195, cy, tx: 360, ty: 500 };
    const m = /translate\([\d.-]+px, ([\d.-]+)px\)/.exec(placeStyle(c, 360, 500, 150, 'plate', { w: 390, h: 300, pinPlates }).transform);
    return Number(m![1]);
  };
  it('drops a plate the top edge would cut to sit whole under the top band, on raid and home boards', () => {
    expect(at(-20)).toBe(PLATE_TOP);
    expect(at(10)).toBe(PLATE_TOP);
    expect(at(-20, true)).toBe(PLATE_TOP);
  });
  it('leaves plates that are whole, or wholly above the edge, where they are; home still lifts the bottom one', () => {
    expect(at(120)).toBe(120);
    expect(at(-PLATE_H - 40)).toBe(-PLATE_H - 40);
    expect(at(280, true)).toBe(300 - PLATE_H);
  });
});

describe('S2 × Q3 perf: the HUD odds read in slices (one scratch raid per idle callback)', () => {
  it('the slices sum to the engine’s live read: same seeds, same number', () => {
    const c = mid();
    const parts = Array.from({ length: ODDS_SIMS }, (_, i) => oddsSim(c, i));
    expect(oddsOf(parts)).toEqual(raidOddsLive({ ...c, raid: { ...c.raid! } }));
  });
  it('H1 h1-020 (the lead\'s ruling): the render plays no scratch raid; idle time builds the read, then nextGateRead shows it', async () => {
    const c = { ...mid(), monsters: [...mid().monsters] }; // its own crew objects: no read shared with another test
    const before = raidOddsStep(c, 0);
    expect(before.pending).toBe(true);
    nextGateRead(c); // the HUD's read: the room's own read, no scratch raid
    for (let i = 0; i < 200 && raidOddsStep(c, 0).pending; i++) await new Promise(r => setTimeout(r, 20));
    const built = raidOddsStep(c, 0);
    expect(built.pending).toBe(false);
    expect(built.odds).toEqual(oddsOf(Array.from({ length: ODDS_SIMS }, (_, i) => oddsSim(c, i)))); // same seeds, same number
    const read = nextGateRead(c);
    if (read?.staffed) expect(read.sims).toBe(4);
  });
});

describe('S2 board chrome: tap boxes and the board edges (K1, the Big Call under the GO bar)', () => {
  // The camera targets (360, 500), so a stop there projects to screen y = cy. TAP_MIN-tall boxes on a 300 px board.
  const boxY = (cy: number) => {
    const c: Camera = { tilt: FAMILY.loop.tilt, persp: FAMILY.loop.persp, zoom: 0.65, cx: 195, cy, tx: 360, ty: 500 };
    const st = placeStyle(c, 360, 500, 10, 'tap', { w: 390, h: 300 });
    return { y: Number(/translate\([\d.-]+px, ([\d.-]+)px\)/.exec(st.transform)![1]), h: st.height! };
  };
  it('a stop on the board whose box the edge would cut keeps the box inside', () => {
    expect(boxY(10).y).toBe(0);
    const b = boxY(290); expect(b.y + b.h).toBe(300);
  });
  it('a stop whose centre is off the board puts its box wholly outside (clipped, never a sliver under the next box)', () => {
    const above = boxY(-10); expect(above.y + above.h).toBeLessThanOrEqual(0);
    expect(boxY(310).y).toBeGreaterThanOrEqual(300);
  });
  it('a stop well inside is where it was', () => { const b = boxY(150); expect(b.y).toBeCloseTo(150 - b.h / 2, 1); });
});

import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { setFeature } from '../src/v04/engine/features';
import { BattleView } from '../src/v04/ui/BattleView';
import { BoardStage } from '../src/v04/ui/board/BoardStage';
describe('S2 × A1 trueScale (preview switch): fighters and board stands at true relative heights, lazily', () => {
  afterEach(() => { setFeature('trueScale', null); });
  const saved = (JSON.parse(readFileSync('tests/fixtures/saves/raid-battle.json', 'utf8')) as { company: CompanyState }).company;
  it('off: no --true-human anywhere (the live game is unchanged)', () => {
    setFeature('trueScale', false);
    const battle = renderToStaticMarkup(<BattleView battle={saved.raid!.battle!} speed={1} onDone={() => {}} />);
    expect(battle).not.toContain('--true-human');
    const c = startRaid(newCompany('ts-off'), 1);
    expect(renderToStaticMarkup(<BoardStage company={c} d={c.dungeons[0]!} follow={false} onTile={() => {}} onBossRoom={() => {}} />)).not.toContain('--true-human');
  });
  it('on: each fighter box is the container (70% of its width is a human), each board stand a 45 px human', () => {
    setFeature('trueScale', true);
    const battle = renderToStaticMarkup(<BattleView battle={saved.raid!.battle!} speed={1} onDone={() => {}} />);
    expect(battle).toContain('--true-human:70cqi');
    expect(battle).toContain('container-type:inline-size');
    const c = newCompany('ts-on');
    const board = renderToStaticMarkup(<BoardStage company={c} d={c.dungeons[0]!} follow={false} onTile={() => {}} onBossRoom={() => {}} />);
    if (board.includes('bs-monster')) expect(board).toContain('--true-human:45px');
  });
});
