/** v0.3 company development: employee contracts, provision stock, regional targets and archive.
 * No independent clocks, random purchases or separate storage; the company envelope owns all state. */
import type { CompanyState } from './treasure';
import { recoveredTreasure, treasureDefinition, RARITY_ORDER } from './treasure';
import type { QuarterState } from './quarter';
import type { RunBonuses } from './state';
import type { RegionId, EmployeeId, OrderId, ShiftPlan } from './shiftPlan';
import { companyRank, operations, claimBranch, branchStatus, type BranchId } from './operations';
import { progress, startingBonuses } from './progression';

export const REGION_BRANCH:Record<RegionId,BranchId>={basement:'basement',sewer:'sewers',crypt:'crypt',foundry:'forge',tower:'tower',portal:'portal'};
export const EMPLOYEE_CONTRACTS=[
 {id:'goblin',name:'Gibble the Floor Manager',role:'Guard',description:'The company’s first hire, specializing in surprise assistance to defenders.',rank:1,cost:0,art:0,home:'basement'},
 {id:'spider',name:'Miss Webber',role:'Trap',description:'Can weave an ambush out of almost any workplace hazard.',rank:1,cost:12,art:14,home:'sewer'},
 {id:'skeleton',name:'Marrow Payroll',role:'Recovery',description:'Immune to fatigue and technically immune to most labor regulations.',rank:2,cost:35,art:7,home:'crypt'},
 {id:'mimic',name:'Chester Accounts',role:'Revenue',description:'The company discovered a chest that is exceptionally good at expense claims.',rank:2,cost:45,art:26,home:'foundry'},
 {id:'slime',name:'Gloop Archivist',role:'Control',description:'Files the paperwork while holding the infrastructure together.',rank:3,cost:75,art:13,home:'tower'},
 {id:'warden',name:'Brigadier Pebble',role:'Protection',description:'Takes the gatekeeper job alarmingly literally.',rank:4,cost:180,art:15,home:'portal'},
] as const satisfies readonly {id:EmployeeId;name:string;role:string;description:string;rank:number;cost:number;art:number;home:RegionId}[];
export const EMPLOYEE_IDS=EMPLOYEE_CONTRACTS.map(e=>e.id);
export const PROMOTION_XP:readonly number[]=[10,30,65];
export const PROMOTION_GOLD:readonly number[]=[8,25,60];
export const PROMOTION_NAMES=['New Hire','Associate','Senior Specialist','Regional Expert'] as const;
export const ORDER_IDS:readonly OrderId[]=['protective','frugal','aggressive','salvage'];
export const REGION_IDS:readonly RegionId[]=['basement','sewer','crypt','foundry','tower','portal'];
export const SUPPLIES=[
 {id:'starter_cash',name:'Petty Cash Tin',description:'+10 opening gold for one shift.',rank:1,gold:7,parts:1,art:10,bonus:{gold:10}},
 {id:'repair_kit',name:'Emergency Mortar Kit',description:'+10 core HP for one shift.',rank:1,gold:9,parts:2,art:1,bonus:{coreHp:10}},
 {id:'monster_rations',name:'Monster Lunch Box',description:'+3 HP per defender for one shift.',rank:1,gold:9,parts:2,art:6,bonus:{guardHp:3}},
 {id:'lord_elixir',name:'Courageous Coffee',description:'+3 lord attack for one shift.',rank:2,gold:14,parts:3,art:2,bonus:{lordAttack:3}},
 {id:'trap_kit',name:'Acme Hazard Toolkit',description:'+2 direct room and trap damage for one shift.',rank:2,gold:15,parts:3,art:3,bonus:{trapDamage:2}},
 {id:'executive_bundle',name:'Executive Welcome Basket',description:'+8 opening gold, +8 core HP, +2 defender HP, +2 lord ATK, +1 direct trap damage for one shift.',rank:4,gold:30,parts:5,art:11,bonus:{gold:8,coreHp:8,guardHp:2,lordAttack:2,trapDamage:1}},
] as const satisfies readonly {id:string;name:string;description:string;rank:number;gold:number;parts:number;art:number;bonus:Partial<RunBonuses>}[];
export type SupplyId=typeof SUPPLIES[number]['id'];
export const SUPPLY_IDS=SUPPLIES.map(d=>d.id);

