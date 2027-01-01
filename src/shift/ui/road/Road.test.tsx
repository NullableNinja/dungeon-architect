// @vitest-environment jsdom
// M2 road scene (docs/103 §M2; S2): the road layout, the stand-in movement (DA-067 on the road), and <Road state onChoose
// onDone />. It draws every stop in its region, the boss posts at days 10, 20 and 30, the traveler, and the day marker.
// At a fork it shows A and B tags on the exact landings with "N steps left", and a tap on a tag or a landing chooses.
// A walk reports onDone('move'), and a routine fight plays on the road as a skirmish with monsters for foes.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expeditionCombat } from '../../../expedition/combat';
import { setMotionChoice } from '../../../v04/ui/system/feel';
import { TILE, fitCamera, toScreen } from '../board/layout';
import { regionLabel, roadWorld } from './layout';
import { Road } from './Road';
import { stubChoose, stubRoad, stubRoll, stubState } from './stub';
import type { RoadState } from './types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { setMotionChoice('reduced'); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setMotionChoice(null); });
const draw = (s: RoadState, props: Partial<Parameters<typeof Road>[0]> = {}) => {
  const onChoose = vi.fn(), onDone = vi.fn();
  reactAct(() => root.render(<Road state={s} onChoose={onChoose} onDone={onDone} {...props} />));
  return { onChoose, onDone };
};
const q = (sel: string) => host.querySelector<HTMLElement>(sel);
/** Roll from the start until the stand-in stops at a fork. */
function toFork(): RoadState {
  let s = stubState();
  for (let i = 0; i < 20 && s.phase.t !== 'fork'; i++) s = s.phase.t === 'travel' ? { ...s, seq: s.seq + 1, phase: { t: 'ready' } } : stubRoll(s, 3);
  return s;
}

describe('road layout and stand-in movement', () => {
  const road = stubRoad(), world = roadWorld(road);
  it('three regions climb the screen: each band above the last, every stop inside its own band', () => {
    expect(world.bands).toHaveLength(3);
    for (let i = 1; i < 3; i++) expect(world.bands[i]!.bottom).toBeLessThanOrEqual(world.bands[i - 1]!.top + 1);
    for (const s of road.stops) { const b = world.bands[s.region]!, y = world.at(s.id).y; expect(y).toBeGreaterThanOrEqual(b.top); expect(y).toBeLessThanOrEqual(b.bottom); }
  });
  it('regions show only an engine-provided name; with none, the kit’s plain role (no invented canon)', () => {
    expect(road.regions.every(r => r.name === undefined)).toBe(true);
    expect(road.regions.map(regionLabel)).toEqual(['Sewers', 'Foundry', 'Tower']);
    expect(regionLabel({ kit: 'sewer', name: 'Engine name', provisional: true })).toBe('Engine name');
  });
  it('a boss post closes each region, on days 10, 20 and 30', () => {
    expect(road.stops.filter(s => s.kind === 'boss').map(s => [s.region, s.day])).toEqual([[0, 10], [1, 20], [2, 30]]);
  });
  it('a roll that passes a fork stops there with both exact landings and the steps left; a choice walks the rest', () => {
    const s = toFork();
    if (s.phase.t !== 'fork') throw new Error('no fork');
    const { landings, stepsLeft, pathA } = s.phase;
    expect(pathA[1]!.at(-1)).toBe(landings[0]); expect(pathA[2]!.at(-1)).toBe(landings[1]);
    expect(pathA[1]).toHaveLength(stepsLeft); expect(pathA[2]).toHaveLength(stepsLeft);
    const b = stubChoose(s, 1);
    expect(b.phase.t).toBe('travel'); expect(b.at).toBe(landings[1]);
  });
  it('the fork camera keeps the traveler and both landings on screen, under the day marker and the banner', () => {
    const s = toFork();
    if (s.phase.t !== 'fork') throw new Error('no fork');
    for (const v of [{ w: 320, h: 360 }, { w: 390, h: 440 }, { w: 430, h: 560 }]) {
      const pts = [s.at, ...s.phase.landings].map(world.at), cam = fitCamera(world, v, pts, 12, { top: 116, bottom: 0 });
      for (const p of pts) { const sp = toScreen(cam, v, p); expect(sp.x).toBeGreaterThan(0); expect(sp.x).toBeLessThan(v.w); expect(sp.y - (TILE / 2) * cam.zoom).toBeGreaterThanOrEqual(116 - 1); expect(sp.y).toBeLessThanOrEqual(v.h); }
    }
  });
});

