import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { simulateBattle, type BattleMods, type Combatant } from '../src/v04/engine/battle';
import { CLASSES, MONSTERS, monsterTier } from '../src/v04/engine/data';
import { RARITY_HIRE_MULT, RARITY_STAT_MULT, tavernTierOdds } from '../src/v04/engine/data07';
import { PLACEHOLDER, monsterText, validateContent } from '../src/v04/engine/content';
import { hireCost } from '../src/v04/engine/economy';
import { hire, refreshTavern, rollCandidates, tavernRarities } from '../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, stationedIn } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { monsterStats } from '../src/v04/engine/stats';
import { buildCrew, hoardPct } from '../src/v04/engine/shift';
import { startRaid } from '../src/v04/engine/raid';
import { monsterRarity, recruitRarity } from '../src/v04/engine/recruit';
import {
  LEGENDARY_IDS, contractGuaranteesNew, grantMythic, hireContract, hireCostFor, lockedByRaid, mythicContract, promoteDonors, promoteFee,
  promoteMonster, promotePreview, rollTavernType, tierPool,
} from '../src/v04/engine/roster';
import { bestCandidate, mergeDuplicates } from '../src/v04/engine/simulate';
import { COMMON_MONSTER_IDS, MONSTER_IDS, V07_MONSTER_IDS, type ClassId, type MonsterId, type MonsterInstance, type Stats } from '../src/v04/engine/types';

const MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
function unit(side: 'crew' | 'enemy', kind: MonsterId | ClassId, slot: number, overrides: Partial<Stats> = {}, extra: Partial<Combatant> = {}): Combatant {
  const spec = side === 'crew' ? MONSTERS[kind as MonsterId] : CLASSES[kind as ClassId];
  const stats = { ...spec.base, crit: 0, dodge: 0, ...overrides };
  return { id: `${side}:${slot}`, side, name: `${kind} ${slot}`, kind, slot, role: spec.role, attack: spec.attack, special: 'none', stats, hp: stats.hp, ...extra };
}
const fight = (crew: Combatant[], enemies: Combatant[], seed = 'v07') => simulateBattle({ crew, enemies, seed, mods: MODS });
const NEW_SPECIALS = ['charm', 'raise', 'regrow', 'gaze', 'howl', 'scream', 'cleanse', 'hoard', 'trapcraft', 'counter', 'drain', 'multi'];

describe('v0.7 roster data', () => {
  it('has 32 types: the common eight plus 8 uncommon, 8 rare, 4 epic and 4 legendary', () => {
    expect(MONSTER_IDS).toHaveLength(32);
    expect(Object.keys(MONSTERS).sort()).toEqual([...MONSTER_IDS].sort());
    const count = (t: string) => MONSTER_IDS.filter(id => monsterTier(id) === t).length;
    expect([count('common'), count('uncommon'), count('rare'), count('epic'), count('legendary')]).toEqual([8, 8, 8, 4, 4]);
    for (const id of COMMON_MONSTER_IDS) expect(monsterTier(id)).toBe('common');
  });
  it('uses every new special, gives each type a coherent role, and only tanks taunt', () => {
    const used = new Set(V07_MONSTER_IDS.map(id => MONSTERS[id].special));
    for (const special of NEW_SPECIALS) expect(used.has(special), special).toBe(true);
    for (const id of MONSTER_IDS) {
      const spec = MONSTERS[id];
      expect(['tank', 'bruiser', 'caster', 'support']).toContain(spec.role);
      if (spec.taunt) expect(spec.role, id).toBe('tank');
      if (spec.role === 'support') expect(spec.attack, id).toBe('magic');
    }
    const roles = (r: string) => V07_MONSTER_IDS.filter(id => MONSTERS[id].role === r).length;
    for (const r of ['tank', 'bruiser', 'caster', 'support']) expect(roles(r), r).toBeGreaterThanOrEqual(3);
  });
  it('unlocks tiers by rank: uncommon 2, rare 4, epic 6; legendary types never in the tavern pool', () => {
    for (const id of V07_MONSTER_IDS) {
      const t = monsterTier(id);
      if (t !== 'legendary') expect(MONSTERS[id].unlockRank).toBe(({ common: 1, uncommon: 2, rare: 4, epic: 6 } as Record<string, number>)[t]);
    }
    expect(tierPool('legendary', 12)).toEqual(LEGENDARY_IDS);
    for (let rank = 1; rank <= 12; rank++) {
      const rng = createRng('tiers', `r${rank}`);
      for (let i = 0; i < 200; i++) expect(monsterTier(rollTavernType(rank, rng))).not.toBe('legendary');
    }
  });
  it('has readable placeholder text for every new type, valid against the content contract', () => {
    expect(validateContent('monsters', PLACEHOLDER.monsters)).toEqual([]);
    for (const id of V07_MONSTER_IDS) {
      const text = monsterText(id);
      expect(text.name.length).toBeGreaterThan(3);
      expect(text.specialName.length).toBeGreaterThan(3);
      expect(text.description.length).toBeGreaterThan(20);
    }
    // A ChatGPT delivery with only the common eight still validates; unknown ids are rejected.
    expect(validateContent('monsters', PLACEHOLDER.monsters.slice(0, 8))).toEqual([]);
    expect(validateContent('monsters', [...PLACEHOLDER.monsters.slice(0, 8), { ...PLACEHOLDER.monsters[0]!, id: 'nope' }]).join()).toMatch(/unknown/);
  });
  it('multiplies stats by rarity (1.0 / 1.15 / 1.32 / 1.52 / 1.75 / 2.05) and leaves speed alone', () => {
    expect(Object.values(RARITY_STAT_MULT)).toEqual([1, 1.15, 1.32, 1.52, 1.75, 2.05]);
    const c = newCompany('mult');
    const m: MonsterInstance = { uid: 'x', type: 'goblin_grunt', level: 1, xp: 0, gear: {} };
    const base = monsterStats(c, m);
    const epic = monsterStats(c, { ...m, rarity: 'epic' });
    expect(epic.hp / base.hp).toBeCloseTo(1.52, 1);
    expect(epic.spd).toBe(base.spd);
  });
});

