// @vitest-environment jsdom
// M1 board scene (docs/99; S2): the layout maths, and <Board state onChoose onDone /> against the real shift engine.
// The board draws every node with its current tile type (lap changes show), the crew on its tile (commander in front),
// the fork's A and B tags on the exact landings with "N steps left", a tap on a tag or a landing tile chooses, a landed
// move reports onDone('move'), and near the gate it previews the next invasion and the lap's tile changes.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOLLOWS } from '../../engine/boards';
import { choose, newShift, roll, tileAt } from '../../engine/shift';
import type { ShiftState } from '../../engine/types';
import { Board, HP_BAR, gatePlateSpot, hpRow, lapNoteHeight, partyFeet, skirmishBox, tilesAhead } from './Board';
import { TILE, fitCamera, followCamera, toScreen, worldOf } from './layout';
import { beatsFor, playOf } from './Skirmish';
import { setMotionChoice } from '../../../v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const CREW = [
  { id: 'c0', kind: 'goblin_grunt', level: 1, maxHp: 120 },
  { id: 'c1', kind: 'slime_intern', level: 1, maxHp: 140 },
  { id: 'c2', kind: 'imp_marketing', level: 1, maxHp: 110 },
];
const fresh = () => newShift({ boardId: 'hollows', crew: CREW, seed: 'board' });
let host: HTMLDivElement, root: Root;
beforeEach(() => { setMotionChoice('reduced'); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setMotionChoice(null); });
const draw = (s: ShiftState, onChoose = vi.fn(), onDone = vi.fn()) => { reactAct(() => root.render(<Board state={s} onChoose={onChoose} onDone={onDone} />)); return { onChoose, onDone }; };
const q = (sel: string) => host.querySelector<HTMLElement>(sel);

describe('layout', () => {
  const world = worldOf(HOLLOWS), view = { w: 390, h: 600 };
  it('places every node a tile apart inside the world', () => {
    const g = world.at('G'), n1 = world.at('n1');
    expect(n1.x - g.x).toBe(96);
    for (const n of HOLLOWS.nodes) { const p = world.at(n.id); expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(world.w); expect(p.y).toBeLessThan(world.h); }
  });
  it('the fork camera keeps the crew and both landings on screen, clear of the banner at the top', () => {
    for (const v of [{ w: 320, h: 520 }, view, { w: 430, h: 760 }]) {
      const pts = ['F1', 'a3', 'b3'].map(world.at), cam = fitCamera(world, v, pts, 28, { top: 64, bottom: 0 });
      for (const p of pts) { const sp = toScreen(cam, v, p); expect(sp.x - (TILE / 2) * cam.zoom).toBeGreaterThanOrEqual(0); expect(sp.x + (TILE / 2) * cam.zoom).toBeLessThanOrEqual(v.w); expect(sp.y - (TILE / 2) * cam.zoom).toBeGreaterThanOrEqual(64); expect(sp.y).toBeLessThanOrEqual(v.h); }
    }
  });
  it('the follow camera centres the crew where the world allows', () => {
    const cam = followCamera(world, view, world.at('r2'));
    const sp = toScreen(cam, view, world.at('r2'));
    expect(Math.abs(sp.y - view.h / 2)).toBeLessThan(1);
  });
});

