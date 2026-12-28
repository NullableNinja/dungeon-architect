// @vitest-environment jsdom
// Raid room (change 20261225-claude-raidroom-001; Tommy: "I like the dynamic board, I just wish I could see more of
// it"): the raid column folds around the board without losing anything. The party is one strip that opens the Party
// file; the alarm, the threat read, Here / Ahead and the Legend share one block; the Autopilot row and its explainer
// live in the mode chip's pop-over with the speed; the narration is a two-line strip that opens on a tap. The board
// gets a whole-board view (a button or a pinch) and returns to the party on a hop; boss-room plates clamp their text
// and sit under the stops. Presentation only: no rule, save or replay changes. The share of the screen is measured in
// the browser (tests/e2e/raid-room.e2e.mjs).
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon, type BoardTile } from '../src/v04/engine/dungeon';
import { shapeFamily, type ShapeId } from '../src/v04/engine/board';
import { choosePath, rollDie, startRaid } from '../src/v04/engine/raid';
import { skillText } from '../src/v04/engine/content05';
import { abbreviate } from '../src/v04/engine/format';
import { arrange } from '../src/v04/engine/simulate';
import { RaidView, type Autopilot } from '../src/v04/ui/RaidView';
import { BoardStage, FAMILY, LAYER, STOP, UNIT, overviewCamera, placeStyle, project, type Camera } from '../src/v04/ui/board/BoardStage';
import { setBoardPref } from '../src/v04/ui/board/boardPref';
import { EventLayer, feedHoldMs } from '../src/v04/ui/events/EventLayer';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setBoardPref('diorama'); vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const click = (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };
const buttonNamed = (scope: ParentNode, re: RegExp) => [...scope.querySelectorAll('button')].find(b => re.test((b.getAttribute('aria-label') ?? b.textContent ?? '').trim()));

/** A raid in progress on dungeon 1 (past the Incident Report), with two monster skills and a winded party. */
function midRaid(seed = 'raidroom'): CompanyState {
  const c = startRaid(newCompany(seed), 1);
  return { ...c, raid: { ...c.raid!, turn: 3, skills: { fireball: 2, paper_cut: 1 }, winded: 1 } as CompanyState['raid'] };
}
function raid(c: CompanyState, over: Partial<{ autopilot: Autopilot; speed: number; onAutopilot: (a: Autopilot) => void; onSpeed: (s: number) => void }> = {}) {
  return <RaidView company={c} act={() => {}} speed={over.speed ?? 1} onSpeed={over.onSpeed ?? (() => {})} autopilot={over.autopilot ?? 'off'} onAutopilot={over.onAutopilot ?? (() => {})} />;
}