export const REGIONAL_MISSIONS=[
 {id:'basement',region:'basement',rank:1,name:'Open for Business',description:'Bank completed incidents in Basement shifts.',thresholds:[5,15,30],rewards:[8,20,50]},
 {id:'sewer',region:'sewer',rank:2,name:'Waste Recovery Initiative',description:'Deliver treasure recovered during Sewer shifts.',thresholds:[3,10,24],rewards:[15,35,85]},
 {id:'crypt',region:'crypt',rank:3,name:'The Long Goodbye',description:'Successfully defend against raids in Crypt shifts and bank the results.',thresholds:[3,10,24],rewards:[25,60,140]},
 {id:'foundry',region:'foundry',rank:4,name:'Industrial Accident Prevention',description:'Bank construction, upgrade and merchant incidents in Foundry shifts.',thresholds:[3,8,18],rewards:[50,130,300]},
 {id:'tower',region:'tower',rank:5,name:'Controlled Anomalies',description:'Bank event and fork incidents in Tower shifts.',thresholds:[3,8,18],rewards:[100,250,600]},
 {id:'portal',region:'portal',rank:6,name:'Interdimensional Collections',description:'Bank rare-or-better treasure in Portal shifts.',thresholds:[3,10,25],rewards:[250,600,1400]},
] as const satisfies readonly {id:RegionId;region:RegionId;rank:number;name:string;description:string;thresholds:readonly number[];rewards:readonly number[]}[];
export const archiveThresholds=[{count:3,gold:8},{count:8,gold:20},{count:15,gold:40},{count:25,gold:90},{count:40,gold:180},{count:60,gold:350},{count:90,gold:700}] as const;
export interface EmployeeRecord { hired:boolean; xp:number; fieldXp:number; branchCycles:number; promotion:0|1|2|3; assignment:RegionId|null }
export interface MissionProgress { progress:number; stage:number; clears:number }
export interface DevelopmentState {
 staff:Record<EmployeeId,EmployeeRecord>;
 region:RegionId; employee:EmployeeId; order:OrderId;
 stock:Record<SupplyId,number>; selectedSupply:SupplyId|null;
 purchased:Record<SupplyId,number>; crafted:Record<SupplyId,number>; consumed:Record<SupplyId,number>;
 archive:string[]; archiveStage:number;
 missions:Record<RegionId,MissionProgress>;
 spentGold:number;
 bankedRun:number; bankedThrough:number;
}
const safe=(n:number)=>{if(!Number.isSafeInteger(n)||n<0)throw new Error('Development ledger limit reached.');return n;};
const count=<K extends string>(keys:readonly K[])=>Object.fromEntries(keys.map(k=>[k,0])) as Record<K,number>;
function employee(id:EmployeeId){const d=EMPLOYEE_CONTRACTS.find(e=>e.id===id);if(!d)throw new Error('Unknown employee contract.');return d;}
function supply(id:SupplyId){const d=SUPPLIES.find(s=>s.id===id);if(!d)throw new Error('Unknown supply recipe.');return d;}
function mission(id:RegionId){const d=REGIONAL_MISSIONS.find(m=>m.id===id);if(!d)throw new Error('Unknown dungeon region.');return d;}
function newDevelopment(company:CompanyState):DevelopmentState{
 const staff=Object.fromEntries(EMPLOYEE_IDS.map(id=>[id,{hired:id==='goblin',xp:0,fieldXp:0,branchCycles:0,promotion:0,assignment:null}])) as DevelopmentState['staff'];
 const missions=Object.fromEntries(REGION_IDS.map(id=>[id,{progress:0,stage:0,clears:0}])) as DevelopmentState['missions'];
 return {staff,region:'basement',employee:'goblin',order:'protective',stock:count(SUPPLY_IDS),selectedSupply:null,purchased:count(SUPPLY_IDS),crafted:count(SUPPLY_IDS),consumed:count(SUPPLY_IDS),archive:[...new Set(company.inventory.map(i=>i.definitionId))].sort(),archiveStage:0,missions,spentGold:0,bankedRun:company.runNumber,bankedThrough:company.bankedThrough};
}
export function development(company:CompanyState):DevelopmentState{return company.development??newDevelopment(company);}
export function ensureDevelopment(company:CompanyState):CompanyState{return company.development?company:{...company,development:newDevelopment(company)};}
export function regionUnlocked(company:CompanyState,id:RegionId):boolean{return companyRank(company)>=mission(id).rank;}
export function currentShiftPlan(company:CompanyState):ShiftPlan{
 const d=development(company);
 if(!regionUnlocked(company,d.region)||!d.staff[d.employee]?.hired||d.staff[d.employee].assignment!==null)throw new Error('Select an available region and employee.');
 return {region:d.region,employee:d.employee,promotion:d.staff[d.employee].promotion,order:d.order};
}
export const selectedShiftPlan=currentShiftPlan;
export function setShiftPlan(company:CompanyState,patch:Partial<Pick<ShiftPlan,'region'|'employee'|'order'>>):CompanyState{
 if(Object.keys(patch).some(k=>!['region','employee','order'].includes(k)))throw new Error('Unknown shift plan property.');
 const d={...development(company),...patch};
 if(!REGION_IDS.includes(d.region)||!ORDER_IDS.includes(d.order)||!EMPLOYEE_IDS.includes(d.employee))throw new Error('Unknown shift plan choice.');
 const next={...company,development:d};
 currentShiftPlan(next);
 return next;
}
function spend(company:CompanyState,d:DevelopmentState,cost:number):CompanyState{
 if(company.treasury<cost)throw new Error('Not enough company gold.');
 return {...company,treasury:company.treasury-cost,development:{...d,spentGold:safe(d.spentGold+cost)}};
}
export function hireEmployee(company:CompanyState,id:EmployeeId):CompanyState{
 const d=development(company),e=employee(id),s=d.staff[id];
 if(s.hired||companyRank(company)<e.rank)throw new Error('Employee is already hired or rank locked.');
 return spend(company,{...d,staff:{...d.staff,[id]:{...s,hired:true}}},e.cost);
}
export function promotionThreshold(company:CompanyState,id:EmployeeId):number|null{return PROMOTION_XP[development(company).staff[id].promotion]??null;}
export function promotionCost(company:CompanyState,id:EmployeeId):number|null{return PROMOTION_GOLD[development(company).staff[id].promotion]??null;}
export function promotionEligible(company:CompanyState,id:EmployeeId):boolean{
 const s=development(company).staff[id],xp=promotionThreshold(company,id),cost=promotionCost(company,id);
 return s.hired&&xp!==null&&cost!==null&&s.xp>=xp&&company.treasury>=cost;
}
export function promoteEmployee(company:CompanyState,id:EmployeeId):CompanyState{
 if(!promotionEligible(company,id))throw new Error('Promotion requires more experience or resources.');
 const d=development(company),s=d.staff[id],cost=promotionCost(company,id)!;
 return spend(company,{...d,staff:{...d.staff,[id]:{...s,promotion:(s.promotion+1) as EmployeeRecord['promotion']}}},cost);
}
function trained(s:EmployeeRecord,field:number,cycles:number):EmployeeRecord{
 const fieldXp=safe(s.fieldXp+field),branchCycles=safe(s.branchCycles+cycles);
 // Paid branch work grants one XP per 20 cycles, capped relative to real field experience.
 // Claiming each cycle or all together is equivalent; no offline claim farming.
 const xp=safe(fieldXp+Math.min(Math.floor(branchCycles/20),Math.floor(fieldXp/2)+3));
 return {...s,fieldXp,branchCycles,xp};
}
export function assignedEmployee(company:CompanyState,id:BranchId):EmployeeId|null{
 if(!company.development)return null;
 const d=company.development;
 return EMPLOYEE_IDS.find(key=>d.staff[key].assignment!==null&&REGION_BRANCH[d.staff[key].assignment!]===id)??null;
}
/** Staff specialties are differentiated: home-region staff bring +25% payout; other deployments +10%. */
export function branchStaffMultiplier(company:CompanyState,id:BranchId):number{
 const key=assignedEmployee(company,id);
 return key===null?1:REGION_BRANCH[employee(key).home]===id?1.25:1.1;
}
export function trainBranchStaff(company:CompanyState,id:BranchId,cycles:number):CompanyState{
 if(!company.development||!cycles)return company;
 const key=assignedEmployee(company,id);if(!key)return company;
 const d=company.development;
 return {...company,development:{...d,staff:{...d.staff,[key]:trained(d.staff[key],0,cycles)}}};
}
export function assignEmployee(company:CompanyState,id:EmployeeId,region:RegionId|null,now:number):CompanyState{
 if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid company clock.');
 const d=development(company),s=d.staff[id];if(!s?.hired)throw new Error('Hire the employee first.');
 if(region===s.assignment)return company;
 if(region!==null&&(id===d.employee||!regionUnlocked(company,region)||!operations(company).branches[REGION_BRANCH[region]].level||assignedEmployee(company,REGION_BRANCH[region])))throw new Error('Select an idle employee and open, unstaffed branch.');
 // Settle completed cycles before the bonus changes. Reject unfinished manual cycles;
 // discard partial managed progress on reassignment (explicitly surfaced in the UI).
 const ids=new Set<BranchId>();if(s.assignment)ids.add(REGION_BRANCH[s.assignment]);if(region)ids.add(REGION_BRANCH[region]);
 let next=ensureDevelopment(company);
 for(const b of ids){
  const state=operations(next).branches[b];
  if(state.since!==null&&!state.manager&&!branchStatus(b,state,now,next).count)throw new Error('Finish the current manual branch cycle before reassigning.');
  next=claimBranch(next,b,now);
  const p=operations(next),current=p.branches[b];
  if(current.manager)next={...next,operations:{...p,branches:{...p.branches,[b]:{...current,since:Math.max(current.since??0,now)}}}};
 }
 const updated=development(next);
 return {...next,development:{...updated,staff:{...updated.staff,[id]:{...updated.staff[id],assignment:region}}}};
}
function adjustSupply(company:CompanyState,id:SupplyId,method:'purchased'|'crafted'):CompanyState{
 const d=development(company),item=supply(id);
 if(companyRank(company)<item.rank)throw new Error('Supply is rank locked.');
 if(d.stock[id]>=99)throw new Error('Supply stock is full.');
 const changed={...d,stock:{...d.stock,[id]:d.stock[id]+1},[method]:{...d[method],[id]:safe(d[method][id]+1)}};
 if(method==='purchased')return spend(company,changed,item.gold);
 const p=progress(company);if(p.parts<item.parts)throw new Error('Not enough salvage parts.');
 return {...company,progression:{...p,parts:p.parts-item.parts},development:changed};
}
export function buySupply(company:CompanyState,id:SupplyId):CompanyState{return adjustSupply(company,id,'purchased');}
export function craftSupply(company:CompanyState,id:SupplyId):CompanyState{return adjustSupply(company,id,'crafted');}
function supplyImprovesLoadout(company:CompanyState):boolean{
 const d=development(company);if(!d.selectedSupply)return true;
 const current=startingBonuses(company),without=startingBonuses({...company,development:{...d,selectedSupply:null}});
 return (Object.keys(current) as (keyof RunBonuses)[]).some(key=>current[key]>without[key]);
}
export function selectSupply(company:CompanyState,id:SupplyId|null):CompanyState{
 const d=development(company);
 if(id!==null&&(!SUPPLY_IDS.includes(id)||d.stock[id]<1))throw new Error('Buy or craft that supply first.');
 const next={...company,development:{...d,selectedSupply:id}};
 if(!supplyImprovesLoadout(next))throw new Error('That supply cannot improve this capped loadout. Save it for another shift.');
 return next;
}
export function selectedSupplyBonus(company:CompanyState):Partial<RunBonuses>{
 const d=development(company);
 return d.selectedSupply?supply(d.selectedSupply).bonus:{};
}
export function consumeSelectedSupply(company:CompanyState):CompanyState{
 const d=development(company),id=d.selectedSupply;if(!id)return company;
 if(d.stock[id]<1)throw new Error('Selected supply no longer available.');
 if(!supplyImprovesLoadout(company))throw new Error('Selected supply no longer improves this loadout. Unselect it before dispatching a shift.');
 return {...company,development:{...d,stock:{...d.stock,[id]:d.stock[id]-1},consumed:{...d.consumed,[id]:safe(d.consumed[id]+1)},selectedSupply:null}};
}
export function missionStatus(company:CompanyState,region:RegionId){
 const d=mission(region),m=development(company).missions[region];
 return {...m,nextThreshold:d.thresholds[m.stage]??null,nextReward:d.rewards[m.stage]??null};
}
function awardGold(company:CompanyState,amount:number):CompanyState{
 if(!amount)return company;
 const p=operations(company);
 return {...company,treasury:safe(company.treasury+amount),operations:{...p,earned:safe(p.earned+amount)}};
}
/** Called once after atomic bankTreasure & awardOperations for the same accepted transition.
 * previousBanked is the durable pre-transition watermark. Archived loot stays known after selling.
 */
