import { CONTENT } from './content';
import type { QuarterState } from './quarter';
import { createRng } from './rng';
import type { OperationsState } from './operations';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type TreasureKind = 'Equipment' | 'Curio' | 'Supply' | 'Relic';
interface Definition { id: string; name: string; kind: TreasureKind; rarity: Rarity; price: number; art: number; description: string }
export const TREASURE: readonly Definition[] = [
  {id:'IRON_SWORD',name:'Slightly Used Sword',kind:'Equipment',rarity:'common',price:5,art:0,description:'Only previously swung at the company.'},
  {id:'WOOD_SHIELD',name:'Questionable Shield',kind:'Equipment',rarity:'common',price:4,art:1,description:'The warranty was purely decorative.'},
  {id:'SPELLBOOK',name:'Overdue Spellbook',kind:'Equipment',rarity:'uncommon',price:10,art:2,description:'Library fees not included.'},
  {id:'ARCANE_CRYSTAL',name:'Arcane Paperweight',kind:'Curio',rarity:'rare',price:24,art:3,description:'Excellent for holding down cursed paperwork.'},
  {id:'GOLD_HELM',name:'Gilded Helmet',kind:'Equipment',rarity:'rare',price:28,art:4,description:'A very expensive way to protect bad decisions.'},
  {id:'RUBY_RING',name:'Ring of Questionable Judgment',kind:'Equipment',rarity:'rare',price:22,art:5,description:'Its previous owner ignored several warnings.'},
  {id:'BLUE_POTION',name:'Unopened Mystery Potion',kind:'Supply',rarity:'common',price:6,art:6,description:'Contents: probably medicinal.'},
  {id:'SCROLL',name:'Sealed Adventurer Contract',kind:'Curio',rarity:'uncommon',price:12,art:7,description:'The fine print is in a smaller font than usual.'},
  {id:'MEDALLION',name:'Goblin Commemorative Medal',kind:'Curio',rarity:'uncommon',price:14,art:8,description:'Awarded for attempting the minimum.'},
  {id:'EMERALD',name:'Exceptional Emerald',kind:'Relic',rarity:'epic',price:65,art:9,description:'Accounting has requested a separate safe.'},
  {id:'SUPPLY_CHEST',name:'Recovered Supply Chest',kind:'Supply',rarity:'uncommon',price:15,art:10,description:'A fully itemized package of vaguely valuable goods.'},
  {id:'CHAMPION_CROWN',name:'Champion’s Discount Crown',kind:'Relic',rarity:'legendary',price:150,art:11,description:'Definitely not purchased from the gift shop.'},
  {id:'FOUNDERS_BLADE',name:'Founder’s Ceremonial Blade',kind:'Equipment',rarity:'legendary',price:120,art:0,description:'A weapon so prestigious it requires a meeting.'},
] as const;

export const V02_TREASURE:readonly Definition[]=[
 {id:'BENT_DAGGER',name:'Budgetary Dagger',kind:'Equipment',rarity:'common',price:7,art:0,description:'Cuts expenses, occasionally fingers.'},
 {id:'PAPER_BUCKLER',name:'Certified Cardboard Buckler',kind:'Equipment',rarity:'common',price:6,art:1,description:'Passed one inspection on a technicality.'},
 {id:'DUST_BOTTLE',name:'Dust of Dubious Value',kind:'Supply',rarity:'common',price:8,art:6,description:'An artisanal blend of basement sweepings.'},
 {id:'RENTAL_WAND',name:'Rental Wand',kind:'Equipment',rarity:'uncommon',price:16,art:2,description:'Please return by Tuesday.'},
 {id:'UNION_BADGE',name:'Union Representative Badge',kind:'Curio',rarity:'uncommon',price:18,art:8,description:'Your workplace representative has arrived.'},
 {id:'MIMIC_KEYS',name:'Mimic Maintenance Keys',kind:'Curio',rarity:'uncommon',price:17,art:7,description:'Most do not fit anything that holds still.'},
 {id:'VAULT_PLATE',name:'Vaultkeeper Plate',kind:'Equipment',rarity:'rare',price:35,art:4,description:'Built to withstand budget reviews.'},
 {id:'AMETHYST_SEAL',name:'Amethyst Seal of Approval',kind:'Equipment',rarity:'rare',price:32,art:5,description:'An approval seal with unusual authority.'},
 {id:'CURSED_LEDGER',name:'Accursed General Ledger',kind:'Relic',rarity:'epic',price:85,art:2,description:'All liabilities have become literal.'},
 {id:'DRAGON_DEPOSIT',name:'Dragon’s Security Deposit',kind:'Curio',rarity:'epic',price:105,art:3,description:'Refund subject to structural damage.'},
 {id:'MOONSTONE',name:'Moonstone of Overtime',kind:'Relic',rarity:'epic',price:95,art:9,description:'Tuesday has been extended indefinitely.'},
 {id:'OBSIDIAN_CROWN',name:'Obsidian Crown of Management',kind:'Equipment',rarity:'legendary',price:220,art:11,description:'Confers the right to schedule meetings.'},
 {id:'VOID_SWORD',name:'Sword of Final Notice',kind:'Relic',rarity:'legendary',price:240,art:0,description:'Deliver personally, preferably with armor.'},
];

