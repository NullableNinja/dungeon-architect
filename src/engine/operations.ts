import type { CompanyState } from './treasure';
import type { RunBonuses } from './state';
import { branchStaffMultiplier, trainBranchStaff } from './development';

export const OFFLINE_CAP_MS=8*60*60*1000;
export const BRANCH_LEVEL_CAP=25;
export const MANAGER_LEVEL_CAP=5;
export const RESEARCH_CAP=10;
export const BRANCHES=[
 {id:'basement',name:'Abandoned Basement',manager:'Grumble Ledgerbottom',art:10,rank:1,open:0,base:8,cycle:8,payout:3,hire:35,description:'A humble basement with an ambitious toll booth.'},
 {id:'sewers',name:'Sewer Services',manager:'Sludge McInvoice',art:6,rank:2,open:60,base:18,cycle:16,payout:9,hire:100,description:'Unexpectedly profitable drainage and adventurer disposal.'},
 {id:'crypt',name:'Crypt & Co.',manager:'Baron Boneyard',art:4,rank:3,open:200,base:45,cycle:30,payout:25,hire:280,description:'A growth industry for the already deceased.'},
 {id:'forge',name:'Infernal Foundry',manager:'Ember Ironclerk',art:0,rank:4,open:650,base:120,cycle:48,payout:70,hire:750,description:'Industrial-scale production of unfortunate surprises.'},
 {id:'tower',name:'Anomalous Tower',manager:'Professor Misfile',art:2,rank:5,open:1800,base:320,cycle:75,payout:200,hire:2100,description:'Magical research with questionable safety paperwork.'},
 {id:'portal',name:'Portal Logistics',manager:'Void, Acting Director',art:9,rank:6,open:5500,base:900,cycle:110,payout:600,hire:6000,description:'The multiverse has an untapped market for dungeons.'},
] as const;
export type BranchId=typeof BRANCHES[number]['id'];
export const RANKS=[{name:'Sole Proprietor',xp:0},{name:'Branch Supervisor',xp:12},{name:'Dungeon Director',xp:40},{name:'Regional Overlord',xp:100},{name:'Executive Menace',xp:220},{name:'Interdimensional CEO',xp:450}] as const;
export const CONTRACTS=[
 {name:'Standard',rank:1,threat:0,description:'The classic dungeon shift.'},
 {name:'Hazardous',rank:2,threat:1,description:'Stronger adventurers and better rewards.'},
 {name:'Veteran',rank:3,threat:2,description:'Experienced raiders with better treasure.'},
 {name:'Nightmare',rank:4,threat:3,description:'Serious threats to your growing empire.'},
 {name:'Catastrophic',rank:5,threat:4,description:'For heavily upgraded dungeons.'},
 {name:'Corporate Apocalypse',rank:6,threat:5,description:'The final prototype contract tier.'},
] as const;
export const RESEARCH=[
 {id:'logistics',name:'Logistics Network',art:8,base:65,description:'+4 starting gold per level'},
 {id:'masonry',name:'Reinforced Architecture',art:1,base:75,description:'+5 core HP per level'},
 {id:'tactics',name:'Executive Combat Training',art:0,base:100,description:'+1 lord ATK and +1 defender HP per level'},
 {id:'engineering',name:'Applied Trap Engineering',art:3,base:90,description:'+1 entry damage per level'},
] as const;
export type ResearchId=typeof RESEARCH[number]['id'];
export interface BranchState { level:number; manager:number; since:number|null; lifetime:number }
export interface OperationsState {
 reputation:number; victories:number; earned:number; spentGold:number;
 branches:Record<BranchId,BranchState>;
 research:Record<ResearchId,number>;
 gear:[string|null,string|null];
}
const blankBranch=():BranchState=>({level:0,manager:0,since:null,lifetime:0});
export function newOperations(company:CompanyState):OperationsState {
 const branches=Object.fromEntries(BRANCHES.map(d=>[d.id,blankBranch()])) as OperationsState['branches'];
 branches.basement.level=1;
 return {reputation:Math.min(450,Math.max(0,company.runNumber-1)*8+company.bankedThrough),victories:0,earned:0,spentGold:0,branches,research:{logistics:0,masonry:0,tactics:0,engineering:0},gear:[null,null]};
}
export function operations(company:CompanyState):OperationsState{return company.operations??newOperations(company);}
export function ensureOperations(company:CompanyState):CompanyState{return company.operations?company:{...company,operations:newOperations(company)};}
export function companyRank(company:CompanyState):number {return RANKS.filter(r=>operations(company).reputation>=r.xp).length;}
export function gearSlots(company:CompanyState):number{return company.operations?companyRank(company)>=4?3:companyRank(company)>=2?2:1:1;}
export function contractUnlocked(company:CompanyState,tier:number):boolean{return Number.isInteger(tier)&&tier>=1&&tier<=CONTRACTS.length&&companyRank(company)>=CONTRACTS[tier-1]!.rank;}
const validTime=(now:number)=>{if(!Number.isSafeInteger(now)||now<0)throw new Error('Invalid company clock.');return now;};
function def(id:BranchId){const d=BRANCHES.find(b=>b.id===id);if(!d)throw new Error('Unknown branch.');return d;}
function safe(value:number){if(!Number.isSafeInteger(value)||value<0)throw new Error('Company ledger limit reached.');return value;}
export function branchCycle(id:BranchId,s:BranchState):number {return Math.round(def(id).cycle*1000/(1+.2*s.manager));}
export function branchPay(id:BranchId,s:BranchState,company?:CompanyState):number {
 const pay=Math.floor(def(id).payout*s.level*2**Math.floor(s.level/5)*(1+.25*s.manager));
 const multiplier=company?branchStaffMultiplier(company,id):1;
 return pay>0&&multiplier>1?pay+Math.max(1,Math.floor(pay*(multiplier-1))):pay;
}
export function branchCost(company:CompanyState,id:BranchId):number {
 const s=operations(company).branches[id],d=def(id);
 return s.level===0?d.open:Math.ceil(d.base*1.42**(s.level-1));
}
export function managerCost(company:CompanyState,id:BranchId):number {
 return Math.ceil(def(id).hire*2.6**operations(company).branches[id].manager);
}
export function branchStatus(id:BranchId,s:BranchState,now:number,company?:CompanyState){
 validTime(now);
 const cycle=branchCycle(id,s),elapsed=s.since===null?0:Math.max(0,Math.min(OFFLINE_CAP_MS,now-s.since));
 const count=s.since===null||s.level===0?0:s.manager?Math.floor(elapsed/cycle):Math.min(1,Math.floor(elapsed/cycle));
 return {cycle,count,gold:count*branchPay(id,s,company),progress:s.since===null?0:s.manager?(elapsed%cycle)/cycle:Math.min(1,elapsed/cycle),remaining:s.since===null?cycle:Math.max(0,s.manager?cycle-elapsed%cycle:cycle-elapsed)};
}
export function claimable(company:CompanyState,now:number):number{return BRANCHES.reduce((n,d)=>n+branchStatus(d.id,operations(company).branches[d.id],now,company).gold,0);}
function setBranch(company:CompanyState,id:BranchId,state:BranchState):CompanyState {
 const p=operations(company);return {...company,operations:{...p,branches:{...p.branches,[id]:state}}};
}
export function startBranch(company:CompanyState,id:BranchId,now:number):CompanyState{
 validTime(now);const s=operations(company).branches[id];if(!s.level||s.manager||s.since!==null)throw new Error('This branch cannot begin another cycle.');
 return setBranch(company,id,{...s,since:now});
}
export function claimBranch(company:CompanyState,id:BranchId,now:number):CompanyState{
 const p=operations(company),s=p.branches[id],status=branchStatus(id,s,now,company);
 if(!status.gold)return company;
 // Managed cycles retain unconsumed time; time beyond the offline cap is discarded.
 const nextSince=s.manager?(now-s.since!>OFFLINE_CAP_MS?now:s.since!+status.count*status.cycle):null;
 return trainBranchStaff({...company,treasury:safe(company.treasury+status.gold),operations:{...p,earned:safe(p.earned+status.gold),branches:{...p.branches,[id]:{...s,since:nextSince,lifetime:safe(s.lifetime+status.gold)}}}},id,status.count);
}
export function claimAll(company:CompanyState,now:number):CompanyState{return BRANCHES.reduce((c,d)=>claimBranch(c,d.id,now),company);}
function spend(company:CompanyState,cost:number):CompanyState{
 const p=operations(company);if(company.treasury<cost)throw new Error('Not enough company gold.');
 return {...company,treasury:company.treasury-cost,operations:{...p,spentGold:safe(p.spentGold+cost)}};
}
export function levelBranch(company:CompanyState,id:BranchId,now:number):CompanyState{
 validTime(now);const d=def(id),p=operations(company),s=p.branches[id];
 if(companyRank(company)<d.rank||s.level>=BRANCH_LEVEL_CAP||s.level>=companyRank(company)*5)throw new Error('Branch locked or at maximum level.');
 if(s.since!==null&&!s.manager&&branchStatus(id,s,now).count===0)throw new Error('Finish the current manual cycle first.');
 const cost=branchCost(company,id);const c=spend(claimBranch(company,id,now),cost),current=operations(c).branches[id];
 return setBranch(c,id,{...current,level:current.level+1,since:current.manager?Math.max(now,current.since??0):null});
}
export function hireManager(company:CompanyState,id:BranchId,now:number):CompanyState{
 validTime(now);const s=operations(company).branches[id];
 if(s.level<3||s.manager>=Math.min(MANAGER_LEVEL_CAP,companyRank(company)))throw new Error('Managers require branch level 3 and max out at level 5.');
 if(s.since!==null&&!s.manager&&branchStatus(id,s,now).count===0)throw new Error('Finish the current manual cycle first.');
 const c=spend(claimBranch(company,id,now),managerCost(company,id)),current=operations(c).branches[id];
 return setBranch(c,id,{...current,manager:current.manager+1,since:Math.max(now,current.since??0)});
}
export function researchCost(company:CompanyState,id:ResearchId):number{
 const d=RESEARCH.find(r=>r.id===id);if(!d)throw new Error('Unknown research.');
 return Math.ceil(d.base*1.8**operations(company).research[id]);
}
export function buyResearch(company:CompanyState,id:ResearchId):CompanyState{
 const p=operations(company);if(companyRank(company)<2||p.research[id]>=Math.min(RESEARCH_CAP,(companyRank(company)-1)*2))throw new Error('Research requires rank 2 and maxes at level 10.');
 const c=spend(company,researchCost(company,id));return {...c,operations:{...operations(c),research:{...p.research,[id]:p.research[id]+1}}};
}
export function researchBonuses(company:CompanyState):RunBonuses{
 const r=operations(company).research;return {gold:4*r.logistics,coreHp:5*r.masonry,guardHp:r.tactics,lordAttack:r.tactics,trapDamage:r.engineering};
}
/** Checkpoint receipts are tied to the monotonic loot deposit watermark. */
export function awardOperations(company:CompanyState,previousBanked:number,through:number,tier:number,victory:boolean):CompanyState{
 if(through<=previousBanked)return company;
 const p=operations(company),delta=through-previousBanked;
 const reputation=delta*tier+(victory?10*tier:0),salary=delta*tier+(victory?15*tier:0);
 return {...company,treasury:safe(company.treasury+salary),operations:{...p,reputation:safe(p.reputation+reputation),victories:safe(p.victories+(victory?1:0)),earned:safe(p.earned+salary)}};
}