describe('v0.7 new specials in a controlled battle', () => {
  const target = (extra: Partial<Stats> = {}) => unit('enemy', 'knight', 0, { hp: 5000, atk: 20, def: 0, ...extra });
  it('charm: the charmed hero hits its own ally', () => {
    const crew = [unit('crew', 'succubus_sales_rep', 0, { hp: 9999, spd: 300 }, { special: 'charm' })];
    const r = fight(crew, [unit('enemy', 'knight', 0, { hp: 5000, spd: 50 }), unit('enemy', 'mage', 1, { hp: 5000, spd: 50 })]);
    const charmed = r.events.find(e => e.special === 'charmed' && e.kind === 'action')!;
    expect(charmed).toBeTruthy();
    expect(charmed.actor!.startsWith('enemy')).toBe(true);
    expect(charmed.target!.startsWith('enemy')).toBe(true);
    expect(r.events.some(e => e.kind === 'damage' && e.special === 'charmed' && e.target!.startsWith('enemy'))).toBe(true);
  });
  it('raise: revives a fallen coworker at 30%, once per fight', () => {
    const fragile = unit('crew', 'goblin_grunt', 0, { hp: 10 }, { hp: 0 });
    const lich = unit('crew', 'lich_accountant', 1, { hp: 99999, spd: 200 }, { special: 'raise' });
    const r = fight([fragile, lich], [target({ atk: 1 })]);
    const raises = r.events.filter(e => e.kind === 'heal' && e.special === 'raise');
    expect(raises).toHaveLength(1);
    expect(raises[0]!.amount).toBe(3);
  });
  it('regrow: heals 6% each action, double below half HP', () => {
    const hydra = unit('crew', 'hydra_board_member', 0, { hp: 1000, atk: 1 }, { special: 'regrow', hp: 400 });
    const r = fight([hydra], [target({ atk: 1, spd: 1 })]);
    const first = r.events.find(e => e.special === 'regrow')!;
    expect(first.amount).toBe(120); // 12% of 1000 while below half
  });
  it('gaze: freezes the hardest-hitting hero', () => {
    const crew = [unit('crew', 'beholder_auditor', 0, { hp: 99999, spd: 300 }, { special: 'gaze' })];
    const r = fight(crew, [unit('enemy', 'knight', 0, { hp: 5000, atk: 5, spd: 10 }), unit('enemy', 'barbarian', 1, { hp: 5000, atk: 90, spd: 10 })]);
    const freeze = r.events.find(e => e.kind === 'status' && e.special === 'freeze')!;
    expect(freeze.target).toBe('enemy:1');
  });
  it('howl: the whole crew hits 20% harder for two actions', () => {
    const base = fight([unit('crew', 'orc_union_rep', 0, { hp: 99999, atk: 100 })], [target()], 'h');
    const howled = fight([unit('crew', 'orc_union_rep', 0, { hp: 99999, atk: 100 }, { special: 'howl' })], [target()], 'h');
    const hits = (r: ReturnType<typeof fight>) => r.events.filter(e => e.kind === 'damage' && e.actor === 'crew:0').map(e => e.amount!);
    expect(howled.events.some(e => e.special === 'howl' && e.kind === 'status')).toBe(true);
    expect(hits(howled)[2]).toBe(Math.round(hits(base)[2]! * 1.2));
    expect(hits(howled)[3]).toBe(Math.round(hits(base)[3]! * 1.2));
    expect(hits(howled)[4]).toBe(hits(base)[4]);
  });
  it('scream: stuns heroes with a 40% chance each', () => {
    let stuns = 0, chances = 0;
    for (let i = 0; i < 30; i++) {
      const r = fight([unit('crew', 'banshee_receptionist', 0, { hp: 99999, spd: 300 }, { special: 'scream' })], [target({ hp: 99999, atk: 1 }), unit('enemy', 'mage', 1, { hp: 99999, atk: 1 })], `s${i}`);
      chances += 2 * r.events.filter(e => e.kind === 'action' && e.special === 'scream').length;
      stuns += r.events.filter(e => e.kind === 'status' && e.special === 'scream' && e.target).length;
    }
    expect(chances).toBeGreaterThan(100);
    expect(stuns / chances).toBeGreaterThan(0.3);
    expect(stuns / chances).toBeLessThan(0.5);
  });
  it('cleanse: clears an ally’s statuses and heals it', () => {
    const sick = unit('crew', 'goblin_grunt', 0, { hp: 1000, atk: 1 }, { hp: 500, statuses: ['poison', 'burn'] });
    const doc = unit('crew', 'plague_doctor', 1, { hp: 99999, spd: 300, mag: 50 }, { special: 'cleanse' });
    const r = fight([sick, doc], [target({ atk: 1, spd: 1 })]);
    const i = r.events.findIndex(e => e.kind === 'status' && e.special === 'cleanse');
    expect(i).toBeGreaterThan(0);
    expect(r.events[i + 1]).toMatchObject({ kind: 'heal', target: 'crew:0', special: 'cleanse' });
    expect(r.events.slice(i + 1).some(e => e.kind === 'damage' && e.target === 'crew:0' && (e.special === 'poison' || e.special === 'burn'))).toBe(false);
  });
  it('hoard: linear to +50% at its cap (v0.9: 2 h of frontier raid income, was 50,000 gold)', () => {
    expect(hoardPct(0, 50_000)).toBe(0); expect(hoardPct(12_345, 50_000)).toBe(12); expect(hoardPct(9e9, 50_000)).toBe(50);
    const hit = (pct: number) => fight([unit('crew', 'dragon_cfo', 0, { hp: 99999, mag: 100 }, { special: 'hoard', hoardPct: pct })], [target({ res: 0 })], 'g').events.find(e => e.kind === 'damage')!.amount!;
    expect(hit(50)).toBe(Math.round(hit(0) * 1.5));
    expect(hit(80)).toBe(hit(50));
  });
  it('counter: strikes back for half the damage taken', () => {
    const r = fight([unit('crew', 'gargoyle_night_guard', 0, { hp: 99999, dodge: 0 }, { special: 'counter' })], [target({ atk: 100 })]);
    const hitIndex = r.events.findIndex(e => e.kind === 'damage' && e.target === 'crew:0');
    const back = r.events[hitIndex + 1]!;
    expect(back).toMatchObject({ kind: 'damage', special: 'counter', target: 'enemy:0' });
    expect(back.amount).toBe(Math.max(1, Math.round(r.events[hitIndex]!.amount! * 0.5)));
  });
  it('drain: heals half of the damage it deals', () => {
    const r = fight([unit('crew', 'wraith_auditor', 0, { hp: 1000, mag: 100 }, { special: 'drain', hp: 100 })], [target({ res: 0, atk: 1, spd: 1 })]);
    const hit = r.events.findIndex(e => e.kind === 'damage' && e.actor === 'crew:0');
    expect(r.events[hit + 1]).toMatchObject({ kind: 'heal', target: 'crew:0', special: 'drain', amount: Math.round(r.events[hit]!.amount! * 0.5) });
  });
  it('multi: three hits at half power on random heroes', () => {
    const r = fight([unit('crew', 'kraken_logistics_chief', 0, { hp: 99999, atk: 100, spd: 300 }, { special: 'multi' })], [target(), unit('enemy', 'mage', 1, { hp: 5000, def: 0 })]);
    const multi = r.events.filter(e => e.kind === 'damage' && e.special === 'multi');
    expect(multi.length).toBeGreaterThanOrEqual(3);
  });
  it('trapcraft: traps in its dungeon deal 15% more (passive)', async () => {
    const { trapBonusPct } = await import('../src/v04/engine/careers');
    let c: CompanyState = newCompany('trap');
    c = { ...c, monsters: [...c.monsters, { uid: 'm:k', type: 'kobold_trap_technician', level: 1, xp: 0, gear: {} }] };
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, bosses: { ...d.bosses, final: [...d.bosses.final, 'm:k'] } })) };
    expect(trapBonusPct(c, dungeonOf(c, 1))).toBe(15);
  });
  it('stays deterministic with every new special in one fight', () => {
    const crew = ['succubus_sales_rep', 'lich_accountant', 'werewolf_night_lead', 'banshee_receptionist', 'kraken_logistics_chief'].map((k, i) => unit('crew', k as MonsterId, i, { hp: 800 }, { special: MONSTERS[k as MonsterId].special }));
    const heroes = () => [unit('enemy', 'knight', 0, { hp: 3000 }), unit('enemy', 'mage', 1, { hp: 2000 }), unit('enemy', 'cleric', 2, { hp: 2000 })];
    const a = fight(crew, heroes(), 'det'), b = fight(crew, heroes(), 'det');
    expect(a).toEqual(b);
    expect(a.events.length).toBeGreaterThan(20);
  });
});

