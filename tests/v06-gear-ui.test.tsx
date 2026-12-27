import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { equip, grantItem, levelItemCost, toggleLock } from '../src/v04/engine/actions';
import { CONTENT, gearDef } from '../src/v04/engine/content';
import { itemStats } from '../src/v04/engine/forge';
import { CHESTS, chestPrice } from '../src/v04/engine/treasury';
import { planChests } from '../src/v04/engine/bulk';
import { formatNumber } from '../src/v04/engine/currency';
import { abbreviate } from '../src/v04/engine/format';
import { GearScreen } from '../src/v04/ui/GearScreen';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const bySlot = (slot: 'weapon' | 'armor' | 'trinket') => CONTENT.gear.find(g => g.slot === slot)!.id;

/** A company with three items: a worn weapon, a locked armour piece with an affix, and a spare trinket. */
function company(rank = 1): CompanyState {
  let c = newCompany('gear-ui');
  c = grantItem(c, bySlot('weapon'), 'rare', 4, { stat: 'atk', value: 9.5 });
  c = grantItem(c, bySlot('armor'), 'uncommon', 2);
  c = grantItem(c, bySlot('trinket'), 'common', 1);
  const [weapon, armor] = c.inventory;
  c = equip(c, c.monsters[0]!.uid, weapon!.uid);
  c = toggleLock(c, armor!.uid);
  return { ...c, rank, gold: 5000, bones: 400, gems: 50 };
}

describe('Gear tab — inventory', () => {
  it('renders every item as a rarity-framed cell with worn and lock badges', () => {
    const c = company();
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} />);
    expect(html.match(/k-tile--item/g)).toHaveLength(3); // v1.0 S4: K1's ItemTile
    expect(html).toContain('data-rarity="rare"');
    expect(html).toContain('k-wearer');
    expect(html).toContain(`worn by ${c.monsters[0]!.name}`);
    expect(html).toContain('gx-lock-badge');
    expect(html).toContain(', locked');
    expect(html).toContain('Weapon');
    expect(html).toContain('Trinket');
  });
  it('shows the stockroom count, Equip best and the auto actions (S4: balances live in the shell wallet, as in the mock-up)', () => {
    const html = renderToStaticMarkup(<GearScreen company={company()} act={act} />);
    expect(html).toMatch(/3 \/ 200 items/);
    expect(html).toContain('Equip best');
    expect(html).toMatch(/aria-label="Equip best( gear| · \d+ better items? waiting)"/);
    expect(html).toContain('Auto-merge');
  });
  it('S4: the Blacksmith is one page in sections (Stockroom first), with no item sheet open until a tile is tapped', () => {
    const c = { ...company(), prefs: { autoEquip: true, showAllFeatures: true } };
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} />);
    expect(html).toContain('data-page="blacksmith"');
    for (const id of ['bs-inventory', 'bs-forge', 'bs-treasury']) expect(html).toContain(`id="${id}"`);
    expect(html.indexOf('id="bs-inventory"')).toBeLessThan(html.indexOf('id="bs-forge"'));
    expect(html.indexOf('id="bs-forge"')).toBeLessThan(html.indexOf('id="bs-treasury"'));
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('role="dialog"');
  });
});

describe('Gear tab — forge', () => {
  it('below rank 3 offers upgrades only (v0.8 WP-14 rank-1 bones sink) and names the rank for the rest', () => {
    const html = renderToStaticMarkup(<GearScreen company={company(2)} act={act} initialTab="forge" />);
    expect(html).not.toContain('The Forge is closed');
    expect(html).toContain('(rank 3)');
    expect(html).toContain('Reforging');
    expect(html.match(/g6-forge-row/g)).toHaveLength(1);
  });
  it('lists worn gear with quick upgrade buttons from rank 3', () => {
    const c = company(3);
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} initialTab="forge" />);
    expect(html.match(/g6-forge-row/g)).toHaveLength(1);
    expect(html).toContain(`Upgrade ${gearDef(c.inventory[0]!.defId).name}`);
  });
});

describe('Gear tab — treasury', () => {
  it('shows the three chests with prices, guarantees and the legendary pity counter', () => {
    const c = { ...company(), chestPity: 3, prefs: { autoEquip: true, showAllFeatures: true } }; // v0.8 rollout: Treasury opens after D1
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} initialTab="treasury" />);
    expect(html.match(/class="g6-chest-card"/g)).toHaveLength(3);
    for (const chest of CHESTS) {
      expect(html).toContain(chest.name);
      // Tommy (2026-12-26): the gold crate's picker starts on Max affordable, never a price above the wallet.
      const n = chest.currency === 'gold' ? planChests(c, chest.id, 'max').n : 1;
      expect(html).toContain(n <= 1 ? `Open ${chest.name}` : `Open ${n} ${chest.name}s`); // v1.0 S4: the visible text names the chest (it is the button's name)
    }
    expect(html).toContain('At least 1 Rare or better');
    expect(html).toContain('Guaranteed Legendary within 7 chests');
  });
});

describe('Gear tab — item drawer', () => {
  it('shows the upgrade cost in bones and gold, next-level stats and the highlighted affix', () => {
    const c = company(3);
    const weapon = c.inventory[0]!;
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} initialItem={weapon.uid} />);
    expect(html).toContain('role="dialog"');
    expect(html).toContain(gearDef(weapon.defId).name);
    const cost = levelItemCost(weapon);
    expect(html).toContain(abbreviate(cost.bones));
    expect(html).toContain(abbreviate(cost.gold));
    expect(html).toContain(`Lv ${weapon.level}`); // v1.0 S4: the sheet's meta line; next-level stats show as now → next
    const nextAtk = itemStats({ ...weapon, level: 5 }).atk!;
    expect(nextAtk).toBeGreaterThan(itemStats(weapon).atk!);
    expect(html).toContain('Affix');
    expect(html).toContain('Worn by');
    expect(html).toContain('Salvage');
    expect(html).toContain('Reforge ATK');
  });
  it('allows the upgrade at rank 1 (v0.8 WP-14) but keeps reforge behind rank 3', () => {
    const c = company(1);
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} initialItem={c.inventory[2]!.uid} />);
    expect(html).not.toMatch(/<button type="button" class="g6-btn primary" disabled="">.*?Upgrade.*?Opens at /);
    expect(html).toContain('(rank 3)');
  });
});