describe('<Board>', () => {
  it('draws every node with its current tile type, and the crew with the commander in front', () => {
    const s = fresh();
    draw({ ...s, tiles: { a1: 'raid' } }); // a lap change shows
    expect(host.querySelectorAll('[data-node]')).toHaveLength(HOLLOWS.nodes.length);
    expect(q('[data-node="a1"]')!.dataset.tile).toBe('raid');
    expect(q('[data-node="a3"]')!.dataset.tile).toBe(tileAt(s, 'a3'));
    expect(host.querySelectorAll('.sb-puppet')).toHaveLength(3);
    expect(host.querySelectorAll('.sb-puppet.is-lead')).toHaveLength(1);
  });
  it('at a fork: A and B tags on the exact landings, the steps left, and a tap on a tag or a landing tile chooses', () => {
    const s = roll(fresh(), 5);
    expect(s.phase.t).toBe('fork');
    const { onChoose } = draw(s);
    expect(q('[data-fork-banner]')!.textContent).toBe('3 steps left · Pick a landing');
    const tags = [...host.querySelectorAll<HTMLButtonElement>('button.sb-tag')];
    // K1 (a11y pass): each tag is named by its visible text (no separate aria-label), so speech and sight match.
    expect(tags.map(t => t.getAttribute('aria-label'))).toEqual([null, null]);
    expect(tags.map(t => t.textContent)).toEqual(['A Sanctuary Heal 38% · revive', 'B Mutation Pick a perk']);
    expect(q('[data-node="a3"]')!.classList.contains('is-landing')).toBe(true);
    reactAct(() => tags[1]!.click());
    reactAct(() => q('[data-node="a3"]')!.click());
    expect(onChoose.mock.calls).toEqual([[1], [0]]);
  });
  it('the fork tags stay inside the view, whatever side of the screen their landings are on', () => {
    for (const at of ['F1', 'F2']) {
      const s = roll({ ...fresh(), at: at === 'F1' ? 'G' : 'r2' }, at === 'F1' ? 5 : 3);
      if (s.phase.t !== 'fork') continue;
      draw(s);
      for (const t of host.querySelectorAll<HTMLElement>('button.sb-tag')) { const x = parseFloat(t.style.left); expect(x).toBeGreaterThanOrEqual(108); expect(x).toBeLessThanOrEqual(390 - 108); }
    }
  });
  it('a chosen branch plays its move and then reports onDone("move") (the shell resolves the landing)', async () => {
    const f = roll(fresh(), 5);
    const { onDone } = draw(f);
    draw(choose(f, 0), vi.fn(), onDone);
    await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(onDone).toHaveBeenCalledWith('move');
    expect(q('[data-fork-banner]')).toBeNull();
  });
  it('the gate plate names the next invasion; within a roll of the gate it lists what changes and marks those tiles', () => {
    draw(fresh());
    expect(q('[data-gate-plate] b')!.textContent).toBe('Novices · 2 heroes');
    expect(q('[data-lap-changes]')).toBeNull(); // 30-odd steps from the gate
    const near = { ...fresh(), at: 'l3' };
    draw(near);
    expect([...host.querySelectorAll('[data-lap-changes] li')].map(li => li.textContent)).toEqual(HOLLOWS.lapChanges[0]!.map(c => c.note));
    expect(q('[data-node="a1"]')!.classList.contains('is-changing')).toBe(true);
    expect(q('[data-node="a1"] .sb-change')!.textContent).toBe('→ Raid');
  });
  it('once the last invasion is won, the gate plate goes (no "Invasion 6 of 5")', () => {
    draw({ ...fresh(), lap: HOLLOWS.laps, phase: { t: 'report', won: true } });
    expect(q('[data-gate-plate]')).toBeNull();
  });
});

describe('the move always reports (Q3, M1 live QA: a landing once hung until the 8 s safety net)', () => {
  const landed = () => { let s = fresh(); for (let n = 1; n <= 6 && s.phase.t !== 'landed'; n++) s = roll(fresh(), n); return s; };
  it('mounted while a landing waits (a remount), it still reports onDone("move")', async () => {
    const s = landed(); expect(s.phase.t).toBe('landed');
    const { onDone } = draw(s);
    await new Promise(r => setTimeout(r, 5));
    expect(onDone).toHaveBeenCalledWith('move');
  });
  it('with motion on and no animation frames (a hidden tab), the hops still finish by the clock and report', async () => {
    setMotionChoice(null);
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (() => 0) as typeof raf;
    try {
      const s = landed(), onDone = vi.fn();
      reactAct(() => root.render(<Board state={s} onDone={onDone} speed={2} />));
      await reactAct(() => new Promise(r => setTimeout(r, 2500)));
      expect(onDone).toHaveBeenCalledWith('move');
    } finally { window.requestAnimationFrame = raf; setMotionChoice('reduced'); }
  });
});

