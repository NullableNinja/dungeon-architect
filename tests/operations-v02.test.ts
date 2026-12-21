import { describe,expect,it } from 'vitest';
import { BRANCHES, OFFLINE_CAP_MS, awardOperations, branchCycle, branchPay, branchStatus, buyResearch, claimAll, claimBranch, claimable, companyRank, contractUnlocked, ensureOperations, gearSlots, hireManager, levelBranch, managerCost, operations, startBranch } from '../src/engine/operations';
import { bankTreasure, emptyCompany, equippedIds, nextCompanyRun, recoveredTreasure, sellTreasure, TREASURE, V02_TREASURE, type CompanyState } from '../src/engine/treasure';
import { decodeCompany, encodeCompany } from '../src/engine/companySave';
import { createBoardQuarter, createExpeditionQuarter, dispatchQuarter, type QuarterState } from '../src/engine/quarter';
import { decodeQuarter, encodeQuarter } from '../src/engine/save';
import { equipTreasure, equipmentBonus, salvageTreasure, startingBonuses } from '../src/engine/progression';
import { CONTENT, CONTRACT_EVENTS } from '../src/engine/content';

const t=1000000;
const choose=(q:QuarterState,id:string)=>dispatchQuarter(q,{type:'choose',incident:q.run.incident,offerId:q.pending!.id,optionId:id});
function step(q:QuarterState){
 const incident=q.run.incident;
 if(q.stage==='starter')return choose(q,'starter:GOBLIN_BARRACKS');
 if(q.stage==='roll')return dispatchQuarter(q,{type:'roll-tactic',incident,sides:8});
 if(q.stage==='choice')return choose(q,q.pending!.options.find(o=>o.id==='route:safe'||o.id==='build:GOBLIN_BARRACKS')?.id??q.pending!.options[0]!.id);
 if(q.stage==='ready')return dispatchQuarter(q,{type:'start-battle',incident});
 if(q.stage==='combat')return dispatchQuarter(q,{type:'advance-battle',incident,cursor:q.battle!.cursor,steps:10000});
 if(q.stage==='review')return dispatchQuarter(q,{type:'next',incident});
 return q;
}
function cycle(c:CompanyState,now:number){
 c=startBranch(c,'basement',now);
 return claimBranch(c,'basement',now+branchCycle('basement',operations(c).branches.basement));
}
function rich(c=ensureOperations(emptyCompany()),amount=100000):CompanyState{
 return {...c,treasury:c.treasury+amount,operations:{...operations(c),earned:operations(c).earned+amount}};
}
describe('v0.2 branch management and offline revenue',()=>{
 it('manually starts and collects exactly one cycle even after hours, preserves before-first-shift saves',()=>{
  let c=ensureOperations(emptyCompany());
  c=startBranch(c,'basement',t);
  expect(claimable(c,t+7999)).toBe(0);
  expect(()=>startBranch(c,'basement',t+1)).toThrow();
  expect(claimable(c,t+OFFLINE_CAP_MS*2)).toBe(3);
  const collected=claimAll(c,t+OFFLINE_CAP_MS*2);
  expect(collected.treasury).toBe(3);expect(operations(collected).branches.basement.since).toBeNull();
  expect(claimAll(collected,t+OFFLINE_CAP_MS*2)).toEqual(collected);
  expect(decodeCompany(encodeCompany(collected,null)).company).toEqual(collected);
 });
 it('funds a manager with earned manual revenue, cycles automatically and caps idle time',()=>{
  let c=ensureOperations(emptyCompany());
  for(let i=0;i<12;i++)c=cycle(c,t+i*10000);
  c=levelBranch(c,'basement',t+130000);c=levelBranch(c,'basement',t+130000);
  for(let i=0;i<4;i++)c=cycle(c,t+150000+i*10000);
  expect(c.treasury).toBeGreaterThanOrEqual(managerCost(c,'basement'));
  const hired=hireManager(c,'basement',t+200000),s=operations(hired).branches.basement,cycleMs=branchCycle('basement',s),pay=branchPay('basement',s);
  expect(s.manager).toBe(1);expect(claimable(hired,t+200000+cycleMs*3+1)).toBe(pay*3);
  const c2=claimAll(hired,t+200000+cycleMs*3+1);expect(c2.treasury-hired.treasury).toBe(pay*3);
  expect(claimable(c2,t+200000+cycleMs*3+1)).toBe(0);
  expect(claimable(c2,t)).toBe(0);
  const future=t+200000+OFFLINE_CAP_MS*3;
  const expected=Math.floor(OFFLINE_CAP_MS/cycleMs)*pay;
  expect(claimable(c2,future)).toBe(expected);
  const c3=claimAll(c2,future);expect(claimable(c3,future)).toBe(0);
  expect(decodeCompany(encodeCompany(c3,null)).company).toEqual(c3);
 });
 it('gates expansion, managers, research, contracts and loadout slots by rank',()=>{
  let c=rich();expect(companyRank(c)).toBe(1);expect(gearSlots(c)).toBe(1);
  expect(()=>levelBranch(c,'sewers',t)).toThrow();expect(()=>buyResearch(c,'tactics')).toThrow();expect(contractUnlocked(c,2)).toBe(false);
  for(let i=0;i<4;i++)c=levelBranch(c,'basement',t);
  expect(()=>levelBranch(c,'basement',t)).toThrow();expect(branchPay('basement',operations(c).branches.basement)).toBe(30);
  c=awardOperations(c,0,15,1,false);
  expect(companyRank(c)).toBe(2);expect(gearSlots(c)).toBe(2);expect(contractUnlocked(c,2)).toBe(true);
  c=levelBranch(c,'sewers',t);c=buyResearch(c,'tactics');c=buyResearch(c,'tactics');
  expect(()=>buyResearch(c,'tactics')).toThrow();expect(startingBonuses(c).lordAttack).toBe(2);
  expect(operations(c).branches.sewers.level).toBe(1);
 });
 it('preserves exact prior company schema and rejects malformed new spending or time',()=>{
  const old=emptyCompany(),raw=encodeCompany(old,null);
  expect(JSON.parse(raw).schemaVersion).toBe(2);expect(decodeCompany(raw).company).toEqual(old);
  const c=cycle(ensureOperations(old),t),v3=encodeCompany(c,null);
  expect(JSON.parse(v3).schemaVersion).toBe(3);expect(decodeCompany(v3).company).toEqual(c);
  const invalid=JSON.parse(v3);invalid.company.operations.spentGold=1;expect(()=>decodeCompany(JSON.stringify(invalid))).toThrow('spending');
  const badClock=JSON.parse(v3);badClock.company.operations.branches.basement.since=-1;expect(()=>decodeCompany(JSON.stringify(badClock))).toThrow();
 });
});
describe('v0.2 new shift contracts and collected gear',()=>{
 it('doubles loot and event library while leaving legacy content draws intact',()=>{
  expect(V02_TREASURE.length).toBe(TREASURE.length);expect(CONTRACT_EVENTS.length).toBe(CONTENT.events.length);expect(BRANCHES).toHaveLength(6);
  const old=createExpeditionQuarter('legacy-test');expect(JSON.parse(encodeQuarter(old)).schemaVersion).toBe(3);expect(decodeQuarter(encodeQuarter(old))).toEqual(old);
  const first=step(createExpeditionQuarter('difficulty',startingBonuses(emptyCompany()),1));
  const hard=step(createExpeditionQuarter('difficulty',startingBonuses(emptyCompany()),6));
  const a=step(first),b=step(hard);
  expect(b.pending!.hero!.hp).toBeGreaterThan(a.pending!.hero!.hp);expect(b.pending!.hero!.attack).toBeGreaterThan(a.pending!.hero!.attack);
  expect(JSON.parse(encodeQuarter(b))).toMatchObject({schemaVersion:4,tier:6,mode:'contract'});
  expect(decodeQuarter(encodeQuarter(b))).toEqual(b);
 });
 it('plays 90 actual seeded contracts, earns checkpoint reputation/salary once, and replays new loot and events',()=>{
  const newLoot=new Set<string>(),events=new Set<string>();let wins=0,losses=0;
  for(let i=0;i<90;i++){
   const tier=1+i%6;let c=nextCompanyRun(ensureOperations(emptyCompany()));
   let q=createExpeditionQuarter('v02-contract-'+i,{gold:30,coreHp:25,guardHp:10,lordAttack:5,trapDamage:5},tier);
   for(let j=0;j<100&&q.stage!=='complete';j++){
    if(q.pending?.kind==='event')events.add(q.pending.title);
    const prior=c.bankedThrough;q=step(q);c=bankTreasure(c,q);c=awardOperations(c,prior,c.bankedThrough,tier,q.outcome==='victory');
    for(const item of c.inventory)if(V02_TREASURE.some(d=>d.id===item.definitionId))newLoot.add(item.definitionId);
   }
   expect(q.stage).toBe('complete');wins+=q.outcome==='victory'?1:0;losses+=q.outcome==='defeat'?1:0;
   expect(operations(c).reputation).toBe(c.bankedThrough*tier+(q.outcome==='victory'?tier*10:0));
   expect(c.treasury).toBe(operations(c).earned);
   expect(awardOperations(c,c.bankedThrough,c.bankedThrough,tier,true)).toEqual(c);
   expect(decodeCompany(encodeCompany(c,q))).toEqual({company:c,quarter:q});
  }
  expect(wins).toBeGreaterThan(0);expect(losses).toBeGreaterThan(0);expect(newLoot.size).toBeGreaterThan(5);expect([...events].some(name=>CONTRACT_EVENTS.some(e=>e.name===name))).toBe(true);
 });
 it('allows ranked extra gear and protects every equipped item from sale and salvage',()=>{
  let q=createExpeditionQuarter('gear-stock',{gold:30,coreHp:25,guardHp:10,lordAttack:5,trapDamage:5},1),c=nextCompanyRun(ensureOperations(emptyCompany()));
  while(q.stage!=='complete'){q=step(q);c=bankTreasure(c,q)}
  c={...c,operations:{...operations(c),reputation:100}};
  const items=c.inventory.filter(i=>equipmentBonus(i));expect(items.length).toBeGreaterThanOrEqual(2);
  c=equipTreasure(c,items[0]!.id,0);c=equipTreasure(c,items[1]!.id,1);
  expect(equippedIds(c)).toHaveLength(2);
  expect(()=>sellTreasure(c,[items[1]!.id])).toThrow('equipped');expect(()=>salvageTreasure(c,items[1]!.id)).toThrow('equipped');
  expect(()=>equipTreasure(c,items[0]!.id,2)).toThrow('Already equipped');
 });
});
