import { describe,it,expect } from 'vitest';
import { REGIONS,EMPLOYEES,ORDERS,DOCTRINES,DEFAULT_SHIFT_PLAN,validateShiftPlan,roomPrice, type ShiftPlan,type DoctrineId } from '../src/engine/shiftPlan';
import { boardTiles, REGION_TILES, rollBoard, expeditionBoard } from '../src/engine/board';
import { createCompanyShift,createExpeditionQuarter,createQuarter,createBoardQuarter,dispatchQuarter,type QuarterState } from '../src/engine/quarter';
import { decodeQuarter,encodeQuarter } from '../src/engine/save';
import { contentFor,CONTENT,COMPANY_EVENTS,ALL_CLASSES,ALL_PERSONALITIES } from '../src/engine/content';
import { beginBattle,advanceBattle,type BattleSession } from '../src/engine/combat';
import { generateHero,NO_BONUSES,type RunState } from '../src/engine/state';
import { buildRoom,installTrap,recruitMonster,assignMonster } from '../src/engine/layout';
import { trapCost } from '../src/engine/modifiers';
import { eligibleBankThrough } from '../src/engine/treasure';

const strong={gold:60,coreHp:100,guardHp:25,lordAttack:25,trapDamage:10};
const choose=(q:QuarterState,id=q.pending!.options[0]!.id)=>dispatchQuarter(q,{type:'choose',incident:q.run.incident,offerId:q.pending!.id,optionId:id});
const step=(q:QuarterState):QuarterState=>{
 const incident=q.run.incident;
 switch(q.stage){
  case 'starter':return choose(q);
  case 'roll':return dispatchQuarter(q,{type:'roll-tactic',incident,sides:[4,6,8][incident%3] as 4|6|8});
  case 'choice':return choose(q,q.pending!.options.find(o=>o.id==='route:safe')?.id??q.pending!.options[0]!.id);
  case 'ready':return dispatchQuarter(q,{type:'start-battle',incident});
  case 'combat':return dispatchQuarter(q,{type:'advance-battle',incident,cursor:q.battle!.cursor,steps:10000});
  case 'review':return dispatchQuarter(q,{type:'next',incident});
  case 'complete':return q;
 }
};
function plan(p:Partial<ShiftPlan>={}):ShiftPlan{return {...DEFAULT_SHIFT_PLAN,...p};}
function prepared(p:Partial<ShiftPlan>,doctrineIds:DoctrineId[]=[]):RunState{
 const q=createCompanyShift('v5-fixture',NO_BONUSES,1,plan(p));
 return {...choose(q).run,doctrineIds,gold:100,incident:6,shift:2};
}
function heroFor(run:RunState,hp=80,attack=6,defense=1){
 return {...generateHero(run.seed,run.incident,false,run.shiftPlan),personalityId:'GREEDY',classId:'WARRIOR',hp,maxHp:hp,attack,defense};
}
const has=(battle:BattleSession,text:string)=>battle.events.some(e=>e.message.includes(text));
const fight=(run:RunState,hp=80,attack=6,defense=1)=>beginBattle(run,heroFor(run,hp,attack,defense)).battle;

