// @vitest-environment jsdom
// M2 road scene (docs/103 §M2; S2): <Road state={TripState} onChoose onDone /> on the trip engine (H1's road walk with
// forks). It draws the day's road in its region, the day marker with the trip's boss posts, the traveler and today's
// flag. At a fork: A and B tags on the exact landings with "N steps left"; a tap on a tag or a landing chooses. A walk
// reports onDone('walk') once, a routine fight plays on the road, and crossing into a region names it. The shell's hooks
// stay and there is no live region inside.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expeditionCombat } from '../../../expedition/combat';
import { DESTINATIONS } from '../../../expedition/engine/content';
import { newTrip, roll } from '../../../expedition/engine/trip';
import type { TripState } from '../../../expedition/engine/types';
import { setMotionChoice } from '../../../v04/ui/system/feel';
import { TILE, fitCamera, toScreen } from '../board/layout';
import { roadWorld } from './layout';
import { Road } from './TripRoad';
import { clearOfHud, tagSpots } from './Road';
import { dayRoadDef, roadSceneOf, stopOn } from './trip';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const D = DESTINATIONS.road!, FORK = D.forkDays[0]!, ROLLED = 11;
const trip = (day = 0): TripState => ({ ...newTrip({ destination: 'road', traveler: { id: 't1', classId: 'knight', level: 3 }, job: 'vanguard', seed: 'road-scene' }), day });
let host: HTMLDivElement, root: Root;
beforeEach(() => { setMotionChoice('reduced'); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setMotionChoice(null); });
const draw = (s: TripState, props: Partial<Parameters<typeof Road>[0]> = {}) => {
  const onChoose = props.onChoose ?? vi.fn(), onDone = props.onDone ?? vi.fn();
  reactAct(() => root.render(<Road state={s} {...props} onChoose={onChoose} onDone={onDone} />));
  return { onChoose, onDone };
};
const q = (sel: string) => host.querySelector<HTMLElement>(sel);

