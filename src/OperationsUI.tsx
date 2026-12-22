import { useEffect,useState } from 'react';
import { TreasureArt } from './CompanyUI';
import { AtlasArt, branchArt, employeeArt } from './V03Art';
import { assignedEmployee, EMPLOYEE_CONTRACTS, development, REGION_BRANCH } from './engine/development';
import type { RegionId } from './engine/shiftPlan';
import { BRANCHES,BRANCH_LEVEL_CAP,MANAGER_LEVEL_CAP,RESEARCH,RESEARCH_CAP,RANKS,CONTRACTS,operations,companyRank,branchStatus,branchPay,branchCost,managerCost,researchCost,claimable,contractUnlocked,type BranchId,type ResearchId } from './engine/operations';
import type { CompanyState } from './engine/treasure';

export function useCompanyClock(active=true){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{if(!active)return;const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,250);return()=>clearInterval(timer)},[active]);
 return now;
}
const num=(x:number)=>x.toLocaleString('en-US');
export function RankBanner({company}:{company:CompanyState}){
 const p=operations(company),rank=companyRank(company),next=RANKS[rank];
 return <div className="rank-banner"><div><strong>{RANKS[rank-1]!.name}</strong><span>Rank {rank}/{RANKS.length} · {num(p.reputation)} reputation</span></div><TreasureArt index={11}/>{next&&<><progress aria-label="Company reputation" max={next.xp} value={Math.min(next.xp,p.reputation)}/><small>{next.xp-p.reputation} reputation to {next.name}</small></>}{!next&&<small>Executive rank achieved. Build your empire!</small>}</div>;
}
export function ContractPicker({company,tier,onChange}:{company:CompanyState;tier:number;onChange:(n:number)=>void}){
 return <div className="contract-picker"><label htmlFor="contract">Shift contract</label><select id="contract" value={tier} onChange={e=>onChange(Number(e.target.value))}>{CONTRACTS.map((d,i)=><option key={d.name} value={i+1} disabled={!contractUnlocked(company,i+1)}>{d.name}{contractUnlocked(company,i+1)?'':` · Rank ${d.rank}`}</option>)}</select><small>{CONTRACTS[tier-1]?.description} Checkpoint reputation & salary ×{tier}.</small></div>;
}
type Action='start'|'claim'|'level'|'manager';
export function OperationsPanel({company,onAction,onClaimAll,onResearch}:{company:CompanyState;onAction:(id:BranchId,action:Action)=>void;onClaimAll:()=>void;onResearch:()=>void}){
 const now=useCompanyClock(),p=operations(company),rank=companyRank(company),total=claimable(company,now);
 const [confirm,setConfirm]=useState<{id:BranchId;action:'level'|'manager'}|null>(null);
 return <section className="company-panel operations-panel" aria-label="Dungeon operations">
  <RankBanner company={company}/>
  <div className="treasure-stats"><div><span>Company gold</span><b>{num(company.treasury)}g</b></div><div><span>Outstanding revenue</span><b>{num(total)}g</b></div></div>
  <button className="primary-action revenue-claim" disabled={!total} onClick={onClaimAll}>Collect all · {num(total)}g</button>
  <button className="secondary-action" onClick={onResearch}>Research & development ›</button>
  <p className="field-hint">Start a manual cycle and collect its revenue. Hire a dungeon lord at branch level 3 to automate cycles, including up to 8 hours away. Staff assigned in Monster Resources boost payouts and earn work experience. Every fifth branch level doubles production. Collect before upgrades; upgrades restart the next cycle.</p>
  {BRANCHES.map(d=>{
   const s=p.branches[d.id],pending=branchStatus(d.id,s,now,company),unlocked=rank>=d.rank,levelCost=branchCost(company,d.id),hireCost=managerCost(company,d.id),working=s.since!==null&&!s.manager&&!pending.count;
   const rid=(Object.keys(REGION_BRANCH) as RegionId[]).find(r=>REGION_BRANCH[r]===d.id)!;
   const assigned=assignedEmployee(company,d.id),staff=assigned?EMPLOYEE_CONTRACTS.find(e=>e.id===assigned):undefined;
   const canLevel=unlocked&&s.level<BRANCH_LEVEL_CAP&&s.level<rank*5&&!working&&company.treasury+pending.gold>=levelCost;
   const canHire=s.level>=3&&s.manager<Math.min(MANAGER_LEVEL_CAP,rank)&&!working&&company.treasury+pending.gold>=hireCost;
   return <article className={`branch-card ${!unlocked?'branch-locked':''} ${pending.gold?'branch-ready':''}`} key={d.id}>
    <div className="branch-heading"><AtlasArt {...branchArt(rid,s.level)} className="branch-cover-illustration"/><div><strong>{d.name}</strong><small>{s.level?`Level ${s.level}/${BRANCH_LEVEL_CAP} · ${num(branchPay(d.id,s,company))}g / ${(pending.cycle/1000).toFixed(1)}s`:`Open at rank ${d.rank}`}</small></div>{s.manager>0&&<span className="manager-badge">AUTO</span>}</div>
    {!s.level?<><p>{d.description}</p><button className="secondary-action" disabled={!canLevel} onClick={()=>setConfirm({id:d.id,action:'level'})}>{unlocked?`Open branch · ${num(levelCost)}g`:`Unlocks at rank ${d.rank}`}</button></>:<>
     <div className="branch-cycle"><progress aria-label={`${d.name} cycle`} max={1} value={pending.progress}/><b>{pending.gold?`+${num(pending.gold)}g ready`:s.since!==null?`${Math.ceil(pending.remaining/1000)}s`:'Idle'}</b></div>
     <div className="branch-actions"><button className="primary-action" disabled={s.manager?pending.gold===0:working} onClick={()=>onAction(d.id,pending.gold?'claim':'start')}>{pending.gold?`Collect ${num(pending.gold)}g`:s.manager?'Automated':working?'Working…':'Start cycle'}</button><button className="secondary-action" disabled={!canLevel} onClick={()=>setConfirm({id:d.id,action:'level'})}>{s.level===BRANCH_LEVEL_CAP?'Max level':s.level>=rank*5?'Rank locked':`Level +1 · ${num(levelCost)}g`}</button></div>
     <div className="manager-row"><div><strong>{d.manager}</strong><small>{s.manager?`Manager Lv. ${s.manager}/5 · faster cycles + higher payout`:'Manager unlocks at branch Lv. 3'}</small></div><button className="treasure-action" disabled={!canHire} onClick={()=>setConfirm({id:d.id,action:'manager'})}>{s.manager===5?'Max':s.manager>=rank?'Rank locked':`${s.manager?'Train':'Hire'} · ${num(hireCost)}g`}</button></div>
     {staff&&assigned&&<div className="branch-employee"><AtlasArt {...employeeArt(assigned,development(company).staff[assigned].promotion)}/><div><strong>{staff.name}</strong><small>{staff.home===rid?'Home branch specialist · +25% base payout':'Assigned staff · +10% base payout'} · earns work XP</small></div></div>}
     <small className="branch-lifetime">{num(s.lifetime)}g collected lifetime · next production milestone Lv. {Math.min(25,5*(Math.floor(s.level/5)+1))}</small>
    </>}
    {confirm?.id===d.id&&<div className="item-confirm"><strong>{confirm.action==='level'?(s.level?'Expand branch?':'Open branch?'):(s.manager?'Train manager?':'Hire manager?')}</strong><span>Cost {num(confirm.action==='level'?levelCost:hireCost)}g. Collect completed cycles first; partial time resets.</span><div><button className="secondary-action" onClick={()=>setConfirm(null)}>Cancel</button><button className="primary-action" disabled={confirm.action==='level'?!canLevel:!canHire} onClick={()=>{onAction(d.id,confirm.action);setConfirm(null)}}>Confirm</button></div></div>}
   </article>
  })}
 </section>;
}
export function ResearchPanel({company,onBuy}:{company:CompanyState;onBuy:(id:ResearchId)=>void}){
 const p=operations(company),rank=companyRank(company);
 return <section className="company-panel" aria-label="Corporate research">
 <RankBanner company={company}/><div className="treasure-stats"><div><span>Company gold</span><b>{num(company.treasury)}g</b></div><div><span>Research levels</span><b>{Object.values(p.research).reduce((a,b)=>a+b,0)}/40</b></div></div>
 <p className="field-hint">Unlock research at rank 2. Each new rank opens two more levels per track. Research stacks with basic upgrades and equipment on the next shift.</p>
 {RESEARCH.map(d=>{const level=p.research[d.id],cost=researchCost(company,d.id),cap=Math.min(RESEARCH_CAP,(rank-1)*2);return <article className="company-upgrade" key={d.id}><TreasureArt index={d.art}/><div><strong>{d.name}</strong><p>{d.description}</p><small>Level {level}/{RESEARCH_CAP} · Available cap {cap}</small><progress aria-label={d.name} max={10} value={level}/></div><button className="treasure-action" disabled={level>=cap||company.treasury<cost} onClick={()=>onBuy(d.id)}>{level>=RESEARCH_CAP?'Max':level>=cap?'Rank locked':`${num(cost)}g`}</button></article>})}
 </section>;
}