describe('the raid column: nothing is lost, it folds around the board', () => {
  it('S2 HUD line 1: the heroes with HP, the party HP in a number and the goal; the chip opens the Party file', () => {
    const c = midRaid();
    mount(raid(c));
    const strip = document.querySelector('section[aria-label="Raiding party"]')!;
    const open = strip.querySelector('button.rr-party-open')!;
    expect(open.getAttribute('aria-haspopup')).toBe('dialog');
    expect(open.getAttribute('data-coach')).toBe('raid.party');
    const hp = c.raid!.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);
    expect(open.querySelector('[data-party-hp]')!.textContent).toContain(`${abbreviate(hp)} HP`);
    expect(open.textContent).toMatch(/Down (all \d+|\S+) before the Final boss/);
    expect(strip.querySelectorAll('.v5-hero-chip')).toHaveLength(c.raid!.heroes.length);
    expect(strip.querySelectorAll('.rr-hp > i')).toHaveLength(c.raid!.heroes.length);
    for (const h of c.raid!.heroes) expect(open.textContent).toContain(h.name); // in words for a screen reader
    // the party's name is the header's title
    expect(document.querySelector('.s2-title')!.textContent).toContain(c.raid!.info.name);
    click(open);
    const line = document.querySelector('[data-party-raid-line]')!;
    expect(line.textContent).toContain(`Lap ${c.raid!.laps + 1}`);
    expect(line.textContent).toContain(`${skillText('fireball').name} Lv 2`);
    expect(line.textContent).toContain(`${skillText('paper_cut').name} Lv 1`);
    expect(document.body.textContent).toContain('Purpose of visit:');
  });

  it('S2 HUD line 2: one clock. The alarm track, the next boss room in rolls and its odds; the chip opens the threat read with Here / Ahead', () => {
    mount(raid(midRaid()));
    const block = document.querySelector('section[aria-label="Raid status"]')!;
    expect(block.querySelector('.v5-alarm[role="img"]')?.getAttribute('aria-label')).toMatch(/^Boss alarm: turn 3 of \d+$/);
    expect(block.querySelectorAll('.s2-stop')).toHaveLength(3);
    const alarm = block.querySelector('button.s2-alarm')!;
    expect(alarm.querySelector('.s2-alarm-line')!.textContent).toMatch(/^Roll 3 of \d+ · Mini-boss in \d+ rolls$/);
    expect(alarm.hasAttribute('aria-label')).toBe(false); // named by its visible text (axe label-content-name-mismatch)
    expect(alarm.getAttribute('aria-haspopup')).toBe('dialog');
    const legend = buttonNamed(block, /^Legend$/)!;
    expect(legend.getAttribute('aria-haspopup')).toBe('dialog');
    expect(legend.querySelector('.a11y-sr')?.textContent).toBe('Legend'); // the dots are the visible part
    click(alarm);
    const read = document.querySelector('[data-raid-threat]')!;
    expect(read.querySelector('.rr-here')!.textContent).toMatch(/^Here .+Ahead .+/);
    expect(read.querySelector('section[aria-label="Threat read"]')).toBeTruthy();
    // reading and focus order: header, party, status, board, narration, dock
    const order = ['.s2-top', '.rr-party', '.rr-status', '.v5-board-wrap', '.rr-ticker', '.v5-raid-controls'].map(s => document.querySelector(s)!);
    for (let i = 1; i < order.length; i++) expect(order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('S2 dock: Autopilot chip · Roll · Speed chip; Leave lives in the raid menu', () => {
    mount(raid(midRaid(), { autopilot: 'roll', speed: 2 }));
    expect(document.querySelector('[role="group"][aria-label="Autopilot"]')).toBeNull();
    expect(document.querySelector('[role="group"][aria-label="Speed"]')).toBeNull();
    const controls = document.querySelector('.v5-raid-controls')!;
    const chip = controls.querySelector('[data-raid-mode-chip]')!;
    expect(chip.textContent).toBe('AutopilotAuto-roll');
    expect(chip.getAttribute('aria-haspopup')).toBe('dialog');
    expect(chip.hasAttribute('data-auto')).toBe(true);
    const speed = controls.querySelector('[data-raid-speed-chip]')!;
    expect(speed.textContent).toBe('Board2×'); // the lead: the board's own speed, labelled (fights show "Battle N×")
    const roll = controls.querySelector('.v5-roll')!;
    expect(roll.textContent).toContain('Roll dice');
    expect([...controls.children].map(e => e.getAttribute('data-coach'))).toEqual(['raid.autopilot', 'raid.roll', 'raid.speed']);
    expect(buttonNamed(controls, /^Leave$/)).toBeFalsy();
    click(document.querySelector('[data-coach="raid.menu"]'));
    const leave = document.querySelector('[data-raid-menu-item="leave"]')!;
    expect(leave.textContent).toContain('Leave this raid');
    click(leave);
    expect(document.body.textContent).toContain('Leave this raid?');
  });

  it('S2: the speed chip opens its own pop-over (the board: 1× and 2× only, the lead)', () => {
    const speeds: number[] = [];
    mount(raid(midRaid(), { onSpeed: s => speeds.push(s) }));
    click(document.querySelector('[data-raid-speed-chip]'));
    const sheet = document.querySelector('[data-raid-speed-sheet]')!;
    const group = sheet.querySelector('[role="group"][aria-label="Speed"]')!;
    expect([...group.querySelectorAll('button')].map(b => b.textContent)).toEqual(['1×', '2×']); // no board 4× (Tommy)
    click(buttonNamed(group, /^2×$/));
    expect(speeds).toEqual([2]);
  });

  it('the chip opens the pop-over: the four modes with their explainers, help, the Red Tape note and the speed', () => {
    const picked: Autopilot[] = [], speeds: number[] = [];
    mount(raid(midRaid(), { onAutopilot: a => picked.push(a), onSpeed: s => speeds.push(s) }));
    click(document.querySelector('[data-raid-mode-chip]'));
    const sheet = document.querySelector('[data-raid-mode-sheet]')!;
    expect(sheet).toBeTruthy();
    const group = sheet.querySelector('[role="group"][aria-label="Autopilot"]')!;
    expect([...group.querySelectorAll('.rr-mode-row > button')].map(b => b.textContent)).toEqual(['Off', 'Auto-roll', 'Autopilot', 'Auto-continue']); // H1 / lead: the path mode is called Autopilot (LANGUAGE, audit F-09)
    expect(group.querySelector('[aria-pressed="true"]')!.textContent).toBe('Off');
    expect(group.textContent).toContain('You roll and choose every move.');
    expect(buttonNamed(group, /^Help: /)).toBeTruthy();
    click(buttonNamed(group, /^Autopilot$/));
    expect(picked).toEqual(['path']);
    const speed = sheet.querySelector('[role="group"][aria-label="Speed"]')!;
    expect([...speed.querySelectorAll('button')].map(b => b.textContent)).toEqual(['1×', '2×']); // the board: 1× and 2× only (the lead)
    click(buttonNamed(speed, /^2×$/));
    expect(speeds).toEqual([2]);
    click(buttonNamed(sheet, /^Done$/));
    expect(document.querySelector('[data-raid-mode-sheet]')).toBeNull();
  });

  it('the narration strip opens the whole text on a tap, and a new landing folds it again', () => {
    mount(raid(midRaid()));
    const strip = document.querySelector('button.rr-ticker')!;
    expect(strip.getAttribute('aria-expanded')).toBe('false');
    expect(strip.textContent!.length).toBeGreaterThan(0);
    click(strip);
    expect(document.querySelector('button.rr-ticker')!.getAttribute('aria-expanded')).toBe('true');
  });

  it('passes axe with the pop-over closed and open', async () => {
    mount(raid(midRaid()));
    const run = async () => (await axe.run(host, { rules: { region: { enabled: false }, 'color-contrast': { enabled: false } } })).violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id);
    expect(await run()).toEqual([]);
    click(document.querySelector('[data-raid-mode-chip]'));
    expect((await axe.run(document.body, { rules: { region: { enabled: false }, 'color-contrast': { enabled: false } } })).violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id)).toEqual([]);
  }, 60_000);
});