describe('<Road>', () => {
  it('the day’s road, the day marker with the three boss posts, the traveler and today’s flag; the shell’s hooks, no live region', () => {
    const s = trip(ROLLED - 1);
    draw(s);
    expect(host.querySelectorAll('[data-stop]')).toHaveLength(1 + D.roadLength);
    expect(q('[data-day-marker]')!.textContent).toContain(`Day ${ROLLED} of 30`);
    expect(q('[data-day-marker]')!.textContent).toContain('Foundry');
    expect(host.querySelectorAll('.rd-track-post')).toHaveLength(3);
    expect(q('[data-traveler] .rd-puppet')).not.toBeNull();
    expect(q('[data-today]')!.dataset.today).toBe(stopOn(ROLLED, 'start'));
    const sec = q('[data-road]')!;
    expect(sec.dataset.day).toBe(String(ROLLED - 1));
    expect(sec.getAttribute('aria-label')).toBe(`Day ${ROLLED - 1} of 30, guardian on day 20`);
    expect(host.querySelector('[role="status"], [aria-live]')).toBeNull();
  });
  it('a boss day’s guardian post shows its day', () => {
    draw(trip(D.bossDays[0]! - 1));
    expect(q('[data-boss-post]')!.dataset.bossPost).toBe(String(D.bossDays[0]));
  });
  it('at a fork: A and B tags named by their landings, the steps left, and a tap on a tag or a landing chooses', () => {
    const s = roll(trip(FORK - 1), 2);
    if (s.phase.t !== 'fork') throw new Error('no fork');
    const { onChoose } = draw(s);
    const tags = host.querySelectorAll<HTMLButtonElement>('button[data-choice]');
    expect(tags).toHaveLength(2);
    expect(tags[0]!.textContent).toBe('A Ambush A fight');
    expect(tags[1]!.textContent).toBe('B Camp Rest and heal');
    expect(q('[data-fork-banner]')!.textContent).toBe('2 steps left · Pick a landing');
    reactAct(() => tags[1]!.click()); expect(onChoose).toHaveBeenLastCalledWith(1);
    reactAct(() => q(`[data-stop="${stopOn(FORK, 'a2')}"]`)!.click()); expect(onChoose).toHaveBeenLastCalledWith(0);
  });
  it('a walk reports onDone("walk") once; the traveler stays on the landing through the offer or fight after it', async () => {
    const s0 = trip(ROLLED - 1), onDone = vi.fn();
    draw(s0, { onDone });
    const s1 = roll(s0, 3);
    draw(s1, { onDone });
    await new Promise(r => setTimeout(r, 5));
    expect(onDone).toHaveBeenCalledWith('walk'); expect(onDone).toHaveBeenCalledTimes(1);
    expect(q('[data-here]')!.dataset.here).toBe(stopOn(ROLLED, 'a3'));
    draw({ ...s1, seq: s1.seq + 1, phase: { t: 'battle', day: ROLLED, kind: 'battle', foes: [], seed: 'x' } }, { onDone });
    expect(q('[data-here]')!.dataset.here).toBe(stopOn(ROLLED, 'a3'));
  });
  it('a routine fight plays on the road with monster foes and reports onDone("skirmish"); an elite or boss does not', async () => {
    const s0 = trip(ROLLED);
    const foes = [{ kind: 'slime_intern', level: 2 }, { kind: 'goblin_grunt', level: 2 }];
    const stage = expeditionCombat.fight(s0.traveler, foes, 'road-test', [], 1).stage;
    const { onDone } = draw({ ...s0, seq: 3, phase: { t: 'battle', day: ROLLED, kind: 'battle', foes, seed: 'road-test' } }, { skirmish: stage });
    expect(host.querySelectorAll('.sb-foe .v5-mon')).toHaveLength(2);
    await new Promise(r => setTimeout(r, 700));
    expect(onDone).toHaveBeenCalledWith('skirmish');
    draw({ ...s0, seq: 4, phase: { t: 'battle', day: ROLLED, kind: 'elite', foes, seed: 'e' } }, { skirmish: stage });
    expect(q('[data-skirmish]')).toBeNull();
  });
  it('a new day’s road in the same region never replays the region beat', () => {
    draw({ ...trip(10), seq: 5 });
    draw({ ...trip(11), seq: 9 });
    expect(q('[data-region-beat]')).toBeNull();
  });
  it('a short view (the shell’s 260 px slot): the fork’s line rides in the day marker and the tags sit just under it', () => {
    const s = roll(trip(FORK - 1), 6);
    const ch = Object.getOwnPropertyDescriptor(Element.prototype, 'clientHeight')!, cw = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')!;
    Object.defineProperty(Element.prototype, 'clientHeight', { configurable: true, get: () => 260 });
    Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, get: () => 360 });
    try {
      draw(s);
      expect(q('[data-day-marker] [data-fork-banner]')!.textContent).toBe('6 steps left');
      expect(host.querySelectorAll('[data-fork-banner]')).toHaveLength(1);
      expect(host.querySelectorAll('button[data-choice]')).toHaveLength(2);
    } finally { Object.defineProperty(Element.prototype, 'clientHeight', ch); Object.defineProperty(Element.prototype, 'clientWidth', cw); }
  });
  it('fork tags never sit under the banner or over each other', () => {
    for (const w of [320, 360, 390]) {
      const spots = tagSpots([{ x: w / 2 - 30, y: 90 }, { x: w / 2 + 30, y: 92 }], 0.35, w);
      expect(Math.abs(spots[0]!.x - spots[1]!.x)).toBeGreaterThanOrEqual(spots[0]!.half * 2 + 8);
      for (const p of spots) { expect(p.y - 50).toBeGreaterThanOrEqual(52 + 14 + 44); expect(p.x - p.half).toBeGreaterThanOrEqual(0); expect(p.x + p.half).toBeLessThanOrEqual(w); expect(p.half * 2).toBeGreaterThanOrEqual(150); }
    }
  });
  it('crossing into a new region names it once and lights its band', () => {
    const s9 = trip(9); // the next road is day 10's (region 1 of 3)
    draw(s9);
    expect(q('[data-region-beat]')).toBeNull();
    draw({ ...trip(10), seq: 5 }); // the next road is day 11's (region 2)
    expect(q('[data-region-beat]')!.dataset.regionBeat).toBe('1');
    expect(q('[data-region-beat]')!.textContent).toBe('Region 2 of 3 Foundry');
    expect(q('[data-band="1"]')!.classList.contains('is-entered')).toBe(true);
  });
});

