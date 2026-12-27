/** Regression tests for the mechanics audit fixes (docs/27_MECHANICS_AUDIT.md). Each test failed before its fix. */
import { describe, expect, it } from 'vitest';
import { quietVeterans } from '../src/v04/engine/intro/progress';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { claimIncome, dungeonOf, hireManager, pendingIncome } from '../src/v04/engine/dungeon';
import { addXp, grantItem, itemValue } from '../src/v04/engine/actions';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { monsterStats } from '../src/v04/engine/stats';
import { CONTENT } from '../src/v04/engine/content';
import { MAX_RANK } from '../src/v04/engine/data';

const H = 3_600_000;
const reload = (c: CompanyState) => decodeSave(encodeSave(c));
function playOut(c: CompanyState, guard = 600): CompanyState {
  for (let i = 0; i < guard && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}
/** A crew that wins dungeon 1 every time. */
const overpowered = (c: CompanyState): CompanyState => ({
  ...c, rank: 10, attributes: { might: 100, grit: 100, hustle: 100, luck: 100, sorcery: 100 }, monsters: c.monsters.map(m => ({ ...m, level: 200 })),
});
const COMMON = CONTENT.gear[0]!.id;
const managed = (seed: string): CompanyState => {
  const c = newCompany(seed, 0);
  return hireManager({ ...c, gold: 400, dungeons: [{ ...c.dungeons[0]!, cleared: true, raidsWon: 5 }] }, 1, 0);
};

describe('A-02: raid loot respects the 200-item inventory cap', () => {
  it('a won raid at the cap auto-sells old junk instead of growing the inventory', () => {
    let c = overpowered(newCompany('cap'));
    for (let i = 0; i < 200; i++) c = grantItem(c, COMMON, 'common', 1);
    expect(c.inventory).toHaveLength(200);
    const before = c.gold;
    const after = playOut(startRaid(c, 1));
    expect(after.lastOutcome?.won).toBe(true);
    expect(after.lastOutcome!.items.length).toBeGreaterThan(0);
    expect(after.inventory.length).toBeLessThanOrEqual(200);
    // The junk sold for gold on top of the raid's own payout.
    expect(after.gold).toBeGreaterThan(before + after.lastOutcome!.gold);
  });
});

describe('A-03: the inventory cap sells the least valuable junk first', () => {
  it('keeps a levelled uncommon and sells a level-1 common instead', () => {
    let c = newCompany('junk');
    c = grantItem(c, COMMON, 'uncommon', 50); // oldest, but worth a lot more
    const precious = c.inventory[0]!.uid;
    for (let i = 0; i < 199; i++) c = grantItem(c, COMMON, 'common', 1);
    const gold = c.gold;
    c = grantItem(c, COMMON, 'rare', 1);
    expect(c.inventory).toHaveLength(200);
    expect(c.inventory.some(i => i.uid === precious)).toBe(true);
    expect(c.gold - gold).toBe(itemValue({ uid: 'x', defId: COMMON, rarity: 'common', level: 1 }));
  });
});

describe('A-04: frequent Collect keeps fractional supervisor income', () => {
  it('32 collects 15 minutes apart pay the same souls, gold and XP as one collect after 8 hours', () => {
    // v1.0 readiness #1 (docs/44 §6): an 8 h stretch pays full rate only while the player is around (lastActive); away,
    // it tapers. The A-04 rule (fractions carry, so often = rarely) holds for a player who is playing.
    const c: CompanyState = { ...managed('dust'), lastActive: 8 * H };
    const once = claimIncome(c, 1, 8 * H, addXp);
    let often = c;
    for (let t = 1; t <= 32; t++) often = claimIncome(often, 1, (t * H) / 4, addXp);
    expect(once.souls).toBe(24);
    expect(often.souls).toBe(once.souls);
    expect(often.gold).toBe(once.gold);
    expect(often.monsters.map(m => [m.level, m.xp])).toEqual(once.monsters.map(m => [m.level, m.xp]));
  });
  it('the carried fraction shows in the pending income and survives a reload', () => {
    let c = managed('dust2');
    c = claimIncome(c, 1, H / 4, addXp); // 0.75 souls carried
    expect(c.souls).toBe(0);
    c = reload(c);
    expect(pendingIncome(c, dungeonOf(c, 1), H / 4 + H / 12).souls).toBe(1);
  });
});

describe('A-01: damaged saves load into a playable company', () => {
  const base = () => JSON.parse(encodeSave(startRaid(newCompany('dmg'), 1))) as { company: Record<string, unknown> & CompanyState };
  it('a null monster level or attribute is repaired, never NaN stats', () => {
    const save = base();
    (save.company.monsters[0] as unknown as Record<string, unknown>).level = null;
    (save.company.attributes as unknown as Record<string, unknown>).might = 'x';
    const c = decodeSave(JSON.stringify(save));
    expect(c.monsters[0]!.level).toBe(1);
    expect(c.attributes.might).toBe(0);
    for (const v of Object.values(monsterStats(c, c.monsters[0]!))) expect(Number.isFinite(v)).toBe(true);
  });
  it('an impossible rank or attribute is clamped so compounding stats stay finite', () => {
    const save = base();
    save.company.rank = 999999;
    save.company.attributes.grit = 1e308;
    const c = decodeSave(JSON.stringify(save));
    expect(c.rank).toBe(MAX_RANK);
    for (const v of Object.values(monsterStats(c, c.monsters[0]!))) expect(Number.isFinite(v)).toBe(true);
  });
  it('nextUid behind the uids in use, or duplicate item uids, are fixed so new loot never collides', () => {
    let start = newCompany('uid');
    start = grantItem(grantItem(start, COMMON, 'common', 1), COMMON, 'rare', 1);
    const save = JSON.parse(encodeSave(start)) as { company: CompanyState };
    save.company.nextUid = 1;
    save.company.inventory[1]!.uid = save.company.inventory[0]!.uid;
    const c = decodeSave(JSON.stringify(save));
    expect(new Set(c.inventory.map(i => i.uid)).size).toBe(c.inventory.length);
    const next = grantItem(c, COMMON, 'common', 1);
    expect(new Set(next.inventory.map(i => i.uid)).size).toBe(next.inventory.length);
  });
  it('a saved fight without its post resumes from the roll instead of crashing', () => {
    let c = overpowered(startRaid(newCompany('ctx'), 1));
    for (let i = 0; i < 60 && c.raid && c.raid.stage !== 'battle'; i++) c = c.raid.stage === 'roll' ? rollDie(c) : playOut(c, 1);
    expect(c.raid?.stage).toBe('battle');
    const save = JSON.parse(encodeSave(c)) as { company: CompanyState };
    save.company.raid!.context = null;
    const loaded = decodeSave(JSON.stringify(save));
    expect(loaded.raid?.stage).toBe('roll');
    expect(() => playOut(loaded)).not.toThrow();
  });
  it('a broken floor plan setting or dungeon number is repaired', () => {
    const save = base();
    (save.company.dungeons[0] as unknown as Record<string, unknown>).chords = 1.5;
    const c = decodeSave(JSON.stringify(save));
    expect(Number.isInteger(c.dungeons[0]!.chords ?? 0)).toBe(true);
    expect(() => playOut(c)).not.toThrow();
    const far = base();
    far.company.raid = null;
    (far.company.dungeons[0] as unknown as Record<string, unknown>).n = 1e308;
    const d = decodeSave(JSON.stringify(far));
    expect(d.dungeons.map(x => x.n)).toEqual([1]);
  });
  it('an impossible affix value is recomputed from its stat, rarity and level', () => {
    const save = JSON.parse(encodeSave(grantItem(newCompany('affix'), COMMON, 'rare', 3, { stat: 'atk', value: 6.6 }))) as { company: CompanyState };
    save.company.inventory[0]!.affix!.value = 1e308;
    const c = decodeSave(JSON.stringify(save));
    expect(c.inventory[0]!.affix!.value).toBeLessThan(100);
  });
  it('well-formed saves are untouched (round trip identical)', () => {
    let c = overpowered(newCompany('same'));
    c = playOut(startRaid(c, 1));
    // v0.36.1 (intro live): decodeSave quiets the orientation for an established company once (quietVeterans); compare like for like.
    expect(reload(c)).toEqual(quietVeterans(c));
  });
});

describe('A-17: the outcome only reports staff training that someone received', () => {
  it('leaving before any fight reports 0 XP', async () => {
    const { abandonRaid } = await import('../src/v04/engine/raid');
    const c = abandonRaid(startRaid(newCompany('noxp'), 1));
    expect(c.monsters.every(m => m.xp === 0)).toBe(true);
    expect(c.lastOutcome!.xp).toBe(0);
  });
  it('a raid with fights still reports the XP each fighter got', () => {
    const c = playOut(startRaid(overpowered(newCompany('xp')), 1));
    expect(c.lastOutcome!.xp).toBeGreaterThan(0);
  });
});

describe('A-19: promoting an employee frees the donors\' posts in parked divisions too', () => {
  it('a donor posted in the parked Headquarters track leaves no ghost post behind', async () => {
    const { station } = await import('../src/v04/engine/dungeon');
    const { DIVISION_IDS, switchDivision } = await import('../src/v04/engine/divisions');
    const { promoteMonster } = await import('../src/v04/engine/roster');
    let c = newCompany('ghost');
    const keep = c.monsters[0]!;
    const twins = [1, 2].map(i => ({ ...keep, uid: `m:${100 + i}`, name: `Twin ${i}`, gear: {} }));
    c = { ...c, gold: 1e9, buyouts: 1, monsters: [...c.monsters, ...twins], nextUid: 200 };
    c = station(c, 1, { kind: 'boss', gate: 'mini' }, ['m:101']);
    c = switchDivision(c, DIVISION_IDS.find(id => id !== 'hq')!, 0);
    c = promoteMonster(c, keep.uid, ['m:101', 'm:102']);
    const parked = Object.values(c.divisions ?? {}).flatMap(list => list ?? []);
    const posted = parked.flatMap(d => [...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]);
    expect(posted).not.toContain('m:101');
    // v0.36.1 (intro live): decodeSave quiets the orientation for an established company once (quietVeterans); compare like for like.
    expect(reload(c)).toEqual(quietVeterans(c));
  });
});

// ---------- seams the audit checked and found sound (kept as guards) ----------
describe('audit guards: seams that hold', () => {
  it('replaying a cleared dungeon never pays first-clear gems again or opens another dungeon', () => {
    let c = overpowered(newCompany('replay'));
    for (let i = 0; i < 12 && !dungeonOf(c, 1).cleared; i++) c = playOut(startRaid(c, 1));
    expect(dungeonOf(c, 1).cleared).toBe(true);
    const gems = c.gems, dungeons = c.dungeons.length;
    for (let i = 0; i < 3; i++) c = playOut(startRaid(c, 1));
    expect(c.lastOutcome?.cleared).toBe(false);
    expect(c.gems).toBe(gems);
    expect(c.dungeons).toHaveLength(dungeons);
  });
  it('theft on a loss from an empty vault only takes its share of what the raid itself paid, never below zero', async () => {
    let c = startRaid(newCompany('broke'), 1);
    c = { ...c, gold: 0, dungeons: c.dungeons.map(d => ({ ...d, bosses: { mini: [], mid: [], final: [] } })) };
    c = playOut(c);
    expect(c.lastOutcome?.won).toBe(false);
    const stolen = c.lastOutcome!.stolenGold;
    // The vault held only this raid's ticket booth and consolation gold; the thieves take 15% of it (halved when a
    // minion room guards the vault: v0.9 Remodel's Security Detail synergy works on every board).
    const { theftMultOf } = await import('../src/v04/engine/franchise');
    expect(stolen).toBe(Math.floor(Math.floor((c.gold + stolen) * 0.15) * theftMultOf(dungeonOf(c, 1))));
    expect(c.gold).toBeGreaterThanOrEqual(0);
  });
  it('reloading at every raid stage pays out exactly once (same company as playing straight through)', () => {
    const start = overpowered(startRaid(newCompany('reload-every'), 1));
    const straight = playOut(start);
    let c = start;
    for (let i = 0; i < 600 && c.raid; i++) c = reload(playOut(c, 1));
    // v0.36.1 (intro live): decodeSave quiets the orientation for an established company once (quietVeterans); compare like for like.
    expect(encodeSave(c)).toBe(encodeSave(quietVeterans(straight)));
  });
  it('a knocked-out monster stays knocked out when moved to another post mid-raid', async () => {
    const { station } = await import('../src/v04/engine/dungeon');
    let c = startRaid(newCompany('ko'), 1);
    const uid = c.monsters[0]!.uid;
    c = { ...c, raid: { ...c.raid!, monsterHp: { [uid]: 0 } } };
    const room = Number(Object.keys(dungeonOf(c, 1).rooms)[0]);
    c = station(c, 1, { kind: 'room', tile: room }, [uid]);
    expect(c.raid!.monsterHp[uid]).toBe(0);
  });
});
