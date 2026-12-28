import { describe, expect, it } from 'vitest';
import { simulateBattle, type BattleMods, type Combatant } from '../src/v04/engine/battle';
import { CLASSES, MONSTERS, MONSTER_LEVEL_CAP } from '../src/v04/engine/data';
import {
  CAREER_PATHS, CAREER_UNLOCK_LEVEL, RESPEC_GEMS, careerEffectText, careerGrade, careerMultiplier, chooseCareer, dungeonCareerSum, gradeBonusPct,
  hireDiscountPct, monsterLevelCap, renewCareer, renewalCost, respecCareer, trapBonusPct, type CareerEffect,
} from '../src/v04/engine/careers';
import { addXp, hire, xpToNext } from '../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, tileUpgradeCost, upgradeTile } from '../src/v04/engine/dungeon';
import { upgradeCost } from '../src/v04/engine/data05';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { monsterStats } from '../src/v04/engine/stats';
import { buildCrew, careerBattle } from '../src/v04/engine/shift';
import { hireCostFor } from '../src/v04/engine/roster';
import { pickCareers } from '../src/v04/engine/simulate';
import { MONSTER_IDS, type ClassId, type MonsterInstance, type Stats } from '../src/v04/engine/types';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

const MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
const grunt = (over: Partial<MonsterInstance> = {}): MonsterInstance => ({ uid: 'm:1', type: 'goblin_grunt', level: 1, xp: 0, gear: {}, ...over });
const withMonster = (c: CompanyState, m: Partial<MonsterInstance>): CompanyState => ({ ...c, monsters: c.monsters.map(x => (x.uid === 'm:1' ? { ...x, ...m } : x)) });

describe('v0.7 career grades', () => {
  it('derives the grade from level, then numbered Legendary Distinctions', () => {
    const at = (l: number) => careerGrade(l).name;
    expect([at(1), at(9), at(10), at(25), at(50), at(75), at(100), at(250), at(500), at(999)])
      .toEqual(['Intern', 'Intern', 'Associate', 'Specialist', 'Senior Specialist', 'Lead', 'Principal', 'Distinguished', 'Legend', 'Legend']);
    expect(at(1000)).toBe('Legendary Distinction 1');
    expect(at(2500)).toBe('Legendary Distinction 2');
    expect(careerGrade(1).next).toBe(10);
    expect(careerGrade(500).next).toBe(1000);
  });
  it('adds 2% to the scaling stats per grade above Intern', () => {
    expect(gradeBonusPct(1)).toBe(0); expect(gradeBonusPct(10)).toBe(2); expect(gradeBonusPct(100)).toBe(10); expect(gradeBonusPct(1000)).toBe(16);
    const c = newCompany('grade');
    const at9 = monsterStats(c, grunt({ level: 9 })), at10 = monsterStats(c, grunt({ level: 10 }));
    // Level 10 is one level (×1.03) plus the Associate grade (×1.02).
    expect(at10.hp / at9.hp).toBeCloseTo(1.03 * 1.02, 2);
    expect(at10.spd).toBe(at9.spd);
  });
  it('moves the level cap to 25 × rank + 25 × renewals', () => {
    expect(MONSTER_LEVEL_CAP(1)).toBe(25); expect(MONSTER_LEVEL_CAP(4)).toBe(100); expect(MONSTER_LEVEL_CAP(4, 2)).toBe(150);
    const c = newCompany('cap');
    expect(monsterLevelCap(c, grunt({ renewals: 1 }))).toBe(50);
    let x = addXp(c, ['m:1'], 1e9);
    expect(x.monsters[0]!.level).toBe(25);
    x = addXp(withMonster(c, { renewals: 1 }), ['m:1'], 1e9);
    expect(x.monsters[0]!.level).toBe(50);
    expect(xpToNext(25)).toBeGreaterThan(0);
  });
});

