// K1, M2 Expedition shell: the status line's sentence for each step of a trip (names, never ids).
import { describe, expect, it } from 'vitest';
import type { TripState } from '../../../expedition/engine/types';
import { tripAnnouncement } from './a11y';
import { startTrip } from './store';
import { RECRUITS } from './travelers';

const s0 = startTrip(RECRUITS[2]!, 'stormcaller', 0, 'a11y');
const at = (phase: TripState['phase'], patch: Partial<TripState> = {}): TripState => ({ ...s0, ...patch, phase });

describe('the trip status line', () => {
  it('says each step in words', () => {
    expect(tripAnnouncement(s0)).toBe('Day 1 of 30. Roll when ready.');
    expect(tripAnnouncement(at({ t: 'travel', day: 2, roll: 4, kind: 'gift' }, { day: 2 }))).toBe('Day 2: rolled 4. Shrine.');
    expect(tripAnnouncement(at({ t: 'offer', day: 2, offer: { kind: 'gift', options: ['arc_jump', 'frost'] } }))).toBe('Shrine: choose a gift: Arc Jump and Ice Shard.');
    expect(tripAnnouncement(at({ t: 'offer', day: 8, offer: { kind: 'event', id: 'lunch', options: ['feast', 'share'] } }))).toBe('A traveller shares their lunch: Eat well and Trade stories.');
    expect(tripAnnouncement(at({ t: 'battle', day: 10, kind: 'boss', foes: [{ kind: 'ogre_bouncer', level: 6, boss: true }], seed: 'x' }))).toMatch(/^Guardian: Ogre/);
    expect(tripAnnouncement(at({ t: 'fork', day: 3, roll: 5, at: 'r0', stepsLeft: 1, landings: ['a1', 'b1'], pathA: [[], ['a1'], ['b1']], kinds: ['treasure', 'camp'] }, { day: 3 }))).toBe('Day 3: rolled 5, the road forks. Choose road A, Treasure, or B, Camp.');
    expect(tripAnnouncement(at({ t: 'report', result: 'clear' }, { day: 30, earned: { gold: 500, xp: 20, finds: [], gear: [{ id: 'g', from: 'road:boss0', trip: 't', day: 30 }] } }))).toBe('Trip cleared on day 30. 500 Gold and 20 mastery XP banked, and 1 gear for the Blacksmith.');
    expect(tripAnnouncement(at({ t: 'report', result: 'leave' }, { day: 6, earned: { gold: 44, xp: 2, finds: [], gear: [] } }))).toBe('Home early on day 6. 44 Gold and 2 mastery XP banked.');
  });
  it('after a day, says what happened and the HP', () => {
    const s = at({ t: 'ready' }, { day: 3, log: ['Treasure · +20 Gold'] });
    expect(tripAnnouncement(s, 'travel')).toBe(`Treasure, +20 Gold. ${s.traveler.hp} of ${s.traveler.maxHp} HP.`);
  });
});
