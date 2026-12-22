import { CampaignLink } from './CampaignUI';
import { campaign } from './engine/campaign';
import { type ReactNode } from 'react';
import { PaperArt } from './Board';
import { TreasureArt } from './CompanyUI';
import { AtlasArt, branchArt, employeeArt } from './V03Art';
import { development, REGION_BRANCH, REGIONAL_MISSIONS, SUPPLIES } from './engine/development';
import { BRANCHES, claimable, companyRank, operations, RANKS, CONTRACTS } from './engine/operations';
import { progress } from './engine/progression';
import type { CompanyState } from './engine/treasure';
import type { QuarterState } from './engine/quarter';
import { REGIONS, EMPLOYEES, ORDERS } from './engine/shiftPlan';
import { CONTENT } from './engine/content';

export type HomePanel = 'warehouse'|'market'|'company'|'operations'|'research'|'deployment'|'staff'|'archive'|'exchange'|'campaign'|null;
type HomeTab = 'operations'|'crew'|'hq'|'trade'|'archive';
export function homeTab(panel:HomePanel):HomeTab {
  switch(panel){
    case 'operations':case 'research':case 'company':return 'operations';
    case 'staff':return 'crew';
    case 'warehouse':case 'market':case 'exchange':return 'trade';
    case 'archive':return 'archive';
    default:return 'hq';
  }
}
const num=(value:number)=>value.toLocaleString('en-US');
const tabs:readonly {id:HomeTab;name:string;panel:HomePanel;icon:ReactNode}[]=[
  {id:'operations',name:'Empire',panel:'operations',icon:<TreasureArt index={4}/>},
  {id:'crew',name:'Crew',panel:'staff',icon:<AtlasArt sheet="poses-a" index={20}/>},
  {id:'hq',name:'HQ',panel:null,icon:<PaperArt index={11}/>},
  {id:'trade',name:'Market',panel:'exchange',icon:<TreasureArt index={10}/>},
  {id:'archive',name:'Museum',panel:'archive',icon:<AtlasArt sheet="oddities" index={35}/>},
];
export function CompanyHUD({company,onHome,onDeployment,isHome}:{company:CompanyState;onHome:()=>void;onDeployment:()=>void;isHome:boolean}){
  const rank=companyRank(company),rep=operations(company).reputation,next=RANKS[rank];
  return <header className="company-hud">
    <button type="button" className="hud-identity" onClick={onHome} aria-label="Return to headquarters">
      <span className="hud-avatar"><PaperArt index={11}/><b>{rank}</b></span>
      <span><strong>{RANKS[rank-1]!.name}</strong><span className="hud-track"><i style={{width:`${next?Math.max(0,Math.min(100,(rep-RANKS[rank-1]!.xp)/(next.xp-RANKS[rank-1]!.xp)*100)):100}%`}}/></span><small>{next?`${num(rep)} / ${next.xp} rep`:'Max rank'}</small></span>
    </button>
    <div className="hud-wallet">
      <span className="currency" aria-label={`Company treasury: ${company.treasury} gold`}><TreasureArt index={8}/><b>{num(company.treasury)}</b></span>
      <span className="currency" aria-label={`Salvaged parts: ${progress(company).parts}`}><TreasureArt index={7}/><b>{num(progress(company).parts)}</b></span>
    </div>
    {isHome&&<button type="button" className="hud-settings" onClick={onDeployment} aria-label="Shift settings">⚙</button>}
  </header>
}
export function HomeNav({panel,company,now,onOpen}:{panel:HomePanel;company:CompanyState;now:number;onOpen:(p:HomePanel)=>void}){
  const active=homeTab(panel),pending=claimable(company,now);
  return <nav className="native-nav" aria-label="Company navigation">
    {tabs.map(t=><button type="button" key={t.id} className={`native-tab tab-${t.id} ${active===t.id?'tab-active':''}`} aria-current={active===t.id?'page':undefined} onClick={()=>onOpen(t.panel)}>
      <span className="tab-icon">{t.icon}{t.id==='operations'&&pending>0&&<i className="tab-dot" aria-label="Revenue ready"/>}</span><span>{t.name}</span>
    </button>)}
  </nav>
}