export const RARITY_ORDER: Record<Rarity, number> = {common:0,uncommon:1,rare:2,epic:3,legendary:4};
export type TreasureItem = { id:string; runNumber:number; incident:number; slot:number; definitionId:string; locked:boolean };
export interface SaleReceipt { count:number; value:number }
export interface CompanyProgression { levels:{funding:number;fortification:number;training:number;workshop:number}; parts:number; spentGold:number; equippedId:string|null }
export interface CompanyState {
  progression?:CompanyProgression;
  operations?:OperationsState;
  runNumber:number; bankedThrough:number; treasury:number; soldCount:number;
  inventory:TreasureItem[]; lastSale:SaleReceipt|null;
}

const LIMIT = 5000;
export const MAX_INVENTORY = LIMIT;
export function treasureDefinition(id:string): Definition {
  const definition=TREASURE.find(item=>item.id===id)??V02_TREASURE.find(item=>item.id===id);
  if (!definition) throw new Error('Unknown treasure definition.');
  return definition;
}
export function emptyCompany():CompanyState {return {runNumber:0,bankedThrough:0,treasury:0,soldCount:0,inventory:[],lastSale:null};}
export function nextCompanyRun(company:CompanyState):CompanyState {
  if(company.runNumber>=Number.MAX_SAFE_INTEGER)throw new Error('Company run counter exhausted.');
  return {...company,runNumber:company.runNumber+1,bankedThrough:0};
}
export function itemId(runNumber:number,incident:number,slot:number):string{return `run-${runNumber}:incident-${incident}:loot-${slot}`;}

function drop(seed:string,incident:number,minimum:Rarity):string {
  const rng=createRng(seed,`treasure:v1:${incident}`);
  const roll=rng.nextFloat();
  const rarity:Rarity=roll<0.03?'epic':roll<0.17?'rare':roll<0.52?'uncommon':'common';
  const tier=RARITY_ORDER[rarity]<RARITY_ORDER[minimum]?minimum:rarity;
  const pool=TREASURE.filter(d=>d.rarity===tier&&d.id!=='SUPPLY_CHEST'&&d.id!=='CHAMPION_CROWN'&&d.id!=='FOUNDERS_BLADE');
  return pool[Math.floor(rng.nextFloat()*pool.length)]!.id;
}

/** Only completed incident records may produce loot; previews and cursor events never do. */
export function recoveredTreasure(quarter:QuarterState|null,runNumber:number):TreasureItem[]{
  if(!quarter||runNumber<=0)return [];
  const supplyClaims=new Set(quarter.journal.filter(c=>c.type==='choose'&&c.optionId==='loot:supply').map(c=>c.incident));
  return quarter.history.flatMap(record=>{
    let ids:string[]=[];
    if(record.defeated){
      ids=[record.lootId??drop(quarter.run.seed,record.incident,record.kind==='champion'?'rare':record.kind==='elite-review'?'uncommon':'common')];
      if(record.kind==='champion')ids.push('CHAMPION_CROWN');
    } else if(record.lootId)ids=[record.lootId];
    else if(record.kind==='loot'&&supplyClaims.has(record.incident))ids=['SUPPLY_CHEST'];
    return ids.map((definitionId,slot)=>({id:itemId(runNumber,record.incident,slot),runNumber,incident:record.incident,slot,definitionId,locked:false}));
  });
}

