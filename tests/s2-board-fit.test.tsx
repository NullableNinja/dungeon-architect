// @vitest-environment jsdom
// S2, the board pass (the lead, S7's calm captures): the board camera fills its stage (the D2 board drew in the top 60% of
// a 600 px stage, and far stops piled up at the edge: preview a11y:144 target-size), and a live-event sticker sits on its
// tile outside the tile's button (axe label-content-name-mismatch).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { dungeonOf, layoutOf } from '../src/v04/engine/dungeon';
import { BoardStage, FAMILY, FILL_MAX_ZOOM, fillCamera, project, worldOf, type Camera } from '../src/v04/ui/board/BoardStage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); });

const c = newCompany('s2-board-fit');
const d = dungeonOf(c, 1);
const world = worldOf(layoutOf(d));
const F = FAMILY.loop;

describe('the camera fills its stage', () => {
  it('a tall stage (370×600): the height binds, so it zooms past the width fit and holds the board centred', () => {
    const view = { w: 370, h: 600 };
    const fit = fillCamera(world, view, F)!;
    expect(fit).not.toBeNull();
    const widthZoom = Math.max(F.minZoom, Math.min(F.maxZoom, view.w / F.fit));
    expect(fit.zoom).toBeGreaterThan(widthZoom);
    expect(fit.zoom).toBeLessThanOrEqual(FILL_MAX_ZOOM);
    const cam: Camera = { tilt: F.tilt, persp: F.persp, zoom: fit.zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx: world.w / 2, ty: fit.ty };
    const near = project(cam, world.w / 2, world.h), far = project(cam, world.w / 2, 0);
    expect(near.y).toBeLessThanOrEqual(view.h); // the near row is on screen
    expect(far.y).toBeGreaterThanOrEqual(0); // and so is the far row
    expect(near.y - far.y).toBeGreaterThan(view.h * 0.6); // and the board takes the height, not its top 60%
  });
  it('a short, wide stage: the width binds and the follow camera is unchanged (null)', () => {
    expect(fillCamera(world, { w: 370, h: 200 }, F)).toBeNull();
  });
});

describe('a live-event sticker sits on its tile, outside the tile button', () => {
  it('its text is read on its own; the tile button holds only the tile', async () => {
    const decor = (i: number) => (i === 1 ? <span className="le-sticker"><b aria-hidden="true">+10</b><span className="a11y-sr">Confidential bin: +10 Brownie Points</span></span> : null);
    await reactAct(async () => { root.render(<BoardStage company={c} d={d} onTile={() => {}} tileDecor={decor} />); });
    const sticker = host.querySelector('.le-sticker')!;
    expect(sticker).toBeTruthy();
    expect(sticker.closest('button')).toBeNull();
    expect(sticker.closest('[data-decor]')!.getAttribute('data-decor')).toBe('1');
    expect(host.querySelector('[data-tile="1"] .le-sticker')).toBeNull();
  });
});
