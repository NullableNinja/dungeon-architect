// H1 fh-h1-029 (M6; DA-020, DA-055, DA-056): the world engine: facts read from each mode's own save (never written),
// provisional unlocks, the places S7's map shows, and story threads in a journal that never forces or recommends.
import { describe, expect, it } from 'vitest';
import { PROFILE_KEY, SHIFT_KEY, newProfile } from '../../shift/engine/save';
import { newShift } from '../../shift/engine/shift';
import { GUILD_KEY, serializeGuild } from '../../guild/engine/save';
import { newGuild } from '../../guild/engine/guild';
import { ROSTER_KEY, serializeRoster } from '../../roster/engine/save';
import { newRoster } from '../../roster/engine/roster';
import { ENTERPRISE_KEY, serializeEnterprise } from '../../enterprise/engine/save';
import { newEnterprise } from '../../enterprise/engine/enterprise';
import { THREADS, UNLOCKS } from './content';
import { journal, markSeen, newWorld, placesOf, readFacts, readWorld, serializeWorld, unlocksOf, WORLD_KEY } from './world';

type Store = Map<string, string>;
const kv = (m: Store) => ({ getItem: (k: string) => m.get(k) ?? null });
const CREW = [{ id: 'm1', kind: 'goblin_grunt', level: 1, maxHp: 100 }];

describe('facts from each mode\'s own save', () => {
  it('an empty device reads as a fresh world; broken saves read as absent; reading never writes', () => {
    const m: Store = new Map([[GUILD_KEY, '{broken'], [ROSTER_KEY, 'null']]);
    const before = [...m.entries()];
    const f = readFacts(kv(m));
    expect(f).toMatchObject({ defense: { clears: 0, threat: 0, inProgress: null }, guild: { away: null, endlessBest: 0, sorties: 0 }, roster: { heroLevel: 1 } });
    expect([...m.entries()]).toEqual(before);
  });
  it('reads a shift in progress, Defense clears, the Guild, the roster and Enterprise', () => {
    const m: Store = new Map();
    m.set(SHIFT_KEY, JSON.stringify({ ...newShift({ boardId: 'hollows', crew: CREW, seed: 'w' }), lap: 2 }));
    m.set(PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 2, threat: 1 }));
    const g = newGuild(0);
    m.set(GUILD_KEY, serializeGuild({ ...g, records: { ...g.records, endlessBest: 14 }, sorties: 3 }));
    const r = newRoster('w');
    m.set(ROSTER_KEY, serializeRoster({ ...r, heroes: r.heroes.map((h, i) => ({ ...h, level: i === 0 ? 6 : 2 })) }));
    m.set(ENTERPRISE_KEY, serializeEnterprise(newEnterprise(0)));
    const f = readFacts(kv(m));
    expect(f.defense).toMatchObject({ clears: 2, threat: 1, inProgress: { lap: 3, laps: 5 } });
    expect(f.guild).toMatchObject({ endlessBest: 14, sorties: 3, away: null });
    expect(f.roster.heroLevel).toBe(6);
    expect(f.enterprise).toMatchObject({ open: 1, restarts: 0 });
  });
});

