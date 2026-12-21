import { useState, type CSSProperties } from 'react';
import { cargoTreasure, recoveredTreasure, equippedIds, treasureDefinition, treasureValue, type CompanyState, type Rarity, type TreasureItem } from './engine/treasure';
import { bonusLabel, equipmentBonus, COMPANY_UPGRADES, MAX_UPGRADE, progress, upgradeCost, salvageValue, startingBonuses, type UpgradeId } from './engine/progression';
import { companyRank, operations, gearSlots, claimable, RANKS, BRANCHES } from './engine/operations';
import type { QuarterState } from './engine/quarter';
import atlas from './assets/treasure-atlas.webp';
import { AtlasArt } from './V03Art';
import { development } from './engine/development';
import type { DevelopmentPanel } from './V03UI';

export function TreasureArt({index, className=''}:{index:number;className?:string}) {
  if(index>=12)return <AtlasArt sheet={index>=48?'oddities':'gear'} index={index-(index>=48?48:12)} className={`treasure-art ${className}`}/>;
  return <span aria-hidden="true" className={`treasure-art ${className}`} style={{backgroundImage:`url("${atlas}")`,backgroundPosition:`${index%4*100/3}% ${Math.floor(index/4)*50}%`} as CSSProperties}/>;
}
const number=(value:number)=>value.toLocaleString('en-US');

function ItemRow({item, children, equipped=false, footer}:{item:TreasureItem;children?:React.ReactNode;equipped?:boolean;footer?:React.ReactNode}) {
  const def=treasureDefinition(item.definitionId);
  return <article className={`treasure-item rarity-${def.rarity} ${equipped?'item-equipped':''}`}>
    <TreasureArt index={def.art}/>
    <div className="treasure-copy"><strong>{def.name}</strong><span className="treasure-rarity">{def.rarity} · {def.kind}</span><p>{def.description}</p><small>Shift {item.runNumber} · Incident {item.incident}{item.locked?' · Locked':''}{equipped?' · Equipped':''}</small>{equipmentBonus(item)&&<small className="gear-status">{bonusLabel(item)} when equipped</small>}</div>
    <div className="treasure-item-actions"><b>{number(def.price)}g</b>{children}</div>{footer}
  </article>;
}

export function CompanyHub({company,open,now,onClaim}:{company:CompanyState;open:(panel:'warehouse'|'market'|'company'|'operations'|'research'|DevelopmentPanel)=>void;now:number;onClaim:()=>void}) {
  const pending=claimable(company,now),rank=companyRank(company),p=operations(company);
  return <section className="company-hub v03-hub" aria-label="Company headquarters">
    <div className="company-treasury"><TreasureArt index={8}/><span>Company treasury<strong>{number(company.treasury)}g</strong></span><small>{number(progress(company).parts)} parts</small></div>
    <div className="company-rank-line"><strong>{RANKS[rank-1]!.name}</strong><small>Rank {rank} · {p.reputation} reputation</small></div>
    {pending>0&&<button className="primary-action revenue-claim" onClick={onClaim}>Collect branch revenue · {number(pending)}g</button>}
    <div className="company-nav">
      <button type="button" className="operations-nav" onClick={()=>open('operations')}><TreasureArt index={4}/><span>Operations<small>{BRANCHES.filter(d=>p.branches[d.id].level>0).length} branches</small></span></button>
      <button type="button" onClick={()=>open('warehouse')}><TreasureArt index={10}/><span>Warehouse<small>{company.inventory.length} items</small></span></button>
      <button type="button" onClick={()=>open('exchange')}><TreasureArt index={9}/><span>Marketplace<small>Buy · sell · craft</small></span></button>
      <button type="button" className="hr-nav" onClick={()=>open('staff')}><AtlasArt sheet="employees" index={2}/><span>Monster HR<small>{Object.values(development(company).staff).filter(s=>s.hired).length} hired</small></span></button>
      <button type="button" className="archive-nav" onClick={()=>open('archive')}><AtlasArt sheet="oddities" index={35}/><span>Museum<small>{development(company).archive.length} found</small></span></button>
      <button type="button" onClick={()=>open('company')}><TreasureArt index={11}/><span>Upgrades<small>Company power</small></span></button>
    </div>
  </section>;
}

