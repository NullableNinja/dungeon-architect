// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { addXp, grantItem, levelItem, mergeItems, promote, refreshTavern, tavernRarities } from '../src/v04/engine/actions';
import { capAudit, capFor, monsterFrozen, setCaps } from '../src/v04/engine/caps';
import { monsterLevelCap, renewCareer } from '../src/v04/engine/careers';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { monsterTier } from '../src/v04/engine/data';
import { autoMerge } from '../src/v04/engine/forge';
import { careerView } from '../src/v04/engine/promotion';
import { monsterRarity } from '../src/v04/engine/recruit';
import { grantMythic, hireContract, mythicContract, promotePreview, promotionTarget, recruitLevel } from '../src/v04/engine/roster';
import { decodeSave } from '../src/v04/engine/save';
import { simulatePacing } from '../src/v04/engine/simulate';
import { openChest } from '../src/v04/engine/treasury';
import { MONSTER_RARITIES, RARITY_IDS, type MonsterInstance } from '../src/v04/engine/types';

/** v1 E8: every source obeys the caps (hiring, Tavern, contracts, chests, drops, Forge, merges, promotion, rewards). */
const ART = { artReady: () => true };
const atDungeon = (c: CompanyState, n: number): CompanyState => ({ ...c, milestones: { ...c.milestones, cleared: n - 1 } });
const rich = (c: CompanyState): CompanyState => ({ ...c, gold: 1e15, bones: 1e15, gems: 1e6, souls: 1e9 });
const promotable = (c: CompanyState, rank: number): CompanyState =>
  ({ ...c, rank, attributes: { might: 10 * rank, grit: 10 * rank, hustle: 10 * rank, luck: 10 * rank, sorcery: 10 * rank }, counters: { ...c.counters, raidsWon: 10_000 } });
const trio = (c: CompanyState, type: MonsterInstance['type'], rarity: MonsterInstance['rarity'], level = 1): CompanyState => ({
  ...c, monsters: [...c.monsters, ...[0, 1, 2].map(k => ({ uid: `t:${k}`, type, level, xp: 0, gear: {}, rarity, name: `T${k}` }))],
});
afterEach(() => setCaps(false));

describe('v1 E8 hooks: crew', () => {
  it('the Tavern at D1 offers common only, however high the rank (tier rolls and rarity bumps both held)', () => {
    setCaps(true);
    let c = atDungeon({ ...newCompany('caps-tavern'), rank: 12 }, 1);
    for (let k = 0; k < 60; k++) {
      c = { ...c, tavern: refreshTavern(c) };
      for (const t of c.tavern.candidates) expect(monsterTier(t)).toBe('common');
      for (const r of tavernRarities(c)) expect(r).toBe('common');
    }
  });
  it('at D3 an uncommon arrives as a promoted recruit, at D4 also as an uncommon type; never above the grade', () => {
    setCaps(true);
    for (const [d, top] of [[3, 'uncommon'], [4, 'uncommon'], [6, 'rare']] as const) {
      let c = atDungeon({ ...newCompany(`caps-tav-${d}`), rank: 12 }, d);
      const seen = new Set<string>(), tiers = new Set<string>();
      for (let k = 0; k < 200; k++) {
        c = { ...c, tavern: refreshTavern(c) };
        tavernRarities(c).forEach(r => seen.add(r));
        c.tavern.candidates.forEach(t => tiers.add(monsterTier(t)));
      }
      const max = Math.max(...[...seen].map(r => MONSTER_RARITIES.indexOf(r as never)));
      expect(MONSTER_RARITIES[max]).toBe(top);
      if (d === 3) expect([...tiers]).toEqual(['common']);
      if (d === 4) expect(tiers.has('uncommon')).toBe(true);
    }
  });
  it('contracts: legendary crew open at D9, mythic at D11', () => {
    setCaps(true);
    const c = rich(newCompany('caps-contract'));
    expect(() => hireContract(atDungeon(c, 8), ART)).toThrow('Legendary crew open at Dungeon 9');
    expect(monsterRarity(hireContract(atDungeon(c, 9), ART).monsters.at(-1)!)).toBe('legendary');
    expect(() => mythicContract(atDungeon(c, 10), ART)).toThrow('Mythic crew open at Dungeon 11');
    expect(monsterRarity(mythicContract(atDungeon(c, 11), ART).monsters.at(-1)!)).toBe('mythic');
  });
  it('rewards and events: grantMythic waits for D11', () => {
    setCaps(true);
    const c = newCompany('caps-grant');
    expect(() => grantMythic(c, 'm:1')).toThrow('Mythic crew open at Dungeon 11');
    expect(monsterRarity(grantMythic(atDungeon(c, 11), 'm:1').monsters[0]!)).toBe('mythic');
  });
  it('promotion by Merger: common → uncommon waits for D3; promotionTarget says so given the company', () => {
    setCaps(true);
    const c = rich(trio(newCompany('caps-merger'), 'goblin_grunt', 'common'));
    expect(() => promotePreview(c, 't:0', ['t:1', 't:2'])).toThrow('Uncommon crew open at Dungeon 3');
    expect(promotionTarget('common', c)).toBeNull();
    expect(promotionTarget('common')).toBe('uncommon'); // no company: today's rule
    expect(promotePreview(atDungeon(c, 3), 't:0', ['t:1', 't:2']).to).toBe('uncommon');
  });
  it('recruit level and XP stop at the dungeon level cap (15 at D1, 30 at D2)', () => {
    setCaps(true);
    const c = { ...newCompany('caps-xp'), rank: 4 };
    const vets = { ...c, monsters: c.monsters.map(m => ({ ...m, level: 90 })) };
    expect(recruitLevel(vets, 'contract')).toBe(15);
    expect(recruitLevel(atDungeon(vets, 2), 'contract')).toBe(30);
    const leveled = addXp(c, c.monsters.map(m => m.uid), 1e12);
    for (const m of leveled.monsters) expect(m.level).toBe(15);
    expect(monsterLevelCap(c, c.monsters[0]!)).toBe(15);
    // Renewal stars still add 25 a star on top of the dungeon cap.
    expect(monsterLevelCap(c, { ...c.monsters[0]!, renewals: 1 })).toBe(40);
  });
  it('an old save over a cap keeps everything but is frozen until the cap catches up', () => {
    setCaps(true);
    const base = { ...newCompany('caps-freeze'), rank: 4 };
    const c: CompanyState = { ...base, monsters: [{ ...base.monsters[0]!, level: 60 }, { ...base.monsters[1]!, rarity: 'legendary' as const, level: 5 }] };
    const after = addXp(c, c.monsters.map(m => m.uid), 1e12);
    expect(after.monsters[0]!.level).toBe(60); // over the level cap: kept, no further levels
    expect(after.monsters[1]!.level).toBe(5); // over the grade cap: kept, no further levels
    expect(monsterRarity(after.monsters[1]!)).toBe('legendary');
    for (const m of after.monsters) expect(monsterFrozen(after, m, monsterRarity(m))).toBe(true);
    // At D9 the legendary thaws and levels again (to the D9 cap, under the rank rule of 100).
    expect(addXp(atDungeon(c, 9), ['m:2'], 1e12).monsters[1]!.level).toBe(100);
    expect(() => renewCareer(rich(c), 'm:2')).toThrow('Legendary crew open at Dungeon 9');
  });
});

