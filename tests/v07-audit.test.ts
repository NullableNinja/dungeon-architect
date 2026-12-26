import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { equip, grantItem, mergeItems } from '../src/v04/engine/actions';
import { CONTENT } from '../src/v04/engine/content';
import { RARITY_COST, RARITY_MULT } from '../src/v04/engine/data';
import { effectiveLevel, itemStats } from '../src/v04/engine/forge';
import { monsterStats } from '../src/v04/engine/stats';
import { station } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  AUDIT, auditCrewStanding, auditEntryFee, auditLabel, auditorParty, auditorScale, cashOutAudit, closeAudit, defaultAuditCrew,
  fightAuditFloor, floorMastery, isSeniorFloor, resolveAuditFloor, seniorBones, startAudit,
} from '../src/v04/engine/audit';
import type { ItemInstance } from '../src/v04/engine/types';

const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id;
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 60 })), rank: 3, attributes: { might: 30, grit: 30, hustle: 30, luck: 30, sorcery: 30 } });
/** A strong crew, 10k bones and one low-level common weapon worn by the first monster (easy auditors). */
function setup(seed = 'audit', rarity: ItemInstance['rarity'] = 'common', level = 1): { c: CompanyState; item: string; crew: string[] } {
  let c = strong({ ...newCompany(seed), bones: 10_000 });
  c = grantItem(c, weapon, rarity, level);
  const item = c.inventory.at(-1)!.uid;
  c = equip(c, c.monsters[0]!.uid, item);
  return { c, item, crew: c.monsters.map(m => m.uid) };
}
const floor = (c: CompanyState) => resolveAuditFloor(fightAuditFloor(c));
const itemOf = (c: CompanyState, uid: string) => c.inventory.find(i => i.uid === uid)!;

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('Item Audits — mastery', () => {
  it('stats use the effective level, level + mastery (affix included)', () => {
    const base: ItemInstance = { uid: 'i:x', defId: weapon, rarity: 'rare', level: 10, affix: { stat: 'atk', value: 9 } };
    const mastered = { ...base, mastery: 15 };
    expect(effectiveLevel(mastered)).toBe(25);
    const plain25 = itemStats({ ...base, level: 25, affix: undefined });
    const out = itemStats(mastered);
    const profileOnly = itemStats({ ...mastered, affix: undefined });
    expect(profileOnly).toEqual(plain25);
    expect(out.atk! - (profileOnly.atk ?? 0)).toBeCloseTo(9 * (1 + 0.05 * 24) / (1 + 0.05 * 9), 6);
    expect(itemStats(base)).toEqual(itemStats({ ...base, mastery: 0 }));
  });
  it('mastery raises the wearer’s stats', () => {
    const { c, item } = setup();
    const before = monsterStats(c, c.monsters[0]!);
    const after = monsterStats({ ...c, inventory: c.inventory.map(i => (i.uid === item ? { ...i, mastery: 40 } : i)) }, c.monsters[0]!);
    expect(after.atk + after.mag + after.hp + after.def).toBeGreaterThan(before.atk + before.mag + before.hp + before.def);
  });
  it('merges keep the best mastery and the deepest audit of the three', () => {
    let c: CompanyState = { ...newCompany('merge'), rank: 3 };
    for (let i = 0; i < 3; i++) c = grantItem(c, weapon, 'common', 1);
    const [a, b, d] = c.inventory;
    c = { ...c, inventory: c.inventory.map(i => (i.uid === b!.uid ? { ...i, mastery: 7, auditDepth: 9 } : i.uid === d!.uid ? { ...i, mastery: 3, auditDepth: 12 } : i)) };
    c = mergeItems(c, a!.uid);
    expect(c.inventory).toHaveLength(1);
    expect(c.inventory[0]).toMatchObject({ uid: a!.uid, rarity: 'uncommon', mastery: 7, auditDepth: 12 });
  });
});