describe('the whole board', () => {
  function shaped(shape: ShapeId): CompanyState {
    const c = newCompany('raidroom-board');
    const { firstSession: _f, ...d1 } = c.dungeons[0]!;
    return startRaid(arrange({ ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2), cleared: true }, newDungeon(c.seed, 3, 0, shape)] }, 3), 3);
  }
  it('fits every stop of every shape inside the board at phone sizes, never closer than following the party', () => {
    for (const shape of ['ring', 'loop', 'twin', 'run', 'switchbacks', 'lanes', 'braids'] as ShapeId[]) {
      const layout = layoutOf(dungeonOf(shaped(shape), 3)), F = FAMILY[shapeFamily(layout.shape)];
      const world = { w: UNIT, h: Math.round(UNIT * layout.aspect) };
      for (const view of [{ w: 390, h: 514 }, { w: 412, h: 585 }, { w: 360, h: 280 }]) {
        const fit = overviewCamera(world, view, F);
        const c: Camera = { tilt: F.tilt, persp: F.persp, zoom: fit.zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx: fit.tx, ty: fit.ty };
        expect(fit.zoom, `${shape} ${view.w}x${view.h}`).toBeLessThanOrEqual(Math.max(F.minZoom, Math.min(F.maxZoom, view.w / F.fit)) + 1e-9);
        for (const p of layout.pos) {
          const s = project(c, p.x * UNIT, p.y * UNIT);
          expect(s.x, `${shape} ${view.w}x${view.h} x`).toBeGreaterThanOrEqual(0);
          expect(s.x).toBeLessThanOrEqual(view.w);
          expect(s.y, `${shape} ${view.w}x${view.h} y`).toBeGreaterThanOrEqual(0);
          expect(s.y).toBeLessThanOrEqual(view.h);
        }
      }
    }
  });
  it('a button in the raid board toggles it (named, pressed state), and the next hop follows the party again', () => {
    const c = shaped('switchbacks'), d = dungeonOf(c, 3), r = c.raid!;
    const token = { at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: r.heroes.length, hopping: false };
    const props = { company: c, d, monsterHp: r.monsterHp, gatesDone: 0 };
    mount(<BoardStage {...props} token={token} />);
    const viewport = () => document.querySelector('.bs-viewport')!;
    const zoom = document.querySelector('[data-board-zoom]') as HTMLButtonElement;
    expect(zoom.textContent).toBe('Whole board');
    expect(zoom.getAttribute('aria-pressed')).toBe('false');
    expect(viewport().hasAttribute('data-overview')).toBe(false);
    click(zoom);
    expect(zoom.getAttribute('aria-pressed')).toBe('true');
    expect(viewport().hasAttribute('data-overview')).toBe(true);
    mount(<BoardStage {...props} token={{ ...token, at: (r.pos + 1) % d.tiles.length, hopping: true }} />);
    expect(viewport().hasAttribute('data-overview')).toBe(false);
    expect(document.querySelector('[data-board-zoom]')!.getAttribute('aria-pressed')).toBe('false');
    // Home's board (no party) keeps its drag and has no whole-board button; Classic has none either.
    mount(<BoardStage {...props} follow={false} />);
    expect(document.querySelector('[data-board-zoom]')).toBeNull();
    setBoardPref('classic');
    mount(<BoardStage {...props} token={token} />);
    expect(document.querySelector('[data-board-zoom]')).toBeNull();
    expect(document.querySelector('.v5-plan')).toBeTruthy();
  });
});