describe('v1 E8 hooks: rank', () => {
  it('promotion waits for the dungeon: rank 3 opens at D3', () => {
    setCaps(true);
    const c = promotable(newCompany('caps-rank'), 2);
    expect(() => promote(c)).toThrow('Rank 3 opens at Dungeon 3');
    expect(careerView(c)).toMatchObject({ ready: false, capped: 'Rank 3 opens at Dungeon 3' });
    expect(() => promote(atDungeon(c, 2))).toThrow('Rank 3 opens at Dungeon 3');
    expect(promote(atDungeon(c, 3)).rank).toBe(3);
    setCaps(false);
    expect(promote(c).rank).toBe(3);
    expect(careerView(c).capped).toBeNull();
  });
});

describe('v1 E8 hooks: gear', () => {
  it('drops, chests and rewards (grantItem) come in at the gear grade and level caps', () => {
    setCaps(true);
    const c = newCompany('caps-gear');
    const got = grantItem(c, 'discount_wooden_sword', 'legendary', 50, { stat: 'atk', value: 999 }).inventory.at(-1)!;
    expect(got).toMatchObject({ rarity: 'common', level: 15 });
    expect(got.affix).toBeUndefined(); // commons hold no bonus line
    const d3 = grantItem(atDungeon(c, 3), 'discount_wooden_sword', 'legendary', 50, { stat: 'atk', value: 999 }).inventory.at(-1)!;
    expect(d3).toMatchObject({ rarity: 'uncommon', level: 45 });
    expect(d3.affix!.value).toBeLessThan(999);
    expect(grantItem(c, 'discount_wooden_sword', 'common', 3).inventory.at(-1)).toMatchObject({ rarity: 'common', level: 3 });
    const chest = openChest(rich(c), 'legendary');
    for (const i of chest.items) expect(RARITY_IDS.indexOf(i.rarity)).toBeLessThanOrEqual(capFor(c, 'gearGrade'));
    setCaps(false);
    expect(grantItem(c, 'discount_wooden_sword', 'legendary', 50).inventory.at(-1)).toMatchObject({ rarity: 'legendary', level: 50 });
  });
  it('the Forge stops at the gear level cap and freezes over-grade gear; merges stop at the gear grade cap', () => {
    setCaps(true);
    let c = rich({ ...newCompany('caps-forge'), rank: 3 });
    c = { ...c, inventory: [
      { uid: 'i:a', defId: 'discount_wooden_sword', rarity: 'common', level: 15 },
      { uid: 'i:b', defId: 'discount_wooden_sword', rarity: 'epic', level: 1 },
      ...[0, 1, 2].map(k => ({ uid: `i:u${k}`, defId: 'discount_wooden_sword', rarity: 'uncommon' as const, level: 1 })),
    ] };
    expect(() => levelItem(c, 'i:a')).toThrow('Gear levels past 15 open at Dungeon 2');
    expect(levelItem(atDungeon(c, 2), 'i:a').inventory[0]!.level).toBe(16);
    expect(() => levelItem(c, 'i:b')).toThrow('Epic gear opens at Dungeon 7'); // epic at D1: kept, frozen
    expect(() => mergeItems(c, 'i:u0')).toThrow('Rare gear opens at Dungeon 5');
    expect(autoMerge(c).merges).toEqual([]);
    expect(autoMerge(atDungeon(c, 4)).merges).toEqual([]);
    expect(autoMerge(atDungeon(c, 5)).merges).toEqual([{ defId: 'discount_wooden_sword', from: 'uncommon', to: 'rare' }]);
  });
});

