// H1 fh-h1-019 (M4; DA-041, 042, 044, 046, 064): one four-person party, dispatch with a snapshot, regional and endless
// routes, repeat / retreat / push, two-wipe stop, time and offline reconciled once. Combat through a stub port here.
import { describe, expect, it } from 'vitest';
import { ENDLESS, GUILD, ROUTES } from './content';
import { dispatch, endlessStarts, newGuild, recall, settle, setParty } from './guild';
import { readGuild, serializeGuild } from './save';
import type { GuildCombatPort, GuildState } from './types';

const T0 = 10_000_000;
const floor = GUILD.floorMs;
/** Stub: the party wins unless the floor is at or past `wallAt`; a win costs each member 5 HP. */
const upTo = (wallAt: number): GuildCombatPort => ({
  fight: (party, _foes, seed) => {
    const f = Number(/:f(\d+):/.exec(seed)![1]);
    return f >= wallAt ? { won: false, party: party.map(p => ({ id: p.id, hp: 0, energy: 0 })), log: ['wiped'], note: `Fell on floor ${f}.` }
      : { won: true, party: party.map(p => ({ id: p.id, hp: Math.max(1, p.hp - 5), energy: Math.min(100, p.energy + 20) })), log: ['won'] };
  },
});
const guild = (): GuildState => setParty(newGuild(T0), ['r0', 'r1', 'r2', 'r3']);
/** L-04: the endless descent opens after the first grotto clear. */
const opened = (g: GuildState): GuildState => ({ ...g, records: { ...g.records, firstClears: ['mushroom_grotto:clear'] } });

describe('the party and dispatch', () => {
  it('a new Guild has four recruits and no sortie; a party is exactly four distinct recruits from the roster', () => {
    const g = newGuild(T0);
    expect(g.roster).toHaveLength(4);
    expect(g.sortie).toBeNull();
    expect(setParty(g, ['r0', 'r1', 'r2'])).toBe(g);
    expect(setParty(g, ['r0', 'r0', 'r1', 'r2'])).toBe(g);
    expect(setParty(g, ['r0', 'r1', 'r2', 'nope'])).toBe(g);
    expect(guild().party).toEqual(['r0', 'r1', 'r2', 'r3']);
  });
  it('dispatch snapshots the four (class, level, max HP, plan); a later roster change leaves the sortie alone', () => {
    const g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
    expect(g.sortie!.snapshot.map(m => m.id)).toEqual(['r0', 'r1', 'r2', 'r3']);
    const changed = { ...g, roster: g.roster.map(r => ({ ...r, level: 50 })) };
    const after = settle(changed, T0 + floor, upTo(99)).state;
    expect(after.sortie!.snapshot).toEqual(g.sortie!.snapshot);
    expect(dispatch(g, { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0)).toBe(g); // one party: already out
  });
});

describe('floors and time', () => {
  it('one floor per GUILD.floorMs of game time; HP carries between floors; the same result stepped or at once (online = offline)', () => {
    const g = dispatch(opened(guild()), { kind: 'endless', start: 1 }, 'push', T0);
    const once = settle(g, T0 + floor * 5, upTo(99)).state;
    const stepped = [1, 2, 3, 4, 5].reduce((x, k) => settle(x, T0 + floor * k, upTo(99)).state, g);
    expect(once).toEqual({ ...stepped, seq: once.seq });
    expect(once.sortie!.floor).toBe(6);
    expect(once.sortie!.hp.every((h, i) => h === once.sortie!.snapshot[i]!.maxHp - 25)).toBe(true);
  });
  it('away time is capped, settled once; a rewind pays nothing; reopening at the same instant adds nothing', () => {
    const g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'until_target', T0, { material: 'thread', count: 10_000 }); // a target: no hour limit (L-07)
    const far = T0 + GUILD.awayCapHours * 3600 * 1000 * 2;
    const r = settle(g, far, upTo(10_000));
    expect(r.capped).toBe(true);
    expect(r.floors).toBe(Math.floor((GUILD.awayCapHours * 3600 * 1000) / floor));
    expect(settle(r.state, far, upTo(10_000)).state).toBe(r.state);
    expect(settle(r.state, far - 1000, upTo(10_000)).state).toBe(r.state);
  });
});

