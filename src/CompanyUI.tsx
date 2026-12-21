import { useState, type CSSProperties } from 'react';
import { cargoTreasure, recoveredTreasure, treasureDefinition, treasureValue, type CompanyState, type Rarity, type TreasureItem } from './engine/treasure';
import type { QuarterState } from './engine/quarter';
import atlas from './assets/treasure-atlas.webp';

export function TreasureArt({index, className=''}:{index:number;className?:string}) {
  return <span aria-hidden="true" className={`treasure-art ${className}`} style={{backgroundImage:`url("${atlas}")`,backgroundPosition:`${index%4*100/3}% ${Math.floor(index/4)*50}%`} as CSSProperties}/>;
}
const number=(value:number)=>value.toLocaleString('en-US');

function ItemRow({item, children}:{item:TreasureItem;children?:React.ReactNode}) {
  const def=treasureDefinition(item.definitionId);
  return <article className={`treasure-item rarity-${def.rarity}`}>
    <TreasureArt index={def.art}/>
    <div className="treasure-copy"><strong>{def.name}</strong><span className="treasure-rarity">{def.rarity} · {def.kind}</span><p>{def.description}</p><small>Run {item.runNumber} · Incident {item.incident}{item.locked?' · Locked':''}</small></div>
    <div className="treasure-item-actions"><b>{number(def.price)}g</b>{children}</div>
  </article>;
}

export function CompanyHub({company,open}:{company:CompanyState;open:(panel:'warehouse'|'market')=>void}) {
  return <section className="company-hub" aria-label="Company headquarters">
    <div className="company-treasury"><TreasureArt index={8}/><span>Company treasury<strong>{number(company.treasury)}g</strong></span><small>{number(company.soldCount)} sold</small></div>
    <div className="company-nav">
      <button type="button" onClick={()=>open('warehouse')}><TreasureArt index={10}/><span>Warehouse<small>{company.inventory.length} items</small></span></button>
      <button type="button" onClick={()=>open('market')}><TreasureArt index={9}/><span>Marketplace<small>Sell treasure</small></span></button>
    </div>
  </section>;
}

export function LootReveal({items,bankedThrough,bankedNow}:{items:TreasureItem[];bankedThrough:number;bankedNow:TreasureItem[]}) {
  if(!items.length&&!bankedNow.length)return null;
  return <section className="loot-reveal" aria-label="Recovered treasure" role="status">
    {items.length>0&&<><div className="loot-heading"><TreasureArt index={10}/><div><strong>✦ Treasure recovered!</strong><small>{items[0]!.incident<=bankedThrough?'Secured at headquarters':'Cargo · deposits at shift end'}</small></div></div>
      {items.map(item=><ItemRow key={item.id} item={item}/>)}</>}
    {bankedNow.length>0&&<p className="bank-receipt">✓ Shift delivery: {bankedNow.length} {bankedNow.length===1?'item':'items'} worth {treasureValue(bankedNow)}g secured.</p>}
  </section>;
}

export function CargoView({quarter,company}:{quarter:QuarterState|null;company:CompanyState}) {
  const cargo=cargoTreasure(quarter,company);
  const recovered=recoveredTreasure(quarter,company.runNumber);
  const banked=recovered.filter(item=>item.incident<=company.bankedThrough);
  const lost=quarter?.outcome==='abandoned'?recovered.filter(i=>i.incident>company.bankedThrough):[];
  return <section className="company-panel" aria-label="Quarter cargo">
    <div className="treasure-stats"><div><span>In transit</span><b>{cargo.length} items</b></div><div><span>Estimated value</span><b>{number(treasureValue(cargo))}g</b></div></div>
    <p className="field-hint">Treasure transfers to your warehouse after every five completed incidents or a completed win/loss. Abandoning or replacing an unfinished quarter forfeits its unbanked cargo.</p>
    {banked.length>0&&<p className="bank-receipt">✓ {banked.length} items delivered this quarter ({number(treasureValue(banked))}g original value, including any already sold).</p>}
    {lost.length>0&&<p className="save-warning">{lost.length} unbanked items forfeited.</p>}
    {cargo.length?cargo.map(item=><ItemRow key={item.id} item={item}/>):<div className="treasure-empty"><TreasureArt index={10}/><strong>No cargo in transit</strong><p>Defend the dungeon or recover supply caches for treasure.</p></div>}
  </section>;
}