export function eligibleBankThrough(quarter:QuarterState|null):number{
  const completed=quarter?.history.at(-1)?.incident??0;
  if(quarter?.stage==='complete'&&quarter.outcome!=='abandoned')return completed;
  return Math.floor(completed/CONTENT.rules.incidentsPerShift)*CONTENT.rules.incidentsPerShift;
}

/** One monotonic watermark per run: sold items cannot be recovered again by replaying settlement. */
export function bankTreasure(company:CompanyState,quarter:QuarterState):CompanyState{
  const through=eligibleBankThrough(quarter);
  if(through<=company.bankedThrough)return company;
  if(company.runNumber<1)throw new Error('No company run allocated.');
  const items=recoveredTreasure(quarter,company.runNumber).filter(i=>i.incident>company.bankedThrough&&i.incident<=through);
  if(company.inventory.length+items.length>LIMIT)throw new Error('Warehouse full. Visit headquarters and sell unlocked items to make room.');
  const held=new Set(company.inventory.map(i=>i.id));
  if(items.some(i=>held.has(i.id)))throw new Error('Duplicate treasure deposit blocked.');
  return {...company,bankedThrough:through,inventory:[...company.inventory,...items]};
}

export function cargoTreasure(quarter:QuarterState|null,company:CompanyState):TreasureItem[]{
  if(quarter?.outcome==='abandoned')return [];
  return recoveredTreasure(quarter,company.runNumber).filter(i=>i.incident>company.bankedThrough);
}
export function treasureValue(items:readonly TreasureItem[]):number{
  return items.reduce((sum,item)=>sum+treasureDefinition(item.definitionId).price,0);
}
export function toggleTreasureLock(company:CompanyState,id:string):CompanyState{
  if(!company.inventory.some(item=>item.id===id))throw new Error('That treasure is no longer in the warehouse.');
  return {...company,inventory:company.inventory.map(item=>item.id===id?{...item,locked:!item.locked}:item)};
}

/** All-or-nothing sale against current inventory. Confirmed stale/protected IDs never pay. */
export function equippedIds(company:CompanyState):string[]{return [company.progression?.equippedId,...(company.operations?.gear??[])].filter((id):id is string=>typeof id==='string');}
export function sellTreasure(company:CompanyState,ids:readonly string[]):CompanyState{
  const selected=new Set(ids);
  if(!ids.length||selected.size!==ids.length)throw new Error('Select unique items to sell.');
  const items=company.inventory.filter(i=>selected.has(i.id));
  if(items.length!==selected.size)throw new Error('Some treasure is no longer available.');
  if(items.some(item=>item.locked||equippedIds(company).includes(item.id)))throw new Error('Locked or equipped treasure cannot be sold.');
  const value=treasureValue(items),treasury=company.treasury+value,soldCount=company.soldCount+items.length;
  if(!Number.isSafeInteger(treasury)||!Number.isSafeInteger(soldCount))throw new Error('Company ledger limit reached.');
  return {...company,treasury,soldCount,lastSale:{count:items.length,value},inventory:company.inventory.filter(item=>!selected.has(item.id))};
}

/** V3-only visible loot uses a separate stream and never changes legacy drops. */
export function expeditionDrop(seed:string,incident:number,minimum:Rarity='common',contractTier?:number):string {
  const rng=createRng(seed,contractTier===undefined?`expedition:loot:${incident}`:`contract:loot:${contractTier}:${incident}`);
  const roll=rng.nextFloat()/ (contractTier===undefined?1:1+(contractTier-1)*.16);
  const rarity:Rarity=roll<.012?'legendary':roll<.065?'epic':roll<.23?'rare':roll<.56?'uncommon':'common';
  const tier=RARITY_ORDER[rarity]<RARITY_ORDER[minimum]?minimum:rarity;
  const pool=(contractTier===undefined?TREASURE:[...TREASURE,...V02_TREASURE]).filter(d=>d.rarity===tier&&d.id!=='SUPPLY_CHEST'&&d.id!=='CHAMPION_CROWN');
  return pool[Math.floor(rng.nextFloat()*pool.length)]!.id;
}