describe('unlocks (provisional)', () => {
  it('the gate, the road and the forge are open from the start; the Guild after a Defense clear; the district after a level-5 hero', () => {
    const fresh = unlocksOf(readFacts(kv(new Map())));
    expect(fresh.gate.open && fresh.road.open && fresh.forge.open).toBe(true);
    expect(fresh.guild).toMatchObject({ open: false });
    expect(fresh.guild.why).toMatch(/clear/i);
    expect(fresh.district).toMatchObject({ open: false });
    const m: Store = new Map([[PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 1 })]]);
    const r = newRoster('u');
    m.set(ROSTER_KEY, serializeRoster({ ...r, heroes: r.heroes.map(h => ({ ...h, level: 5 })) }));
    const later = unlocksOf(readFacts(kv(m)));
    expect(later.guild.open && later.district.open).toBe(true);
    expect(Object.keys(UNLOCKS).sort()).toEqual(['district', 'forge', 'gate', 'guild', 'road']);
  });
  it('L-18: the district opens when any unit (a monster too) reaches level 5, or at the Guild\'s first grotto clear', () => {
    const r = newRoster('l18');
    const mon: Store = new Map([[ROSTER_KEY, serializeRoster({ ...r, monsters: r.monsters.map((x, i) => ({ ...x, level: i === 0 ? 5 : 1 })) })]]);
    expect(readFacts(kv(mon)).roster.unitLevel).toBe(5);
    expect(unlocksOf(readFacts(kv(mon))).district.open).toBe(true);
    const g = newGuild(0), grotto: Store = new Map([[GUILD_KEY, serializeGuild({ ...g, records: { ...g.records, firstClears: ['mushroom_grotto:clear'] } })]]);
    expect(readFacts(kv(grotto)).guild.grottoCleared).toBe(true);
    expect(unlocksOf(readFacts(kv(grotto))).district.open).toBe(true);
    const fresh = unlocksOf(readFacts(kv(new Map())));
    expect(fresh.district).toEqual({ open: false, why: 'Opens when any unit reaches level 5 or the Guild first clears the grotto.' });
    const low: Store = new Map([[ROSTER_KEY, serializeRoster({ ...r, monsters: r.monsters.map(x => ({ ...x, level: 4 })) })], [GUILD_KEY, serializeGuild(g)]]);
    expect(unlocksOf(readFacts(kv(low))).district.open).toBe(false);
  });
  it('a place with a save of its own is open even if its rule isn\'t met (never lock a player out of their progress)', () => {
    const m: Store = new Map([[GUILD_KEY, serializeGuild(newGuild(0))]]);
    expect(unlocksOf(readFacts(kv(m))).guild.open).toBe(true);
  });
});

describe('the places (S7\'s map)', () => {
  it('one state per place in map order; busy and lines from the facts; locked places say why; nothing ranked', () => {
    const m: Store = new Map([[SHIFT_KEY, JSON.stringify({ ...newShift({ boardId: 'hollows', crew: CREW, seed: 'p' }), lap: 2 })]]);
    const f = readFacts(kv(m)), p = placesOf(f, unlocksOf(f));
    expect(p.map(x => x.id)).toEqual(['guild', 'district', 'forge', 'road', 'gate']);
    expect(p.find(x => x.id === 'gate')).toMatchObject({ busy: true, line: 'Shift in progress · lap 3 of 5' });
    expect(p.find(x => x.id === 'guild')!.locked).toMatch(/clear/i);
    expect(p.every(x => !('recommended' in x) && !('rank' in x))).toBe(true);
  });
});

describe('story threads (DA-056)', () => {
  it('beats open as their conditions hold; the journal lists them, new until seen; seeing is remembered once', () => {
    let w = newWorld();
    const fresh = journal(readFacts(kv(new Map())), w);
    expect(fresh.length).toBeGreaterThan(0); // the opening beat
    expect(fresh.every(e => e.new)).toBe(true);
    w = markSeen(w, fresh[0]!.beat);
    expect(markSeen(w, fresh[0]!.beat)).toBe(w);
    expect(journal(readFacts(kv(new Map())), w)[0]!.new).toBe(false);
    const m: Store = new Map([[PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 1 })]]);
    expect(journal(readFacts(kv(m)), w).length).toBeGreaterThan(fresh.length);
  });
  it('the text is role-only placeholder copy (no canon names); every beat names a place or none; no beat gates a mode', () => {
    for (const t of THREADS) for (const b of t.beats) {
      expect(b.text.startsWith('[Placeholder]')).toBe(true);
      expect(b.gates).toBeUndefined();
    }
    expect(JSON.stringify(THREADS)).not.toMatch(/recommend/i);
  });
  it('the world save round-trips and reads broken text as a fresh world', () => {
    const w = markSeen(newWorld(), THREADS[0]!.beats[0]!.id);
    expect(readWorld(serializeWorld(w)).state).toEqual(w);
    expect(readWorld('{').failure).toBe('corrupt');
    expect(WORLD_KEY).toBe('da:world:1');
  });
});

