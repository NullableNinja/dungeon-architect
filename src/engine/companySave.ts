import { BOARD_SAVE_KEY, encodeQuarter, decodeQuarter, loadQuarter } from './save';
import type { QuarterState } from './quarter';
import { bankTreasure, eligibleBankThrough, emptyCompany, itemId, MAX_INVENTORY, nextCompanyRun, recoveredTreasure, treasureDefinition, type CompanyState, type TreasureItem } from './treasure';
import { CONTENT } from './content';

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
function parseCompany(value:unknown,quarter:QuarterState|null):CompanyState{
  const o=object(value,['runNumber','bankedThrough','treasury','soldCount','inventory','lastSale']);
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
    treasureDefinition(i.definitionId);seen.add(i.id);
    if(r===runNumber&&(incident>bankedThrough||expectedItems.get(i.id)!==i.definitionId))throw new Error('Warehouse item does not match recovered treasure.');
    return {id:i.id,runNumber:r,incident,slot,definitionId:i.definitionId,locked:i.locked} satisfies TreasureItem;
  });
  let lastSale:CompanyState['lastSale']=null;
  if(o.lastSale!==null){const sale=object(o.lastSale,['count','value']);lastSale={count:integer(sale.count,1,soldCount),value:integer(sale.value,1,treasury)};}
  if((soldCount===0)!==(lastSale===null)||(treasury===0)!==(soldCount===0))throw new Error('Company sale receipt does not agree with treasury.');
  if(!quarter&&(inventory.length||soldCount||treasury))throw new Error('Empty company has nonempty inventory or treasury.');
  return {runNumber,bankedThrough,treasury,soldCount,inventory,lastSale};
}
export function encodeCompany(company:CompanyState,quarter:QuarterState|null):string{
  if(quarter&&!quarter.board)throw new Error('Company requires a board quarter.');
  const canonical=parseCompany(company,quarter);
  const text=JSON.stringify({schemaVersion:1,company:canonical,quarter:quarter?encodeQuarter(quarter):null});
  if(text.length>MAX_TEXT||new TextEncoder().encode(text).length>MAX_TEXT)throw new Error('Company save is too large.');
  return text;
}
export function decodeCompany(text:string):{company:CompanyState;quarter:QuarterState|null}{
  if(text.length>MAX_TEXT||new TextEncoder().encode(text).length>MAX_TEXT)throw new Error('Company save is too large.');
  const o=object(JSON.parse(text),['schemaVersion','company','quarter']);
  if(o.schemaVersion!==1||(o.quarter!==null&&typeof o.quarter!=='string'))throw new Error('Incompatible company save.');
  const quarter=o.quarter===null?null:decodeQuarter(o.quarter as string);
  if(quarter&&!quarter.board)throw new Error('Company requires a board quarter.');
  return {company:parseCompany(o.company,quarter),quarter};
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
