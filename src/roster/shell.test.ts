// H1 fh-h1-027 (M5, for K1's shell): the roster's shell API: one action type, one apply with reasons, one view, the save.
import { describe, expect, it } from 'vitest';
import { GEAR_DEFS, RARITY, TRAINING } from './engine/content';
import { bankGear } from './engine/blacksmith';
import { newRoster } from './engine/roster';
import { ROSTER_KEY } from './engine/save';
import { applyRoster, loadRoster, rosterView, saveRoster, type KV } from './shell';

const memKV = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };

describe('the roster shell API', () => {
  it('the view: wallet, units with next-level XP, gear by slot and stats, training prices, the board, the Blacksmith', () => {
    const r = { ...newRoster('s'), gold: 500, materials: { thread: 3 } };
    const v = rosterView(r);
    expect(v.gold).toBe(500);
    expect(v.heroes.map(h => h.id)).toEqual(['h1', 'h2', 'h3', 'h4']);
    expect(v.heroes[0]).toMatchObject({ level: 1, xp: 0, xpToNext: 10, job: 'vanguard', rarity: 'common' });
    expect(v.heroes[0]!.gear.map(g => g.slot).sort()).toEqual(['armor', 'trinket', 'weapon']);
    expect(v.heroes[0]!.stats.flat.atk).toBeGreaterThan(0);
    expect(v.heroes[0]!.jobs.map(j => j.id)).toEqual(['vanguard', 'duelist', 'stormcaller', 'warden']);
    expect(v.monsters[0]!.evolutions.length).toBeGreaterThan(0);
    expect(v.monsters[0]!.evolutions.every(e => e.ready === false)).toBe(true);
    expect(v.training.hero).toMatchObject({ rank: 1, price: TRAINING.price(0), affordable: true, counts: { atk: 0, def: 0, hp: 0 } });
    expect(v.board).toHaveLength(4);
    expect(v.board.every(c => c.price === RARITY[c.rarity]!.fee)).toBe(true);
    expect(v.blacksmith.recipes).toEqual([{ id: 'thread_cloak', gear: 'thread_cloak', affordable: true }]);
  });
  it('every action goes through one apply; a refusal says why and changes nothing', () => {
    let r = { ...newRoster('s'), gold: 100 };
    const t = applyRoster(r, { t: 'train', faction: 'hero', track: 'atk' });
    expect(t.ok).toBe(true);
    r = t.state;
    const poor = applyRoster({ ...r, gold: 0 }, { t: 'train', faction: 'hero', track: 'def' });
    expect(poor).toMatchObject({ ok: false, reason: 'Not enough Gold.' });
    const id = Object.keys(GEAR_DEFS).find(k => GEAR_DEFS[k]!.faction === 'hero')!;
    r = bankGear({ ...r, gold: 1e5 }, [{ id, day: 10, from: 'x', trip: 't' }]);
    const uid = r.gear.at(-1)!.uid;
    const eq = applyRoster(r, { t: 'equip', uid, owner: 'h1' });
    expect(eq.ok).toBe(true);
    expect(applyRoster(eq.state, { t: 'equip', uid, owner: 'm1' })).toMatchObject({ ok: false, reason: 'That gear doesn\'t fit.' });
    expect(applyRoster(eq.state, { t: 'levelGear', uid }).ok).toBe(true);
    expect(applyRoster(eq.state, { t: 'job', id: 'h1', job: 'warden' }).state.heroes[0]!.job).toBe('warden');
    expect(applyRoster(eq.state, { t: 'evolve', id: 'm1', form: 'goblin_brute' })).toMatchObject({ ok: false, reason: 'Not ready to evolve.' });
    expect(applyRoster(eq.state, { t: 'inherit', id: 'h1', from: 'duelist' })).toMatchObject({ ok: false, reason: 'Master that job further first.' });
    expect(applyRoster(eq.state, { t: 'hire', slot: 9 })).toMatchObject({ ok: false });
    const free = rosterView(eq.state).board.findIndex(c => c.price === 0);
    if (free >= 0) expect(applyRoster(eq.state, { t: 'hire', slot: free }).ok).toBe(true);
    expect(applyRoster(eq.state, { t: 'refresh' }).ok).toBe(true);
  });
  it('load and save on its own key; a broken save loads a new roster and says why', () => {
    const kv = memKV();
    expect(loadRoster(kv, 'seed')).toMatchObject({ failure: 'empty' });
    const r = { ...newRoster('seed'), gold: 42 };
    saveRoster(kv, r);
    expect([...kv.map.keys()]).toEqual([ROSTER_KEY]);
    expect(loadRoster(kv, 'seed').state).toEqual(r);
    kv.setItem(ROSTER_KEY, '{oops');
    const bad = loadRoster(kv, 'seed');
    expect(bad.failure).toBe('corrupt');
    expect(bad.state).toEqual(newRoster('seed'));
  });
});

describe('the modes bank into the roster, and prep reads from it', () => {
  it('settleAll banks whichever reports are finished, each once; the preps read the roster', async () => {
    const { settleAll, prepFromRoster } = await import('./shell');
    const { newTrip } = await import('../expedition/engine/trip');
    const { newGuild } = await import('../guild/engine/guild');
    let r = newRoster('all');
    const prep = prepFromRoster(r);
    expect(prep.defenseCrew.map(c => c.id)).toEqual(['m1', 'm2', 'm3']);
    expect(prep.traveler('h3')).toMatchObject({ traveler: { id: 'h3', classId: 'mage' }, job: 'stormcaller' });
    expect(prep.guildRoster.map(a => a.id)).toEqual(['h1', 'h2', 'h3', 'h4']);
    let trip = newTrip({ destination: 'road', traveler: prep.traveler('h3')!.traveler, job: 'stormcaller', seed: 'a' });
    trip = { ...trip, day: 5, phase: { t: 'report', result: 'leave' }, earned: { gold: 40, xp: 3, finds: [], gear: [] } };
    const guild = { ...newGuild(0), roster: prep.guildRoster, party: ['h1', 'h2', 'h3', 'h4'], sorties: 1,
      lastReport: { route: { kind: 'regional' as const, id: 'mushroom_grotto' }, stop: 'done' as const, floor: 10, floorsCleared: 10, deepest: 10, loot: { gold: 60, materials: {} }, text: '', awayMs: 1, xp: 20, levelUps: [] } };
    r = settleAll(r, { trip, guild });
    expect(r.gold).toBe(100);
    expect(settleAll(r, { trip, guild })).toBe(r); // once each
    const unfinished = { ...trip, tripId: 'other', phase: { t: 'ready' as const } };
    expect(settleAll(r, { trip: unfinished })).toBe(r); // nothing to bank mid-run
  });
});

describe('S5\'s RosterActions over applyRoster', () => {
  it('each action returns whether it happened and sets the new state only then', async () => {
    const { rosterActions } = await import('./shell');
    let r = { ...newRoster('act'), gold: 1e5 };
    const a = rosterActions(() => r, n => { r = n; });
    const uid = r.gear.find(g => g.owner === 'h1' && g.id === 'starter_blade')!.uid;
    expect(a.upgrade(uid)).toBe(true); expect(r.gear.find(g => g.uid === uid)!.level).toBe(2);
    expect(a.train('hero', 'atk')).toBe(true);
    expect(a.evolve('m1', 'goblin_brute')).toBe(false);
    expect(a.switchForm('m1', null)).toBe(false);
    const before = r;
    expect(a.equip(uid, 'nobody')).toBe(false); expect(r).toBe(before);
    expect(a.merge(uid, uid)).toBe(false);
  });
});
