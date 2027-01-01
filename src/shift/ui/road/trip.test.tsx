// @vitest-environment jsdom
// M2 road on today's trip engine (S2, for K1's shell): one stop a day. The destination's road has a stop for every
// day after the trailhead, with the boss posts on its boss days and each fixed day's kind. A roll walks one stop and
// reports onDone('walk'). The shell's section hooks stay, with no live region inside.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DESTINATIONS } from '../../../expedition/engine/content';
import { newTrip, resolve, roll } from '../../../expedition/engine/trip';
import { setMotionChoice } from '../../../v04/ui/system/feel';
import { TripRoad } from './TripRoad';
import { roadStateOf, stopId, tripRoad } from './trip';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const trip = () => newTrip({ destination: 'road', traveler: { id: 't1', classId: 'knight', level: 3 }, job: 'vanguard', seed: 'road-scene' });
let host: HTMLDivElement, root: Root;
beforeEach(() => { setMotionChoice('reduced'); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); setMotionChoice(null); });

describe('the trip road', () => {
  const d = DESTINATIONS.road!, road = tripRoad('road', d.days);
  it('a stop for every day after the trailhead, in three regions, the boss posts on the boss days', () => {
    expect(road.stops).toHaveLength(d.days + 1);
    expect(road.stops.filter(s => s.kind === 'boss').map(s => s.day)).toEqual(d.bossDays);
    expect(road.stops[d.eliteDays[0]!]!.kind).toBe('elite');
    expect(road.stops[d.giftDays[0]!]!.kind).toBe('shrine');
    expect(road.stops[d.eventDays[0]!]!.kind).toBe('event');
    expect(new Set(road.stops.map(s => s.region))).toEqual(new Set([0, 1, 2]));
    expect(road.stops[11]!.region).toBe(1); expect(road.stops[21]!.region).toBe(2);
    expect(road.regions.every(r => r.name === undefined)).toBe(true); // names only from engine data
  });
  it('a roll walks one stop, and a rolled day shows its kind once rolled', () => {
    const s = roll(trip(), 4); // day 1 is a fixed battle; a rolled day is found below
    const r = roadStateOf(s);
    expect(r.at).toBe(stopId(1)); expect(r.rolls).toBe(1);
    expect(r.phase).toMatchObject({ t: 'travel', path: [stopId(1)] });
    // K1 (H1's M2 engine): day 3 became a fork day (forkDays 3, 14, 19, 27); day 11 is a plain rolled day. A 4 walks
    // the day's road to its fourth tile, a camp (rolledKind(4)).
    const day11 = roadStateOf(roll({ ...trip(), day: 10 }, 4));
    expect(day11.road.stops[11]!.kind).toBe('camp');
  });
  it('<TripRoad>: the shell’s hooks, no live region inside, and onDone("walk") after the step', async () => {
    const s0 = trip(), onDone = vi.fn();
    reactAct(() => root.render(<TripRoad state={s0} onDone={onDone} />));
    const sec = host.querySelector<HTMLElement>('[data-road]')!;
    expect(sec.dataset.day).toBe('0');
    expect(sec.getAttribute('aria-label')).toBe('Day 0 of 30, guardian on day 10');
    expect(host.querySelector('[role="status"], [aria-live]')).toBeNull();
    const s1 = roll(s0, 4);
    reactAct(() => root.render(<TripRoad state={s1} onDone={onDone} />));
    await new Promise(r => setTimeout(r, 5));
    expect(onDone).toHaveBeenCalledWith('walk'); expect(onDone).toHaveBeenCalledTimes(1);
    expect(host.querySelector<HTMLElement>('[data-here]')!.dataset.here).toBe(stopId(1));
    expect(host.querySelector('[data-day-marker]')!.textContent).toContain('Day 1 of 30');
  });
});