describe('v0.7 career paths', () => {
  it('gives every type three distinct paths built from the effect vocabulary', () => {
    expect(Object.keys(CAREER_PATHS).sort()).toEqual([...MONSTER_IDS].sort());
    for (const id of MONSTER_IDS) {
      const paths = CAREER_PATHS[id];
      expect(paths, id).toHaveLength(3);
      expect(new Set(paths.map(p => p.id)).size).toBe(3);
      for (const p of paths) {
        expect(p.name.length).toBeGreaterThan(3);
        expect(p.effects.length).toBeGreaterThan(0);
        for (const e of p.effects) expect(careerEffectText(e).length).toBeGreaterThan(3);
      }
    }
    // The §12 table for the original eight.
    expect(CAREER_PATHS.goblin_grunt.map(p => p.name)).toEqual(['Enforcer', 'Safety Inspector', 'Foreman']);
    expect(CAREER_PATHS.spider_hr.map(p => p.name)).toEqual(['Toxic Relations', 'Benefits Specialist', 'Recruitment Lead']);
  });
  it('is chosen once at Associate, free; the first change is free, later ones cost gems (v1.0, Tommy 2026-12-26)', () => {
    let c = newCompany('career');
    expect(() => chooseCareer(c, 'm:1', 'enforcer')).toThrow(`level ${CAREER_UNLOCK_LEVEL}`);
    c = withMonster(c, { level: 10 });
    expect(() => chooseCareer(c, 'm:1', 'nope')).toThrow(/not one of/);
    c = chooseCareer(c, 'm:1', 'enforcer');
    expect(c.monsters[0]!.career).toBe('enforcer');
    expect(() => chooseCareer(c, 'm:1', 'foreman')).toThrow(/respec/);
    const free = respecCareer(c, 'm:1', 'foreman'); // the first change is free, even with no gems
    expect(free.monsters[0]!.career).toBe('foreman');
    expect(free.gems ?? 0).toBe(c.gems ?? 0);
    expect(() => respecCareer(free, 'm:1', 'enforcer')).toThrow(`${RESPEC_GEMS} gems`);
    const paid = respecCareer({ ...free, gems: 100 }, 'm:1', 'enforcer');
    expect(paid.monsters[0]!.career).toBe('enforcer');
    expect(paid.gems).toBe(100 - RESPEC_GEMS);
    expect(() => respecCareer(paid, 'm:1', 'enforcer')).toThrow(/Already/);
  });
  it('applies self stat paths in monsterStats (Enforcer +15 crit points)', () => {
    const c = newCompany('stat');
    const plain = monsterStats(c, grunt({ level: 10 }));
    const enforcer = monsterStats(c, grunt({ level: 10, career: 'enforcer' }));
    expect(enforcer.crit).toBeCloseTo(plain.crit + 15, 5);
    const security = monsterStats(c, { ...grunt({ level: 10, career: 'security' }), type: 'ogre_bouncer' });
    const ogre = monsterStats(c, { ...grunt({ level: 10 }), type: 'ogre_bouncer' });
    expect(security.def / ogre.def).toBeCloseTo(1.15, 2);
  });
  it('applies post-wide bonuses and career taunt when building a crew', () => {
    let c = newCompany('post');
    const spider: MonsterInstance = { uid: 'm:s', type: 'spider_hr', level: 10, xp: 0, gear: {}, career: 'benefits' };
    c = { ...c, monsters: [...c.monsters, spider] };
    const alone = buildCrew(c, ['m:1'], [], {})[0]!;
    const together = buildCrew(c, ['m:1', 'm:s'], [], {})[0]!;
    expect(together.stats.hp / alone.stats.hp).toBeCloseTo(1.05, 2);
    const ogre: MonsterInstance = { uid: 'm:o', type: 'goblin_grunt', level: 10, xp: 0, gear: {} };
    c = { ...c, monsters: [...c.monsters, { ...ogre, type: 'ogre_bouncer', career: 'enforcer' }] };
    expect(buildCrew(c, ['m:o'], [], {})[0]!.taunt).toBe(true);
    expect(buildCrew(c, ['m:1'], [], {})[0]!.taunt).toBeUndefined();
  });
  it('maps career effects onto battle hooks (shield, enemy debuff, skill level, heal bonus)', () => {
    const effects: CareerEffect[] = [{ kind: 'shield_start', value: 20 }, { kind: 'enemy_stat_pct', stats: ['atk', 'mag'], value: -10 }, { kind: 'skill_level', value: 1 }, { kind: 'heal_pct', value: 30 }];
    expect(careerBattle(effects)).toEqual({ shieldStartPct: 20, enemyPct: { atk: -10, mag: -10 }, skillLevel: 1, healPct: 30 });
    expect(careerBattle([])).toBeUndefined();
    expect(careerBattle([{ kind: 'gold_pct', value: 10 }])).toBeUndefined();
  });
  it('Compliance Officer lowers hero attack and Absorption shields at the start of a fight', () => {
    const unit = (side: 'crew' | 'enemy', kind: string, extra: Partial<Combatant> = {}, over: Partial<Stats> = {}): Combatant => {
      const spec = side === 'crew' ? MONSTERS.skeleton_clerk : CLASSES[kind as ClassId];
      const stats = { ...spec.base, crit: 0, dodge: 0, ...over };
      return { id: `${side}:0`, side, name: kind, kind: kind as Combatant['kind'], slot: 0, role: spec.role, attack: spec.attack, special: 'none', stats, hp: stats.hp, ...extra };
    };
    const hit = (career?: Combatant['career']) => simulateBattle({ crew: [unit('crew', 'skeleton_clerk', { career }, { hp: 99999, def: 0 })], enemies: [unit('enemy', 'barbarian', {}, { atk: 100, hp: 99999 })], seed: 'c', mods: MODS })
      .events.find(e => e.kind === 'damage' && e.target === 'crew:0')!.amount!;
    expect(hit({ enemyPct: { atk: -10 } })).toBe(Math.round(hit() * 0.9));
    const shielded = simulateBattle({ crew: [unit('crew', 'skeleton_clerk', { career: { shieldStartPct: 20 } }, { hp: 1000 })], enemies: [unit('enemy', 'barbarian', {}, { atk: 50 })], seed: 'c', mods: MODS });
    expect(shielded.events.find(e => e.kind === 'damage' && e.target === 'crew:0')!.hp[0]).toBe(1000);
  });
  it('dungeon-scope careers: traps, upgrade costs and a capped hire discount', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    let c = { ...newCompany('dungeon'), gold: 1e9 };
    c = withMonster(c, { level: 10, career: 'safety_inspector' });
    const d = dungeonOf(c, 1);
    expect(trapBonusPct(c, d)).toBe(10);
    c = withMonster(c, { level: 10, career: 'foreman' });
    expect(dungeonCareerSum(c, dungeonOf(c, 1), 'room_cost_pct')).toBe(10);
    const tile = dungeonOf(c, 1).tiles.findIndex(t => t.kind === 'minion_room');
    expect(tileUpgradeCost(c, 1, tile)).toBe(Math.round(upgradeCost('minion_room', 1, 1) * 0.9));
    expect(upgradeTile(c, 1, tile).gold).toBe(c.gold - tileUpgradeCost(c, 1, tile));
    const recruiters = Array.from({ length: 5 }, (_, i): MonsterInstance => ({ uid: `m:r${i}`, type: 'spider_hr', level: 10, xp: 0, gear: {}, career: 'recruitment' }));
    const hr = { ...c, monsters: [...c.monsters, ...recruiters] };
    expect(hireDiscountPct(hr)).toBe(30);
    expect(hireCostFor(hr, 'goblin_grunt')).toBeLessThan(hireCostFor({ ...hr, monsters: hr.monsters.map(m => ({ ...m, career: undefined })) }, 'goblin_grunt'));
    expect(() => hire(hr, 0)).not.toThrow();
  });
});

