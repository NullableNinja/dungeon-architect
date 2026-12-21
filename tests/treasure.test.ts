import { describe, expect, it } from 'vitest';
import { createBoardQuarter, dispatchQuarter, type QuarterState } from '../src/engine/quarter';
import { BOARD_SAVE_KEY, encodeQuarter } from '../src/engine/save';
import { bankTreasure, cargoTreasure, emptyCompany, nextCompanyRun, recoveredTreasure, sellTreasure, toggleTreasureLock, treasureDefinition, treasureValue, RARITY_ORDER, eligibleBankThrough } from '../src/engine/treasure';
import { COMPANY_SAVE_KEY, decodeCompany, encodeCompany, loadCompany, saveCompany, resetCompany } from '../src/engine/companySave';

function step(s:QuarterState):QuarterState {
  const incident=s.run.incident;
  if(s.stage==='starter'||s.stage==='choice'){
    const option=s.pending!.options.find(o=>o.id==='starter:GOBLIN_BARRACKS'||o.id==='build:GOBLIN_BARRACKS')??s.pending!.options.find(o=>o.id!=='skip')??s.pending!.options[0]!;
    return dispatchQuarter(s,{type:'choose',incident,offerId:s.pending!.id,optionId:option.id});
  }
  if(s.stage==='roll')return dispatchQuarter(s,{type:'roll',incident});
  if(s.stage==='review')return dispatchQuarter(s,{type:'next',incident});
  if(s.stage==='ready')return dispatchQuarter(s,{type:'start-battle',incident});
  if(s.stage==='combat')return dispatchQuarter(s,{type:'advance-battle',incident,cursor:s.battle!.cursor,steps:10000});
  return s;
}
function playUntil(seed:string,predicate:(s:QuarterState)=>boolean){
  let quarter=createBoardQuarter(seed),company=nextCompanyRun(emptyCompany());
  for(let i=0;i<150&&!predicate(quarter)&&quarter.stage!=='complete';i++){
    quarter=step(quarter);company=bankTreasure(company,quarter);
  }
  return {quarter,company};
}
function memory(){
  const data=new Map<string,string>();return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
}
const checkpoint=()=>playUntil('board-playtest-001',s=>s.history.length>=5);
describe('Treasure recovery and bank',()=>{
  it('does not grant from preview, partial battle or repeated playback; seed repeats definitions, IDs do not',()=>{
    const {quarter,company}=playUntil('board-playtest-001',s=>s.stage==='combat');
    expect(recoveredTreasure(quarter,company.runNumber)).toHaveLength(0);
    const partial=dispatchQuarter(quarter,{type:'advance-battle',incident:quarter.run.incident,cursor:0,steps:1});
    expect(recoveredTreasure(partial,1)).toHaveLength(0);
    const settled=step(partial), loot=recoveredTreasure(settled,1);
    expect(loot.length).toBeGreaterThan(0);
    expect(recoveredTreasure(settled,2).map(i=>i.definitionId)).toEqual(loot.map(i=>i.definitionId));
    expect(recoveredTreasure(settled,2).map(i=>i.id)).not.toEqual(loot.map(i=>i.id));
    expect(cargoTreasure(settled,company)).toEqual(loot);
    expect(bankTreasure(company,settled)).toBe(company);
  });
  it('banks at a completed shift, preserves past stock and never resurrects a sold item',()=>{
    const {quarter,company}=checkpoint();
    expect(company.bankedThrough).toBe(5);
    expect(company.inventory.length).toBeGreaterThan(0);
    expect(cargoTreasure(quarter,company)).toEqual([]);
    expect(bankTreasure(company,quarter)).toBe(company);
    const sold=sellTreasure(company,[company.inventory[0]!.id]);
    expect(bankTreasure(sold,quarter)).toBe(sold);
    const fresh=nextCompanyRun(sold);
    expect(fresh).toMatchObject({runNumber:2,bankedThrough:0,treasury:sold.treasury,inventory:sold.inventory});
  });
  it('forfeits only unbanked cargo when abandoned',()=>{
    const {quarter,company}=playUntil('board-playtest-001',s=>s.history.length>=2);
    expect(cargoTreasure(quarter,company).length).toBeGreaterThan(0);
    const abandoned=dispatchQuarter(quarter,{type:'abandon',incident:quarter.run.incident});
    expect(eligibleBankThrough(abandoned)).toBe(0);
    expect(bankTreasure(company,abandoned)).toBe(company);
    expect(cargoTreasure(abandoned,company)).toEqual([]);
  });
  it('samples actual terminal outcomes and checkpoints; rarity floors and supply loot match records',()=>{
    let defeats=0,elites=0,supply=0;
    for(let i=0;i<80;i++){
      const {quarter,company}=playUntil('board-sample-'+i,s=>s.stage==='complete');
      expect(quarter.stage).toBe('complete');
      if(quarter.outcome==='defeat')defeats++;
      expect(company.bankedThrough).toBe(quarter.history.at(-1)!.incident);
      const recovered=recoveredTreasure(quarter,company.runNumber);
      expect(company.inventory).toEqual(recovered);
      expect(cargoTreasure(quarter,company)).toHaveLength(0);
      for(const item of recovered){
        const record=quarter.history.find(r=>r.incident===item.incident)!;
        if(record.kind==='elite-review'){elites++;expect(RARITY_ORDER[treasureDefinition(item.definitionId).rarity]).toBeGreaterThanOrEqual(1);}
        if(record.kind==='loot'){supply++;expect(item.definitionId).toBe('SUPPLY_CHEST');}
        if(record.kind==='champion')expect(RARITY_ORDER[treasureDefinition(item.definitionId).rarity]).toBeGreaterThanOrEqual(2);
        expect(record.defeated||record.kind==='loot').toBe(true);
      }
    }
    expect(defeats).toBeGreaterThan(0);expect(elites).toBeGreaterThan(0);expect(supply).toBeGreaterThan(0);
  });
  it('guarantees champion crown on a completed successful champion record',()=>{
    const {quarter}=checkpoint();
    const record={...quarter.history.at(-1)!,kind:'champion' as const,incident:15,defeated:true};
    const final={...quarter,history:[...quarter.history,record],stage:'complete' as const,outcome:'victory' as const};
    const loot=recoveredTreasure(final,1).filter(i=>i.incident===15);
    expect(loot).toHaveLength(2);
    expect(loot[1]!.definitionId).toBe('CHAMPION_CROWN');
    expect(RARITY_ORDER[treasureDefinition(loot[0]!.definitionId).rarity]).toBeGreaterThanOrEqual(2);
    expect(eligibleBankThrough(final)).toBe(15);
  });
});
describe('Marketplace and durable company saves',()=>{
  it('protects locks, rejects stale/duplicate selections, and quotes exact atomic sale value',()=>{
    const {company}=checkpoint(),id=company.inventory[0]!.id;
    const locked=toggleTreasureLock(company,id);
    expect(()=>sellTreasure(locked,[id])).toThrow('Locked');
    expect(()=>sellTreasure(locked,company.inventory.map(i=>i.id))).toThrow();
    expect(()=>sellTreasure(company,[id,id])).toThrow();
    expect(()=>sellTreasure(company,[id,'missing'])).toThrow();
    const all=toggleTreasureLock(locked,id);
    const sold=sellTreasure(all,all.inventory.map(i=>i.id));
    expect(sold.inventory).toEqual([]);
    expect(sold.treasury).toBe(treasureValue(all.inventory));
    expect(sold.lastSale).toEqual({count:all.inventory.length,value:sold.treasury});
    expect(()=>sellTreasure(sold,[id])).toThrow();
    expect(company.treasury).toBe(0);
  });
  it('migrates an old board replay once and persists sold items/lock without touching v2',()=>{
    const {quarter,company}=checkpoint(),storage=memory(),legacy=encodeQuarter(quarter);
    storage.setItem(BOARD_SAVE_KEY,legacy);
    expect(loadCompany(storage)).toEqual({status:'ok',quarter,company,raw:null,migrated:true});
    const first=saveCompany(storage,company,quarter,null);
    const sold=sellTreasure(company,[company.inventory[0]!.id]);
    const second=saveCompany(storage,sold,quarter,first);
    expect(loadCompany(storage)).toEqual({status:'ok',quarter,company:sold,raw:second,migrated:false});
    expect(storage.getItem(BOARD_SAVE_KEY)).toBe(legacy);
    expect(decodeCompany(encodeCompany(sold,quarter))).toEqual({quarter,company:sold});
    expect(()=>saveCompany(storage,company,quarter,first)).toThrow('Another tab');
    expect(storage.getItem(COMPANY_SAVE_KEY)).toBe(second);
    resetCompany(storage);
    expect(loadCompany(storage)).toMatchObject({status:'ok',company:emptyCompany(),quarter:null,migrated:false});
    expect(storage.getItem(BOARD_SAVE_KEY)).toBe(legacy);
  });
  it('rejects inconsistent checkpoint, duplicate items and unknown catalog entries; corrupted save never silently remigrates',()=>{
    const {quarter,company}=checkpoint(),storage=memory(),raw=encodeCompany(company,quarter);
    for(const changed of [
      {...company,bankedThrough:0},
      {...company,inventory:[...company.inventory,company.inventory[0]!]},
      {...company,inventory:[{...company.inventory[0]!,definitionId:'FORGED'}]},
      {...company,treasury:20},
    ]) expect(()=>decodeCompany(JSON.stringify({...JSON.parse(raw),company:changed}))).toThrow();
    storage.setItem(BOARD_SAVE_KEY,encodeQuarter(quarter));storage.setItem(COMPANY_SAVE_KEY,'malformed');
    expect(loadCompany(storage).status).toBe('error');
    expect(storage.getItem(COMPANY_SAVE_KEY)).toBe('malformed');
  });
  it('a failed atomic storage write leaves previous state intact',()=>{
    const {quarter,company}=checkpoint(),storage=memory(),first=saveCompany(storage,company,quarter,null);
    const failing={...storage,setItem:()=>{throw new Error('Quota exceeded');}};
    const sold=sellTreasure(company,[company.inventory[0]!.id]);
    expect(()=>saveCompany(failing,sold,quarter,first)).toThrow('Quota exceeded');
    expect(storage.getItem(COMPANY_SAVE_KEY)).toBe(first);
  });
});