describe('Item Audits — rules and prices', () => {
  it('entry fee is round(20 × RARITY_COST × (1 + mastery / 10)) bones', () => {
    expect(auditEntryFee({ rarity: 'common' })).toBe(20);
    expect(auditEntryFee({ rarity: 'legendary', mastery: 5 })).toBe(Math.round(20 * RARITY_COST.legendary * 1.5));
  });
  it('auditors scale by rarityMult × (1 + 0.15 × floor) × effective level / 20; every 10th floor is a Senior Auditor', () => {
    const item = { rarity: 'epic' as const, level: 40, mastery: 10 };
    expect(auditorScale(item, 3)).toBeCloseTo(RARITY_MULT.epic * 1.45 * 50 / 20, 9);
    expect(auditorScale(item, 10)).toBeCloseTo(RARITY_MULT.epic * 2.5 * 50 / 20 * AUDIT.seniorMult, 9);
    expect([1, 9, 10, 20, 25].map(isSeniorFloor)).toEqual([false, false, true, true, false]);
    expect([1, 10].map(floorMastery)).toEqual([1, 3]);
    expect(seniorBones('rare', 20)).toBe(Math.round(100 * RARITY_COST.rare * 2));
    const party = auditorParty('seed', item, 10);
    expect(party[0]!.boss).toBe(true);
    expect(party[0]!.name).toMatch(/^Senior Auditor /);
    expect(party.slice(1).every(u => u.name.startsWith('Auditor '))).toBe(true);
    expect(auditorParty('seed', item, 3)).toEqual(auditorParty('seed', item, 3));
    // Deeper floors are tougher.
    expect(auditorParty('seed', item, 5)[0]!.stats.hp).toBeGreaterThan(auditorParty('seed', item, 4)[0]!.stats.hp);
  });
  it('the default crew is the wearer, then the strongest monsters in the break room', () => {
    let { c, item } = setup('crew');
    // Everyone starts at the Dungeon Heart; send two of them to the break room.
    c = station(c, 1, { kind: 'boss', gate: 'final' }, [c.monsters[0]!.uid]);
    const crew = defaultAuditCrew(c, item);
    expect(crew[0]).toBe(c.monsters[0]!.uid);
    expect(crew.slice(1).sort()).toEqual([c.monsters[1]!.uid, c.monsters[2]!.uid].sort());
  });
  it('start checks: bones, crew size, known monsters and item, no raid in progress, one audit at a time', () => {
    const { c, item, crew } = setup();
    expect(() => startAudit({ ...c, bones: 5 }, item, crew)).toThrow(/Not enough bones \(20 needed\)/);
    expect(() => startAudit(c, item, [])).toThrow(/at least one/);
    expect(() => startAudit(c, item, ['m:1', 'm:2', 'm:3', 'm:4', 'm:5'])).toThrow(/at most 4/);
    expect(() => startAudit(c, item, ['m:1', 'm:1'])).toThrow(/repeated/);
    expect(() => startAudit(c, 'i:nope', crew)).toThrow(/No such item/);
    expect(() => startAudit(startRaid(c, 1), item, crew)).toThrow(/while a raid is in progress/);
    const started = startAudit(c, item, crew);
    expect(started.bones).toBe(c.bones - 20);
    expect(started.audit).toMatchObject({ item, crew, floor: 1, stage: 'ready', result: null });
    expect(() => startAudit(started, item, crew)).toThrow(/already in progress/);
  });
});