describe('v0.7 Career Renewal', () => {
  it('costs souls round(50 × 2^stars), needs the cap, resets to level 1 and keeps everything else', () => {
    expect([renewalCost(0), renewalCost(1), renewalCost(3)]).toEqual([50, 100, 400]);
    let c = withMonster(newCompany('renew'), { level: 24, career: 'enforcer', keepLoadout: true });
    expect(() => renewCareer(c, 'm:1')).toThrow(/level cap \(25\)/);
    c = withMonster(c, { level: 25 });
    expect(() => renewCareer(c, 'm:1')).toThrow(/50 souls/);
    const before = c.monsters[0]!;
    const renewed = renewCareer({ ...c, souls: 70 }, 'm:1');
    const after = renewed.monsters[0]!;
    expect(after).toEqual({ ...before, level: 1, xp: 0, renewals: 1 });
    expect(renewed.souls).toBe(20);
    expect(careerMultiplier(after)).toBeCloseTo(1.1, 5);
    expect(monsterStats(renewed, after).hp / monsterStats(c, { ...before, level: 1 }).hp).toBeCloseTo(1.1, 2);
  });
  it('save repair keeps valid careers and stars and drops broken ones', () => {
    const c = newCompany('save-career');
    const broken = { ...c, monsters: c.monsters.map((m, i) => (i === 0 ? { ...m, career: 'enforcer', renewals: 2 } : i === 1 ? { ...m, career: 'not-a-path', renewals: -3 } : { ...m, renewals: 1.5 })) };
    const fixed = decodeSave(encodeSave(broken as CompanyState));
    expect(fixed.monsters[0]).toMatchObject({ career: 'enforcer', renewals: 2 });
    expect(fixed.monsters[1]!.career).toBeUndefined();
    expect(fixed.monsters[1]!.renewals).toBeUndefined();
    expect(fixed.monsters[2]!.renewals).toBeUndefined();
    expect(decodeSave(encodeSave(c))).toEqual(c);
  });
  it('the simulator picks a career for every Associate', () => {
    const c = { ...newCompany('sim-career'), monsters: newCompany('sim-career').monsters.map(m => ({ ...m, level: 12 })) };
    const picked = pickCareers(c);
    expect(picked.monsters.every(m => m.career)).toBe(true);
    expect(pickCareers(picked)).toEqual(picked);
  });
});