export function awardDevelopment(company:CompanyState,previousBanked:number,quarter:QuarterState):CompanyState{
 const through=company.bankedThrough;
 if(!Number.isSafeInteger(previousBanked)||previousBanked<0||previousBanked>through)throw new Error('Invalid development checkpoint.');
 if(through<=previousBanked)return company;
 const d=company.development??newDevelopment({...company,bankedThrough:previousBanked}),plan=quarter.run.shiftPlan;
 const durable=d.bankedRun===company.runNumber?d.bankedThrough:0;
 if(through<=durable)return company;
 if(previousBanked>durable)throw new Error('Development checkpoint is out of sequence.');
 const loot=recoveredTreasure(quarter,company.runNumber).filter(i=>i.incident>durable&&i.incident<=through);
 const records=quarter.history.filter(i=>i.incident>durable&&i.incident<=through);
 const won=quarter.stage==='complete'&&quarter.outcome==='victory';
 let gold=0;
 const archive=[...new Set([...d.archive,...loot.map(i=>i.definitionId)])].sort();
 let archiveStage=d.archiveStage;
 while(archiveStage<archiveThresholds.length&&archive.length>=archiveThresholds[archiveStage]!.count){gold+=archiveThresholds[archiveStage]!.gold;archiveStage++;}
 let next={...d,archive,archiveStage,bankedRun:company.runNumber,bankedThrough:through};
 if(plan){
  const s=d.staff[plan.employee];if(!s?.hired)throw new Error('Field plan employee is no longer on payroll.');
  const victories=records.filter(i=>i.defeated).length;
  next={...next,staff:{...d.staff,[plan.employee]:trained(s,(through-durable)+victories+(won?6:0),0)}};
  const key=plan.region,m=d.missions[key],def=mission(key);
  const gain=key==='basement'?through-durable
   :key==='sewer'?loot.length
   :key==='crypt'?victories
   :key==='foundry'?records.filter(i=>['construction','upgrade','merchant'].includes(i.kind)).length
   :key==='tower'?records.filter(i=>['event','fork'].includes(i.kind)).length
   :loot.filter(i=>RARITY_ORDER[treasureDefinition(i.definitionId).rarity]>=RARITY_ORDER.rare).length;
  const progress=safe(m.progress+gain);let stage=m.stage;
  while(stage<def.thresholds.length&&progress>=def.thresholds[stage]!){gold+=def.rewards[stage]!;stage++;}
  next={...next,missions:{...d.missions,[key]:{progress,stage,clears:safe(m.clears+(won?1:0))}}};
 }
 return awardGold({...company,development:next},gold);
}