describe('Item Audits — a run', () => {
  it('each floor cleared adds +1 mastery to the item at once, records the depth and heals the crew 30%', () => {
    const { c, item, crew } = setup();
    let x = fightAuditFloor(startAudit(c, item, crew));
    expect(x.audit!.stage).toBe('battle');
    expect(x.audit!.battle!.units.filter(u => u.side === 'enemy').length).toBeGreaterThan(0);
    const battle = x.audit!.battle!;
    x = resolveAuditFloor(x);
    expect(battle.winner).toBe('crew');
    expect(x.audit).toMatchObject({ floor: 2, stage: 'ready', gained: { mastery: 1, bones: 0, floors: 1 }, last: { floor: 1, won: true, mastery: 1, bones: 0 } });
    expect(itemOf(x, item)).toMatchObject({ mastery: 1, auditDepth: 1 });
    expect(auditLabel(itemOf(x, item))).toBe('Audited to floor 1');
    expect(auditLabel(itemOf(c, item))).toBeNull();
    for (const u of battle.units.filter(u => u.side === 'crew')) {
      const end = battle.finalHp[u.id]!;
      expect(x.audit!.hp[u.id]).toBe(end > 0 ? Math.min(u.maxHp, end + Math.round(u.maxHp * 0.3)) : 0);
    }
  });
  it('HP carries into the next floor, a downed monster sits the rest out, and survivors heal 30% after a win', () => {
    const { c, item, crew } = setup();
    let x = floor(startAudit(c, item, crew));
    // Wounded and downed crew from an earlier floor.
    x = { ...x, audit: { ...x.audit!, hp: { [crew[0]!]: 50, [crew[1]!]: 0 } } };
    x = fightAuditFloor(x);
    const battle = x.audit!.battle!;
    const crewUnits = battle.units.filter(u => u.side === 'crew');
    expect(crewUnits.map(u => u.id)).toEqual([crew[0], crew[2]]);
    expect(battle.events[0]!.hp[battle.units.findIndex(u => u.id === crew[0])]).toBe(50);
    x = resolveAuditFloor(x);
    const wounded = crewUnits[0]!;
    const end = battle.finalHp[wounded.id]!;
    expect(end).toBeGreaterThan(0);
    expect(end).toBeLessThan(wounded.maxHp * 0.7);
    expect(x.audit!.hp[wounded.id]).toBe(end + Math.round(wounded.maxHp * 0.3));
    expect(x.audit!.hp[crew[1]!]).toBe(0);
  });
  it('the 10th floor is a Senior Auditor: +3 mastery and bones', () => {
    const { c, item, crew } = setup();
    let x = startAudit(c, item, crew);
    for (let f = 1; f <= 10; f++) x = floor(x);
    expect(x.audit!.stage).toBe('ready');
    expect(x.audit!.floor).toBe(11);
    expect(itemOf(x, item)).toMatchObject({ mastery: 9 + 3, auditDepth: 10 });
    expect(x.audit!.last).toEqual({ floor: 10, won: true, mastery: 3, bones: seniorBones('common', 10) });
    expect(x.bones).toBe(c.bones - 20 + seniorBones('common', 10));
  });
  it('cash out any time between floors: gains are kept; closing clears the run', () => {
    const { c, item, crew } = setup();
    let x = floor(floor(startAudit(c, item, crew)));
    expect(() => cashOutAudit(fightAuditFloor(x))).toThrow(/Finish the fight/);
    x = cashOutAudit(x);
    expect(x.audit).toMatchObject({ stage: 'done', result: 'cashed', gained: { mastery: 2, floors: 2 } });
    expect(() => fightAuditFloor(x)).toThrow(/not waiting/);
    x = closeAudit(x);
    expect(x.audit).toBeNull();
    expect(itemOf(x, item).mastery).toBe(2);
    expect(() => closeAudit(startAudit(x, item, crew))).toThrow(/Cash out/);
  });
  it('the run ends when the crew falls, and earlier gains are kept', () => {
    // A weak lone intern auditing a level-100 absurd item: the auditors win.
    let c = { ...newCompany('fall'), bones: 10_000 };
    c = grantItem(c, weapon, 'absurd', 100);
    const item = c.inventory.at(-1)!.uid;
    c = { ...c, inventory: c.inventory.map(i => (i.uid === item ? { ...i, mastery: 4, auditDepth: 6 } : i)) };
    const x = floor(startAudit(c, item, [c.monsters[1]!.uid]));
    expect(x.audit).toMatchObject({ stage: 'done', result: 'fallen', last: { floor: 1, won: false } });
    expect(auditCrewStanding(x.audit!)).toEqual([]);
    expect(itemOf(x, item)).toMatchObject({ mastery: 4, auditDepth: 6 });
  });
  it('floors pause while a raid is in progress (cash out still works)', () => {
    const { c, item, crew } = setup();
    const x = startRaid(startAudit(c, item, crew), 1);
    expect(() => fightAuditFloor(x)).toThrow(/pause while a raid/);
    expect(cashOutAudit(x).audit!.stage).toBe('done');
    expect(x.raid).not.toBeNull();
  });
  it('is deterministic: the same company and choices give the same run', () => {
    const play = () => { const { c, item, crew } = setup('det'); let x = startAudit(c, item, crew); for (let f = 0; f < 4; f++) x = floor(x); return x; };
    expect(play()).toEqual(play());
  });
  it('a retry is a fresh set of auditors (the run seed counts audits)', () => {
    const { c, item, crew } = setup();
    const a = startAudit(c, item, crew);
    const b = startAudit(closeAudit(cashOutAudit(a)), item, crew);
    expect(b.audit!.seed).not.toBe(a.audit!.seed);
    expect(b.auditsRun).toBe(2);
  });
});