describe('the endless dungeon (DA-042)', () => {
  it('the design\'s example: a wipe on 47 after clearing 46 keeps 46 as the record and 41 as the start; first clears once', () => {
    let g = dispatch(opened(guild()), { kind: 'endless', start: 1 }, 'push', T0);
    g = settle(g, T0 + floor * 60, upTo(47)).state;
    expect(g.sortie).toBeNull(); // push until defeat: the wipe ended it and the party is home
    expect(g.records.endlessBest).toBe(46);
    expect(g.records.endlessCheckpoint).toBe(41);
    expect(endlessStarts(g)).toEqual([1, 11, 21, 31, 41]);
    expect(g.records.firstClears.filter(id => id.startsWith('endless:'))).toEqual(['endless:10', 'endless:20', 'endless:30', 'endless:40']);
    expect(g.lastReport!.stop).toBe('wipe');
    const gold = g.gold;
    expect(gold).toBeGreaterThan(0); // earned rewards are kept after a wipe
    let h = dispatch(g, { kind: 'endless', start: 41 }, 'push', g.lastSettled);
    h = settle(h, h.lastSettled + floor * 20, upTo(47)).state;
    expect(h.records.endlessBest).toBe(46);
    expect(h.records.firstClears.filter(id => id.startsWith('endless:'))).toHaveLength(4); // no second first-clear prize
    expect(dispatch(g, { kind: 'endless', start: 42 }, 'push', g.lastSettled)).toBe(g); // only reached checkpoints
  });
  it('a boss every ten floors; deeper floors are harder', () => {
    expect(ENDLESS.foes(10).some(f => f.boss)).toBe(true);
    expect(ENDLESS.foes(9).some(f => f.boss)).toBe(false);
    expect(Math.max(...ENDLESS.foes(30).map(f => f.level))).toBeGreaterThan(Math.max(...ENDLESS.foes(3).map(f => f.level)));
  });
});