describe('S7\'s contracts (fh-h1-030)', () => {
  it('threadsOf: S7\'s StoryThread (facts oldest first, fresh since last read, closed when every beat is open); markJournalRead', async () => {
    const { threadsOf, markJournalRead } = await import('./world');
    const f0 = readFacts(kv(new Map()));
    let w = newWorld();
    const t0 = threadsOf(f0, w);
    expect(t0.map(t => t.id)).toEqual(['opening']); // only threads with something to say
    expect(t0[0]).toMatchObject({ id: 'opening', fresh: true, closed: false, place: 'gate' });
    expect(t0[0]!.facts).toEqual([THREADS[0]!.beats[0]!.text]);
    w = markJournalRead(w, f0);
    expect(threadsOf(f0, w)[0]!.fresh).toBe(false);
    expect(markJournalRead(w, f0)).toBe(w);
    const m: Store = new Map([[PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 1 })]]);
    const f1 = readFacts(kv(m));
    const t1 = threadsOf(f1, w);
    expect(t1.find(t => t.id === 'opening')).toMatchObject({ fresh: true });
    expect(t1.find(t => t.id === 'opening')!.facts).toHaveLength(2);
  });
  it('the Guild line says when the party is back from the planned route (expectedBack), never the fights\' outcome', async () => {
    const { projectReturn, dispatch, setParty, expectedBack } = await import('../../guild/engine/guild');
    const { GUILD } = await import('../../guild/engine/content');
    const win = { fight: (party: { id: string; hp: number; energy: number }[]) => ({ won: true, party: party.map(p => ({ id: p.id, hp: p.hp, energy: p.energy })), log: [] }) };
    const lose = { fight: (party: { id: string; hp: number; energy: number }[]) => ({ won: false, party: party.map(p => ({ id: p.id, hp: 0, energy: p.energy })), log: [] }) };
    const g = dispatch(setParty(newGuild(0), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'once', 0);
    expect(expectedBack(g)).toBe(GUILD.floorMs * 10);
    expect(expectedBack(newGuild(0))).toBeNull();
    expect(projectReturn(g, win)).toBe(GUILD.floorMs * 10);
    expect(projectReturn(newGuild(0), win)).toBeNull();
    const m: Store = new Map([[GUILD_KEY, serializeGuild(g)]]);
    const line = (now?: number, port = win) => placesOf(readFacts(kv(m), { ...(now !== undefined ? { now } : {}), guildPort: port })).find(p => p.id === 'guild')!;
    expect(line(GUILD.floorMs * 3).line).toBe('Party away · back in 7 min');
    // A wipe on floor 1 doesn't leak: until the party is actually home, the line is the planned return.
    expect(line(GUILD.floorMs / 2, lose).line).toBe('Party away · back in 10 min');
    // Once the projected (actual) return has passed: home, never a stale "back in 1 min" (Q3: at 20 min and at 2 h).
    expect(line(GUILD.floorMs * 3, lose)).toMatchObject({ line: 'Party home', busy: false, flag: 'Party back' });
    expect(line(GUILD.floorMs * 10 + 20 * 60_000).line).toBe('Party home');
    expect(line(2 * 3600_000).line).toBe('Party home');
    expect(placesOf(readFacts(kv(m))).find(p => p.id === 'guild')!.line).toBe('Party away · floor 1'); // no time: the plain fact
    // A repeat or the endless descent has no planned return: the floor, until it is home.
    const rep = dispatch(setParty(newGuild(0), ['r0', 'r1', 'r2', 'r3']), { kind: 'regional', id: 'mushroom_grotto' }, 'push', 0);
    const mr: Store = new Map([[GUILD_KEY, serializeGuild(rep)]]);
    expect(placesOf(readFacts(kv(mr), { now: GUILD.floorMs * 3, guildPort: win })).find(p => p.id === 'guild')!.line).toBe('Party away · floor 1');
  });
});