describe('v1 E8 hooks over the golden saves', () => {
  const DIRECTORY = 'tests/fixtures/saves';
  const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();
  it.each(FIXTURES)('%s: a flood of XP with the caps on never lowers a level and never passes a cap', filename => {
    setCaps(true);
    const c = decodeSave(readFileSync(`${DIRECTORY}/${filename}`, 'utf8'));
    const after = addXp(c, c.monsters.map(m => m.uid), 1e15);
    after.monsters.forEach((m, k) => {
      const before = c.monsters[k]!;
      expect(m.level).toBeGreaterThanOrEqual(before.level);
      expect(m.level).toBeLessThanOrEqual(Math.max(before.level, monsterLevelCap(c, before)));
    });
  });
});

describe('v1 E8: the game still plays with the caps on (the preview build runs every switch on)', () => {
  it('a 3-hour simulated company with the caps on opens new dungeons, wins raids and never breaks a cap', () => {
    setCaps(true);
    const r = simulatePacing('caps-play', 3);
    expect(r.wins).toBeGreaterThan(10);
    expect(r.company.dungeons.length).toBeGreaterThanOrEqual(2);
    const c = r.company;
    for (const m of c.monsters) expect(m.level).toBeLessThanOrEqual(monsterLevelCap(c, m));
    for (const i of c.inventory) expect(RARITY_IDS.indexOf(i.rarity)).toBeLessThanOrEqual(capFor(c, 'gearGrade'));
    for (const m of c.monsters) expect(MONSTER_RARITIES.indexOf(monsterRarity(m))).toBeLessThanOrEqual(capFor(c, 'crewGrade'));
    expect(c.rank).toBeLessThanOrEqual(capFor(c, 'rank'));
    expect(capAudit(c, monsterRarity)).toMatchObject({ total: 0, monsters: [], items: [], rank: false });
  }, 120_000);
  it('capAudit lists what an old save holds over the caps (kept, frozen), and nothing while off', () => {
    const base = { ...newCompany('caps-audit'), rank: 5 };
    const c: CompanyState = { ...base, monsters: [{ ...base.monsters[0]!, level: 60 }, ...base.monsters.slice(1)], inventory: [{ uid: 'i:x', defId: 'discount_wooden_sword', rarity: 'epic', level: 1 }] };
    expect(capAudit(c, monsterRarity).total).toBe(0);
    setCaps(true);
    expect(capAudit(c, monsterRarity)).toEqual({ dungeon: 1, monsters: ['m:1'], items: ['i:x'], rank: true, total: 3 });
  });
});

describe('v1 E8: the promotion read-out states the capped monster level', () => {
  it('with the caps on, "Rank 3 gives" names the dungeon-capped level, not the rank rule', async () => {
    const { promotionGains } = await import('../src/v04/engine/promotion');
    const c = newCompany('caps-gains');
    const line = (rank: number, co?: CompanyState) => promotionGains(rank, co).find(g => g.id === 'levels')!.text;
    expect(line(3)).toBe('Monster level cap 50 → 75'); // no company: today's text
    expect(line(3, c)).toBe('Monster level cap 50 → 75'); // caps off: unchanged
    setCaps(true);
    expect(line(3, atDungeon(c, 2))).toBe("Monster level cap stays 30 (this dungeon's cap)");
    expect(line(3, atDungeon(c, 3))).toBe("Monster level cap stays 45 (this dungeon's cap)");
    expect(line(4, atDungeon(c, 4))).toBe("Monster level cap stays 60 (this dungeon's cap)");
    expect(line(2, atDungeon(c, 6))).toBe('Monster level cap 25 → 50');
    expect(line(4, atDungeon(c, 3))).toBe("Monster level cap stays 45 (this dungeon's cap)");
  });
});
