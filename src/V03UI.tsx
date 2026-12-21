import { useState } from 'react';
import { AtlasArt, branchArt, employeeArt, regionIndex, type ArtRef, doctrineArt } from './V03Art';
import { EMPLOYEES, ORDERS, REGIONS, DOCTRINES, type ShiftPlan } from './engine/shiftPlan';
import { development, regionUnlocked, setShiftPlan, hireEmployee, promoteEmployee, assignEmployee, promotionThreshold, promotionCost, promotionEligible, EMPLOYEE_CONTRACTS, REGIONAL_MISSIONS, SUPPLIES, PROMOTION_NAMES, archiveThresholds, assignedEmployee, REGION_BRANCH, buySupply, craftSupply, selectSupply } from './engine/development';
import { type CompanyState, TREASURE, V02_TREASURE, V03_TREASURE } from './engine/treasure';
import { companyRank, operations } from './engine/operations';
import { progress } from './engine/progression';
import { TreasureArt } from './CompanyUI';
import { type RunState } from './engine/state';

export type DevelopmentPanel='deployment'|'staff'|'archive'|'exchange';
type Mutate=(action:(company:CompanyState)=>CompanyState)=>void;
const int=(n:number)=>n.toLocaleString('en-US');
const branchId=(region:string)=>region==='sewer'?'sewers':region==='foundry'?'forge':region;
const branchLevel=(company:CompanyState,region:string)=>operations(company).branches[branchId(region) as keyof ReturnType<typeof operations>['branches']]?.level??0;
const regionDef=(id:string)=>REGIONS.find(d=>d.id===id)??REGIONS[0]!;
const employeeDef=(id:string)=>EMPLOYEES.find(d=>d.id===id)??EMPLOYEES[0]!;
const orderDef=(id:string)=>ORDERS.find(d=>d.id===id)??ORDERS[0]!;
const titles=PROMOTION_NAMES;
export function DeploymentCard({company,onOpen}:{company:CompanyState;onOpen:()=>void}){
 const d=development(company),region=regionDef(d.region),employee=employeeDef(d.employee),order=orderDef(d.order),staff=d.staff[d.employee];
 return <button type="button" className="deployment-card" onClick={onOpen} aria-label="Configure next shift deployment">
  <AtlasArt {...branchArt(d.region,branchLevel(company,d.region))} className="deployment-building"/>
  <div><small>NEXT SHIFT</small><strong>{region.name}</strong><span>{employee.name} · {titles[staff.promotion]} · {order.name}</span></div><b aria-hidden="true">›</b>
 </button>;
}
export function DeploymentPanel({company,mutate}:{company:CompanyState;mutate:Mutate}){
 const d=development(company);
 const commit=(patch:Partial<Pick<ShiftPlan,'region'|'employee'|'order'>>)=>mutate(c=>setShiftPlan(c,patch));
 return <section className="paper-system deployment-panel">
  <div className="v03-intro"><strong>Choose where to work</strong><p>Each location changes your board, encounters and strategic opportunities. Your deployment is locked when a new shift starts; saved shifts are unchanged.</p></div>
  <div className="region-card-list">{REGIONS.map((r,index)=>{
   const unlocked=regionUnlocked(company,r.id),active=d.region===r.id,mission=d.missions[r.id],spec=REGIONAL_MISSIONS.find(m=>m.region===r.id),level=branchLevel(company,r.id);
   return <article data-region={r.id} className={`region-card ${active?'selected-region':''}`} key={r.id}>
    <div className="region-cover"><AtlasArt {...branchArt(r.id,level)} className="region-building"/><div><h3>{r.name}</h3><p>{r.description}</p><small>{unlocked?level>0?`Branch level ${level}`:'Available contract':`Locked · Rank ${index+1}`}</small></div></div>
    {active&&<div className="room-preview-strip" aria-label={`${r.name} room types`}>{Array.from({length:6},(_,i)=><AtlasArt sheet="rooms" index={index*6+i} key={i}/>)}</div>}
    {spec&&<div className="mission-track"><strong>{spec.name}</strong><small>{spec.description}</small><div><span>Progress {int(mission.progress)} · Milestones {mission.stage} · Clears {mission.clears}</span><b>{spec.thresholds[mission.stage]!==undefined?`Goal ${spec.thresholds[mission.stage]} · +${spec.rewards[mission.stage]}g`:'Complete'}</b></div>{spec.thresholds[mission.stage]!==undefined&&<progress aria-label={`${r.name} regional goal`} value={Math.min(spec.thresholds[mission.stage]!,mission.progress)} max={spec.thresholds[mission.stage]!}/>}</div>}
    <button type="button" className={active?'secondary-action active-choice':'primary-action'} disabled={!unlocked||active} onClick={()=>commit({region:r.id})}>{active?'Selected for next shift':unlocked?'Deploy here':`Unlock at rank ${index+1}`}</button>
   </article>;
  })}</div>
  <div className="v03-intro"><h3>Field leader</h3><p>Train an employee in Monster Resources. Your chosen specialist changes how the dungeon responds to intruders.</p></div>
  <div className="leader-grid">{EMPLOYEES.map(e=>{const s=d.staff[e.id];return <button type="button" key={e.id} disabled={!s.hired||!!s.assignment} aria-pressed={d.employee===e.id} onClick={()=>commit({employee:e.id})}><AtlasArt {...employeeArt(e.id,s.promotion)}/><strong>{e.name}</strong><small>{s.hired?s.assignment?'Assigned to branch':titles[s.promotion]:'Not hired'}</small></button>})}</div>
  <div className="v03-intro"><h3>Standing orders</h3><p>These change automated behavior, not the combat speed. Read how the order interacts with your next shift.</p></div>
  <div className="order-grid">{ORDERS.map((o,i)=><button type="button" key={o.id} aria-pressed={d.order===o.id} onClick={()=>commit({order:o.id})}><AtlasArt sheet="doctrines" index={[6,18,0,20][i]??i}/><span><strong>{o.name}</strong><small>{o.description}</small></span></button>)}</div>
  {d.selectedSupply&&<p className="bank-receipt">Departure kit: {SUPPLIES.find(s=>s.id===d.selectedSupply)?.name}. One consumed on start.</p>}
 </section>;
}
export function StaffPanel({company,mutate}:{company:CompanyState;mutate:Mutate}){
 const d=development(company),rank=companyRank(company),[confirm,setConfirm]=useState<string|null>(null);
 return <section className="paper-system">
  <div className="v03-intro"><strong>Monster Resources</strong><p>Build a specialist workforce. Employees earn experience from checkpoint work or managed assignments. Assignments boost revenue (+25% at home, +10% elsewhere), and earn up to one XP per 20 cycles, capped by field experience. Promotions unlock better abilities; choose your field leader before a new shift.</p></div>
  <div className="treasure-stats"><div><span>Employees</span><b>{Object.values(d.staff).filter(s=>s.hired).length}/{EMPLOYEE_CONTRACTS.length}</b></div><div><span>Company treasury</span><b>{int(company.treasury)}g</b></div></div>
  {EMPLOYEE_CONTRACTS.map(e=>{const s=d.staff[e.id],leader=d.employee===e.id,threshold=promotionThreshold(company,e.id),cost=promotionCost(company,e.id),plan=employeeDef(e.id);
   return <article data-employee={e.id} data-hired={s.hired} className={`staff-card ${leader?'staff-selected':''} ${!s.hired?'staff-unhired':''}`} key={e.id}>
    <div className="staff-head"><AtlasArt key={s.promotion} {...employeeArt(e.id,s.promotion)} className="staff-portrait"/><div><h3>{e.name}</h3><small>{e.role} · {s.hired?titles[s.promotion]:`Requires rank ${e.rank}`}</small><p>{plan.description}</p><small className="staff-flavor">{e.description}</small></div></div>
    {s.hired?<><div className="staff-progress"><span>{int(s.xp)} experience</span><b>{threshold===null?'Max promotion':`Next: ${threshold} XP`}</b></div>{threshold!==null&&<progress aria-label={`${e.name} experience`} max={threshold} value={Math.min(s.xp,threshold)}/>}
      <div className="staff-actions"><button type="button" className="secondary-action" disabled={leader||!!s.assignment} aria-pressed={leader} onClick={()=>mutate(c=>setShiftPlan(c,{employee:e.id}))}>{leader?'Field leader':'Lead next shift'}</button><button type="button" className="primary-action" disabled={!promotionEligible(company,e.id)} onClick={()=>setConfirm(e.id)}>{cost===null?'Fully promoted':`Promote · ${cost}g`}</button></div>
      {!leader&&<label className="assignment-label">Branch assignment<select value={s.assignment??''} onChange={ev=>{const value=ev.target.value as ShiftPlan['region']|'';mutate(c=>assignEmployee(c,e.id,value||null,Date.now()));}}><option value="">Available for shifts</option>{REGIONS.map(r=><option key={r.id} value={r.id} disabled={!regionUnlocked(company,r.id)||branchLevel(company,r.id)===0||!!(assignedEmployee(company,REGION_BRANCH[r.id])&&s.assignment!==r.id)}>{r.name}</option>)}</select><small>Reassignment settles completed cycles and restarts partial managed cycles.</small></label>}
      {confirm===e.id&&<div className="item-confirm"><strong>Promote to {titles[s.promotion+1]}?</strong><small>Cost {cost}g; retains experience. Applies to future shifts.</small><div><button className="secondary-action" onClick={()=>setConfirm(null)}>Cancel</button><button className="primary-action" disabled={!promotionEligible(company,e.id)} onClick={()=>{mutate(c=>promoteEmployee(c,e.id));setConfirm(null)}}>Confirm</button></div></div>}
    </>:<button className="primary-action" type="button" disabled={rank<e.rank||company.treasury<e.cost} onClick={()=>mutate(c=>hireEmployee(c,e.id))}>{rank<e.rank?`Hire at rank ${e.rank}`:`Hire · ${e.cost}g`}</button>}
   </article>;
  })}
 </section>;
}
function treasureArtRef(art:number):ArtRef{if(art>=48)return {sheet:'oddities',index:art-48};return {sheet:'gear',index:Math.max(0,art-12)};}
export function ArchivePanel({company}:{company:CompanyState}){
 const d=development(company),all=[...TREASURE,...V02_TREASURE,...V03_TREASURE],seen=new Set(d.archive),[mode,setMode]=useState<'all'|'found'|'missing'>('all');
 const counts=all.filter(i=>seen.has(i.id)).length,next=archiveThresholds[d.archiveStage];
 return <section className="paper-system">
  <div className="archive-hero"><AtlasArt sheet="oddities" index={35}/><div><h2>Company Relic Museum</h2><strong>{counts}/{all.length} discoveries</strong><progress aria-label="Museum discoveries" max={all.length} value={counts}/><p>Each unique banked treasure is recorded even after sale or salvage.</p>{next&&<p>Next milestone: {next.count} discoveries · {next.gold} company gold.</p>}</div></div>
  <div className="museum-filter" role="group" aria-label="Filter discoveries">{(['all','found','missing'] as const).map(m=><button className="secondary-action" type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='all'?'All':m==='found'?'Discovered':'Missing'}</button>)}</div>
  <div className="museum-grid">{all.filter(item=>mode==='all'||seen.has(item.id)===(mode==='found')).map((item,index)=><article key={item.id} className={`museum-item ${seen.has(item.id)?'museum-found':'museum-missing'} rarity-${item.rarity}`}><TreasureArt index={item.art}/><strong>{seen.has(item.id)?item.name:'Unknown relic'}</strong><small>{seen.has(item.id)?item.rarity:'Undiscovered'}</small>{seen.has(item.id)&&<span className="museum-unlocked" aria-label="Discovered">✓</span>}</article>)}</div>
 </section>;
}
export function ExchangePanel({company,mutate,onSell}:{company:CompanyState;mutate:Mutate;onSell:()=>void}){
 const d=development(company),rank=companyRank(company),parts=progress(company).parts;
 return <section className="paper-system">
  <div className="v03-intro"><strong>Goblin Exchange · Departure kits</strong><p>Purchase or craft goods with company gold or salvaged parts. Equip one kit for the next shift. A selected kit is consumed only on a successful new shift start.</p></div>
  <div className="treasure-stats"><div><span>Company treasury</span><b>{int(company.treasury)}g</b></div><div><span>Salvaged parts</span><b>{int(parts)}</b></div></div>
  <button className="secondary-action" onClick={onSell}>Sell recovered treasure ›</button>
  {SUPPLIES.map((s,index)=>{const stock=d.stock[s.id],selected=d.selectedSupply===s.id,unlocked=rank>=s.rank;
   return <article data-supply={s.id} className={`exchange-card ${selected?'exchange-selected':''}`} key={s.id}><div className="exchange-head"><AtlasArt sheet={index%2?'gear':'oddities'} index={index*5}/><div><h3>{s.name}</h3><p>{s.description}</p><small>{stock} in stock{!unlocked?` · Rank ${s.rank}`:''}</small></div></div><div className="exchange-actions"><button className="primary-action" disabled={!unlocked||company.treasury<s.gold} onClick={()=>mutate(c=>buySupply(c,s.id))}>Buy · {s.gold}g</button><button className="secondary-action" disabled={!unlocked||parts<s.parts} onClick={()=>mutate(c=>craftSupply(c,s.id))}>Craft · {s.parts} parts</button></div><button type="button" className="secondary-action" aria-pressed={selected} disabled={!stock} onClick={()=>mutate(c=>selectSupply(c,selected?null:s.id))}>{selected?'Equipped · Remove kit':'Select for next shift'}</button></article>;
  })}
 </section>;
}
export function DoctrineStrip({run}:{run:RunState}){
 if(!run.shiftPlan)return null;
 const employee=employeeDef(run.shiftPlan.employee),order=orderDef(run.shiftPlan.order);
 const ids=run.doctrineIds??[];
 return <div className="doctrine-strip"><div className="field-leader-chip"><AtlasArt {...employeeArt(run.shiftPlan.employee,run.shiftPlan.promotion)}/><span><b>{employee.name}</b><small>{order.name}</small></span></div><div className="doctrine-slots" aria-label="Active doctrines">{Array.from({length:3},(_,i)=>{const id=ids[i],def=id?DOCTRINES.find(x=>x.id===id):undefined;return <div data-tag={def?.tag.toLowerCase()} className={`doctrine-chip ${def?'doctrine-chosen':''}`} key={i} title={def?def.description:'Doctrine choice later in shift'}>{def?<AtlasArt {...doctrineArt(def.id)}/>:<span aria-hidden="true">?</span>}<small>{def?def.name:'Doctrine'}</small></div>})}</div></div>;
}
export function ShiftBuildReport({run}:{run:RunState}){
 if(!run.shiftPlan)return null;
 return <section className="build-report"><h3>Shift strategy</h3><p>{regionDef(run.shiftPlan.region).name} · {employeeDef(run.shiftPlan.employee).name}, {titles[run.shiftPlan.promotion]}</p><p>{orderDef(run.shiftPlan.order).description}</p>{(run.doctrineIds??[]).map(id=>{const def=DOCTRINES.find(d=>d.id===id);return def?<div key={id}><AtlasArt {...doctrineArt(id)}/><span><b>{def.name}</b><small>{def.description}</small></span></div>:null;})}</section>;
}