// Exact-key validation; historical company schemas intentionally don't initialize this state.
function object(value:unknown,keys:readonly string[]):Record<string,unknown>{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid development record.');
 const r=value as Record<string,unknown>;
 if(Object.keys(r).length!==keys.length||!keys.every(k=>Object.hasOwn(r,k)))throw new Error('Unexpected development fields.');
 return r;
}
function integer(v:unknown,max=Number.MAX_SAFE_INTEGER):number{
 if(typeof v!=='number'||!Number.isSafeInteger(v)||v<0||v>max)throw new Error('Invalid development ledger number.');
 return v;
}
function enumValue<K extends string>(v:unknown,keys:readonly K[]):K{
 if(typeof v!=='string'||!keys.includes(v as K))throw new Error('Invalid development selection.');
 return v as K;
}
export function parseDevelopment(value:unknown,company:CompanyState):DevelopmentState{
 const d=object(value,['staff','region','employee','order','stock','selectedSupply','purchased','crafted','consumed','archive','archiveStage','missions','spentGold','bankedRun','bankedThrough']);
 const rawStaff=object(d.staff,EMPLOYEE_IDS),rawMissions=object(d.missions,REGION_IDS);
 const staff={} as DevelopmentState['staff'],missions={} as DevelopmentState['missions'];
 const occupied=new Set<RegionId>();let cost=0,totalClears=0;
 for(const def of EMPLOYEE_CONTRACTS){
  const s=object(rawStaff[def.id],['hired','xp','fieldXp','branchCycles','promotion','assignment']);
  const hired=s.hired;if(typeof hired!=='boolean'||(def.id==='goblin'&&!hired))throw new Error('Invalid employee contract.');
  const promotion=integer(s.promotion,3) as EmployeeRecord['promotion'],fieldXp=integer(s.fieldXp),branchCycles=integer(s.branchCycles),xp=integer(s.xp);
  const assignment=s.assignment===null?null:enumValue(s.assignment,REGION_IDS);
  if(xp!==fieldXp+Math.min(Math.floor(branchCycles/20),Math.floor(fieldXp/2)+3)||(promotion&&xp<PROMOTION_XP[promotion-1]!))throw new Error('Invalid promotion or experience.');
  if(!hired&&(xp||fieldXp||promotion||branchCycles||assignment!==null))throw new Error('Unhired employee has experience.');
  if(hired){if(companyRank(company)<def.rank)throw new Error('Employee exceeds company rank.');cost+=def.cost;for(let i=0;i<promotion;i++)cost+=PROMOTION_GOLD[i]!;}
  if(assignment!==null){if(occupied.has(assignment)||!regionUnlocked(company,assignment)||!operations(company).branches[REGION_BRANCH[assignment]].level)throw new Error('Invalid or duplicate employee assignment.');occupied.add(assignment);}
  staff[def.id]={hired,xp,fieldXp,branchCycles,promotion,assignment};
 }
 for(const def of REGIONAL_MISSIONS){
  const m=object(rawMissions[def.id],['progress','stage','clears']),progress=integer(m.progress),stage=integer(m.stage,def.thresholds.length),clears=integer(m.clears,company.runNumber);
  if(stage!==def.thresholds.filter(n=>progress>=n).length||(!regionUnlocked(company,def.id)&&(progress||clears)))throw new Error('Invalid regional mission progress.');
  totalClears+=clears;missions[def.id]={progress,stage,clears};
 }
 if(totalClears>company.runNumber)throw new Error('More region clears than shifts.');
 const stock=count(SUPPLY_IDS),purchased=count(SUPPLY_IDS),crafted=count(SUPPLY_IDS),consumed=count(SUPPLY_IDS);
 const rawStock=object(d.stock,SUPPLY_IDS),rawPurchased=object(d.purchased,SUPPLY_IDS),rawCrafted=object(d.crafted,SUPPLY_IDS),rawConsumed=object(d.consumed,SUPPLY_IDS);
 for(const def of SUPPLIES){
  const id=def.id;stock[id]=integer(rawStock[id],99);purchased[id]=integer(rawPurchased[id]);crafted[id]=integer(rawCrafted[id]);consumed[id]=integer(rawConsumed[id]);
  if(stock[id]!==purchased[id]+crafted[id]-consumed[id]||((purchased[id]||crafted[id])&&companyRank(company)<def.rank))throw new Error('Invalid supply stock.');
  cost+=purchased[id]*def.gold;
 }
 const bankedRun=integer(d.bankedRun),bankedThrough=integer(d.bankedThrough,15);
 if(bankedRun!==company.runNumber||bankedThrough!==company.bankedThrough)throw new Error('Development and treasury checkpoint do not agree.');
 const spentGold=integer(d.spentGold);if(spentGold!==cost)throw new Error('Development gold spending does not balance.');
 if(!Array.isArray(d.archive)||d.archive.length>500||d.archive.some(id=>typeof id!=='string')||new Set(d.archive).size!==d.archive.length)throw new Error('Invalid treasure archive.');
 const archive=(d.archive as string[]).map(id=>treasureDefinition(id).id).sort();
 const archiveStage=integer(d.archiveStage,archiveThresholds.length);
 if(archiveStage>archiveThresholds.filter(t=>archive.length>=t.count).length||company.inventory.some(item=>!archive.includes(item.definitionId)))throw new Error('Invalid archive reward progress.');
 const region=enumValue(d.region,REGION_IDS),employeeId=enumValue(d.employee,EMPLOYEE_IDS),order=enumValue(d.order,ORDER_IDS),selectedSupply=d.selectedSupply===null?null:enumValue(d.selectedSupply,SUPPLY_IDS);
 if(!regionUnlocked(company,region)||!staff[employeeId].hired||staff[employeeId].assignment!==null||(selectedSupply!==null&&stock[selectedSupply]<1))throw new Error('Invalid deployed employee or selected supply.');
 return {staff,region,employee:employeeId,order,stock,selectedSupply,purchased,crafted,consumed,archive,archiveStage,missions,spentGold,bankedRun,bankedThrough};
}