describe('<Road>', () => {
  it('draws every stop by kind, the three boss posts with their days, the traveler, and the day marker', () => {
    const s = stubState({ day: 7 });
    draw(s);
    expect(host.querySelectorAll('[data-stop]')).toHaveLength(s.road.stops.length);
    expect([...host.querySelectorAll<HTMLElement>('[data-boss-post]')].map(e => e.dataset.bossPost)).toEqual(['10', '20', '30']);
    expect(q('[data-traveler] .rd-puppet')).not.toBeNull();
    expect(q('[data-day-marker]')!.textContent).toContain('Day 7 of 30');
    expect(q('[data-day-marker]')!.textContent).toContain('Sewers');
    expect(host.querySelectorAll('.rd-track-post')).toHaveLength(3);
    expect(host.querySelectorAll('[data-band]')).toHaveLength(3);
  });
  it('at a fork: A and B tags named by their landings, the steps left, and a tap on a tag or a landing chooses', () => {
    const s = toFork();
    if (s.phase.t !== 'fork') throw new Error('no fork');
    const { onChoose } = draw(s);
    const tags = host.querySelectorAll<HTMLButtonElement>('button[data-choice]');
    expect(tags).toHaveLength(2);
    expect(q('[data-fork-banner]')!.textContent).toContain(`${s.phase.stepsLeft} step`);
    reactAct(() => tags[1]!.click()); expect(onChoose).toHaveBeenLastCalledWith(1);
    reactAct(() => q(`[data-stop="${s.phase.t === 'fork' ? s.phase.landings[0] : ''}"]`)!.click()); expect(onChoose).toHaveBeenLastCalledWith(0);
  });
  it('a walk reports onDone("move") once', async () => {
    const s = stubState(), { onDone } = draw(s);
    const next = stubRoll(s, 2);
    draw(next, { onDone });
    await new Promise(r => setTimeout(r, 5));
    expect(onDone).toHaveBeenCalledWith('move'); expect(onDone).toHaveBeenCalledTimes(1);
    expect(q('[data-here]')!.dataset.here).toBe(next.at);
  });
  it('a routine fight plays on the road: the foes stand as monsters, and it reports onDone("skirmish")', async () => {
    const s0 = stubState();
    const foes = [{ kind: 'slime_intern', level: 2 }, { kind: 'goblin_grunt', level: 2 }];
    const stage = expeditionCombat.fight(s0.traveler, foes, 'road-test', [], 1).stage;
    const s: RoadState = { ...s0, seq: 3, phase: { t: 'battle', day: 1, kind: 'battle', foes, seed: 'road-test' } };
    const { onDone } = draw(s, { skirmish: stage });
    expect(host.querySelectorAll('.sb-foe')).toHaveLength(2);
    expect(host.querySelectorAll('.sb-foe .v5-mon')).toHaveLength(2);
    await new Promise(r => setTimeout(r, 700));
    expect(onDone).toHaveBeenCalledWith('skirmish');
  });
  it('today: a flag over the traveler names the day and the stop; none while walking, at a fork or in a fight', () => {
    const s = stubState({ day: 7 });
    draw(s);
    expect(q('[data-today]')!.dataset.today).toBe(s.at);
    expect(q('[data-today]')!.textContent).toBe('Day 7 Trailhead');
    draw(toFork());
    expect(q('[data-today]')).toBeNull();
  });
  it('crossing into a new region names it once and lights its band (the region-change beat)', () => {
    const road = stubRoad(), post = road.stops.find(x => x.kind === 'boss' && x.region === 0)!;
    const s = stubState({ road, at: post.id, day: 10, seq: 5 });
    draw(s);
    expect(q('[data-region-beat]')).toBeNull();
    draw({ ...s, at: post.next[0]!, day: 11, seq: 6 });
    expect(q('[data-region-beat]')!.dataset.regionBeat).toBe('1');
    expect(q('[data-region-beat]')!.textContent).toBe('Region 2 of 3 Foundry');
    expect(q('[data-band="1"]')!.classList.contains('is-entered')).toBe(true);
  });
  it('an elite or a boss is not played on the road (S5’s stage)', () => {
    const s0 = stubState();
    draw({ ...s0, seq: 2, phase: { t: 'battle', day: 10, kind: 'boss', foes: [{ kind: 'ogre_bouncer', level: 6, boss: true }], seed: 'x' } }, { skirmish: expeditionCombat.fight(s0.traveler, [{ kind: 'ogre_bouncer', level: 6, boss: true }], 'x', [], 1).stage });
    expect(q('[data-skirmish]')).toBeNull();
  });
});