describe('v5 company shift replay and strategic boards',()=>{
 it('retains exact legacy shape/board content; versions 1–4 have no doctrine/region fields',()=>{
  const legacy=[createQuarter('legacy-v1'),createBoardQuarter('legacy-v2'),createExpeditionQuarter('legacy-v3'),createExpeditionQuarter('legacy-v4',NO_BONUSES,1)];
  legacy.forEach((q,index)=>{
   const save=encodeQuarter(q);
   expect(JSON.parse(save).schemaVersion).toBe(index+1);expect(q.run.shiftPlan).toBeUndefined();expect(q.run.doctrineIds).toBeUndefined();
   expect(contentFor(q.run)).toBe(CONTENT);expect(decodeQuarter(save)).toEqual(q);
  });
 });
 it('validates immutable shift plan and schema 5 with malformed plans rejected',()=>{
  const p=plan({region:'tower',employee:'warden',promotion:3,order:'aggressive'});
  const q=createCompanyShift('validation',NO_BONUSES,2,p);
  expect(q.run.shiftPlan).toEqual(p);expect(q.run.shiftPlan).not.toBe(p);
  expect(JSON.parse(encodeQuarter(q))).toMatchObject({schemaVersion:5,mode:'company-shift',plan:p,tier:2});
  expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
  for(const invalid of [{...p,promotion:-1},{...p,promotion:4},{...p,promotion:1.5},{...p,employee:'fake'},{...p,region:'fake'},{...p,order:'fake'},{...p,unknown:1},null]){
   expect(()=>validateShiftPlan(invalid)).toThrow('Invalid shift plan.');
   const raw=JSON.parse(encodeQuarter(q));raw.plan=invalid;expect(()=>decodeQuarter(JSON.stringify(raw))).toThrow();
  }
 });
 it('each region has an original 24-space mechanical sequence with a thematic free starter',()=>{
  expect(new Set(REGIONS.map(r=>REGION_TILES[r.id].map(t=>t.kind).join(','))).size).toBe(6);
  expect(new Set(REGIONS.map(r=>createCompanyShift('same-seed',NO_BONUSES,1,plan({region:r.id})).run.roomOffer[0])).size).toBe(6);
  for(const region of REGIONS){
   const board=expeditionBoard(region.id);expect(boardTiles(board)).toHaveLength(24);expect(boardTiles(board)[0]!.kind).toBe('loot');
   const rolled=rollBoard('seed',2,board,8);expect(rolled.region).toBe(region.id);expect(rolled.position).toBe(rolled.lastRoll);
  }
 });
 it('chooses a draft without consuming or banking an incident; opening a draft resumes exactly',()=>{
  let q=createCompanyShift('doctrine',strong,1,plan());
  for(let i=0;i<10;i++){if(q.pending?.kind==='doctrine')break;q=step(q);}
  expect(q.pending?.kind).toBe('doctrine');expect(q.run.incident).toBe(3);expect(q.pending!.options).toHaveLength(3);expect(q.history).toHaveLength(2);
  expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
  expect(()=>dispatchQuarter(q,{type:'roll-tactic',incident:q.run.incident,sides:8})).toThrow();
  const before=q;const bank=eligibleBankThrough(q);
  q=choose(q);expect(q.stage).toBe('roll');expect(q.run.incident).toBe(3);expect(q.history).toEqual(before.history);expect(q.board).toEqual(before.board);
  expect(eligibleBankThrough(q)).toBe(bank);expect(q.run.doctrineIds).toHaveLength(1);expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
  expect(()=>choose(q,before.pending!.options[0]!.id)).toThrow();
 });
 it('plays 72 actual deterministic shifts across six regions, six supervisors and four orders with three drafts and expanded content',()=>{
  const seenClasses=new Set<string>(),seenPersonalities=new Set<string>(),seenEvents=new Set<string>(),seenDoctrines=new Set<string>();
  let wins=0;
  for(let n=0;n<72;n++){
   const p=plan({region:REGIONS[n%6]!.id,employee:EMPLOYEES[Math.floor(n/6)%6]!.id,promotion:n%4,order:ORDERS[n%4]!.id});
   let q=createCompanyShift('v03-shift:'+n,strong,1,p);
   let drafts=0;
   for(let j=0;j<125&&q.stage!=='complete';j++){
    if(q.pending?.kind==='event')seenEvents.add(q.pending.title);
    if(q.pending?.kind==='doctrine'){drafts++;for(const opt of q.pending.options)seenDoctrines.add(opt.id);}
    if(q.pending?.hero){seenClasses.add(q.pending.hero.classId);seenPersonalities.add(q.pending.hero.personalityId);}
    q=step(q);
   }
   expect(q.stage).toBe('complete');if(q.outcome==='victory'){wins++;expect(drafts).toBe(3);expect(q.history).toHaveLength(15);expect(q.run.doctrineIds).toHaveLength(3);}
   expect(new Set(q.history.map(h=>h.incident)).size).toBe(q.history.length);
   expect(decodeQuarter(encodeQuarter(q))).toEqual(q);
  }
  expect(wins).toBeGreaterThan(60);
  expect(seenClasses.size).toBe(ALL_CLASSES.length);expect(seenPersonalities.size).toBe(ALL_PERSONALITIES.length);
  expect(seenDoctrines.size).toBe(DOCTRINES.length);expect([...seenEvents].filter(e=>COMPANY_EVENTS.some(d=>d.name===e)).length).toBeGreaterThan(5);
 });
});
describe('v5 meaningful strategic effects',()=>{
 it('gives expanded room/roster capacity, actual regional construction and order pricing savings',()=>{
  let run=prepared({region:'basement',order:'frugal'},['bargain']);
  expect(contentFor(run).rules.pathSlots).toBe(4);expect(contentFor(run).rules.supportSlots).toBe(2);
  const price=roomPrice(run,16);expect(price).toBe(12);
  const previous=run.gold;run=buildRoom(run,'GOBLIN_BARRACKS');expect(previous-run.gold).toBe(12);
  expect(trapCost(run,'DARTS')).toBe(4);
  const beforeRecruit=run.gold;run=recruitMonster(run,'GHOST');expect(beforeRecruit-run.gold).toBe(7);
 });
 it('triggers each supervisor using actual situational events and promotion strength',()=>{
  const g=prepared({employee:'goblin',promotion:3});expect(has(fight(g),'Supervisor: Gibble')).toBe(true);
  const skeleton=prepared({employee:'skeleton'});expect(has(fight(skeleton,35,18),'Marrow Payroll approves a death waiver')).toBe(true);
  let spider=prepared({employee:'spider',promotion:3});spider=installTrap(spider,spider.rooms[0]!.id,'DARTS');expect(has(fight(spider),'Miss Webber applies poison')).toBe(true);
  const mimic=prepared({employee:'mimic',promotion:2});const b=fight(mimic,15,3);expect(has(b,'Chester Accounts delays')).toBe(true);expect(has(b,'collection commission')).toBe(true);
  const slime=prepared({employee:'slime',order:'frugal',promotion:2});expect(has(fight(slime,80,12),'Gloop Archivist absorbs')).toBe(true);
  const warden=prepared({employee:'warden',order:'frugal',promotion:3});warden.core.hp=26;expect(has(fight(warden,70,8),'Brigadier Pebble intercepts')).toBe(true);
 });
 it('has four distinct standing orders that affect actual payouts or damage',()=>{
  const protective=prepared({order:'protective',employee:'mimic'});expect(has(fight(protective,70,8),'Protective blocks')).toBe(true);
  const frugal=prepared({order:'frugal'});expect(has(fight(frugal,8,2),'Frugal flawless-core bonus')).toBe(true);
  const aggressive=prepared({order:'aggressive'});expect(has(fight(aggressive,50,4),'Aggressive +2 ATK')).toBe(true);
  let salvage=prepared({order:'salvage'});salvage=installTrap(salvage,salvage.rooms[0]!.id,'DARTS');expect(has(fight(salvage,8,2),'Salvage earns')).toBe(true);
 });
 it('regional mechanics change combat, not merely names and art',()=>{
  const sewer=prepared({region:'sewer'});expect(has(fight(sewer,40,5),'Region: Sewer Services applies poison')).toBe(true);
  const crypt=prepared({region:'crypt',employee:'spider'});expect(has(fight(crypt,50,20),'Crypt & Co. reinstates')).toBe(true);
  const foundry=prepared({region:'foundry'});expect(has(fight(foundry,40,4),'Infernal Foundry amplifies')).toBe(true);
  let tower=prepared({region:'tower'});tower=buildRoom(tower,'GOBLIN_BARRACKS');tower=recruitMonster(tower,'GOBLIN_GUARD');tower=assignMonster(tower,tower.roster.at(-1)!.id,tower.rooms.at(-1)!.id);expect(has(fight(tower,40,4),'arcane seal cancels')).toBe(true);
  const portal=prepared({region:'portal'});expect(has(fight(portal,12,2),'planar ricochet')).toBe(true);expect(has(fight(portal,12,2),'dimensional fees')).toBe(true);
 });
 it('doctrine, trap, room and staff combinations have visible and actual outputs',()=>{
  let run=prepared({region:'basement',employee:'spider'},['adjacent','reinforce','salvage','medic']);
  run=buildRoom(run,'BONE_OFFICE');run=recruitMonster(run,'SKELETON_CLERK');run=assignMonster(run,run.roster.at(-1)!.id,run.rooms.at(-1)!.id);
  run=installTrap(run,run.rooms[0]!.id,'FROST_SEAL');
  const b=fight(run,35,4);expect(has(b,'Emergency Ordinance blocks')).toBe(true);expect(has(b,'Freeze')).toBe(false);
  expect(has(b,'Frost Seal will prevent the next 2 normal hero attacks.')).toBe(true);
  const resonance=fight(run,65,10);expect(has(resonance,'adjacency resonance')).toBe(true);expect(has(resonance,'Bone Office synergy')).toBe(true);
  const baseline=fight({...run,doctrineIds:[]},65,10);expect(resonance.id).not.toBe(baseline.id);expect(resonance.events).not.toEqual(baseline.events);
 });
 it('healing and reward affect actual settled state exactly once',()=>{
  const r=prepared({region:'crypt',order:'salvage',employee:'slime',promotion:2},['clinic','insurance']);r.core.hp=20;
  const result=beginBattle(r,heroFor(r,8,2));
  const settled=advanceBattle(result.run,result.battle,10000);
  expect(settled.battle.outcome).toBe('win');expect(settled.run.core.hp).toBeGreaterThan(r.core.hp);
  expect(settled.run.gold-r.gold).toBe(result.battle.reward);expect(advanceBattle(settled.run,settled.battle,10000)).toEqual(settled);
 });
});