describe('regional routes and policies', () => {
  const route = ROUTES.mushroom_grotto!;
  it('a ten-floor route ends at its boss with the guaranteed completion material; repeat until the target, then return', () => {
    let g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'until_target', T0, { material: route.material, count: 3 });
    g = settle(g, T0 + floor * 100, upTo(99)).state;
    expect(g.sortie).toBeNull();
    expect(g.materials[route.material]).toBe(3);
    expect(g.lastReport!.stop).toBe('target');
    expect(g.lastReport!.floorsCleared).toBe(30);
  });
  it('repeat recovers and redeploys after a wipe, but stops after two wipes on the same floor, naming it', () => {
    let g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'until_target', T0, { material: route.material, count: 5 });
    g = settle(g, T0 + floor * 100, upTo(7)).state;
    expect(g.sortie).toBeNull();
    expect(g.lastReport).toMatchObject({ stop: 'two_wipes', floor: 7 });
    expect(g.lastReport!.text).toMatch(/floor 7/);
    expect(g.lastReport!.note).toBe('Fell on floor 7.');
  });
  it('retreat comes home after a knockout; push stops at the first wipe; recall comes home with what was earned', () => {
    const ko: GuildCombatPort = { fight: (party, _f, seed) => ({ won: true, party: party.map((p, i) => ({ id: p.id, hp: i === 0 && /:f3:/.test(seed) ? 0 : p.hp, energy: p.energy })), log: [] }) };
    let g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'retreat_on_knockout', T0);
    g = settle(g, T0 + floor * 10, ko).state;
    expect(g.lastReport).toMatchObject({ stop: 'knockout', floor: 3 });
    let p = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
    p = settle(p, T0 + floor * 10, upTo(4)).state;
    expect(p.lastReport).toMatchObject({ stop: 'wipe', floor: 4 });
    let r = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
    r = settle(r, T0 + floor * 2, upTo(99)).state;
    const home = recall(r, T0 + floor * 2 + 10, upTo(99));
    expect(home.sortie).toBeNull();
    expect(home.lastReport!.stop).toBe('recalled');
    expect(home.gold).toBe(r.sortie!.loot.gold);
  });
  it('once stops at the route\'s end; push repeats the route until a wipe; the report says how long and who levelled up', () => {
    let o = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0);
    o = settle(o, T0 + floor * 30, upTo(99)).state;
    expect(o.lastReport).toMatchObject({ stop: 'done', floor: 10, floorsCleared: 10, awayMs: floor * 10, xp: GUILD.xpPerFloor * 10 }); // home when the last floor ends, not when the app looks
    expect(o.lastReport!.levelUps.length).toBe(4);
    let p = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
    const wallOnSecondRun: GuildCombatPort = { fight: (party, _f, seed) => (/:r1$/.test(seed) && /:f4:/.test(seed)
      ? { won: false, party: party.map(m => ({ id: m.id, hp: 0, energy: 0 })), log: [] } : { won: true, party: party.map(m => ({ id: m.id, hp: m.hp, energy: m.energy })), log: [] }) };
    p = settle(p, T0 + floor * 40, wallOnSecondRun).state;
    expect(p.lastReport).toMatchObject({ stop: 'wipe', floor: 4, floorsCleared: 13 });
    expect(p.materials[route.material]).toBe(1);
  });
  it('the lead\'s L-03, L-04 and L-07: endless opens after a grotto clear; an untargeted sortie is home within the hour', () => {
    const closed = guild();
    expect(dispatch(closed, { kind: 'endless', start: 1 }, 'once', T0)).toBe(closed);
    let o = dispatch(closed, { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0);
    o = settle(o, T0 + floor * 20, upTo(99)).state;
    expect(dispatch(o, { kind: 'endless', start: 1 }, 'once', o.lastSettled).sortie).not.toBeNull();
    let p = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'push', T0);
    p = settle(p, T0 + floor * 500, upTo(999)).state;
    const clears = Math.min(GUILD.repeatClears, Math.floor(GUILD.maxSortieMin * 60_000 / floor / 10));
    expect(p.lastReport).toMatchObject({ stop: 'done', floorsCleared: clears * 10 });
    expect(p.lastReport!.awayMs).toBeLessThanOrEqual(GUILD.maxSortieMin * 60_000 + floor);
    let e = dispatch(opened(guild()), { kind: 'endless', start: 1 }, 'once', T0);
    e = settle(e, T0 + floor * 500, upTo(999)).state;
    expect(e.lastReport).toMatchObject({ stop: 'done', floorsCleared: GUILD.maxSortieMin * 60_000 / floor });
  });
  it('XP is applied once to the roster when the party comes home', () => {
    let g = dispatch(guild(), { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0);
    g = settle(g, T0 + floor * 4, upTo(4)).state;
    expect(g.roster.slice(0, 4).every(r => r.xp === GUILD.xpPerFloor * 3)).toBe(true);
    expect(settle(g, g.lastSettled + floor * 10, upTo(4)).state.roster).toEqual(g.roster);
  });
});

describe('saves', () => {
  it('round-trips mid-sortie and after; a broken save reads as null with a reason, never throwing', () => {
    const g = settle(dispatch(opened(guild()), { kind: 'endless', start: 1 }, 'push', T0), T0 + floor * 3, upTo(99)).state;
    expect(readGuild(serializeGuild(g)).state).toEqual(g);
    expect(readGuild('').failure).toBe('empty');
    expect(readGuild('{').failure).toBe('corrupt');
    expect(readGuild(JSON.stringify({ ...g, v: 9 })).failure).toBe('version');
    expect(readGuild(JSON.stringify({ ...g, party: ['r0'] })).failure).toBe('shape');
    expect(readGuild(JSON.stringify({ ...g, sortie: { ...g.sortie, floor: -1 } })).failure).toBe('shape');
    for (let k = 0; k < 150; k++) expect(() => readGuild(serializeGuild(g).slice(0, k * 11))).not.toThrow();
  });
});

describe('a plan with an unknown preset (QA 2 Jan: the screen saved the label "Balanced")', () => {
  it('reads back repaired, by label or to balanced, so a saved bad plan can never blank the Guild', () => {
    const g = guild();
    const bad = { ...g, roster: g.roster.map((a, i) => (i === 0 ? { ...a, plan: { preset: 'Aggressive' } } : i === 1 ? { ...a, plan: { preset: 'nonsense' } } : a)) };
    const back = readGuild(JSON.stringify(bad)).state!;
    expect(back).not.toBeNull();
    expect(back.roster[0]!.plan.preset).toBe('aggressive');
    expect(back.roster[1]!.plan.preset).toBe('balanced');
    expect(back.roster.slice(2)).toEqual(g.roster.slice(2));
  });
});
