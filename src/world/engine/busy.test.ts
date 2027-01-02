// H1 fh-h1-039 (docs/103 L-18, the lead): one place per hero. A hero on an Expedition trip can't go with a Guild
// party, and a hero on a Guild sortie can't set out on a trip; `busyOf` says who is where (S2's PartyFormation shape).
import { describe, expect, it } from 'vitest';
import { busyOf, guildDispatchBlock, tripStartBlock } from './busy';
import { dispatch, newGuild, setParty } from '../../guild/engine/guild';
import { GUILD } from '../../guild/engine/content';
import { GUILD_KEY, serializeGuild } from '../../guild/engine/save';
import type { GuildCombatPort } from '../../guild/engine/types';
import { newTrip } from '../../expedition/engine/trip';
import { TRIP_KEY, serializeTrip } from '../../expedition/engine/save';
import { travelerMaxHp } from '../../expedition/combat';

const kv = (m: Map<string, string>) => ({ getItem: (k: string) => m.get(k) ?? null });
const T0 = 1_000_000;
const win: GuildCombatPort = { fight: party => ({ won: true, party: party.map(p => ({ id: p.id, hp: p.hp, energy: p.energy })), log: [] }) };
const lose: GuildCombatPort = { fight: party => ({ won: false, party: party.map(p => ({ id: p.id, hp: 0, energy: p.energy })), log: [] }) };
const sortie = () => dispatch(setParty(newGuild(T0, 'busy'), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0);
const trip = (id = 'h2') => newTrip({ destination: 'road', traveler: { id, classId: 'rogue', level: 2 }, job: 'duelist', seed: 'busy', maxHpOf: travelerMaxHp });

describe('busyOf', () => {
  it('nobody is busy with no saves, a Guild at home or a finished trip', () => {
    expect(busyOf(kv(new Map()), T0)).toEqual({});
    expect(busyOf(kv(new Map([[GUILD_KEY, serializeGuild(newGuild(T0))]])), T0)).toEqual({});
    const done = { ...trip(), phase: { t: 'report' as const, result: 'win' as const } };
    expect(busyOf(kv(new Map([[TRIP_KEY, JSON.stringify(done)]])), T0)).toEqual({});
  });
  it('a sortie\'s four are on the Guild sortie, with the planned return; a trip\'s traveler is on the Expedition', () => {
    const m = new Map([[GUILD_KEY, serializeGuild(sortie())], [TRIP_KEY, serializeTrip(trip('h9'))]]);
    const b = busyOf(kv(m), T0 + 3 * GUILD.floorMs, { guildPort: win });
    for (const id of ['r0', 'r1', 'r2', 'r3']) expect(b[id]).toEqual({ where: 'guild', what: 'On a Guild sortie', backAt: T0 + 10 * GUILD.floorMs, backInMin: 7 });
    expect(b.h9).toEqual({ where: 'expedition', what: 'On an Expedition' });
  });
  it('a party whose projected return has passed is home, not busy (the Guild banks it when it next settles)', () => {
    const m = new Map([[GUILD_KEY, serializeGuild(sortie())]]);
    expect(busyOf(kv(m), T0 + 2 * GUILD.floorMs, { guildPort: lose })).toEqual({});
  });
  it('broken saves make nobody busy, never a throw', () => {
    expect(busyOf(kv(new Map([[GUILD_KEY, '{'], [TRIP_KEY, 'nope']])), T0)).toEqual({});
  });
});

describe('the refusals', () => {
  it('a Guild party with a member on an Expedition is refused, with the reason', () => {
    const g = setParty(newGuild(T0, 'busy'), ['r0', 'r1', 'r2', 'r3']);
    const busy = busyOf(kv(new Map([[TRIP_KEY, serializeTrip(trip('r1'))]])), T0);
    expect(guildDispatchBlock(g, busy)).toBe('A party member is on an Expedition. Choose someone else or wait for the trip to end.');
    expect(guildDispatchBlock(g, {})).toBeNull();
    // The engine refuses it too.
    expect(dispatch(g, { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0, undefined, { busy: id => !!busy[id] })).toBe(g);
    expect(dispatch(g, { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0, undefined, { busy: () => false }).sortie).not.toBeNull();
  });
  it('a trip for a hero on a Guild sortie is refused, with the reason and the return', () => {
    const busy = busyOf(kv(new Map([[GUILD_KEY, serializeGuild(sortie())]])), T0 + GUILD.floorMs, { guildPort: win });
    expect(tripStartBlock(busy, 'r2')).toBe('On a Guild sortie · back in 9 min.');
    expect(tripStartBlock(busy, 'h9')).toBeNull();
  });
});
