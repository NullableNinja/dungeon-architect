// H1 fh-h1-041 (the lead's ruling): a save from a newer build of the game is never overwritten. For all eight engine
// keys: the checked readers say 'version', the guarded store refuses every write and removal to that key (the raw save
// stays as it was), and `newerSaves` names the keys so the mode can open read-only with the update message.
import { describe, expect, it } from 'vitest';
import { NEWER_SAVE_MESSAGE, SAVE_VERSIONS, guardedKV, isNewerSave, newerSaves } from './guard';
import { PROFILE_KEY, SHIFT_KEY, newProfile, readProfileChecked, serialize as serializeShift } from '../shift/engine/save';
import { newShift } from '../shift/engine/shift';
import { starterCrew } from '../shift/sim/report';
import { EXPEDITION_PROFILE_KEY, TRIP_KEY, newExpeditionProfile, readExpeditionProfileChecked, serializeTrip } from '../expedition/engine/save';
import { newTrip } from '../expedition/engine/trip';
import { travelerMaxHp } from '../expedition/combat';
import { GUILD_KEY, serializeGuild } from '../guild/engine/save';
import { newGuild } from '../guild/engine/guild';
import { ENTERPRISE_KEY, serializeEnterprise } from '../enterprise/engine/save';
import { newEnterprise } from '../enterprise/engine/enterprise';
import { ROSTER_KEY, serializeRoster } from '../roster/engine/save';
import { newRoster } from '../roster/engine/roster';
import { saveRoster } from '../roster/shell';
import { WORLD_KEY, newWorld, serializeWorld } from '../world/engine/world';

const mem = (init: Record<string, string> = {}) => { const m = new Map(Object.entries(init)); return { m, kv: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } } }; };
/** What this build writes to each key (a fresh state). */
const WRITES: Record<string, () => string> = {
  [SHIFT_KEY]: () => serializeShift(newShift({ boardId: 'hollows', crew: starterCrew(1), seed: 'g' })),
  [PROFILE_KEY]: () => JSON.stringify(newProfile()),
  [TRIP_KEY]: () => serializeTrip(newTrip({ destination: 'road', traveler: { id: 'h1', classId: 'knight', level: 1 }, job: 'vanguard', seed: 'g', maxHpOf: travelerMaxHp })),
  [EXPEDITION_PROFILE_KEY]: () => JSON.stringify(newExpeditionProfile()),
  [GUILD_KEY]: () => serializeGuild(newGuild(0)),
  [ENTERPRISE_KEY]: () => serializeEnterprise(newEnterprise(0)),
  [ROSTER_KEY]: () => serializeRoster(newRoster('g')),
  [WORLD_KEY]: () => serializeWorld(newWorld()),
};
const newer = (key: string) => JSON.stringify({ ...JSON.parse(WRITES[key]!()), v: SAVE_VERSIONS[key]! + 1, fromTheFuture: true });

describe('a newer build\'s save is never overwritten', () => {
  it('the eight keys and their versions (the world key matches the world\'s own)', () => {
    expect(Object.keys(SAVE_VERSIONS)).toContain(WORLD_KEY);
    expect(Object.keys(SAVE_VERSIONS).sort()).toEqual(Object.keys(WRITES).sort());
    for (const [k, v] of Object.entries(SAVE_VERSIONS)) expect(JSON.parse(WRITES[k]!()).v, k).toBe(v);
  });
  for (const key of Object.keys(WRITES)) it(`${key}: recognised, listed, and never written over or removed`, () => {
    const raw = newer(key), { m, kv } = mem({ [key]: raw }), g = guardedKV(kv);
    expect(isNewerSave(key, raw)).toBe(true);
    expect(isNewerSave(key, WRITES[key]!())).toBe(false);
    expect(newerSaves(kv)).toEqual([key]);
    g.setItem(key, WRITES[key]!());
    g.removeItem(key);
    expect(m.get(key)).toBe(raw);
    // Other keys still write.
    const other = Object.keys(WRITES).find(k => k !== key)!;
    g.setItem(other, WRITES[other]!());
    expect(m.get(other)).toBe(WRITES[other]!());
  });
  it('the game\'s own save path through the guarded store leaves it alone (the roster shell)', () => {
    const raw = newer(ROSTER_KEY), { m, kv } = mem({ [ROSTER_KEY]: raw });
    saveRoster(guardedKV(kv), newRoster('x'));
    expect(m.get(ROSTER_KEY)).toBe(raw);
  });
  it('a readable save, an empty key or junk writes normally (only a newer version is protected)', () => {
    for (const before of [undefined, WRITES[GUILD_KEY]!(), '{', 'null', JSON.stringify({ v: 'x' })]) {
      const { m, kv } = mem(before === undefined ? {} : { [GUILD_KEY]: before });
      guardedKV(kv).setItem(GUILD_KEY, 'written');
      expect(m.get(GUILD_KEY)).toBe('written');
    }
  });
  it('the profile readers say "version" for a newer build, not a fresh profile', () => {
    expect(readProfileChecked(newer(PROFILE_KEY))).toEqual({ state: null, failure: 'version' });
    expect(readExpeditionProfileChecked(newer(EXPEDITION_PROFILE_KEY))).toEqual({ state: null, failure: 'version' });
    expect(readProfileChecked(WRITES[PROFILE_KEY]!())).toEqual({ state: newProfile() });
    expect(readProfileChecked(null)).toEqual({ state: null, failure: 'empty' });
    expect(readExpeditionProfileChecked('{').failure).toBe('corrupt');
  });
  it('the message the mode shows', () => {
    expect(NEWER_SAVE_MESSAGE).toBe('This save is from a newer version of the game. Update to keep playing.');
  });
});