describe('Q3 layout findings', () => {
  it('the gate plate never covers the crew: at 360 with the party by the gate at the bottom, it moves aside or above', () => {
    const view = { w: 360, h: 330 }, g = { x: 180, y: 290 }, half = 30, zoom = 0.8;
    const crew = { x: 180, y: 300 }; // standing at the gate, at the bottom edge
    const at = gatePlateSpot(g, half, 66, crew, zoom, view)!;
    const box = { l: crew.x - 96 * zoom, r: crew.x + 96 * zoom, t: crew.y - 120 * zoom, b: crew.y + 14 * zoom };
    expect(at.x + 118 < box.l || at.x - 118 > box.r || at.y + 66 < box.t || at.y > box.b).toBe(true);
    expect(gatePlateSpot({ x: 180, y: 100 }, half, 66, { x: 60, y: 300 }, zoom, view)).toEqual({ x: 180, y: 136 }); // room under the gate: under it
  });
  it('the raid\'s crew HP bars: one per standing member, in a spaced row under the tile, never touching', () => {
    const s = fresh(), row = hpRow(s.crew);
    expect(row.map(r => r!.y)).toEqual([row[0]!.y, row[0]!.y, row[0]!.y]);
    for (let i = 1; i < row.length; i++) expect(row[i]!.x - row[i - 1]!.x).toBeGreaterThan(HP_BAR);
    expect(hpRow([s.crew[0]!, { ...s.crew[1]!, down: true }, s.crew[2]!])[1]).toBeNull();
    const feet = partyFeet(s.crew);
    expect(feet).toHaveLength(3);
    expect(new Set(feet.map(f => `${f!.x},${f!.y}`)).size).toBe(3);
    expect(partyFeet([{ ...s.crew[0]! }, { ...s.crew[1]!, down: true }, s.crew[2]!])[1]).toBeNull();
    const stage = { units: [...s.crew.map((c, i) => ({ id: c.id, side: 'crew', kind: c.kind, maxHp: 100, i })), { id: 'h', side: 'enemy', kind: 'knight', maxHp: 80 }], events: [], winner: 'crew' } as never;
    const p = { ...s, seq: s.seq + 1, phase: { t: 'battle', kind: 'raid', at: s.at, enemies: [{ kind: 'knight' }], seed: 'r' } } as unknown as ShiftState;
    reactAct(() => root.render(<Board state={p} skirmish={stage} />));
    const bars = [...host.querySelectorAll<HTMLElement>('[data-crew-hp]')];
    expect(bars).toHaveLength(3);
    expect(new Set(bars.map(b => `${b.style.left},${b.style.top}`)).size).toBe(3);
  });
});

describe('the idle camera frames the path ahead (K1\'s new-player walk: tiles clipped at the right edge)', () => {
  it('the tiles within 3 steps, every branch; the camera keeps them and the crew on screen at 360 and 390', () => {
    expect(tilesAhead(HOLLOWS, 'G', 3)).toEqual(['n1', 'F1', 'a1', 'b1']);
    const world = worldOf(HOLLOWS);
    for (const w of [360, 390]) for (const at of HOLLOWS.nodes.map(n => n.id)) {
      const v = { w, h: 440 }, p = world.at(at), crew = [{ x: p.x - 96, y: p.y - 110 }, { x: p.x + 96, y: p.y }];
      const ahead = tilesAhead(HOLLOWS, at, 3).map(world.at), cam = fitCamera(world, v, [...crew, ...ahead], 12, { top: 0, bottom: 0 });
      for (const q2 of ahead) { const sp = toScreen(cam, v, q2); expect(sp.x - (TILE / 2) * cam.zoom).toBeGreaterThanOrEqual(-1); expect(sp.x + (TILE / 2) * cam.zoom).toBeLessThanOrEqual(w + 1); }
    }
  });
});

describe('a raid skirmish stays inside the view (Q3: near the right column the last raider was cut off)', () => {
  it('the camera frames the crew and every raider, up to three, at 320, 360 and 390', () => {
    const world = worldOf(HOLLOWS);
    for (const w of [320, 360, 390]) for (const n of [1, 2, 3]) {
      const v = { w, h: 333 }, at = world.at('a4'); // the right end of the upper path
      const crew = [{ x: at.x - 96, y: at.y - 110 }, { x: at.x + 96, y: at.y }], box = skirmishBox(at, n);
      const cam = fitCamera(world, v, [...crew, ...box], 10, { top: 0, bottom: 0 });
      for (const p of [...crew, ...box]) { const sp = toScreen(cam, v, p); expect(sp.x).toBeGreaterThanOrEqual(0); expect(sp.x).toBeLessThanOrEqual(w); }
    }
  });
});

