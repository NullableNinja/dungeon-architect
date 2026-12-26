import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { itemValue, levelItem, mergeCandidates, mergeItems, sellItem, toggleLock } from '../engine/actions';
import { CONTENT, gearDef, monsterText, rankTitle } from '../engine/content';
import { gearLevelCost, gearStats } from '../engine/economy';
import { RARITIES, UNLOCKS } from '../engine/data';
import { abbreviate } from '../engine/format';
import type { ItemInstance, SubId } from '../engine/types';
import { GearIcon, SceneBanner, UiIcon } from './art';
import { StaffCameo } from './StaffCameo';

import { STAT_SHORT } from './describe';
import type { Act } from './act';
import { gearLevelCapFor } from './GearScreen'; // v1 E8 caps (stubbed there until engine/caps.ts reaches the base)

export const sortItems = (items: ItemInstance[]) =>
  [...items].sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || b.level - a.level || a.defId.localeCompare(b.defId));
export function statLine(item: ItemInstance): string {
  return Object.entries(gearStats(gearDef(item.defId).statProfile, item.rarity, item.level))
    .map(([k, v]) => `+${k === 'crit' || k === 'dodge' || k === 'critdmg' || k === 'goldfind' ? v.toFixed(1) : abbreviate(Math.round(v))} ${STAT_SHORT[k as SubId]}`).join('  ');
}
function levelUpMany(c: CompanyState, uid: string, times: number): CompanyState {
  for (let i = 0; i < times; i++) {
    const item = c.inventory.find(x => x.uid === uid)!;
    if (item.level >= gearLevelCapFor(c, item) || c.gold < gearLevelCost(item.level, item.rarity)) break; // v1 E8: the dungeon's gear level cap
    c = levelItem(c, uid);
  }
  return c;
}

export function BlacksmithScreen({ company, act }: { company: CompanyState; act: Act }) {
  const [selected, setSelected] = useState<string | null>(null);
  if (company.rank < UNLOCKS.blacksmith) return <div className="v4-screen v4-smith-locked">
    <SceneBanner id="bg_blacksmith" />
    <StaffCameo roles={['forge']} staffKey="smith#" fallbackLine="Forge’s cold till you make Manager. Union rules." />
    <div className="v4-locked-card"><UiIcon name="blacksmith" className="big" />
      <h2>The Blacksmith</h2><p>{CONTENT.company.buildings.blacksmithLocked}</p>
      <p><UiIcon name="lock" /> Opens at {rankTitle(UNLOCKS.blacksmith)} (rank {UNLOCKS.blacksmith}). Loot you collect is safe in storage — equip it from Crew.</p>
      <p className="v4-muted">{company.inventory.length} item{company.inventory.length === 1 ? '' : 's'} in storage</p></div>
  </div>;
  const item = company.inventory.find(i => i.uid === selected) ?? null;
  const owner = item && company.monsters.find(m => Object.values(m.gear).includes(item.uid));
  const def = item && gearDef(item.defId);
  const cost = item ? gearLevelCost(item.level, item.rarity) : 0;
  const mergeReady = item ? mergeCandidates(company, item.uid).length >= 2 && item.rarity !== 'absurd' : false;
  return <div className="v4-screen v4-smith">
    <SceneBanner id="bg_blacksmith" />
    <StaffCameo roles={['forge']} staffKey="smith#" fallbackLine="Three of a kind? I can make that one shinier." />
    <p className="v4-muted">{CONTENT.company.buildings.blacksmith} Merge three of the same item and rarity into the next rarity. Copies another monster is wearing are never used up.</p>
    {item && def && <section className={`v4-item-detail rarity-${item.rarity}`}>
      <GearIcon defId={item.defId} rarity={item.rarity} className="big" />
      <div className="v4-item-copy">
        <small className="v4-rarity-label">{item.rarity} · {def.slot}</small>
        <h3>{def.name}</h3>
        <p>{def.description}</p>
        <p className="v4-item-stats">Lv {item.level}/{gearLevelCapFor(company, item)} · {statLine(item)}</p>
        {owner && <p className="v4-muted">Equipped by {monsterText(owner.type).name}</p>}
      </div>
      <div className="v4-item-actions">
        <button type="button" className="v4-buy" disabled={item.level >= gearLevelCapFor(company, item) || company.gold < cost} onClick={() => act(c => levelItem(c, item.uid), 'level')}>Level up · <UiIcon name="gold" /> {abbreviate(cost)}</button>
        <button type="button" className="v4-buy-max" disabled={item.level >= gearLevelCapFor(company, item) || company.gold < cost} onClick={() => act(c => levelUpMany(c, item.uid, 10), 'level')}>+10</button>
        <button type="button" className="v4-secondary" disabled={!mergeReady} onClick={() => act(c => mergeItems(c, item.uid), 'rankup')}>Merge ({1 + mergeCandidates(company, item.uid).length}/3 spare copies)</button>
        <button type="button" className="v4-secondary" onClick={() => act(c => toggleLock(c, item.uid), 'tap')}>{item.locked ? 'Unlock' : 'Lock'}</button>
        <button type="button" className="v4-secondary" disabled={!!item.locked || !!owner} onClick={() => { setSelected(null); act(c => sellItem(c, item.uid), 'coin'); }}>Sell · {abbreviate(itemValue(item))}</button>
      </div>
    </section>}
    <div className="v4-inventory" role="group" aria-label="Storage">
      {sortItems(company.inventory).map(i => <button type="button" key={i.uid} className={`v4-inv-cell ${selected === i.uid ? 'selected' : ''}`} onClick={() => setSelected(i.uid)} aria-label={`${gearDef(i.defId).name}, ${i.rarity}, level ${i.level}`}>
        <GearIcon defId={i.defId} rarity={i.rarity} /><small>Lv {i.level}</small>{i.locked && <span className="v4-inv-lock">🔒</span>}
      </button>)}
      {!company.inventory.length && <p className="v4-muted">No loot yet. Adventurers drop gear when your crew defeats them.</p>}
    </div>
  </div>;
}