// H1 fh-h1-039 (S7's asks, the lead's M8 rulings): places visited (the map's "New" until a first visit), kept in the
// world save; and the Gate's line after a lost first shift.
describe('visited places and the Gate line', () => {
  it('markVisited records a place once; it round-trips; unknown places are dropped on read; old saves read with none', async () => {
    const { markVisited } = await import('./world');
    const w = markVisited(markVisited(newWorld(), 'guild'), 'guild');
    expect(w.visited).toEqual(['guild']);
    expect(markVisited(w, 'guild')).toBe(w);
    expect(readWorld(serializeWorld(w)).state).toEqual(w);
    expect(readWorld(JSON.stringify({ ...w, visited: ['guild', 'moon'] })).state!.visited).toEqual(['guild']);
    expect(readWorld(JSON.stringify({ v: 1, seen: [] })).state!.visited).toBeUndefined();
    expect(readWorld(JSON.stringify({ v: 1, seen: [], visited: 'guild' })).failure).toBe('shape');
  });
  it('after a lost first shift the Gate says a clear opens the Guild Hall; after a clear, or mid-shift, it doesn\'t', () => {
    const lost: Store = new Map([[PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 0, gold: 12 })]]);
    expect(placesOf(readFacts(kv(lost))).find(p => p.id === 'gate')!.line).toBe('Not cleared yet · a clear opens the Guild Hall');
    const won: Store = new Map([[PROFILE_KEY, JSON.stringify({ ...newProfile(), clears: 1 })]]);
    expect(placesOf(readFacts(kv(won))).find(p => p.id === 'gate')!.line).not.toMatch(/Not cleared/);
    expect(placesOf(readFacts(kv(new Map()))).find(p => p.id === 'gate')!.line).not.toMatch(/Not cleared/);
  });
});


// H1 fh-h1-041 (the lead: presence in da:world:1; S7 migrates from da:world:presence:1): when the game went away and
// whether that return has been welcomed, with S7's rule (an hour or more away, once per return).
describe('presence (the Welcome-back card)', () => {
  it('marks leaving and welcoming; a welcome is due after an hour away, once per return; it round-trips', async () => {
    const { markLeft, markWelcomed, welcomeDue, WELCOME_AFTER_MS } = await import('./world');
    const H = 3600_000;
    expect(WELCOME_AFTER_MS).toBe(H);
    expect(welcomeDue(newWorld(), 5 * H)).toBeNull(); // first run: never left
    const left = markLeft(newWorld(), 10 * H);
    expect(welcomeDue(left, 10 * H + 30 * 60_000)).toBeNull();
    expect(welcomeDue(left, 12 * H)).toBe(2 * H);
    const welcomed = markWelcomed(left);
    expect(welcomeDue(welcomed, 13 * H)).toBeNull();
    expect(welcomeDue(markLeft(welcomed, 20 * H), 22 * H)).toBe(2 * H);
    expect(markWelcomed(newWorld())).toEqual(newWorld()); // nothing to welcome
    expect(readWorld(serializeWorld(welcomed)).state).toEqual(welcomed);
    expect(readWorld(JSON.stringify({ v: 1, seen: [], presence: { left: 'x' } })).failure).toBe('shape');
  });
});

// H1 fh-h1-042 (the lead): a place whose save is from a newer build reads "Saved by a newer version · update to keep
// playing" (a fact, not a push); the place stays open, so the mode opens read-only there.
describe('a save from a newer build', () => {
  it('its place says so and stays open; the others read as usual', async () => {
    const { GUILD_KEY: G } = await import('../../guild/engine/save');
    const m: Store = new Map([[G, JSON.stringify({ ...JSON.parse(serializeGuild(newGuild(0))), v: 2 })]]);
    const f = readFacts(kv(m));
    expect(f.newer).toEqual(['guild']);
    const places = placesOf(f);
    expect(places.find(p => p.id === 'guild')).toMatchObject({ line: 'Saved by a newer version · update to keep playing', busy: false });
    expect(places.find(p => p.id === 'guild')!.locked).toBeUndefined();
    expect(places.find(p => p.id === 'gate')!.line).not.toMatch(/newer/);
    expect(readFacts(kv(new Map())).newer ?? []).toEqual([]);
  });
});