export function LootReveal({items,bankedThrough,bankedNow}:{items:TreasureItem[];bankedThrough:number;bankedNow:TreasureItem[]}) {
  if(!items.length&&!bankedNow.length)return null;
  return <section className="loot-reveal" aria-label="Recovered treasure" role="status">
    {items.length>0&&<><div className="loot-heading"><TreasureArt index={10}/><div><strong>✦ Treasure recovered!</strong><small>{items[0]!.incident<=bankedThrough?'Secured at headquarters':'Cargo · deposits at checkpoints'}</small></div></div>
      {items.map(item=><ItemRow key={item.id} item={item}/>)}</>}
    {bankedNow.length>0&&<p className="bank-receipt">✓ Checkpoint delivery: {bankedNow.length} {bankedNow.length===1?'item':'items'} worth {treasureValue(bankedNow)}g secured.</p>}
  </section>;
}

export function CargoView({quarter,company}:{quarter:QuarterState|null;company:CompanyState}) {
  const cargo=cargoTreasure(quarter,company);
  const recovered=recoveredTreasure(quarter,company.runNumber);
  const banked=recovered.filter(item=>item.incident<=company.bankedThrough);
  const lost=quarter?.outcome==='abandoned'?recovered.filter(i=>i.incident>company.bankedThrough):[];
  return <section className="company-panel" aria-label="Shift cargo">
    <div className="treasure-stats"><div><span>In transit</span><b>{cargo.length} items</b></div><div><span>Estimated value</span><b>{number(treasureValue(cargo))}g</b></div></div>
    <p className="field-hint">Treasure transfers to your warehouse after every five completed incidents or a completed win/loss. Abandoning or replacing an unfinished shift forfeits its unbanked cargo.</p>
    {banked.length>0&&<p className="bank-receipt">✓ {banked.length} items delivered this shift ({number(treasureValue(banked))}g original value, including any already sold).</p>}
    {lost.length>0&&<p className="save-warning">{lost.length} unbanked items forfeited.</p>}
    {cargo.length?cargo.map(item=><ItemRow key={item.id} item={item}/>):<div className="treasure-empty"><TreasureArt index={10}/><strong>No cargo in transit</strong><p>Defend the dungeon or recover supply caches for treasure.</p></div>}
  </section>;
}

