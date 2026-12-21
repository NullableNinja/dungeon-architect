import {describe,expect,it} from 'vitest';
import {BOARD_TILES,EXPEDITION_TILES,boardTiles,expeditionBoard,rollBoard,type DieSides} from '../src/engine/board';
import {createBoardQuarter,createExpeditionQuarter,dispatchQuarter,type QuarterState} from '../src/engine/quarter';
import {decodeQuarter,encodeQuarter} from '../src/engine/save';
import {decodeCompany,encodeCompany} from '../src/engine/companySave';
import {bankTreasure,emptyCompany,nextCompanyRun,recoveredTreasure,sellTreasure,toggleTreasureLock,treasureDefinition,RARITY_ORDER} from '../src/engine/treasure';
import {buyUpgrade,equipTreasure,equipmentBonus,progress,salvageTreasure,salvageValue,startingBonuses,upgradeCost} from '../src/engine/progression';
import {monsterStats,lordAttack,entryDamage} from '../src/engine/modifiers';
import {CONTENT} from '../src/engine/content';
const choose=(s:QuarterState,id:string)=>dispatchQuarter(s,{type:'choose',incident:s.run.incident,offerId:s.pending!.id,optionId:id});
const starter=(s:QuarterState)=>choose(s,'starter:GOBLIN_BARRACKS');
const roll=(s:QuarterState,sides:DieSides=6)=>dispatchQuarter(s,{type:'roll-tactic',incident:s.run.incident,sides});
function step(s:QuarterState,sides:DieSides=6){
 const incident=s.run.incident;
 if(s.stage==='starter')return starter(s);
 if(s.stage==='roll')return s.board?.version===3?roll(s,sides):dispatchQuarter(s,{type:'roll',incident});
 if(s.stage==='choice'){
   return choose(s,s.pending!.options.find(o=>o.id==='route:safe'||o.id==='build:GOBLIN_BARRACKS')?.id??s.pending!.options[0]!.id);
 }
 if(s.stage==='ready')return dispatchQuarter(s,{type:'start-battle',incident});
 if(s.stage==='combat')return dispatchQuarter(s,{type:'advance-battle',incident,cursor:s.battle!.cursor,steps:10000});
 if(s.stage==='review')return dispatchQuarter(s,{type:'next',incident});
 return s;
}
function findOffer(kind:string){
 for(let i=0;i<150;i++){
  let s=starter(createExpeditionQuarter('expedition-finder-'+i));
  for(let j=0;j<100&&s.stage!=='complete';j++){
   if(s.stage==='choice'&&s.pending?.kind===kind)return s;
   s=step(s,([4,6,8] as const)[i%3]!);
  }
 }
 throw Error('No fixture for '+kind);
}
function legacyStock(){
 let q=createBoardQuarter('board-playtest-001'),company=nextCompanyRun(emptyCompany());
 for(let i=0;i<120&&q.history.length<5&&q.stage!=='complete';i++){q=step(q);company=bankTreasure(company,q)}
 expect(company.inventory.length).toBeGreaterThan(1);
 return {q,company};
}
describe('Expedition board',()=>{
 it('retains classic layout and replay while using 24 distinct expedition spaces',()=>{
  expect(BOARD_TILES).toHaveLength(12);expect(EXPEDITION_TILES).toHaveLength(24);
  const old=starter(createBoardQuarter('classic'));
  expect(boardTiles(old.board!)).toBe(BOARD_TILES);
  expect(()=>roll(old,8)).toThrow('Special dice');
  expect(decodeQuarter(encodeQuarter(old))).toEqual(old);
  const expanded=starter(createExpeditionQuarter('expanded'));
  expect(boardTiles(expanded.board!)).toBe(EXPEDITION_TILES);
  expect(JSON.parse(encodeQuarter(expanded))).toMatchObject({schemaVersion:3,mode:'expedition'});
  expect(decodeQuarter(encodeQuarter(expanded))).toEqual(expanded);
 });
 it('d4, d6, d8 use exact bounds, deterministic wraps, and replay chosen sides',()=>{
  for(const sides of [4,6,8] as const){
   const faces=new Set<number>();
   for(let i=0;i<120;i++){
    const start={...expeditionBoard(),position:23};
    const b=rollBoard('die-'+i,3,start,sides);
    expect(b.lastSides).toBe(sides);expect(b.lastRoll).toBeGreaterThanOrEqual(1);expect(b.lastRoll).toBeLessThanOrEqual(sides);
    expect(b.position).toBe((23+b.lastRoll!)%24);faces.add(b.lastRoll!);
    expect(rollBoard('die-'+i,3,start,sides)).toEqual(b);
   }
   expect(faces.size).toBe(sides);
   const s=roll(starter(createExpeditionQuarter('dice')),sides);
   expect(s.pending?.kind).toBe('combat');expect(s.board?.lastSides).toBe(sides);
   expect(()=>roll(s,sides)).toThrow();expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
  }
 });
 it('forks offer different real destinations without additional incident or random reroll',()=>{
  const fork=findOffer('fork'),from=fork.board!.position,incident=fork.run.incident;
  const safe=choose(fork,'route:safe'),risky=choose(fork,'route:risk');
  expect(safe.board?.position).toBe((from+1)%24);expect(risky.board?.position).toBe((from+3)%24);
  expect(safe.board?.branchFrom).toBe(from);expect(safe.run.incident).toBe(incident);
  expect(safe.history).toEqual(fork.history);expect(risky.history).toEqual(fork.history);
  expect(safe.pending?.kind).toBe('loot');expect(risky.pending?.kind).toBe('combat');
  expect(RARITY_ORDER[treasureDefinition(risky.pending!.lootId!).rarity]).toBeGreaterThanOrEqual(2);
  const collected=choose(safe,'loot:supply');expect(collected.run.gold).toBe(fork.run.gold+5);
  expect(recoveredTreasure(collected,1).find(i=>i.incident===incident)?.definitionId).toBe('SUPPLY_CHEST');
  expect(()=>choose(collected,'loot:supply')).toThrow();expect(decodeQuarter(encodeQuarter(risky))).toEqual(risky);
  expect(decodeQuarter(encodeQuarter(collected))).toEqual(collected);
 });
 it('vault safe cash and paid deterministic risk are separate and replay exactly',()=>{
  const s=findOffer('vault'),safe=choose(s,'loot:supply'),risky=choose(s,'vault:open');
  expect(safe.run.gold).toBe(s.run.gold+5);expect(risky.run.gold).toBe(s.run.gold-4);
  expect(safe.history.at(-1)?.lootId).toBe('SUPPLY_CHEST');
  if(risky.history.at(-1)?.lootId)expect(RARITY_ORDER[treasureDefinition(risky.history.at(-1)!.lootId!).rarity]).toBeGreaterThanOrEqual(2);
  else expect(risky.history.at(-1)?.description).toContain('no treasure');
  expect(decodeQuarter(encodeQuarter(risky))).toEqual(risky);expect(choose(s,'vault:open')).toEqual(risky);
 });
 it('previewed carried loot only pays the exact advertised item on actual successful settlement',()=>{
  let wins=0,losses=0,legendary=0;
  for(let i=0;i<100;i++){
   let s=starter(createExpeditionQuarter('expedition-battle-'+i)),company=nextCompanyRun(emptyCompany());
   for(let j=0;j<120&&s.stage!=='complete';j++){
    if(s.stage==='ready'){
     const id=s.pending!.lootId!;
     expect(id).toBeTruthy();
     if(treasureDefinition(id).rarity==='legendary')legendary++;
     const battle=step(s);expect(recoveredTreasure(battle,1).some(item=>item.incident===s.run.incident)).toBe(false);
     const settled=step(battle),items=recoveredTreasure(settled,1).filter(item=>item.incident===s.run.incident);
     if(settled.history.at(-1)?.defeated){wins++;expect(items[0]?.definitionId).toBe(id)}
     else{losses++;expect(items).toHaveLength(0)}
     s=settled;
    }else s=step(s,([4,6,8] as const)[i%3]!);
    company=bankTreasure(company,s);
   }
   expect(s.stage).toBe('complete');
   expect(company.bankedThrough).toBe(s.history.at(-1)!.incident);
   expect(company.inventory).toEqual(recoveredTreasure(s,1));
   expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
  }
  expect(wins).toBeGreaterThan(0);expect(losses).toBeGreaterThan(0);expect(legendary).toBeGreaterThan(0);
 });
});
describe('Company growth',()=>{
 it('equips one banked item and prevents sale/salvage even when not locked',()=>{
  const {company}=legacyStock(),item=company.inventory.find(i=>equipmentBonus(i))!;
  expect(item).toBeTruthy();
  const equipped=equipTreasure(company,item.id);
  expect(progress(equipped).equippedId).toBe(item.id);
  expect(()=>sellTreasure(equipped,[item.id])).toThrow('equipped');
  expect(()=>salvageTreasure(equipped,item.id)).toThrow('equipped');
  expect(()=>equipTreasure(equipped,'missing')).toThrow();
  const rest=equipTreasure(equipped,null);
  expect(progress(rest).equippedId).toBeNull();
  const salvaged=salvageTreasure(rest,item.id);
  expect(progress(salvaged).parts).toBe(salvageValue(item));
  expect(salvaged.inventory.some(i=>i.id===item.id)).toBe(false);
  expect(()=>salvageTreasure(salvaged,item.id)).toThrow();
  expect(()=>salvageTreasure(toggleTreasureLock(company,item.id),item.id)).toThrow();
 });
 it('gold purchase and parts upgrade deduct exact costs and snapshot actual future stats',()=>{
  const {q,company}=legacyStock();
  const sold=sellTreasure(company,company.inventory.map(i=>i.id));
  const cost=upgradeCost(sold,'funding');
  const funded=buyUpgrade(sold,'funding');
  expect(funded.treasury).toBe(sold.treasury-cost);expect(progress(funded).spentGold).toBe(cost);
  expect(progress(funded).levels.funding).toBe(1);
  expect(startingBonuses(funded).gold).toBe(6);
  const exp=createExpeditionQuarter('upgrades',startingBonuses(funded));
  expect(exp.run.gold).toBe(CONTENT.rules.startGold+6);
  expect(q.run.gold).not.toBe(exp.run.gold);expect(decodeQuarter(encodeQuarter(exp))).toEqual(exp);
  expect(decodeCompany(encodeCompany(funded,q))).toEqual({company:funded,quarter:q});
  expect(()=>buyUpgrade(emptyCompany(),'funding')).toThrow('Not enough');
  const gear=company.inventory.find(i=>equipmentBonus(i))!;
  const equipped=equipTreasure(company,gear.id),b=startingBonuses(equipped),powered=createExpeditionQuarter('gear',b);
  expect(powered.run.core.maxHp).toBe(CONTENT.lord.hp+b.coreHp);
  expect(monsterStats(powered.run,'GOBLIN_GUARD').hp).toBe(monsterStats(q.run,'GOBLIN_GUARD').hp+b.guardHp);
  expect(lordAttack(powered.run)).toBe(CONTENT.lord.attack+b.lordAttack);
  const scrap=company.inventory.reduce((c,i)=>salvageTreasure(c,i.id),company),work=buyUpgrade(scrap,'workshop');
  expect(progress(work).parts).toBe(progress(scrap).parts-3);
  expect(entryDamage(createExpeditionQuarter('trap',startingBonuses(work)).run,4)).toBe(5);
  expect(decodeCompany(encodeCompany(work,q))).toEqual({company:work,quarter:q});
  expect(powered.run.companyBonuses).toEqual(b);expect(startingBonuses(equipTreasure(equipped,null))).not.toEqual(b);
 });
 it('loads exact v1 company envelope and rejects malformed progression and v3 bonus fields',()=>{
  const {q,company}=legacyStock(),old=JSON.stringify({schemaVersion:1,company,quarter:encodeQuarter(q)});
  expect(decodeCompany(old)).toEqual({quarter:q,company});
  expect(decodeCompany(encodeCompany(company,q))).toEqual({quarter:q,company});
  const changed=JSON.parse(encodeCompany(company,q));
  changed.company.progression={...progress(company),equippedId:'missing'};
  expect(()=>decodeCompany(JSON.stringify(changed))).toThrow();
  changed.company.progression={...progress(company),spentGold:20};
  expect(()=>decodeCompany(JSON.stringify(changed))).toThrow('spending');
  const envelope=JSON.parse(encodeQuarter(createExpeditionQuarter('forged')));
  envelope.bonuses.coreHp=9999;expect(()=>decodeQuarter(JSON.stringify(envelope))).toThrow('bonuses');
 });
});