const pageTitles:Record<NonNullable<HomePanel>,string>={operations:'Dungeon empire',company:'Company power',research:'Research lab',staff:'Monster Resources',warehouse:'Your warehouse',exchange:'Goblin Exchange',market:'Sell treasure',archive:'Relic museum',deployment:'Plan your shift',campaign:'Dungeon campaign'};
const pageTabs:Partial<Record<HomeTab,readonly {id:NonNullable<HomePanel>;label:string}[]>>={operations:[{id:'operations',label:'Branches'},{id:'company',label:'Upgrades'},{id:'research',label:'Research'}],trade:[{id:'exchange',label:'Supplies'},{id:'market',label:'Sell'},{id:'warehouse',label:'Warehouse'}]};
export function HomePageHeading({panel,onOpen}:{panel:NonNullable<HomePanel>;onOpen:(p:HomePanel)=>void}){
 const subtabs=panel==='deployment'?undefined:pageTabs[homeTab(panel)];
 return <div className="native-page-heading">
  <div className="page-heading-line">{(panel==='deployment'||panel==='campaign')&&<button className="page-back" type="button" onClick={()=>onOpen(null)} aria-label="Back to headquarters">‹</button>}<h1 tabIndex={-1} id="page-title">{pageTitles[panel]}</h1></div>
  {subtabs&&<nav className="native-segments" aria-label={homeTab(panel)==='operations'?'Empire sections':'Marketplace sections'}>{subtabs.map(t=><button key={t.id} type="button" aria-current={t.id===panel?'page':undefined} onClick={()=>onOpen(t.id)}>{t.label}</button>)}</nav>}
 </div>
}

/** The dashboard's goals are derived from actual company and active-run state;
 * no simulated revenue, fake completion or UI-only rewards. */