describe('v0.7 tavern tiers and rarity', () => {
  it('rank 1 rolls commons exactly as v0.6 did (no extra tier draw)', () => {
    const c = newCompany('legacy');
    const rng = createRng(c.seed, 'v04-tavern:7');
    const pool = COMMON_MONSTER_IDS.filter(id => MONSTERS[id].unlockRank <= 1);
    const legacy = [0, 1, 2].map(() => pool[Math.floor(rng.nextFloat() * pool.length)]!);
    expect(rollCandidates(c, 7)).toEqual(legacy);
  });
  it('rolls tiers by rank: rank 6 is about 50 / 30 / 15 / 5', () => {
    expect(tavernTierOdds(6)).toEqual({ common: 50, uncommon: 30, rare: 15, epic: 5 });
    expect(tavernTierOdds(1).common).toBe(100);
    expect(tavernTierOdds(3).rare).toBe(0);
    expect(tavernTierOdds(5).epic).toBe(0);
    const rng = createRng('odds', 'r6');
    const tally: Record<string, number> = { common: 0, uncommon: 0, rare: 0, epic: 0 };
    const n = 6000;
    for (let i = 0; i < n; i++) tally[monsterTier(rollTavernType(6, rng))]! += 1;
    expect(tally.common! / n).toBeCloseTo(0.5, 1);
    expect(tally.uncommon! / n).toBeCloseTo(0.3, 1);
    expect(tally.rare! / n).toBeCloseTo(0.15, 1);
    expect(tally.epic! / n).toBeGreaterThan(0.03);
    expect(tally.epic! / n).toBeLessThan(0.07);
  });
  it('prices hires by rarity ×1 / ×2 / ×4 / ×8', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    expect([RARITY_HIRE_MULT.common, RARITY_HIRE_MULT.uncommon, RARITY_HIRE_MULT.rare, RARITY_HIRE_MULT.epic]).toEqual([1, 2, 4, 8]);
    const c = { ...newCompany('price'), monsters: Array.from({ length: 8 }, (_, i): MonsterInstance => ({ uid: `m:${i}`, type: 'goblin_grunt', level: 1, xp: 0, gear: {} })) };
    expect(hireCostFor(c, 'goblin_grunt')).toBe(hireCost(8));
    expect(hireCostFor(c, 'orc_union_rep')).toBe(hireCost(8) * 2);
    expect(hireCostFor(c, 'lich_accountant')).toBe(hireCost(8) * 4);
    expect(hireCostFor(c, 'beholder_auditor')).toBe(hireCost(8) * 8);
    expect(hireCostFor(c, 'goblin_grunt', 'rare')).toBe(hireCost(8) * 4);
  });
  it('recruits start at their type’s tier, sometimes one above by rank; never mythic, legendary only at rank 8+', () => {
    for (let i = 0; i < 300; i++) expect(recruitRarity('goblin_grunt', 1, `k${i}`)).toBe('common');
    let bumped = 0;
    for (let i = 0; i < 2000; i++) { const r = recruitRarity('orc_union_rep', 6, `k${i}`); expect(['uncommon', 'rare']).toContain(r); if (r === 'rare') bumped++; }
    expect(bumped / 2000).toBeGreaterThan(0.04); expect(bumped / 2000).toBeLessThan(0.12);
    for (let i = 0; i < 500; i++) expect(recruitRarity('beholder_auditor', 7, `k${i}`)).toBe('epic');
    let legendary = 0;
    for (let i = 0; i < 4000; i++) if (recruitRarity('beholder_auditor', 9, `k${i}`) === 'legendary') legendary++;
    expect(legendary).toBeGreaterThan(0); expect(legendary / 4000).toBeLessThan(0.04);
    for (let i = 0; i < 500; i++) expect(recruitRarity('hydra_board_member', 12, `k${i}`)).toBe('legendary');
  });
  it('hires keep the offered rarity, and the offer survives save/load', () => {
    let c: CompanyState = { ...newCompany('hire-r'), rank: 6, gold: 1e9 };
    c = { ...c, tavern: refreshTavern(c) };
    const shown = tavernRarities(c);
    const reloaded = decodeSave(encodeSave(c));
    expect(tavernRarities(reloaded)).toEqual(shown);
    c = hire(c, 2);
    expect(c.monsters.at(-1)!.rarity).toBe(shown[2]);
  });
  it('repairs a missing or too-low rarity to the type’s tier', () => {
    const c = newCompany('repair-r');
    const broken = { ...c, monsters: [...c.monsters, { uid: 'm:99', type: 'dragon_cfo' as const, level: 1, xp: 0, gear: {}, rarity: 'common' as const }, { uid: 'm:98', type: 'orc_union_rep' as const, level: 1, xp: 0, gear: {}, rarity: 'bogus' as never }] };
    const fixed = decodeSave(encodeSave(broken));
    expect(fixed.monsters.find(m => m.uid === 'm:99')!.rarity).toBe('legendary');
    expect(fixed.monsters.find(m => m.uid === 'm:98')!.rarity).toBe('uncommon');
    expect(fixed.monsters.find(m => m.uid === 'm:1')!.rarity).toBe('common');
    expect(fixed.contractPity).toBe(0);
  });
  it('the simulator hires the highest-rarity candidate it can afford', () => {
    let c: CompanyState = { ...newCompany('sim-hire'), rank: 6, gold: 1e9 };
    c = { ...c, tavern: { candidates: ['goblin_grunt', 'lich_accountant', 'orc_union_rep'], refresh: 0, offers: c.tavern.offers, rarities: ['common', 'rare', 'uncommon'] } };
    expect(bestCandidate(c)).toBe(1);
    expect(bestCandidate({ ...c, gold: 0 })).toBeNull();
  });
});

