// @vitest-environment jsdom
// S2 s2-058 (the lead's layering pass): boss-room plates never overlap each other, stay inside the board, and move off
// the tiles' tap boxes (Tommy's plate: a stop under a plate still takes its tap), drawing a leader back to their room.
import { describe, expect, it } from 'vitest';
import { settlePlates, tapThroughPlates, type Rect } from '../src/v04/ui/board/BoardStage';

// jsdom lays nothing out: a plate measures 0, so settlePlates takes its 120 × 44 default.
const plate = (x: number, y: number) => ({ el: document.createElement('div'), x, y });
const at = (p: { el: HTMLElement }) => {
  const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(p.el.style.transform)!;
  const x = Number(m[1]), y = Number(m[2]);
  return { l: x - 60, r: x + 60, t: y, b: y + 44 };
};
const overlap = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const view = { w: 390, h: 480 };

describe('settlePlates', () => {
  it('leaves a plate with nothing under it where it is', () => {
    const p = plate(200, 100);
    settlePlates([p], view, [{ l: 10, t: 300, r: 70, b: 348 }]);
    expect(at(p).t).toBe(100);
    expect(p.el.style.getPropertyValue('--bs-lh')).toBe('0px'); // no leader
  });

  it('moves a plate off a stop to the nearest free height, with a leader back to its room', () => {
    const p = plate(200, 100), stop = { l: 170, t: 120, r: 235, b: 168 };
    settlePlates([p], view, [stop]);
    const r = at(p);
    expect(overlap(r, stop)).toBe(false);
    expect(r.t).toBeLessThan(100); // up is nearer than below the stop
    // Moved up: the leader drops from the plate's bottom (top = its height, 44 in jsdom) down to the room.
    expect(p.el.style.getPropertyValue('--bs-lt')).toBe('44px');
    expect(Number.parseFloat(p.el.style.getPropertyValue('--bs-lh'))).toBeCloseTo(100 - r.t, 0);
  });

  it('two plates on one spot never overlap, and none leaves the board', () => {
    const ps = [plate(200, 420), plate(210, 430), plate(190, 440)];
    settlePlates(ps, view, [{ l: 150, t: 300, r: 250, b: 348 }]);
    const rs = ps.map(at);
    for (let i = 0; i < rs.length; i++) {
      expect(rs[i]!.t).toBeGreaterThanOrEqual(0);
      expect(rs[i]!.b).toBeLessThanOrEqual(view.h);
      for (let j = i + 1; j < rs.length; j++) expect(overlap(rs[i]!, rs[j]!)).toBe(false);
    }
  });

  it('a room below the board edge brings its plate to the edge, then off the stop there', () => {
    const p = plate(286, 584), stop = { l: 236, t: 423, r: 301, b: 471 }; // the fight-panel case (a11y UX pass 2)
    settlePlates([p], view, [stop]);
    const r = at(p);
    expect(r.b).toBeLessThanOrEqual(view.h);
    expect(overlap(r, stop)).toBe(false);
  });
  it('never settles a tag on a hard obstacle (Q3: the Whole-board button), even when every height near it is taken', () => {
    const zoom = { l: 2, t: 2, r: 54, b: 54 }; // the top-left button, padded
    const p = plate(60, 10); // a tag pinned to the left edge, at the top
    // Tiles everywhere within reach below, so no free height: the fallback still keeps clear of the button.
    const stops = Array.from({ length: 4 }, (_, k) => ({ l: 0, t: 60 + k * 40, r: 140, b: 96 + k * 40 }));
    settlePlates([p], view, stops, [zoom]);
    expect(overlap(at(p), zoom)).toBe(false);
  });
  it('a plate that cannot clear every stop takes no taps while over one (the lead: a plate never takes a stop\'s tap)', () => {
    const clear = plate(200, 100);
    settlePlates([clear], view, [{ l: 10, t: 300, r: 70, b: 348 }]);
    expect(clear.el.style.pointerEvents).toBe(''); // a plate clear of the stops keeps its own taps
    const p = plate(200, 100), wall = { l: 0, t: 0, r: 390, b: 480 }; // a stop under every height: no free spot
    settlePlates([p], view, [wall]);
    expect(overlap(at(p), wall)).toBe(true);
    expect(p.el.style.pointerEvents).toBe('none');
    const tag = plate(200, 100); tag.el.setAttribute('data-choice', '3'); // a Red Tape tag is the choice: it keeps its taps
    settlePlates([tag], view, [wall]);
    expect(tag.el.style.pointerEvents).toBe('');
  });

  it('on the Home board a plate that is itself a target keeps its taps over a stop (the lead, dungeons-first:153: the boss post)', () => {
    const wall = { l: 0, t: 0, r: 390, b: 480 };
    for (const make of [
      () => { const el = document.createElement('button'); el.className = 'bs-room tappable'; el.dataset.post = 'boss:mid'; return el; }, // Home: the post target
      () => { const el = document.createElement('button'); el.className = 'bs-room tappable'; return el; }, // the raid: the room sheet
      () => { const el = document.createElement('div'); el.dataset.post = 'boss:final'; return el; },
    ]) {
      const p = { el: make(), x: 200, y: 100 };
      settlePlates([p], view, [wall]);
      expect(overlap(at(p), wall)).toBe(true);
      expect(p.el.style.pointerEvents, p.el.outerHTML).toBe('');
    }
  });

  it('in the raid (a party on the board) a boss plate over a stop is tap-through, so the stop takes the tap', () => {
    const wall = { l: 0, t: 0, r: 390, b: 480 };
    const el = document.createElement('button'); el.className = 'bs-room next tappable'; el.dataset.post = 'boss:mini';
    const p = { el, x: 200, y: 100 };
    settlePlates([p], view, [wall], [], false);
    expect(p.el.style.pointerEvents).toBe('none');
    const tag = plate(200, 100); tag.el.setAttribute('data-choice', '3'); // a Red Tape tag keeps its taps in the raid too
    settlePlates([tag], view, [wall], [], false);
    expect(tag.el.style.pointerEvents).toBe('');
  });
  it('once still, a raid plate painted over a stop button takes no taps; clear of every stop it takes them back (Q3\'s dump)', () => {
    const stage = document.createElement('div');
    const rect = (el: HTMLElement, l: number, t: number, w: number, h: number) => { el.getBoundingClientRect = () => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h, x: l, y: t, toJSON: () => ({}) }) as DOMRect; return el; };
    const stop = rect(Object.assign(document.createElement('button'), { className: 'bs-tap' }), 94, 474, 54, 48);
    const hidden = rect(Object.assign(document.createElement('button'), { className: 'bs-tap' }), 300, 100, 48, 48); hidden.style.clipPath = 'inset(50%)';
    const over = rect(Object.assign(document.createElement('button'), { className: 'bs-room next tappable' }), 35, 496, 164, 56); // Q3's steady case
    const clear = rect(Object.assign(document.createElement('button'), { className: 'bs-room' }), 290, 90, 44, 48); clear.style.pointerEvents = 'none';
    const tag = rect(Object.assign(document.createElement('button'), { className: 'bs-room' }), 90, 470, 80, 48); tag.setAttribute('data-choice', '2');
    stage.append(stop, hidden, over, clear, tag);
    tapThroughPlates(stage);
    expect(over.style.pointerEvents).toBe('none');
    expect(clear.style.pointerEvents).toBe(''); // only a clipped-away (off-board) stop near it: its taps come back
    expect(tag.style.pointerEvents).toBe(''); // a Red Tape tag keeps its taps
  });
});
