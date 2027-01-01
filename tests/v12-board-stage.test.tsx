// @vitest-environment jsdom
// v0.12 board redesign (docs/53 §5–§7.1, change 20261225-claude-board-build-001): the Board Stage keeps FloorPlan's
// contract (props, accessible names, roles), renders loops as the diorama and runs as the road, follows Settings › Board,
// keeps tap targets at 48 px, never uses a CSS filter, and its camera maths agree with the CSS it writes.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { reachableTiles, type ShapeId } from '../src/v04/engine/board';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { BoardStage, FAMILY, STOP, TAP_MIN, UNIT, placeStyle, planeTransform, project, type Camera } from '../src/v04/ui/board/BoardStage';
import { cleanBoardPref, getBoardPref, setBoardPref } from '../src/v04/ui/board/boardPref';
import { readSettings } from '../src/v04/ui/V04App';
import { RenovatePanel } from '../src/v04/ui/FranchiseEditor';
import { arrange } from '../src/v04/engine/simulate';

afterEach(() => setBoardPref('diorama'));
/** A company whose Dungeon 3 is built as `shape` and staffed. */
function shaped(shape: ShapeId): CompanyState {
  const c = newCompany('stage');
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  return arrange({ ...c, dungeons: [{ ...d1, cleared: true }, { ...newDungeon(c.seed, 2), cleared: true }, newDungeon(c.seed, 3, 0, shape)] }, 3);
}
const names = (html: string) => [...html.matchAll(/aria-label="([^"]+)"/g)].map(m => m[1]!).filter(n => /^(Manage|Send them|[A-Z])/.test(n)).sort();