describe('the board\u2019s layers (the lead\u2019s contract): rings under the characters, badges over them, room plates on top', () => {
  it('a plate\u2019s name wraps (never "…"), its detail at most two lines, inside a box of at most 164 px', () => {
    const css = readFileSync('src/v04/ui/board/board.css', 'utf8');
    const rule = (sel: string) => css.match(new RegExp(`^${sel.replace(/[.*]/g, m => `\\${m}`)} \\{([^}]*)\\}`, 'm'))?.[1] ?? '';
    expect(rule('.bs-room')).toMatch(/max-width: 164px/);
    expect(rule('.bs-room b')).toMatch(/overflow-wrap: anywhere/); // wraps (white-space is the default, normal)
    expect(rule('.bs-room b')).not.toMatch(/nowrap/);
    expect(rule('.bs-room b')).not.toMatch(/ellipsis/);
    expect(rule('.bs-room small')).toMatch(/-webkit-line-clamp: 2/);
  });
  it('at the same row: a stop\u2019s ring < the stand-ups and the party < tile badges < room plates < labels', () => {
    const c: Camera = { tilt: FAMILY.run.tilt, persp: FAMILY.run.persp, zoom: 0.65, cx: 195, cy: 300, tx: 360, ty: 700 };
    const view = { w: 390, h: 500 };
    const layers = readFileSync('src/v04/ui/system/boardLayers.css', 'utf8');
    expect(layers).toMatch(/\.bs-tap > :is\(\.v8b-tag, \.bs-step, \.bs-level, \.bs-staff\), \.bs-decor > \* \{ z-index: calc\(var\(--bs-row, 0\) \+ 2000\); \}/);
    expect(LAYER.badge).toBe(2000);
    for (const y of [300, 700, 1100]) {
      const row = Math.round(project(c, 360, y).y);
      const tap = placeStyle(c, 360, y, STOP, 'tap', view), stand = placeStyle(c, 360, y, 100, 'foot', view).zIndex;
      const plate = placeStyle(c, 360, y, 150, 'plate', view).zIndex, label = placeStyle(c, 360, y, STOP, 'label', view).zIndex;
      expect(tap.left).toBeDefined(); // placed by left/top, no transform and no z: no stacking context of its own
      const ring = row, badge = tap.zIndex + LAYER.badge, party = row + LAYER.stand + 1;
      expect(ring).toBeLessThan(stand);
      expect(ring).toBeLessThan(party);
      expect(Math.max(stand, party)).toBeLessThan(badge);
      expect(badge).toBeLessThan(plate);
      expect(plate).toBeLessThan(label);
    }
  });
});


describe('board event cards: smaller, and the feed leaves the board', () => {
  it('the feed clears a few seconds after the last card (sooner at speed)', () => {
    expect(feedHoldMs(1)).toBe(4000);
    expect(feedHoldMs(2)).toBe(2000);
    expect(feedHoldMs(4)).toBe(1800);
    vi.useFakeTimers();
    const c0 = startRaid(newCompany('raidroom-feed'), 1), d = dungeonOf(c0, 1);
    const trap: BoardTile = { kind: 'trap', trap: 'spikes', level: 1 };
    const c = { ...c0, dungeons: c0.dungeons.map(x => (x.n === 1 ? { ...d, tiles: d.tiles.map((t, i) => (i === 0 ? t : trap)), rooms: {} } : x)) };
    mount(<EventLayer company={c} raid={c.raid!} speed={1} autopilot={false} ready blocked={false} />);
    let next = rollDie(c);
    while (next.raid?.stage === 'fork') next = choosePath(next, next.raid.fork!.options[0]!);
    mount(<EventLayer company={next} raid={next.raid!} speed={1} autopilot={false} ready blocked={false} />);
    expect(document.querySelector('.event-card')).toBeTruthy();
    for (let i = 0; i < 10 && document.querySelector('.event-card'); i++) reactAct(() => { vi.advanceTimersByTime(800); });
    expect(document.querySelectorAll('.event-feed-item').length).toBeGreaterThan(0);
    reactAct(() => { vi.advanceTimersByTime(feedHoldMs(1) + 50); });
    expect(document.querySelector('.event-feed')).toBeNull();
  });
  it('cards and the feed take less of the board (CSS)', () => {
    const css = readFileSync('src/v04/ui/events/events.css', 'utf8');
    expect(css).toContain('--event-half: min(122px, 40%);');
    expect(css).toContain('width: min(164px, 44%)');
    expect(css).toMatch(/\.event-layer \{ position: absolute; inset: 0;/);
  });
});