describe('v0.7 Hiring and Mythic Contracts', () => {
  // v0.8 WP-07: no legendary has finished art yet, so these engine tests pretend every type does.
  const ART = { artReady: () => true };
  const rich = (seed = 'contract'): CompanyState => ({ ...newCompany(seed), gems: 10_000 });
  it('costs 150 gems and always brings a legendary recruit, the same one after a reload', () => {
    expect(() => hireContract(newCompany('poor'), ART)).toThrow(/150 gems/);
    const c = rich();
    const a = hireContract(c, ART), b = hireContract(decodeSave(encodeSave(c)), ART);
    const recruit = a.monsters.at(-1)!;
    expect(LEGENDARY_IDS).toContain(recruit.type);
    expect(recruit.rarity).toBe('legendary');
    expect(a.gems).toBe(c.gems - 150);
    expect(b.monsters.at(-1)).toEqual(recruit);
    expect(stationedIn(dungeonOf(a, 1))).toContain(recruit.uid);
  });
  it('pity: the third contract in a row without a new type guarantees one you lack', () => {
    const owned = LEGENDARY_IDS.slice(0, 3).map((type, i): MonsterInstance => ({ uid: `m:l${i}`, type, level: 1, xp: 0, gear: {}, rarity: 'legendary' }));
    const base: CompanyState = { ...rich('pity'), monsters: [...rich('pity').monsters, ...owned] };
    expect(contractGuaranteesNew({ ...base, contractPity: 1 })).toBe(false);
    expect(contractGuaranteesNew({ ...base, contractPity: 2 })).toBe(true);
    for (let i = 0; i < 20; i++) {
      const c = hireContract({ ...base, contractPity: 2, nextUid: 100 + i }, ART);
      expect(c.monsters.at(-1)!.type).toBe(LEGENDARY_IDS[3]);
      expect(c.contractPity).toBe(0);
    }
    // A duplicate raises the counter.
    let dup = 0;
    for (let i = 0; i < 30; i++) { const c = hireContract({ ...base, contractPity: 0, nextUid: 200 + i }, ART); if (c.monsters.at(-1)!.type !== LEGENDARY_IDS[3]) { dup++; expect(c.contractPity).toBe(1); } }
    expect(dup).toBeGreaterThan(0);
  });
  it('Mythic Contract: 600 gems for a mythic recruit; grantMythic raises anyone to mythic', () => {
    expect(() => mythicContract({ ...newCompany('m'), gems: 599 }, ART)).toThrow(/600 gems/);
    const c = mythicContract(rich('myth'), ART);
    expect(c.monsters.at(-1)!.rarity).toBe('mythic');
    expect(c.gems).toBe(10_000 - 600);
    const g = grantMythic(c, 'm:1');
    expect(monsterRarity(g.monsters[0]!)).toBe('mythic');
    expect(() => grantMythic(g, 'm:1')).toThrow(/Already mythic/);
  });
});