export function headquartersGoal(company:CompanyState,quarter:QuarterState|null){
 const d=development(company),p=operations(company),rank=companyRank(company),nextRank=RANKS[rank];
 const active=quarter&&quarter.stage!=='complete'?quarter.run.shiftPlan?.region:undefined;
 const region=active??d.region,spec=REGIONAL_MISSIONS.find(m=>m.region===region)!,mission=d.missions[region],threshold=spec.thresholds[mission.stage],reward=spec.rewards[mission.stage];
 return {region,spec,mission,threshold,reward,nextRank,rank,rep:p.reputation,nextRegion:REGIONS[rank],active:!!active};
}
export function Headquarters({company,quarter,now,contractTier,headingRef,onOpen,onClaim,onResume,onStart,notice}:{company:CompanyState;quarter:QuarterState|null;now:number;contractTier:number;headingRef:React.RefObject<HTMLHeadingElement|null>;onOpen:(p:HomePanel)=>void;onClaim:()=>void;onResume:()=>void;onStart:()=>void;notice?:ReactNode}){
 const d=development(company),p=operations(company),goal=headquartersGoal(company,quarter),region=REGIONS.find(r=>r.id===d.region)!,active=quarter&&quarter.stage!=='complete',liveRegion=REGIONS.find(r=>r.id===quarter?.run.shiftPlan?.region)?.name??CONTENT.region.name;
 const employee=EMPLOYEES.find(e=>e.id===d.employee)!,supply=SUPPLIES.find(s=>s.id===d.selectedSupply),order=ORDERS.find(o=>o.id===d.order)!;
 const pending=claimable(company,now),branch=p.branches[REGION_BRANCH[d.region]];
 return <div className="headquarters-view">
  <section className="hq-world" aria-label="Dungeon Company Headquarters">
   <div className="hq-world-art" aria-hidden="true"/>
   <div className="hq-world-shade" aria-hidden="true"/>
   <div className="hq-world-content">
    <h1 id="start-title" ref={headingRef} tabIndex={-1}>Dungeon Architect</h1>
    <div className="hq-world-spacer"/>
    {pending>0&&<button type="button" className="floating-revenue" onClick={onClaim}><TreasureArt index={8}/><span>Revenue ready<strong>+{num(pending)}g</strong></span><b>Collect</b></button>}
    <div className="shift-ticket">
     <div className="ticket-heading"><span className="ticket-badge">{active?'In progress':quarter?'Last shift complete':'Next expedition'}</span>{active&&<span>Phase {quarter.run.shift}/3</span>}</div>
     <div className="ticket-main"><AtlasArt {...branchArt(active?quarter.run.shiftPlan?.region??d.region:d.region,branch.level)}/><div><strong>{active?liveRegion:region.name}</strong><small>{active?`Incident ${quarter.run.incident}/15 · ${quarter.history.length} complete`:`${CONTRACTS[contractTier-1]?.name} · 15 incidents`}</small></div></div>
     {active&&<progress aria-label="Shift progress" value={quarter.history.length} max={15}/>}
     <div className="hq-play-row">{active?<button type="button" className="primary-action hq-play" onClick={onResume}>▶ Resume shift</button>:<button type="button" className="primary-action hq-play" onClick={onStart}>▶ Play</button>}
      {quarter&&<button type="button" className="hq-new" onClick={active?onStart:onResume}>{active?'New shift':'Last results'}</button>}
     </div>
    </div>
   </div>
  </section>
  <section className="hq-briefing" aria-label="Company objectives">
    {notice}
    <CampaignLink company={company} onOpen={()=>onOpen('campaign')}/>
    <button className="hq-event-link" onClick={()=>onOpen('campaign')}><TreasureArt index={10}/><span><strong>Company events</strong><small>Carnival · {campaign(company).carnival} tickets / Relay · {campaign(company).relay} wins</small></span><b>›</b></button>
    <button type="button" className="hq-loadout" onClick={()=>onOpen('deployment')} aria-label="Configure next shift deployment">
      <AtlasArt {...employeeArt(d.employee,d.staff[d.employee].promotion)}/><span><strong>Next shift loadout</strong><small>{employee.name} · {order.name}{supply?` · ${supply.name}`:''}</small></span><b>›</b>
    </button>
    <div className="hq-goal">
      <button type="button" className="goal-link" onClick={()=>onOpen('deployment')}><TreasureArt index={11}/><span><small>{goal.active?'Current region mission':'Next region mission'}</small><strong>{goal.spec.name}</strong></span><b>{goal.reward!==undefined?`+${num(goal.reward)}g`:'Complete'} ›</b></button>
      <div className="goal-progress"><progress aria-label={goal.spec.name} max={goal.threshold??1} value={goal.threshold===undefined?1:Math.min(goal.mission.progress,goal.threshold)}/><span>{goal.threshold===undefined?'All milestones':`${goal.mission.progress}/${goal.threshold}`}</span></div>
      <p>{goal.threshold===undefined?'All regional milestones banked.':goal.spec.description}</p>
    </div>
    <div className="hq-next-unlock">
      {goal.nextRank&&goal.nextRegion?<button type="button" onClick={()=>onOpen('deployment')}><AtlasArt {...branchArt(goal.nextRegion.id,0)}/><span><strong>Next region · {goal.nextRegion.name}</strong><small>{Math.max(0,goal.nextRank.xp-goal.rep)} reputation to unlock</small></span><b>›</b></button>:<button type="button" onClick={()=>onOpen('archive')}><AtlasArt sheet="oddities" index={35}/><span><strong>Complete the collection</strong><small>{d.archive.length}/98 discovered</small></span><b>›</b></button>}
      <button type="button" onClick={()=>onOpen('operations')} aria-label="Manage dungeon empire"><AtlasArt {...branchArt(d.region,branch.level)}/><span><strong>{BRANCHES.filter(b=>p.branches[b.id].level>0).length} active branches</strong><small>{pending>0?`${num(pending)}g ready to collect`:'Grow passive revenue'}</small></span><b>›</b></button>
    </div>
  </section>
 </div>
}