export function Warehouse({company,quarter,onLock,onMarket}:{company:CompanyState;quarter:QuarterState|null;onLock:(id:string)=>void;onMarket:()=>void}) {
  const [rarity,setRarity]=useState<Rarity|'all'|'locked'>('all');
  const inventory=company.inventory.filter(item=>rarity==='all'||(rarity==='locked'?item.locked:treasureDefinition(item.definitionId).rarity===rarity));
  const cargo=cargoTreasure(quarter,company);
  return <section className="company-panel">
    <div className="treasure-stats"><div><span>Warehouse</span><b>{number(company.inventory.length)} items</b></div><div><span>Estimated value</span><b>{number(treasureValue(company.inventory))}g</b></div></div>
    <p className="field-hint">Banked treasure is permanent between quarters. Lock collectibles you want to keep; equipment cannot be equipped yet.</p>
    {cargo.length>0&&<p className="cargo-notice">{cargo.length} more items in transit. Finish the shift to bank them.</p>}
    <div className="warehouse-tools"><label>Show <select value={rarity} onChange={event=>setRarity(event.target.value as typeof rarity)}>
      <option value="all">All treasure</option><option value="locked">Locked</option>{(['common','uncommon','rare','epic','legendary'] as const).map(r=><option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
    </select></label><button type="button" className="secondary-action" onClick={onMarket}>Marketplace ›</button></div>
    {inventory.length?inventory.map(item=><ItemRow key={item.id} item={item}><button type="button" className="treasure-action" aria-pressed={item.locked} aria-label={`${item.locked?'Unlock':'Lock'} ${treasureDefinition(item.definitionId).name} (${item.id})`} onClick={()=>onLock(item.id)}>{item.locked?'Unlock':'Lock'}</button></ItemRow>):<div className="treasure-empty"><TreasureArt index={10}/><strong>{company.inventory.length?'No matching items':'Your warehouse is empty'}</strong><p>{company.inventory.length?'Change the filter to see more treasure.':'Complete a shift to deliver treasure from the dungeon.'}</p></div>}
  </section>;
}

export function Marketplace({company,onSell,onWarehouse}:{company:CompanyState;onSell:(ids:string[])=>void;onWarehouse:()=>void}) {
  const [pending,setPending]=useState<string[]|null>(null);
  const unlocked=company.inventory.filter(item=>!item.locked);
  const selected=company.inventory.filter(item=>pending?.includes(item.id));
  const valid=!!pending&&selected.length===pending.length&&selected.every(i=>!i.locked);
  return <section className="company-panel">
    <div className="market-banner"><TreasureArt index={8}/><div><strong>The Goblin Exchange</strong><p>“We buy what they left behind.”</p></div></div>
    <div className="treasure-stats"><div><span>Company gold</span><b>{number(company.treasury)}g</b></div><div><span>Available to sell</span><b>{unlocked.length} items</b></div></div>
    <p className="field-hint">Sell banked treasure at fixed prices. Locked items are protected. Company gold is saved for future upgrades; buying is not yet available.</p>
    {company.lastSale&&<p className="bank-receipt" role="status">Latest sale: {company.lastSale.count} {company.lastSale.count===1?'item':'items'} · +{number(company.lastSale.value)}g</p>}
    {pending?<section className="sale-preview" aria-label="Confirm sale"><strong>Sell {selected.length} {selected.length===1?'item':'items'} for {number(treasureValue(selected))}g?</strong>
      <p>{selected.length===1?treasureDefinition(selected[0]!.definitionId).name:'All selected unlocked treasure'} will leave your warehouse permanently.</p>
      <div><button type="button" className="secondary-action" onClick={()=>setPending(null)}>Cancel</button><button type="button" className="primary-action" disabled={!valid} onClick={()=>{if(valid){onSell(pending);setPending(null);}}}>Confirm sale</button></div></section>
      :<div className="warehouse-tools"><button type="button" className="secondary-action" onClick={onWarehouse}>‹ Warehouse</button><button type="button" className="primary-action" disabled={!unlocked.length} onClick={()=>setPending(unlocked.map(i=>i.id))}>Sell all · {number(treasureValue(unlocked))}g</button></div>}
    {company.inventory.length?company.inventory.map(item=><ItemRow item={item} key={item.id}><button type="button" className="treasure-action" disabled={item.locked||!!pending} aria-label={`Sell ${treasureDefinition(item.definitionId).name} (${item.id})`} onClick={()=>setPending([item.id])}>{item.locked?'Locked':'Sell'}</button></ItemRow>):<div className="treasure-empty"><TreasureArt index={10}/><strong>Nothing to sell yet</strong><p>Recover treasure and bank it at the end of a shift.</p></div>}
  </section>;
}