describe('Item Audits — save and load', () => {
  it('a run survives a save/load round trip mid-run (between floors and mid-battle) and resumes identically', () => {
    const { c, item, crew } = setup('reload');
    const between = floor(floor(startAudit(c, item, crew)));
    const reloaded = decodeSave(encodeSave(between));
    expect(reloaded.audit).toEqual(between.audit);
    expect(floor(reloaded).audit).toEqual(floor(between).audit);
    expect(itemOf(floor(reloaded), item).mastery).toBe(3);
    const mid = fightAuditFloor(between);
    const midReloaded = decodeSave(encodeSave(mid));
    expect(midReloaded.audit!.stage).toBe('battle');
    expect(midReloaded.audit!.battle).toEqual(mid.audit!.battle);
    expect(resolveAuditFloor(midReloaded).audit).toEqual(resolveAuditFloor(mid).audit);
  });
  it('repair drops a run whose item is gone, fixes a battle stage without a battle, and repairs item mastery', () => {
    const { c, item, crew } = setup('repair');
    const run = floor(startAudit(c, item, crew));
    const raw = JSON.parse(encodeSave(run));
    raw.company.audit.stage = 'battle';
    raw.company.audit.battle = null;
    raw.company.inventory = raw.company.inventory.map((i: ItemInstance) => (i.uid === item ? { ...i, mastery: 2.9, auditDepth: -4 } : i));
    const fixed = decodeSave(JSON.stringify(raw));
    expect(fixed.audit!.stage).toBe('ready');
    expect(itemOf(fixed, item).mastery).toBe(2);
    expect(itemOf(fixed, item).auditDepth).toBeUndefined();
    raw.company.inventory = raw.company.inventory.filter((i: ItemInstance) => i.uid !== item);
    raw.company.monsters = raw.company.monsters.map((m: { gear: object }) => ({ ...m, gear: {} }));
    expect(decodeSave(JSON.stringify(raw)).audit).toBeNull();
    delete raw.company.audit;
    expect(decodeSave(JSON.stringify(raw)).audit).toBeNull();
  });
  it('a run whose whole crew is down between floors repairs to a finished fall', () => {
    const { c, item, crew } = setup('down');
    const run = startAudit(c, item, crew);
    const raw = JSON.parse(encodeSave({ ...run, audit: { ...run.audit!, hp: Object.fromEntries(crew.map(uid => [uid, 0])) } }));
    expect(decodeSave(JSON.stringify(raw)).audit).toMatchObject({ stage: 'done', result: 'fallen' });
  });
});