export function Warehouse({company,quarter,onLock,onMarket,onEquip,onSalvage}:{company:CompanyState;quarter:QuarterState|null;onLock:(id:string)=>void;onMarket:()=>void;onEquip:(id:string|null,slot:number)=>void;onSalvage:(id:string)=>void}) {
  const [salvaging,setSalvaging]=useState<string|null>(null);
  const p=progress(company),slots=[p.equippedId,...operations(company).gear].slice(0,gearSlots(company));
  const [rarity,setRarity]=useState<Rarity|'all'|'locked'>('all');
  const inventory=company.inventory.filter(item=>rarity==='all'||(rarity==='locked'?item.locked:treasureDefinition(item.definitionId).rarity===rarity));
  const cargo=cargoTreasure(quarter,company);
  return <section className="company-panel">
    <div className="treasure-stats"><div><span>Warehouse</span><b>{number(company.inventory.length)} items</b></div><div><span>Estimated value</span><b>{number(treasureValue(company.inventory))}g</b></div></div>
    <p className="field-hint">Equip gear for future shifts. Sell or salvage the rest. Locked and equipped items are protected.</p>
    {cargo.length>0&&<p className="cargo-notice">{cargo.length} more items in transit. Reach the next checkpoint to bank them.</p>}
    <div className="gear-slots">{slots.map((id,i)=><div key={i}><small>Slot {i+1}</small><strong>{id?treasureDefinition(company.inventory.find(item=>item.id===id)!.definitionId).name:'Empty'}</strong></div>)}{slots.length<3&&<small>More slots unlock at ranks {slots.length===1?'2 and 4':'4'}.</small>}</div>
    <div className="warehouse-tools"><label>Show <select value={rarity} onChange={event=>setRarity(event.target.value as typeof rarity)}>
      <option value="all">All treasure</option><option value="locked">Locked</option>{(['common','uncommon','rare','epic','legendary'] as const).map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
    </select></label><button type="button" className="secondary-action" onClick={onMarket}>Marketplace ›</button></div>
    {inventory.length?inventory.map(item=>{
      const slot=slots.indexOf(item.id),equipped=slot>=0,free=slots.indexOf(null),def=treasureDefinition(item.definitionId);
      return <ItemRow key={item.id} item={item} equipped={equipped} footer={salvaging===item.id?<div className="item-confirm"><strong>Salvage {def.name} for {salvageValue(item)} parts?</strong><span>It will be permanently removed from the warehouse.</span><div><button className="secondary-action" onClick={()=>setSalvaging(null)}>Cancel</button><button className="primary-action" disabled={item.locked||equipped} onClick={()=>{onSalvage(item.id);setSalvaging(null)}}>Confirm salvage</button></div></div>:undefined}>
      {equipmentBonus(item)&&<button type="button" className="treasure-action" aria-pressed={equipped} aria-label={`${equipped?'Unequip':'Equip'} ${def.name} (${item.id})`} disabled={!equipped&&free<0} onClick={()=>onEquip(equipped?null:item.id,equipped?slot:free)}>{equipped?'Unequip':'Equip'}</button>}
      <button type="button" className="treasure-action" aria-pressed={item.locked} aria-label={`${item.locked?'Unlock':'Lock'} ${def.name} (${item.id})`} onClick={()=>onLock(item.id)}>{item.locked?'Unlock':'Lock'}</button>
      <button type="button" className="treasure-action" disabled={item.locked||equipped} aria-label={`Salvage ${def.name} (${item.id})`} onClick={()=>setSalvaging(item.id)}>Salvage</button>
      </ItemRow>}):<div className="treasure-empty"><TreasureArt index={10}/><strong>{company.inventory.length?'No matching items':'Your warehouse is empty'}</strong><p>{company.inventory.length?'Change the filter to see more treasure.':'Reach a checkpoint to deliver treasure from the dungeon.'}</p></div>}
  </section>;
}

export function Marketplace({company,onSell,onWarehouse,onCompany,onBuyGoods}:{company:CompanyState;onSell:(ids:string[])=>void;onWarehouse:()=>void;onCompany:()=>void;onBuyGoods?:()=>void}) {
  const [pending,setPending]=useState<string[]|null>(null);
  const unlocked=company.inventory.filter(item=>!item.locked&&!equippedIds(company).includes(item.id));
  const selected=company.inventory.filter(item=>pending?.includes(item.id));
  const valid=!!pending&&selected.length===pending.length&&selected.every(i=>!i.locked&&!equippedIds(company).includes(i.id));
  return <section className="company-panel">
    <div className="market-banner"><TreasureArt index={8}/><div><strong>The Goblin Exchange</strong><p>“We buy what they left behind.”</p></div></div>
    <div className="treasure-stats"><div><span>Company gold</span><b>{number(company.treasury)}g</b></div><div><span>Available to sell</span><b>{unlocked.length} items</b></div></div>
    <p className="field-hint">Sell banked treasure at fixed prices. Locked and equipped items are protected. Spend company gold on permanent upgrades.</p>
    {onBuyGoods&&<button type="button" className="primary-action" onClick={onBuyGoods}>Buy &amp; craft departure kits ›</button>}<button type="button" className="secondary-action" onClick={onCompany}>Browse permanent upgrades ›</button>
    {company.lastSale&&<p className="bank-receipt" role="status">Latest sale: {company.lastSale.count} {company.lastSale.count===1?'item':'items'} · +{number(company.lastSale.value)}g</p>}
    {pending?<section className="sale-preview" aria-label="Confirm sale"><strong>Sell {selected.length} {selected.length===1?'item':'items'} for {number(treasureValue(selected))}g?</strong>
      <p>{selected.length===1?treasureDefinition(selected[0]!.definitionId).name:'All selected unlocked treasure'} will leave your warehouse permanently.</p>
      <div><button type="button" className="secondary-action" onClick={()=>setPending(null)}>Cancel</button><button type="button" className="primary-action" disabled={!valid} onClick={()=>{if(valid){onSell(pending);setPending(null);}}}>Confirm sale</button></div></section>
      :<div className="warehouse-tools"><button type="button" className="secondary-action" onClick={onWarehouse}>‹ Warehouse</button><button type="button" className="primary-action" disabled={!unlocked.length} onClick={()=>setPending(unlocked.map(i=>i.id))}>Sell all · {number(treasureValue(unlocked))}g</button></div>}
    {company.inventory.length?company.inventory.map(item=><ItemRow item={item} key={item.id} equipped={equippedIds(company).includes(item.id)}><button type="button" className="treasure-action" disabled={item.locked||equippedIds(company).includes(item.id)||!!pending} aria-label={`Sell ${treasureDefinition(item.definitionId).name} (${item.id})`} onClick={()=>setPending([item.id])}>{equippedIds(company).includes(item.id)?'Equipped':item.locked?'Locked':'Sell'}</button></ItemRow>):<div className="treasure-empty"><TreasureArt index={10}/><strong>Nothing to sell yet</strong><p>Recover treasure and bank it at a checkpoint.</p></div>}
  </section>;
}

export function CompanyUpgrades({company,onBuy,onWarehouse,onResearch}:{company:CompanyState;onBuy:(id:UpgradeId)=>void;onWarehouse:()=>void;onResearch?:()=>void}) {
  const [confirm,setConfirm]=useState<UpgradeId|null>(null);
  const p=progress(company),b=startingBonuses(company),gear=company.inventory.filter(i=>equippedIds(company).includes(i.id));
  return <section className="company-panel" aria-label="Permanent company upgrades">
    <div className="treasure-stats"><div><span>Company gold</span><b>{number(company.treasury)}g</b></div><div><span>Forge parts</span><b>{number(p.parts)}</b></div></div>
    <div className="company-loadout"><strong>Next shift bonuses</strong><p>Active shifts retain their original loadout. All benefits apply when you start a new one.</p>
    <div className="loadout-stats"><span>+{b.gold} starting gold</span><span>+{b.coreHp} core HP</span><span>+{b.guardHp} defender HP</span><span>+{b.lordAttack} lord ATK</span><span>+{b.trapDamage} entry damage</span></div>
    <p>{gear.length?`Equipped: ${gear.map(item=>treasureDefinition(item.definitionId).name+' · '+bonusLabel(item)).join('; ')}`:'No equipment assigned.'}</p><button className="secondary-action" onClick={onWarehouse}>Manage equipment & salvage</button></div>
    {onResearch&&<button className="secondary-action" onClick={onResearch}>Research & development ›</button>}
    {COMPANY_UPGRADES.map(d=>{
      const level=p.levels[d.id],cost=upgradeCost(company,d.id),max=level===MAX_UPGRADE,affordable=d.currency==='gold'?company.treasury>=cost:p.parts>=cost;
      return <article className="company-upgrade" key={d.id}><TreasureArt index={d.art}/><div><strong>{d.name}</strong><p>{d.description}</p><small>Level {level}/{MAX_UPGRADE}</small><div className="upgrade-pips" aria-hidden="true">{Array.from({length:MAX_UPGRADE},(_,i)=><i key={i} className={i<level?'filled':''}/>)}</div></div><button type="button" className="treasure-action" disabled={max||!affordable} onClick={()=>setConfirm(d.id)} aria-label={`Upgrade ${d.name} for ${cost} ${d.currency}`}>{max?'Max':`${cost}${d.currency==='gold'?'g':' parts'}`}</button>
      {confirm===d.id&&<div className="item-confirm"><strong>Upgrade {d.name} to Lv. {level+1}?</strong><span>Spend {cost} {d.currency}. Applies to future shifts.</span><div><button className="secondary-action" onClick={()=>setConfirm(null)}>Cancel</button><button className="primary-action" disabled={!affordable||max} onClick={()=>{onBuy(d.id);setConfirm(null)}}>Confirm upgrade</button></div></div>}</article>
    })}
  </section>;
}
export function CarriedLoot({id,champion=false}:{id:string;champion?:boolean}) {
  const d=treasureDefinition(id);
  return <div className={`carried-loot rarity-${d.rarity}`} aria-label={`Carried treasure: ${d.name}`}>
    <TreasureArt index={d.art}/><span><strong>{d.name}</strong><small className="treasure-rarity">{d.rarity} · {d.price}g{champion?' + champion crown':''} · loot on defense</small></span>
  </div>;
}