describe('the lap-change line never covers the party (Q3 rerun, 360: a top-row raid during the beat)', () => {
  const beatState = (): ShiftState => { const s = fresh(); return { ...s, lap: 1, tiles: { a1: 'raid', b1: 'treasure' }, log: [...s.log, 'Invasion repelled'], seq: s.seq + 7 }; };
  it('shows while the crew stands still, and the camera keeps its measured height free', () => {
    draw(beatState());
    expect(q('[data-lap-beat]')).not.toBeNull();
    expect(lapNoteHeight('Lap 2: Spores spread onto the upper path · A cache washes up on the lower path', 360)).toBeGreaterThanOrEqual(12 + 2 * 17);
  });
  it('goes during a raid on the board', () => {
    const s = beatState();
    draw(s);
    draw({ ...s, seq: s.seq + 1, phase: { t: 'battle', kind: 'raid', at: 'a1', enemies: [{ kind: 'knight' }], seed: 'r' } } as unknown as ShiftState);
    expect(q('[data-lap-beat]')).toBeNull();
  });
});

describe('polish (the lead, before M1 goes to Tommy)', () => {
  it('you are here: a ring on the crew\'s tile while they stand still', () => {
    draw({ ...fresh(), at: 'r2' });
    expect(q('[data-here]')!.dataset.here).toBe('r2');
    expect(q('[data-node="r2"]')!.classList.contains('is-here')).toBe(true);
  });
  it('after an invasion win, the lap\'s tiles flip and one line says what changed; once per step', () => {
    const won: ShiftState = { ...fresh(), lap: 1, seq: 40, tiles: { a1: 'raid', b1: 'treasure' }, log: ['Invasion repelled · lap 2'] };
    draw(won);
    expect(q('[data-lap-beat]')!.textContent).toBe(`Lap 2: ${HOLLOWS.lapChanges[0]!.map(c => c.note).join(' · ')}`);
    expect(['a1', 'b1'].every(id => q(`[data-node="${id}"]`)!.classList.contains('is-flipped'))).toBe(true);
    reactAct(() => root.unmount()); root = createRoot(host);
    draw(won); // a remount (the shell unmounts the board during the invasion) never replays it
    expect(q('[data-lap-beat]')).toBeNull();
  });
});

describe('the raid skirmish', () => {
  it('maps the shell\'s StageBattle: each side\'s starting and final HP, one beat per HP change, the winner', () => {
    const units = [
      { id: 'c0', side: 'crew' as const, name: 'Grunt', kind: 'goblin_grunt', maxHp: 120, slot: 0 },
      { id: 'h:0', side: 'enemy' as const, name: 'Rogue', kind: 'rogue', maxHp: 80, slot: 0, look: 'rogue_a' },
    ];
    const play = playOf({ units, winner: 'crew', events: [
      { i: 0, kind: 'start', text: '', hp: [120, 80] },
      { i: 1, kind: 'damage', text: '', hp: [120, 50] },
      { i: 2, kind: 'damage', text: '', hp: [100, 50] },
      { i: 3, kind: 'ko', text: '', hp: [100, -4] },
    ] });
    expect(play.won).toBe(true);
    expect(play.enemies).toEqual([{ kind: 'rogue', look: 'rogue_a' }]);
    expect(play.crew).toEqual([{ id: 'c0', from: 120, to: 100, max: 120 }]);
    expect(play.foes).toEqual([{ from: 80, to: 0, max: 80 }]);
    expect(play.beats).toEqual([{ ms: 1, side: 'foe', i: 0, hp: 50 }, { ms: 2, side: 'crew', i: 0, hp: 100 }, { ms: 3, side: 'foe', i: 0, hp: 0 }]);
  });
  it('without the fight\'s events, the bars move in three even beats from start to end, inside the skirmish', () => {
    const beats = beatsFor({ enemies: [{ kind: 'rogue' }], won: true, crew: [{ id: 'c0', from: 100, to: 70, max: 120 }], foes: [{ from: 80, to: 0, max: 80 }] }, 2600);
    expect(beats.filter(b => b.side === 'foe').map(b => b.hp)).toEqual([53, 27, 0]);
    expect(beats.filter(b => b.side === 'crew').map(b => b.hp)).toEqual([90, 80, 70]);
    expect(Math.max(...beats.map(b => b.ms))).toBeLessThan(2600);
  });
  it('with the fight\'s events, keeps their order and scales them into the skirmish', () => {
    const beats = beatsFor({ enemies: [], won: true, crew: [], foes: [], beats: [{ ms: 0, side: 'foe', i: 0, hp: 50 }, { ms: 900, side: 'crew', i: 0, hp: 40 }] }, 2000);
    expect(beats.map(b => [b.side, b.hp])).toEqual([['foe', 50], ['crew', 40]]);
    expect(beats[1]!.ms).toBeLessThan(2000);
  });
});