describe('v0.7 promotion by merge', () => {
  const trio = (rarity: MonsterInstance['rarity'] = 'common'): CompanyState => {
    const c = newCompany('merge');
    const extra: MonsterInstance[] = [
      { uid: 'm:a', type: 'goblin_grunt', level: 7, xp: 3, gear: { weapon: 'i:1' }, name: 'Keeper', rarity, career: undefined },
      { uid: 'm:b', type: 'goblin_grunt', level: 12, xp: 5, gear: { armor: 'i:2' }, name: 'Donor B', rarity },
      { uid: 'm:c', type: 'goblin_grunt', level: 3, xp: 0, gear: {}, name: 'Donor C', rarity },
    ];
    const inventory = [{ uid: 'i:1', defId: 'placeholder_wooden_sword', rarity: 'common' as const, level: 1 }, { uid: 'i:2', defId: 'placeholder_helm', rarity: 'common' as const, level: 1 }];
    return { ...c, gold: 1e7, monsters: [...c.monsters, ...extra], inventory,
      dungeons: c.dungeons.map(d => ({ ...d, bosses: { ...d.bosses, mini: ['m:b'], mid: ['m:c'] } })) };
  };
  it('turns three of a type and rarity into one of the next rarity, keeping the kept identity and the max level', () => {
    const c = trio();
    const fee = promoteFee(c, 'common');
    const next = promoteMonster(c, 'm:a', ['m:b', 'm:c']);
    const kept = next.monsters.find(m => m.uid === 'm:a')!;
    expect(kept).toMatchObject({ name: 'Keeper', rarity: 'uncommon', level: 12, xp: 5, gear: { weapon: 'i:1' } });
    expect(next.monsters.some(m => m.uid === 'm:b' || m.uid === 'm:c')).toBe(false);
    expect(stationedIn(dungeonOf(next, 1))).not.toContain('m:b');
    expect(stationedIn(dungeonOf(next, 1))).not.toContain('m:c');
    expect(next.inventory.map(i => i.uid)).toEqual(['i:1', 'i:2']); // the donor's armour is back in the stockroom
    expect(next.monsters.some(m => Object.values(m.gear).includes('i:2'))).toBe(false);
    expect(next.gold).toBe(c.gold - fee);
  });
  it('reaches epic at most and needs matching type and rarity', () => {
    expect(() => promoteMonster(trio('epic'), 'm:a', ['m:b', 'm:c'])).toThrow(/epic at most/);
    expect(promoteMonster(trio('rare'), 'm:a', ['m:b', 'm:c']).monsters.find(m => m.uid === 'm:a')!.rarity).toBe('epic');
    const mixed = trio();
    const odd = { ...mixed, monsters: mixed.monsters.map(m => (m.uid === 'm:c' ? { ...m, type: 'slime_intern' as const } : m)) };
    expect(() => promoteMonster(odd, 'm:a', ['m:b', 'm:c'])).toThrow(/same type and rarity/);
    expect(() => promoteMonster(trio(), 'm:a', ['m:b'])).toThrow(/two others/);
    expect(() => promoteMonster({ ...trio(), gold: 0 }, 'm:a', ['m:b', 'm:c'])).toThrow(/gold/);
  });
  it('never consumes monsters defending the raided dungeon; pinned ones only when chosen explicitly', () => {
    const raiding = startRaid(trio(), 1);
    expect(lockedByRaid(raiding, 'm:b')).toBe(true);
    expect(() => promoteMonster(raiding, 'm:a', ['m:b', 'm:c'])).toThrow(/defending/);
    expect(promoteDonors(raiding, 'm:a').map(m => m.uid)).not.toContain('m:b');
    const pinned = trio();
    const p = { ...pinned, monsters: pinned.monsters.map(m => (m.uid === 'm:b' ? { ...m, keepLoadout: true } : m)) };
    expect(promoteDonors(p, 'm:a').map(m => m.uid)).not.toContain('m:b');
    expect(promoteDonors(p, 'm:a').map(m => m.uid)).toContain('m:c');
    expect(promoteDonors(p, 'm:a', { includePinned: true }).map(m => m.uid)).toContain('m:b');
    expect(() => promoteMonster(p, 'm:a', ['m:b', 'm:c'])).toThrow(/pinned/);
    expect(promoteMonster(p, 'm:a', ['m:b', 'm:c'], { includePinned: true }).monsters.find(m => m.uid === 'm:a')!.rarity).toBe('uncommon');
    // A pinned monster can always be the kept one.
    const keepPinned = { ...pinned, monsters: pinned.monsters.map(m => (m.uid === 'm:a' ? { ...m, keepLoadout: true } : m)) };
    expect(promotePreview(keepPinned, 'm:a', ['m:b', 'm:c']).to).toBe('uncommon');
  });
  it('the simulator merges duplicates when it can', () => {
    const merged = mergeDuplicates(trio());
    expect(merged.monsters.filter(m => m.type === 'goblin_grunt' && monsterRarity(m) === 'uncommon')).toHaveLength(1);
  });
  it('crew built from a promoted monster is stronger', () => {
    const c = trio();
    const before = buildCrew(c, ['m:a'], [], {})[0]!.stats.hp;
    const after = buildCrew(promoteMonster(c, 'm:a', ['m:b', 'm:c']), ['m:a'], [], {})[0]!.stats.hp;
    expect(after).toBeGreaterThan(before);
  });
});

import { promoteMonster as promoteForPost } from '../src/v04/engine/roster';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live
it('promotion: the kept employee takes over a donor post instead of leaving a hole', () => {
  const base = newCompany('heir');
  const t = base.monsters[0]!.type;
  const mk = (uid: string) => ({ ...base.monsters[0]!, uid, type: t, rarity: 'common' as const, level: 5, gear: {} });
  let c = { ...base, gold: 1e9, monsters: [...base.monsters, mk('m:x'), mk('m:y'), mk('m:z')] };
  const d = c.dungeons[0]!;
  c = { ...c, dungeons: [{ ...d, bosses: { ...d.bosses, final: ['m:y', ...d.bosses.final.filter(u => u !== 'm:y')].slice(0, 3) } }] };
  const before = c.dungeons[0]!.bosses.final.length;
  const after = promoteForPost(c, 'm:x', ['m:y', 'm:z']);
  expect(after.dungeons[0]!.bosses.final).toContain('m:x');
  expect(after.dungeons[0]!.bosses.final.length).toBe(before);
});
