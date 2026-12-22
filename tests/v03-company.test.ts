import { describe, expect, it } from 'vitest';
import { createCompanyShift, createExpeditionQuarter, dispatchQuarter, type QuarterState } from '../src/engine/quarter';
import { bankTreasure, emptyCompany, nextCompanyRun, expeditionDrop, V03_TREASURE, ALL_TREASURE, sellTreasure, treasureDefinition, type CompanyState } from '../src/engine/treasure';
import { ensureOperations, awardOperations, branchPay, branchCycle, operations, startBranch, claimBranch, claimable, levelBranch, hireManager, OFFLINE_CAP_MS } from '../src/engine/operations';
import { ensureDevelopment, development, currentShiftPlan, hireEmployee, assignEmployee, promoteEmployee, promotionEligible, promotionThreshold, setShiftPlan, buySupply, craftSupply, consumeSelectedSupply, selectSupply, awardDevelopment, missionStatus, REGION_IDS } from '../src/engine/development';
import { startingBonuses, equipmentBonus, salvageTreasure } from '../src/engine/progression';
import { encodeCompany, decodeCompany } from '../src/engine/companySave';

function funded(amount=200,rank=1):CompanyState {
 const base=ensureDevelopment(ensureOperations(emptyCompany()));
 return {...base,treasury:amount,operations:{...operations(base),reputation:[0,12,40,100,220,450][rank-1]!,earned:amount}};
}
const t=1_000_000;
function step(q:QuarterState):QuarterState{
 const incident=q.run.incident;
 if(q.stage==='starter'||q.stage==='choice') {
  const option=q.pending!.options.find(o=>o.id==='starter:GOBLIN_BARRACKS'||o.id==='build:GOBLIN_BARRACKS'||o.id==='route:safe')??q.pending!.options.find(o=>o.id!=='skip')??q.pending!.options[0]!;
  return dispatchQuarter(q,{type:'choose',incident,offerId:q.pending!.id,optionId:option.id});
 }
 if(q.stage==='roll')return dispatchQuarter(q,{type:'roll-tactic',incident,sides:8});
 if(q.stage==='ready')return dispatchQuarter(q,{type:'start-battle',incident});
 if(q.stage==='combat')return dispatchQuarter(q,{type:'advance-battle',incident,cursor:q.battle!.cursor,steps:10000});
 if(q.stage==='review')return dispatchQuarter(q,{type:'next',incident});
 return q;
}
function credit(c:CompanyState,q:QuarterState):CompanyState{
 const prior=c.bankedThrough;
 const banked=bankTreasure(c,q),paid=awardOperations(banked,prior,banked.bankedThrough,q.run.contractTier??1,q.outcome==='victory');
 return awardDevelopment(paid,prior,q);
}
function play(c:CompanyState,seed:string,stop=15){
 const plan=currentShiftPlan(c),bonuses=startingBonuses(c);
 let company=nextCompanyRun(consumeSelectedSupply(c)),quarter=createCompanyShift(seed,bonuses,1,plan);
 for(let n=0;n<200&&quarter.stage!=='complete'&&company.bankedThrough<stop;n++){
  quarter=step(quarter);company=credit(company,quarter);
 }
 return {company,quarter};
}

