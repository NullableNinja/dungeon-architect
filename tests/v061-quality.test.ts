import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { grantItem, equip } from '../src/v04/engine/actions';
import { bulkCandidates, bulkSell, bulkSalvage } from '../src/v04/engine/forge';
import { renameMonster, renameFee } from '../src/v04/engine/actions';
import { pendingIncome, claimIncome, hireManager } from '../src/v04/engine/dungeon';
import { CONTENT } from '../src/v04/engine/content';

const noXp = (c: CompanyState) => c;
const base = (): CompanyState => {
  let c: CompanyState = { ...newCompany('v061'), gold: 1e7, rank: 3 };
  const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id;
  for (const r of ['common', 'common', 'uncommon', 'rare', 'epic'] as const) c = grantItem(c, weapon, r, 3);
  return c;
};

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('mass sell / salvage', () => {
  it('picks only unworn, unlocked items at or below the rarity', () => {
    let c = base();
    const [a, b] = c.inventory.slice(-5);
    c = equip(c, c.monsters[0]!.uid, a!.uid);
    c = { ...c, inventory: c.inventory.map(i => (i.uid === b!.uid ? { ...i, locked: true } : i)) };
    const picked = bulkCandidates(c, 'uncommon').map(i => i.uid);
    expect(picked).not.toContain(a!.uid);
    expect(picked).not.toContain(b!.uid);
    expect(picked.every(uid => ['common', 'uncommon'].includes(c.inventory.find(i => i.uid === uid)!.rarity))).toBe(true);
  });
  it('sells for gold and salvages for bones, removing exactly those items', () => {
    const c = base();
    const n = bulkCandidates(c, 'rare').length;
    const sold = bulkSell(c, 'rare');
    expect(sold.count).toBe(n);
    expect(sold.company.gold).toBe(c.gold + sold.gold);
    expect(sold.company.inventory.length).toBe(c.inventory.length - n);
    const salv = bulkSalvage(c, 'rare');
    expect(salv.company.bones).toBe(c.bones + salv.bones);
    expect(salv.bones).toBeGreaterThan(0);
  });
  it('salvage needs the Forge (rank 3)', () => {
    expect(() => bulkSalvage({ ...base(), rank: 2 }, 'common')).toThrow();
  });
});

describe('rename', () => {
  it('charges the fee and trims the name', () => {
    const c = base(); const uid = c.monsters[0]!.uid;
    const r = renameMonster(c, uid, '  Gary from Accounts  ');
    expect(r.monsters[0]!.name).toBe('Gary from Accounts');
    expect(r.gold).toBe(c.gold - renameFee(c));
  });
  it('refuses empty, too long, or unaffordable names', () => {
    const c = base(); const uid = c.monsters[0]!.uid;
    expect(() => renameMonster(c, uid, '   ')).toThrow();
    expect(() => renameMonster(c, uid, 'x'.repeat(25))).toThrow();
    expect(() => renameMonster({ ...c, gold: 0 }, uid, 'Gary')).toThrow();
  });
});

describe('supervisors collect gear', () => {
  it('pending gear grows with hours and is banked into the inventory on collect', () => {
    let c = base();
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })) };
    c = { ...hireManager(c, 1, 0), lastActive: 4 * 3_600_000 }; // v1.0 readiness #1: a present player (full rate; away it tapers)
    const before = c.inventory.length;
    const inc = pendingIncome(c, c.dungeons[0]!, 4 * 3_600_000);
    expect(inc.items).toBe(2);
    const after = claimIncome(c, 1, 4 * 3_600_000, noXp);
    expect(after.inventory.length).toBe(before + 2);
    // Deterministic: the same claim gives the same items.
    expect(claimIncome(c, 1, 4 * 3_600_000, noXp).inventory.map(i => i.defId)).toEqual(after.inventory.map(i => i.defId));
  });
  it('fractional gear carries over to the next collect', () => {
    let c = base();
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })) };
    c = { ...hireManager(c, 1, 0), lastActive: 2 * 3_600_000 }; // v1.0 readiness #1: present
    const half = claimIncome(c, 1, 1 * 3_600_000, noXp);
    expect(half.inventory.length).toBe(c.inventory.length);
    expect(pendingIncome(half, half.dungeons[0]!, 2 * 3_600_000).items).toBe(1);
  });
});
