import { parseCampaign } from './campaign';
import { BOARD_SAVE_KEY, encodeQuarter, decodeQuarter, loadQuarter } from './save';
import type { QuarterState } from './quarter';
import { bankTreasure, eligibleBankThrough, emptyCompany, itemId, MAX_INVENTORY, nextCompanyRun, recoveredTreasure, treasureDefinition, type CompanyState, type TreasureItem, type CompanyProgression } from './treasure';
import { CONTENT } from './content';
import { BRANCHES, BRANCH_LEVEL_CAP, MANAGER_LEVEL_CAP, RESEARCH, RESEARCH_CAP, gearSlots, RANKS, type OperationsState, type BranchState } from './operations';
import { COMPANY_UPGRADES, MAX_UPGRADE, equipmentBonus } from './progression';
import { parseDevelopment } from './development';

export const COMPANY_SAVE_KEY='dungeon-architect:company:v1';
const MAX_TEXT=2*1024*1024;
type StorageReader=Pick<Storage,'getItem'>;
type StorageWriter=Pick<Storage,'getItem'|'setItem'>;
type Loaded={status:'ok';company:CompanyState;quarter:QuarterState|null;raw:string|null;migrated:boolean};
type Load=Loaded|{status:'error';message:string};
function message(error:unknown):string{return error instanceof Error?error.message:'Unknown storage error.';}
function object(value:unknown,keys:readonly string[]):Record<string,unknown>{
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid company save object.');
  const o=value as Record<string,unknown>;
  if(Object.keys(o).length!==keys.length||!keys.every(k=>Object.hasOwn(o,k)))throw new Error('Unexpected company save fields.');
  return o;
}
function integer(value:unknown,min=0,max=Number.MAX_SAFE_INTEGER):number{
  if(typeof value!=='number'||!Number.isSafeInteger(value)||value<min||value>max)throw new Error('Invalid company ledger number.');
  return value;
}
function parseCompany(value:unknown,quarter:QuarterState|null,allowProgress=true,allowOperations=false,allowDevelopment=false,allowCampaign=false):CompanyState{
  const keys=['runNumber','bankedThrough','treasury','soldCount','inventory','lastSale'];
  const hasProgress=!!value&&typeof value==='object'&&Object.hasOwn(value,'progression');
  if(hasProgress&&allowProgress)keys.push('progression');
  const hasOperations=!!value&&typeof value==='object'&&Object.hasOwn(value,'operations');
  if(hasOperations&&allowOperations)keys.push('operations');
  const hasDevelopment=!!value&&typeof value==='object'&&Object.hasOwn(value,'development');
  if(hasDevelopment&&allowDevelopment)keys.push('development');
  const hasCampaign=!!value&&typeof value==='object'&&Object.hasOwn(value,'campaign');if(hasCampaign&&allowCampaign)keys.push('campaign');
  const o=object(value,keys);
  const runNumber=integer(o.runNumber),bankedThrough=integer(o.bankedThrough,0,CONTENT.rules.incidentCount),treasury=integer(o.treasury),soldCount=integer(o.soldCount);
  if((quarter===null)!==(runNumber===0))throw new Error('Company run and replay do not agree.');
  if(bankedThrough!==eligibleBankThrough(quarter))throw new Error('Company checkpoint and replay do not agree.');
  if(!Array.isArray(o.inventory)||o.inventory.length>MAX_INVENTORY)throw new Error('Invalid warehouse size.');
  const seen=new Set<string>();
  const expectedItems=new Map(recoveredTreasure(quarter,runNumber).map(item=>[item.id,item.definitionId]));
  const inventory=o.inventory.map(value=>{
    const i=object(value,['id','runNumber','incident','slot','definitionId','locked']);
    const r=integer(i.runNumber,1,runNumber),incident=integer(i.incident,1,CONTENT.rules.incidentCount),slot=integer(i.slot,0,1);
    if(typeof i.id!=='string'||i.id!==itemId(r,incident,slot)||seen.has(i.id)||typeof i.definitionId!=='string'||typeof i.locked!=='boolean')throw new Error('Invalid or duplicate warehouse item.');
    if(treasureDefinition(i.definitionId).region&&!allowDevelopment)throw new Error('Regional treasure needs development schema.');seen.add(i.id);
    if(r===runNumber&&(incident>bankedThrough||expectedItems.get(i.id)!==i.definitionId))throw new Error('Warehouse item does not match recovered treasure.');
    return {id:i.id,runNumber:r,incident,slot,definitionId:i.definitionId,locked:i.locked} satisfies TreasureItem;
  });
  let progression:CompanyProgression|undefined;
  if(hasProgress){
    const p=object(o.progression,['levels','parts','spentGold','equippedId']);
    const l=object(p.levels,['funding','fortification','training','workshop']);
    const levels={funding:integer(l.funding,0,MAX_UPGRADE),fortification:integer(l.fortification,0,MAX_UPGRADE),training:integer(l.training,0,MAX_UPGRADE),workshop:integer(l.workshop,0,MAX_UPGRADE)};
    const spentGold=integer(p.spentGold),parts=integer(p.parts);
    const expectedSpent=COMPANY_UPGRADES.filter(d=>d.currency==='gold').reduce((sum,d)=>sum+d.base*levels[d.id]*(levels[d.id]+1)/2,0);
    if(spentGold!==expectedSpent)throw new Error('Company gold spending does not match upgrades.');
    if(p.equippedId!==null&&(typeof p.equippedId!=='string'||!inventory.some(i=>i.id===p.equippedId&&equipmentBonus(i))))throw new Error('Invalid equipped treasure.');
    progression={levels,parts,spentGold,equippedId:p.equippedId as string|null};
  }
  let operations:OperationsState|undefined;
  if(hasOperations){
    const p=object(o.operations,['reputation','victories','earned','spentGold','branches','research','gear']);
    const rawBranches=object(p.branches,BRANCHES.map(d=>d.id)),rawResearch=object(p.research,RESEARCH.map(d=>d.id));
    const branches={} as OperationsState['branches'],research={} as OperationsState['research'];
    let cost=0,income=0;
    for(const d of BRANCHES){
      const b=object(rawBranches[d.id],['level','manager','since','lifetime']);
      const level=integer(b.level,d.id==='basement'?1:0,BRANCH_LEVEL_CAP),manager=integer(b.manager,0,MANAGER_LEVEL_CAP),since=b.since===null?null:integer(b.since),lifetime=integer(b.lifetime);
      if((!level&&(manager||since!==null||lifetime))||(manager&&(level<3||since===null)))throw new Error('Invalid branch operation.');
      if(level>0){cost+=d.open;for(let i=1;i<level;i++)cost+=Math.ceil(d.base*1.42**(i-1));}
      for(let i=0;i<manager;i++)cost+=Math.ceil(d.hire*2.6**i);
      income+=lifetime;branches[d.id]={level,manager,since,lifetime} satisfies BranchState;
    }
    for(const d of RESEARCH){const level=integer(rawResearch[d.id],0,RESEARCH_CAP);research[d.id]=level;for(let i=0;i<level;i++)cost+=Math.ceil(d.base*1.8**i);}
    const reputation=integer(p.reputation),victories=integer(p.victories,0,runNumber),earned=integer(p.earned),spentGold=integer(p.spentGold);
    if(cost!==spentGold||income>earned)throw new Error('Invalid operations spending or earnings.');
    const rank=RANKS.filter(d=>reputation>=d.xp).length;
    if(BRANCHES.some(d=>branches[d.id].level>Math.min(BRANCH_LEVEL_CAP,rank*5)||branches[d.id].manager>Math.min(MANAGER_LEVEL_CAP,rank)||(branches[d.id].level>0&&d.rank>rank))||Object.values(research).some(level=>level>Math.min(RESEARCH_CAP,(rank-1)*2)))throw new Error('Operations exceed unlocked company rank.');
    if(!Array.isArray(p.gear)||p.gear.length!==2||p.gear.some(id=>id!==null&&(typeof id!=='string'||!inventory.some(i=>i.id===id&&equipmentBonus(i)))))throw new Error('Invalid additional gear.');
    const gear=p.gear as OperationsState['gear'];
    const all=[progression?.equippedId,...gear].filter(Boolean);
    if(new Set(all).size!==all.length)throw new Error('Duplicate equipped treasure.');
    operations={reputation,victories,earned,spentGold,branches,research,gear};
    const slots=gearSlots({runNumber,bankedThrough,treasury,soldCount,inventory,lastSale:null,progression,operations});
    if((slots<2&&gear[0])||(slots<3&&gear[1]))throw new Error('Extra gear slot is locked.');
  }
  const normalized:CompanyState={runNumber,bankedThrough,treasury,soldCount,inventory,lastSale:null,...(progression?{progression}:{}),...(operations?{operations}:{})};
  const development=hasDevelopment?parseDevelopment(o.development,normalized):undefined;
  if(quarter?.run.shiftPlan&&(!development||!development.staff[quarter.run.shiftPlan.employee].hired||development.staff[quarter.run.shiftPlan.employee].promotion<quarter.run.shiftPlan.promotion))throw new Error('Shift plan has no corresponding employee contract.');
  const gross=treasury+(progression?.spentGold??0)+(operations?.spentGold??0)+(development?.spentGold??0)-(operations?.earned??0);
  if(!Number.isSafeInteger(gross)||gross<0)throw new Error('Invalid gross treasury.');
  let lastSale:CompanyState['lastSale']=null;
  if(o.lastSale!==null){const sale=object(o.lastSale,['count','value']);lastSale={count:integer(sale.count,1,soldCount),value:integer(sale.value,1,gross)};}
  if((soldCount===0)!==(lastSale===null)||(gross===0)!==(soldCount===0))throw new Error('Company sale receipt does not agree with treasury.');
  if(!quarter&&(inventory.length||soldCount||(!operations&&(treasury||progression))))throw new Error('Empty company has nonempty inventory or treasury.');
  const campaign=hasCampaign?parseCampaign(o.campaign,normalized,quarter):undefined;if(quarter?.run.campaign&&!campaign)throw new Error('Missing campaign ledger.');
  return {...normalized,lastSale,...(development?{development}:{}),...(campaign?{campaign}:{})};
}
export function encodeCompany(company:CompanyState,quarter:QuarterState|null):string{
  if(quarter&&!quarter.board&&!quarter.route)throw new Error('Company requires a board shift.');
  const canonical=parseCompany(company,quarter,true,true,true,true);
  const text=JSON.stringify({schemaVersion:canonical.campaign?5:canonical.development?4:canonical.operations?3:2,company:canonical,quarter:quarter?encodeQuarter(quarter):null});
  if(text.length>MAX_TEXT||new TextEncoder().encode(text).length>MAX_TEXT)throw new Error('Company save is too large.');
  return text;
}
export function decodeCompany(text:string):{company:CompanyState;quarter:QuarterState|null}{
  if(text.length>MAX_TEXT||new TextEncoder().encode(text).length>MAX_TEXT)throw new Error('Company save is too large.');
  const o=object(JSON.parse(text),['schemaVersion','company','quarter']);
  if((o.schemaVersion!==1&&o.schemaVersion!==2&&o.schemaVersion!==3&&o.schemaVersion!==4&&o.schemaVersion!==5)||(o.quarter!==null&&typeof o.quarter!=='string'))throw new Error('Incompatible company save.');
  if(o.schemaVersion===3&&(!o.company||typeof o.company!=='object'||!Object.hasOwn(o.company,'operations')))throw new Error('Missing operations ledger.');
  if((o.schemaVersion===4||o.schemaVersion===5)&&(!o.company||typeof o.company!=='object'||!Object.hasOwn(o.company,'development')))throw new Error('Missing development ledger.');
  if(o.schemaVersion===5&&(!o.company||typeof o.company!=='object'||!Object.hasOwn(o.company,'campaign')))throw new Error('Missing campaign ledger.');
  const quarter=o.quarter===null?null:decodeQuarter(o.quarter as string);
  if(quarter&&!quarter.board&&!quarter.route)throw new Error('Company requires a board shift.');
  return {company:parseCompany(o.company,quarter,o.schemaVersion!==1,o.schemaVersion===3||o.schemaVersion===4||o.schemaVersion===5,o.schemaVersion===4||o.schemaVersion===5,o.schemaVersion===5),quarter};
}
export function loadCompany(storage:StorageReader):Load{
  try{
    const raw=storage.getItem(COMPANY_SAVE_KEY);
    if(raw!==null)return {status:'ok',...decodeCompany(raw),raw,migrated:false};
    const legacy=loadQuarter(storage,BOARD_SAVE_KEY);
    if(legacy.status==='error')return {status:'error',message:legacy.message};
    if(legacy.status==='ok')return {status:'ok',quarter:legacy.state,company:bankTreasure(nextCompanyRun(emptyCompany()),legacy.state),raw:null,migrated:true};
    return {status:'ok',quarter:null,company:emptyCompany(),raw:null,migrated:false};
  }catch(error){return {status:'error',message:`Could not resume company: ${message(error)}`};}
}
/** One write contains both gameplay and corporate ledger. Check stale saved text before writing. */
export function saveCompany(storage:StorageWriter,company:CompanyState,quarter:QuarterState|null,expected:string|null):string{
  const text=encodeCompany(company,quarter);
  try{
    if(storage.getItem(COMPANY_SAVE_KEY)!==expected)throw new Error('Another tab changed this save. Reload the saved company before making more changes.');
    storage.setItem(COMPANY_SAVE_KEY,text);
    return text;
  }catch(error){throw new Error(`Could not save company: ${message(error)}`);}
}
/** Explicit reset only. Legacy v2 remains a backup, and the new empty envelope prevents reimport. */
export function resetCompany(storage:Pick<Storage,'setItem'>):string{
  const text=encodeCompany(emptyCompany(),null);
  storage.setItem(COMPANY_SAVE_KEY,text);return text;
}