describe('BoardStage keeps FloorPlan\'s contract', () => {
  it('names every slot exactly as FloorPlan does (Home and raid), with the same roles and boss-room buttons', () => {
    for (const shape of ['ring', 'loop', 'run', 'lanes', 'twin'] as ShapeId[]) {
      const c = shaped(shape), d = dungeonOf(c, 3);
      const props = { company: c, d, follow: false, onTile: () => {}, onBossRoom: () => {} };
      const flat = renderToStaticMarkup(<FloorPlan {...props} />), stage = renderToStaticMarkup(<BoardStage {...props} />);
      const tileNames = (html: string) => [...html.matchAll(/aria-label="(Manage [^"]+)"/g)].map(m => m[1]).sort();
      expect(tileNames(stage), shape).toEqual(tileNames(flat));
      expect(stage.match(/data-boss-room="(mini|mid|final)"/g)).toHaveLength(3);
      expect(stage).toContain('<span class="a11y-sr">. Staff the Mini-boss room</span>');
      expect(stage.match(/data-cat="[a-z]+"[^>]*class="bs-tap/g)).toHaveLength(d.tiles.length);
      expect(stage.match(/class="a11y-ring"/g)).toHaveLength(d.tiles.length);
    }
  });
  it('in a raid: reach steps, fork options ("Send them this way") and the party, as FloorPlan names them', () => {
    const c = startRaid(shaped('run'), 3), d = dungeonOf(c, 3), r = c.raid!;
    const reach = reachableTiles(layoutOf(d), r.pos);
    const fork = layoutOf(d).links.find(l => l.length > 1)!;
    const props = { company: c, d, token: { at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 2 }, reach, forkOptions: fork, onChoose: () => {}, monsterHp: r.monsterHp, gatesDone: 0 };
    const flat = renderToStaticMarkup(<FloorPlan {...props} />), stage = renderToStaticMarkup(<BoardStage {...props} />);
    expect(names(stage)).toEqual(names(flat));
    expect(stage).toMatch(/aria-label="Send them this way: [^"]+\((Main corridor|Shortcut|Long way round|Side passage)\)"/);
    expect(stage).toContain('the party is here');
    expect(stage).toMatch(/class="bs-step" [^>]*data-badge="1"/);
  });
  it('picks the renderer by shape family, and Classic by the setting', () => {
    expect(renderToStaticMarkup(<BoardStage company={shaped('loop')} d={dungeonOf(shaped('loop'), 3)} follow={false} />)).toContain('data-board="diorama"');
    expect(renderToStaticMarkup(<BoardStage company={shaped('twin')} d={dungeonOf(shaped('twin'), 3)} follow={false} />)).toContain('data-board="diorama"');
    for (const shape of ['run', 'braids', 'switchbacks', 'lanes'] as ShapeId[]) expect(renderToStaticMarkup(<BoardStage company={shaped(shape)} d={dungeonOf(shaped(shape), 3)} follow={false} />)).toContain('data-board="road"');
    setBoardPref('classic');
    const classic = renderToStaticMarkup(<BoardStage company={shaped('run')} d={dungeonOf(shaped('run'), 3)} follow={false} />);
    expect(classic).toContain('v5-plan v8b-legible');
    expect(classic).not.toContain('bs-stage');
    // The Remodel editor keeps the flat plan whatever the setting.
    setBoardPref('diorama');
    expect(renderToStaticMarkup(<BoardStage company={shaped('run')} d={dungeonOf(shaped('run'), 3)} follow={false} edit={{ selected: null, onSlot: () => {} }} />)).toContain('v8-slot');
  });
  it('Settings › Board: Diorama by default for everyone; Classic is kept; anything else reads as Diorama', () => {
    const store = (v: unknown) => ({ getItem: () => JSON.stringify(v) });
    expect(readSettings(store({})).board).toBe('diorama');
    expect(readSettings(store({ board: 'classic' })).board).toBe('classic');
    expect(readSettings(store({ board: 'fancy' })).board).toBe('diorama');
    expect(cleanBoardPref(undefined)).toBe('diorama');
    setBoardPref('classic'); expect(getBoardPref()).toBe('classic');
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).toContain('<legend>Board</legend>');
    expect(app).toMatch(/type="radio" name="board-pref"/);
  });
});

describe('the camera (one tilted plane, a projected flat overlay)', () => {
  const cam = (over: Partial<Camera> = {}): Camera => ({ tilt: FAMILY.loop.tilt, persp: FAMILY.loop.persp, zoom: 0.65, cx: 195, cy: 170, tx: 360, ty: 500, ...over });
  it('puts the camera target at the anchor; near rows draw bigger and far rows smaller', () => {
    const c = cam();
    expect(project(c, 360, 500)).toMatchObject({ x: 195, y: 170, k: 1 });
    expect(project(c, 360, 700).k).toBeGreaterThan(1);
    expect(project(c, 360, 300).k).toBeLessThan(1);
    expect(project(c, 360, 300).y).toBeLessThan(170);
    expect(planeTransform(c)).toBe('translate(195px, 170px) perspective(1100px) rotateX(46deg) scale(0.65) translate(-360px, -500px)');
  });
  it('keeps every slot a 48 px tap target, far rows included', () => {
    for (const shape of ['loop', 'run', 'lanes', 'twin'] as ShapeId[]) {
      const layout = layoutOf(dungeonOf(shaped(shape), 3));
      for (const p of layout.pos) {
        const st = placeStyle(cam({ zoom: 0.45 }), p.x * UNIT, p.y * UNIT, STOP, 'tap', { w: 390, h: 300 });
        expect(st.width!).toBeGreaterThanOrEqual(TAP_MIN); expect(st.height!).toBeGreaterThanOrEqual(TAP_MIN);
      }
    }
    expect(TAP_MIN).toBeGreaterThanOrEqual(44);
    // Name plates and labels never scale (their text keeps its CSS size, 12 px and up).
    expect(placeStyle(cam(), 100, 100, 150, 'plate', { w: 390, h: 300 }).transform).not.toContain('scale');
  });
});

describe('performance and accessibility rules', () => {
  const css = readFileSync('src/v04/ui/board/board.css', 'utf8');
  it('no CSS filter anywhere on the board (docs/53 §5.5); one plane with will-change, no preserve-3d', () => {
    expect(css).not.toMatch(/(^|[;{\s])filter\s*:/m);
    expect(css).not.toMatch(/preserve-3d/);
    expect(css).toMatch(/\.bs-plane \{[^}]*will-change: transform/);
  });
  it('reduced motion stops the board animations; text on the board is 12 px or more', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\.bs-ring, \.bs-tap\.fork-option \{ animation: none; \}/);
    for (const m of css.matchAll(/(\d+)px\/[\d.]+ var\(--v9-body/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(12);
    for (const m of css.matchAll(/font-size: (\d+)px/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(12);
  });
  it('axe (structure, names, roles): no violations on the diorama and the road', async () => {
    for (const shape of ['loop', 'run'] as ShapeId[]) {
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      const c = startRaid(shaped(shape), 3), d = dungeonOf(c, 3), r = c.raid!;
      reactAct(() => root.render(<BoardStage company={c} d={d} token={{ at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 1 }} reach={reachableTiles(layoutOf(d), r.pos)} onTile={() => {}} onBossRoom={() => {}} monsterHp={{}} gatesDone={0} />));
      const res = await axe.run(host, { runOnly: { type: 'rule', values: ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'button-name', 'nested-interactive', 'duplicate-id-aria', 'image-alt', 'role-img-alt'] }, resultTypes: ['violations'] });
      expect(res.violations.map(v => v.id), shape).toEqual([]);
      reactAct(() => root.unmount()); host.remove();
    }
  });
});

describe('Remodel: Renovate the floor plan (minimal entry)', () => {
  it('lists the unlocked shapes with the current one pressed, and says what a renovation does', () => {
    const c = shaped('loop');
    const html = renderToStaticMarkup(<RenovatePanel company={c} act={() => {}} n={3} locked={false} drafting={false} />);
    expect(html).toContain('Renovate the floor plan');
    expect(html).toMatch(/data-shape="loop" aria-pressed="true" disabled=""/);
    expect(html).toMatch(/data-shape="run" aria-pressed="false"/);
    expect(html).not.toContain('data-shape="lanes"');
    const drafting = renderToStaticMarkup(<RenovatePanel company={c} act={() => {}} n={3} locked={false} drafting />);
    expect(drafting).toContain('Confirm or discard your draft first');
  });
});
