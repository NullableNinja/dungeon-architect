import { describe,it,expect } from 'vitest';
import { createCompanyShift, dispatchQuarter, type QuarterState } from '../src/engine/quarter';
import { ensureCampaign,campaign,campaignSnapshot,awardCampaign,prestigeCompany,claimCampaignEvent,eventProgress } from '../src/engine/campaign';
import { campaignCapacity, dungeonLevel } from '../src/engine/campaignRules';
import { routeCoordinates,boardTiles } from '../src/engine/board';
import { contentFor } from '../src/engine/content';
import { bankTreasure,emptyCompany,nextCompanyRun,type CompanyState } from '../src/engine/treasure';
import { ensureOperations,awardOperations } from '../src/engine/operations';
import { ensureDevelopment,awardDevelopment,currentShiftPlan } from '../src/engine/development';
import { decodeCompany,encodeCompany } from '../src/engine/companySave';
import { decodeQuarter,encodeQuarter } from '../src/engine/save';
import { DEFAULT_SHIFT_PLAN } from '../src/engine/shiftPlan';
import { NO_BONUSES } from '../src/engine/state';

const stronger={gold:60,coreHp:100,guardHp:25,lordAttack:25,trapDamage:10};
const fresh=()=>ensureCampaign(ensureDevelopment(ensureOperations(emptyCompany())));
const choose=(q:QuarterState)=>dispatchQuarter(q,{type:'choose',incident:q.run.incident,offerId:q.pending!.id,optionId:(q.pending!.options.find(o=>o.id==='route:safe')??q.pending!.options[0]!).id});
function step(q:QuarterState):QuarterState {
 const incident=q.run.incident;
 switch(q.stage){
 case 'starter':case 'choice':return choose(q);
 case 'roll':return dispatchQuarter(q,{type:'roll-tactic',incident,sides:8});
 case 'ready':return dispatchQuarter(q,{type:'start-battle',incident});
 case 'combat':return dispatchQuarter(q,{type:'advance-battle',incident,cursor:q.battle!.cursor,steps:10000});
 case 'review':return dispatchQuarter(q,{type:'next',incident});
 case 'complete':return q;
 }
}
function credit(c:CompanyState,q:QuarterState){
 const prev=c.bankedThrough,b=bankTreasure(c,q),paid=awardOperations(b,prev,b.bankedThrough,q.run.contractTier??1,q.outcome==='victory');
 return awardCampaign(awardDevelopment(paid,prev,q),q);
}
describe('persistent campaign',()=>{
 it('migrates an operations/development save and persists schema 5 + deterministic v6',()=>{
 const c=fresh(),q=createCompanyShift('migration',NO_BONUSES,1,currentShiftPlan(c),campaignSnapshot(c));
 expect(JSON.parse(encodeCompany(c,null)).schemaVersion).toBe(5);
 expect(decodeCompany(encodeCompany(c,null)).company).toEqual(c);
 expect(JSON.parse(encodeQuarter(q)).schemaVersion).toBe(6);
 expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
 expect(contentFor(q.run).rules.pathSlots).toBe(6);
 expect(contentFor(q.run).rules.supportSlots).toBe(3);
 expect(campaignCapacity({...campaignSnapshot(c),startStage:401}).pathSlots).toBe(10);
 });
 it('plays real checkpoints through stage 100, remaps the route, claims events exactly once, prestiges and starts again',()=>{
 let company=fresh(),quarter:QuarterState|null=null;
 expect(()=>prestigeCompany(company,quarter)).toThrow();
 for(let r=0;r<9&&campaign(company).cleared<100;r++){
  quarter=createCompanyShift('campaign-'+r,stronger,1,currentShiftPlan(company),campaignSnapshot(company));company=nextCompanyRun(company);
  const startTiles=boardTiles(quarter.board!).map(t=>t.kind).join(','),start=campaign(company).cleared;let remapped=false;
  for(let n=0;n<180&&quarter.stage!=='complete';n++){
   quarter=step(quarter);company=credit(company,quarter);
   if(quarter.run.incident===6){expect(quarter.board!.route?.phase).toBe(2);expect(boardTiles(quarter.board!).map(t=>t.kind).join(',')).not.toBe(startTiles);remapped=true;}
   if(company.bankedThrough===5&&campaign(company).cleared>start)expect(awardCampaign(company,quarter)).toEqual(company);
  }
  expect(remapped).toBe(true);expect(quarter.stage).toBe('complete');expect(decodeCompany(encodeCompany(company,quarter))).toEqual({company,quarter});
 }
 const p=campaign(company);expect(p.cleared).toBeGreaterThanOrEqual(100);expect(p.xp).toBeGreaterThan(200);expect(dungeonLevel(p.xp)).toBeGreaterThan(20);
 expect(eventProgress(p,'carnival').ready).toBe(true);expect(eventProgress(p,'relay').ready).toBe(true);
 const gold=company.treasury;company=claimCampaignEvent(company,'carnival');expect(company.treasury).toBe(gold+35);expect(campaign(company).carnivalClaimed).toBe(1);
 const before=company;company=prestigeCompany(company,quarter);expect(company.treasury).toBe(before.treasury);expect(company.inventory).toEqual(before.inventory);expect(company.development).toEqual(before.development);
 expect(campaign(company)).toMatchObject({cleared:0,xp:0,prestige:1,seals:1,best:p.best,lifetime:p.lifetime,carnivalClaimed:1});
 expect(decodeCompany(encodeCompany(company,quarter)).company).toEqual(company);
 const restart=createCompanyShift('next-era',NO_BONUSES,1,currentShiftPlan(company),campaignSnapshot(company));expect(restart.run.campaign).toMatchObject({startStage:1,prestige:1,seals:1});expect(restart.run.core.hp).toBeGreaterThan(createCompanyShift('next-era',NO_BONUSES,1,DEFAULT_SHIFT_PLAN).run.core.hp);
 expect(decodeCompany(encodeCompany(nextCompanyRun(company),restart)).quarter).toEqual(restart);
 });
 it('uses connected larger seeded routes, scales later enemies, and replays specialty and construction actions',()=>{
 const snap={startStage:301,dungeonLevel:75,prestige:0,seals:0};
 let q=createCompanyShift('big-route',stronger,1,DEFAULT_SHIFT_PLAN,snap);
 const coords=routeCoordinates(q.board!);expect(coords.length).toBeGreaterThan(40);expect(new Set(coords.map(c=>c.join(','))).size).toBe(coords.length);expect(boardTiles(q.board!)).toHaveLength(coords.length);
 for(let i=0;i<coords.length;i++){const a=coords[i]!,b=coords[(i+1)%coords.length]!;expect(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])).toBe(1);}
 q=choose(q);const room=q.run.rooms[0]!,gold=q.run.gold;
 q=dispatchQuarter(q,{type:'renovate',incident:q.run.incident,roomId:room.id,specialty:'arcane'});
 expect(q.run.gold).toBe(gold-6);expect(q.run.rooms[0]!.renovation).toEqual({kind:'arcane',level:1});
 q=dispatchQuarter(q,{type:'build-room',incident:q.run.incident,definitionId:'GOBLIN_BARRACKS',attachedPathId:null});
 expect(q.run.rooms).toHaveLength(2);q=step(q);expect(q.pending!.hero!.level).toBeGreaterThan(30);
 q=step(q);expect(q.battle!.events.some(e=>e.message.includes('Arcane workshop'))).toBe(true);expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
 });
 it('rejects campaign replay mismatch or malformed configuration',()=>{
 const c=fresh(),q=createCompanyShift('bad',NO_BONUSES,1,DEFAULT_SHIFT_PLAN,campaignSnapshot(c)),raw=JSON.parse(encodeCompany(nextCompanyRun(c),q));
 raw.company.campaign.cleared=1;expect(()=>decodeCompany(JSON.stringify(raw))).toThrow();
 const replay=JSON.parse(encodeQuarter(q));replay.campaign.startStage=-1;expect(()=>decodeQuarter(JSON.stringify(replay))).toThrow();
 });
});