describe('v0.3 employee and company development',()=>{
 it('migrates v3 save exactly, adds only initialized staff and archive, and gates regions/contracts',()=>{
  const old=ensureOperations(emptyCompany());
  const oldRaw=encodeCompany(old,null);
  expect(JSON.parse(oldRaw).schemaVersion).toBe(3);expect(decodeCompany(oldRaw).company).toEqual(old);
  const c=ensureDevelopment(old);
  expect(development(c).staff.goblin.hired).toBe(true);
  expect(development(c).staff.spider.hired).toBe(false);
  expect(()=>hireEmployee(c,'spider')).toThrow('gold');
  expect(()=>hireEmployee(funded(),'skeleton')).toThrow('rank');
  expect(()=>setShiftPlan(c,{region:'sewer'})).toThrow();
  expect(()=>setShiftPlan(c,{employee:'spider'})).toThrow();
  const recruited=hireEmployee(funded(),'spider');
  const selected=setShiftPlan(recruited,{employee:'spider',order:'aggressive'});
  expect(currentShiftPlan(selected)).toEqual({region:'basement',employee:'spider',promotion:0,order:'aggressive'});
  expect(decodeCompany(encodeCompany(selected,null)).company).toEqual(selected);
  expect(JSON.parse(encodeCompany(selected,null)).schemaVersion).toBe(4);
 });
 it('settles staffed branches with visible differentiated payout and trains staff only from claimed cycles',()=>{
  let c=funded(1000,2);
  c=hireEmployee(c,'spider');
  c=setShiftPlan(c,{employee:'spider'});
  c=assignEmployee(c,'goblin','basement',t);
  expect(()=>assignEmployee(c,'spider','basement',t)).toThrow('idle');
  expect(branchPay('basement',operations(c).branches.basement,c)).toBe(4);
  c=startBranch(c,'basement',t);
  expect(()=>assignEmployee(c,'goblin',null,t+1)).toThrow('manual');
  expect(claimable(c,t+8000)).toBe(4);
  const priorGold=c.treasury;c=claimBranch(c,'basement',t+8000);
  expect(c.treasury-priorGold).toBe(4);
  expect(development(c).staff.goblin.branchCycles).toBe(1);
  expect(claimBranch(c,'basement',t+8000)).toEqual(c);
  c=levelBranch(c,'basement',t+9000);c=levelBranch(c,'basement',t+9000);c=hireManager(c,'basement',t+9000);
  const future=t+9000+OFFLINE_CAP_MS*3,cycle=branchCycle('basement',operations(c).branches.basement);
  const before=development(c).staff.goblin.branchCycles;
  const oneClaim=claimBranch(c,'basement',future);
  expect(development(oneClaim).staff.goblin.branchCycles-before).toBe(Math.floor(OFFLINE_CAP_MS/cycle));
  expect(development(oneClaim).staff.goblin.xp).toBe(3);
  expect(claimBranch(oneClaim,'basement',future)).toEqual(oneClaim);
  expect(decodeCompany(encodeCompany(oneClaim,null)).company).toEqual(oneClaim);
 });
 it('buys and crafts real supplies, snapshots bonuses, and consumes only the selected unit',()=>{
  let c=funded(100,2);c={...c,progression:{levels:{funding:0,fortification:0,training:0,workshop:0},parts:6,spentGold:0,equippedId:null}};
  c=buySupply(c,'starter_cash');expect(c.treasury).toBe(93);
  c=craftSupply(c,'repair_kit');expect(c.progression!.parts).toBe(4);
  expect(development(c).stock).toMatchObject({starter_cash:1,repair_kit:1});
  expect(()=>buySupply(c,'executive_bundle')).toThrow('rank');
  c=selectSupply(c,'repair_kit');expect(startingBonuses(c).coreHp).toBe(10);
  const q=createCompanyShift('kit-test',startingBonuses(c),1,currentShiftPlan(c));
  c=nextCompanyRun(consumeSelectedSupply(c));
  expect(q.run.core.maxHp).toBe(50);
  expect(startingBonuses(c).coreHp).toBe(0);
  expect(development(c).stock).toMatchObject({starter_cash:1,repair_kit:0});
  expect(development(c).selectedSupply).toBeNull();
  expect(consumeSelectedSupply(c)).toEqual(c);
  expect(decodeCompany(encodeCompany(c,q))).toEqual({company:c,quarter:q});
 });
 it('banks actual field XP and mission/relic rewards, allows promotions, and never repeats a checkpoint',()=>{
  let c=funded(200,2);
  c=hireEmployee(c,'spider');c=setShiftPlan(c,{employee:'spider',order:'salvage'});
  c={...c,progression:{levels:{funding:5,fortification:5,training:5,workshop:5},parts:0,spentGold:540,equippedId:null}};
  // Respect authoritative v0.2 spend tally for fixture-funded upgrades.
  const spentGold=15*(10+14+12);
  c={...c,progression:{...c.progression!,spentGold},operations:{...operations(c),earned:operations(c).earned+spentGold}};
  const {company,quarter}=play(c,'v03-company-field');
  expect(quarter.stage).toBe('complete');
  expect(company.bankedThrough).toBeGreaterThanOrEqual(5);
  const d=development(company),s=d.staff.spider;
  expect(s.fieldXp).toBe(company.bankedThrough+quarter.history.filter(r=>r.defeated).length+(quarter.outcome==='victory'?6:0));
  expect(s.xp).toBe(s.fieldXp);
  expect(missionStatus(company,'basement').progress).toBe(company.bankedThrough);
  expect(missionStatus(company,'basement').stage).toBeGreaterThanOrEqual(1);
  expect(d.archive).toEqual([...new Set(company.inventory.map(i=>i.definitionId))].sort());
  expect(credit(company,quarter)).toEqual(company);
  expect(awardDevelopment(company,0,quarter)).toEqual(company);
  expect(promotionEligible(company,'spider')).toBe(true);
  const promoted=promoteEmployee(company,'spider');
  expect(currentShiftPlan(promoted).promotion).toBe(1);expect(promotionThreshold(promoted,'spider')).toBe(30);
  expect(decodeCompany(encodeCompany(promoted,quarter))).toEqual({company:promoted,quarter});
  const item=promoted.inventory[0]!;
  const sold=sellTreasure(promoted,[item.id]);
  expect(development(sold).archive).toContain(item.definitionId);
  const another=sold.inventory[0];if(another){const scrapped=salvageTreasure(sold,another.id);expect(development(scrapped).archive).toContain(another.definitionId);}
 });
 it('tracks all six regional objectives against actual banked outcomes and retains them across new runs',()=>{
  let c=funded(3000,6);
  const employees=['goblin','spider','skeleton','mimic','slime','warden'] as const;
  for(const id of employees.slice(1))c=hireEmployee(c,id);
  let previousArchive=new Set<string>();
  let totalClears=0;
  for(let index=0;index<REGION_IDS.length;index++){
   const region=REGION_IDS[index]!,employee=employees[index]!;
   c=setShiftPlan(c,{region,employee,order:'protective'});
   const {company,quarter}=play(c,'v03-region-mission-'+region);
   c=company;
   expect(quarter.stage).toBe('complete');
   expect(quarter.run.shiftPlan?.region).toBe(region);
   const records=quarter.history,loot=c.inventory.filter(i=>i.runNumber===c.runNumber);
   const expected=region==='basement'?c.bankedThrough
    :region==='sewer'?loot.length
    :region==='crypt'?records.filter(r=>r.defeated).length
    :region==='foundry'?records.filter(r=>['construction','upgrade','merchant'].includes(r.kind)).length
    :region==='tower'?records.filter(r=>['event','fork'].includes(r.kind)).length
    :loot.filter(i=>['rare','epic','legendary'].includes(treasureDefinition(i.definitionId).rarity)).length;
   expect(missionStatus(c,region).progress).toBe(expected);
   if(quarter.outcome==='victory')totalClears++;
   expect(Object.values(development(c).missions).reduce((sum,m)=>sum+m.clears,0)).toBe(totalClears);
   expect([...previousArchive].every(id=>development(c).archive.includes(id))).toBe(true);
   previousArchive=new Set(development(c).archive);
   expect(decodeCompany(encodeCompany(c,quarter))).toEqual({company:c,quarter});
  }
 });
 it('contains unique regional art/loot definitions with distinct gear effects, preserving old streams',()=>{
  expect(V03_TREASURE).toHaveLength(72);expect(ALL_TREASURE).toHaveLength(98);
  expect(new Set(V03_TREASURE.map(x=>x.art)).size).toBe(72);
  for(const region of REGION_IDS){
   const pool=V03_TREASURE.filter(d=>d.region===region);expect(pool.length).toBe(12);
   for(const rarity of ['common','uncommon','rare','epic','legendary'] as const){
    const id=expeditionDrop('region-test',9,rarity,1,region);expect(treasureDefinition(id).region).toBe(region);
   }
  }
  const prior=expeditionDrop('legacy-region-test',7,'common',1);
  expect(treasureDefinition(prior).region).toBeUndefined();
  const gear=new Set(V03_TREASURE.filter(d=>d.kind==='Equipment'||d.kind==='Relic').map(d=>JSON.stringify(equipmentBonus({id:'fixture',runNumber:1,incident:1,slot:0,definitionId:d.id,locked:false}))));
  expect(gear.size).toBeGreaterThan(12);
 });
 it('rejects tampering with v4 supplies, staffing, mission rewards, spend and shift replay',()=>{
  const c=funded(100,2),hired=hireEmployee(c,'spider'),bought=buySupply(hired,'repair_kit');
  const envelope=JSON.parse(encodeCompany(bought,null));
  const corrupt=(fn:(state:typeof envelope)=>void)=>{const copy=structuredClone(envelope);fn(copy);expect(()=>decodeCompany(JSON.stringify(copy))).toThrow();};
  corrupt(e=>{e.company.development.stock.repair_kit=5;});
  corrupt(e=>{e.company.development.spentGold+=1;});
  corrupt(e=>{e.company.development.bankedRun+=1;});
  corrupt(e=>{e.company.development.staff.spider.promotion=1;});
  corrupt(e=>{e.company.development.missions.basement.stage=3;});
  corrupt(e=>{e.company.development.staff.goblin.assignment='basement';});
  corrupt(e=>{e.company.development.archive=['DOES_NOT_EXIST'];});
  const old=createExpeditionQuarter('legacy-preserve',startingBonuses(c),1);
  const migrated=nextCompanyRun(c);
  expect(decodeCompany(encodeCompany(migrated,old))).toEqual({company:migrated,quarter:old});
 });
});