describe('the walk always reports (Q3 M2 QA: a step once waited 8.2 s for the safety net)', () => {
  it('mounted while a walk waits (a remount), it still reports onDone("walk")', async () => {
    const onDone = vi.fn();
    draw(roll(trip(ROLLED - 1), 3), { onDone });
    await new Promise(r => setTimeout(r, 5));
    expect(onDone).toHaveBeenCalledWith('walk');
  });
  it('with motion on and no animation frames (a hidden tab), the hops still finish by the clock and report', async () => {
    setMotionChoice(null);
    const raf = window.requestAnimationFrame;
    window.requestAnimationFrame = (() => 0) as typeof raf;
    try {
      const s0 = trip(ROLLED - 1), onDone = vi.fn();
      reactAct(() => root.render(<Road state={s0} onDone={onDone} speed={2} />));
      reactAct(() => root.render(<Road state={roll(s0, 4)} onDone={onDone} speed={2} />));
      for (let t = 0; t < 60 && !onDone.mock.calls.length; t++) await reactAct(() => new Promise(r => setTimeout(r, 100))); // a cold run is slow: wait up to 6 s
      expect(onDone).toHaveBeenCalledWith('walk'); expect(onDone).toHaveBeenCalledTimes(1);
    } finally { window.requestAnimationFrame = raf; setMotionChoice('reduced'); }
  });
});

describe('road camera', () => {
  it('the follow camera keeps the traveler (and the flag above them) clear of the day marker, feet on screen', () => {
    for (const v of [{ w: 360, h: 333 }, { w: 390, h: 440 }, { w: 360, h: 260 }]) {
      const zoom = 0.8, at = { x: 200, y: 300 };
      const cam = clearOfHud({ zoom, x: 200, y: 500 }, at, v); // a camera that would put them at the very top
      const y = (p: number) => v.h / 2 + (p - cam.y) * zoom;
      expect(y(at.y - 196)).toBeGreaterThanOrEqual(52 + 8);
      expect(y(at.y + 12)).toBeLessThanOrEqual(v.h);
    }
  });
  it('at a fork the traveler and both landings stay on screen, under the day marker and the banner', () => {
    for (const [die, v] of [[3, { w: 320, h: 320 }], [3, { w: 390, h: 440 }], [6, { w: 390, h: 440 }], [6, { w: 430, h: 560 }]] as const) {
      const s = roll(trip(FORK - 1), die), sc = roadSceneOf(s), world = roadWorld(dayRoadDef(s, FORK));
      if (sc.phase.t !== 'fork') throw new Error('no fork');
      const pts = [sc.at, ...sc.phase.landings].map(world.at), cam = fitCamera(world, v, pts, 12, { top: 116, bottom: 0 }, 0.3);
      for (const p of pts) { const sp = toScreen(cam, v, p); expect(sp.x).toBeGreaterThan(0); expect(sp.x).toBeLessThan(v.w); expect(sp.y - (TILE / 2) * cam.zoom).toBeGreaterThanOrEqual(115); expect(sp.y).toBeLessThanOrEqual(v.h); }
    }
  });
});
