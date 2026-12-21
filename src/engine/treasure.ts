import type { CampaignState } from './campaign';
import { CONTENT } from './content';
import type { QuarterState } from './quarter';
import { createRng } from './rng';
import type { OperationsState } from './operations';
import type { DevelopmentState } from './development';
import type { RegionId } from './shiftPlan';
import type { RunBonuses } from './state';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type TreasureKind = 'Equipment' | 'Curio' | 'Supply' | 'Relic';
interface Definition { id: string; name: string; kind: TreasureKind; rarity: Rarity; price: number; art: number; description: string; bonus?:Partial<RunBonuses>; region?:RegionId }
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

// v5 regional finds have independent IDs and atlas cells; no earlier drop pool is changed.
// Each six-item row has an accessible common, two uncommons, rare, epic and legendary.
const REGION_ORDER:readonly RegionId[]=['basement','sewer','crypt','foundry','tower','portal'];
const REGIONAL_RARITY:readonly Rarity[]=['common','uncommon','uncommon','rare','epic','legendary'];
const REGIONAL_PRICE=[7,15,20,38,85,170] as const;
const GEAR_NAMES=[
 ['Spare Parts Sword','Chairman’s Curved Letter Opener','Purple Wavering Blade','Winged Sword of Policy','Griffin Corkboard Bulwark','Golden Shield of Receipts'],
 ['Drainpipe Wand','Crystalline Stormwater Crook','Sewer Authority Star Scepter','Leviathan Skull Staff','Tidal Grimoire','Municipal Flood Manual'],
 ['Draconic Ring of Employment','Fortified Coffin Seal','Cryptkeeper’s Pearl Ring','Mourning Wave Band','Amethyst Second-Life Ring','Scales of the Undying Pension'],
 ['Boiler Helmet','Forgemage’s Pointed Cap','Heatproof Feather Cap','Iron Miner’s Helmet','Crucible Graduate Cap','Unburnable Executive Jester Hat'],
 ['Calibrated Ghost Lantern','Prismatic Telescope','Anomalous Sextant','Arcane Compass','Uncertainty Distiller','The Universal Fortress Model'],
 ['Cursed Abacus','Payroll Seal','Magical Corporate Ledger','Golden Stapler','Haunted Hourglass','Signed Continuum Contract'],
] as const;
const GEAR_LINES=[
 ['Excellent for opening boxes and mediocre for raids.','Slices envelopes, and certain paladins.','Its blade wobbles without permission.','All attacks require three copies of Form 9.','Actually sturdier than it looks.','Deflects both blades and criticism.'],
 ['The wand stopped working on clean water.','Almost certainly not part of a plumbing system.','Commands every blocked drain in the company.','Still slightly damp from its previous owner.','An arcane manual unbothered by wet pages.','Authorizes a flood without further approval.'],
 ['The contract never technically ends.','Marks correspondence addressed to the deceased.','The pearl glows whenever a salary is missed.','Wearers are entitled to bereavement forever.','Contains a suspiciously lively spirit.','Guaranteed to pay until your next reincarnation.'],
 ['Passes the minimum heat inspection.','Tinted to reduce infernal glare.','The feathers are fireproof in most scenarios.','The lamp on this helmet needs a little oil.','A golden academic hazard in its own right.','Meetings are mandatory even in magma.'],
 ['For precision illumination of electrical curses.','Observes in units of approximately.','Measures exactly once and then refuses.','Points toward whichever answer is most profitable.','Synthesizes any material except common sense.','Represents any fortress, including the imaginary ones.'],
 ['Counts liabilities in an extinct numerical system.','A stamp that issues payroll by force.','Records debits no accountant can explain.','Attaches two worlds with a satisfying click.','The overtime is coming from inside the hourglass.','Every signature creates a new department.'],
] as const;
const CURIOS_NAMES=[
 ['Basement Amethyst','Chipped Garnet Cluster','Surveyor’s Emerald','Overtime Citrine','Impossible Opal Cluster','The First Dungeon Geode'],
 ['Drain Beast Skull','Waterlogged Ribcage','Prehistoric Spiral Fossil','Leviathan Fang','Six-Pointed Sewer Vertebra','The Great Sewer Egg'],
 ['Restless Spirit Tonic','Bone-Green Reserve','Starbound Spirit Sample','Gravedigger’s Elixir','Distilled Afterlife','Moonlit Immortality Trial'],
 ['Forge Safety Map','Stamped Blueprint','Work Order from Below','Furnace Gate Permit','Infernal Mining Permit','Original Foundry Vault Ticket'],
 ['Unfiled Mimic','Anomalous Slime Sample','Faerie Lantern','Folded Fungi Cluster','Sleeping Spellbat','The Emergency Summoning Bell'],
 ['Ancient Portal Crown','The Mask of Anywhere','Six-Reality Armillary','Hourglass to Nowhere','Replica Temporal Sigil','Orbiting World Sphere'],
] as const;
const CURIOS_LINES=[
 ['Mostly sediment, and mostly purple.','The sample chipped itself.','Marked on a geological survey of the basement.','It appears to glow after business hours.','Refuses all known geological classifications.','The first stone marked on the company’s map.'],
 ['Collected by a very patient employee.','Maybe do not investigate the smell.','This specimen predates municipal sanitation.','Will not fit in the existing specimen drawer.','The warranty excludes anything of this size.','No, it is not a standard drain obstruction.'],
 ['Vigor, with occasional voices.','Contains only ethically sourced rattling.','Requires a refrigerated clipboard.','For the employee assigned to the late shift.','The afterlife fits alarmingly well in a vial.','Free trial expires when you do.'],
 ['Written after a particularly memorable incident.','A diagram of things that should not touch.','The maze doubles as a workplace flowchart.','The signature is still smoking.','The inspector requested it personally.','The original, strangely fireproof ticket.'],
 ['The paperwork says no known contents.','Probably not approved for office pets.','Its former tenant has filed a complaint.','No one can agree how many are actually growing.','The staff observes strict quiet hours.','Do not ring during mandatory training.'],
 ['It was probably very important at some point.','The face beneath it changes across realities.','The spheres disagree about the current universe.','The sand cannot tell which way to flow.','Its predecessor has not been invented.','An impossible artifact in an ordinary warehouse.'],
] as const;
function regionalGearBonus(row:number,col:number):Partial<RunBonuses>{
 const level=RARITY_ORDER[REGIONAL_RARITY[col]!] +1;
 if(row===0)return col<4?{lordAttack:level}:{coreHp:level*3};
 if(row===1)return col<4?{lordAttack:level}:{guardHp:level};
 if(row===2)return col%2===0?{guardHp:level}:{gold:level*2};
 if(row===3)return {coreHp:level*3};
 if(row===4)return col%2===0?{trapDamage:Math.min(level,3)}:{gold:level*2};
 return col%3===0?{gold:level*2}:col%3===1?{guardHp:level}:{lordAttack:level};
}
export const V03_TREASURE:readonly Definition[]=[
 ...GEAR_NAMES.flatMap((row,r)=>row.map((name,c):Definition=>({id:'V03_GEAR_'+r+'_'+c,name,kind:r===5?'Relic':'Equipment',rarity:REGIONAL_RARITY[c]!,price:REGIONAL_PRICE[c]!+(r*4),art:12+r*6+c,description:GEAR_LINES[r]![c]!,bonus:regionalGearBonus(r,c),region:REGION_ORDER[r]!}))),
 ...CURIOS_NAMES.flatMap((row,r)=>row.map((name,c):Definition=>({id:'V03_CURIO_'+r+'_'+c,name,kind:r===2?'Supply':c>=4?'Relic':'Curio',rarity:REGIONAL_RARITY[c]!,price:REGIONAL_PRICE[c]!+(r*3),art:48+r*6+c,description:CURIOS_LINES[r]![c]!,...(r!==2&&c>=4?{bonus:regionalGearBonus(r,c)}:{}),region:REGION_ORDER[r]!}))),
];
export const ALL_TREASURE:readonly Definition[]=[...TREASURE,...V02_TREASURE,...V03_TREASURE];

export type TreasureItem = { id:string; runNumber:number; incident:number; slot:number; definitionId:string; locked:boolean };
export interface SaleReceipt { count:number; value:number }
export interface CompanyProgression { levels:{funding:number;fortification:number;training:number;workshop:number}; parts:number; spentGold:number; equippedId:string|null }
export interface CompanyState {
  progression?:CompanyProgression;
  operations?:OperationsState;
  development?:DevelopmentState;
  campaign?:CampaignState;
  runNumber:number; bankedThrough:number; treasury:number; soldCount:number;
  inventory:TreasureItem[]; lastSale:SaleReceipt|null;
}

const LIMIT = 5000;
export const MAX_INVENTORY = LIMIT;
export function treasureDefinition(id:string): Definition {
  const definition=ALL_TREASURE.find(item=>item.id===id);
  if (!definition) throw new Error('Unknown treasure definition.');
  return definition;
}
export function emptyCompany():CompanyState {return {runNumber:0,bankedThrough:0,treasury:0,soldCount:0,inventory:[],lastSale:null};}
export function nextCompanyRun(company:CompanyState):CompanyState {
  if(company.runNumber>=Number.MAX_SAFE_INTEGER)throw new Error('Company run counter exhausted.');
  const runNumber=company.runNumber+1;
  return {...company,runNumber,bankedThrough:0,...(company.campaign?{campaign:{...company.campaign,bankedRun:runNumber,bankedThrough:0}}:{}),...(company.development?{development:{...company.development,bankedRun:runNumber,bankedThrough:0}}:{})};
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
export function expeditionDrop(seed:string,incident:number,minimum:Rarity='common',contractTier?:number,region?:RegionId):string {
  const rng=createRng(seed,region!==undefined?`v03:regional:loot:${region}:${contractTier??1}:${incident}`:contractTier===undefined?`expedition:loot:${incident}`:`contract:loot:${contractTier}:${incident}`);
  const roll=rng.nextFloat()/ (contractTier===undefined?1:1+(contractTier-1)*.16);
  const rarity:Rarity=roll<.012?'legendary':roll<.065?'epic':roll<.23?'rare':roll<.56?'uncommon':'common';
  const tier=RARITY_ORDER[rarity]<RARITY_ORDER[minimum]?minimum:rarity;
  const pool=(region!==undefined?V03_TREASURE.filter(d=>d.region===region):contractTier===undefined?TREASURE:[...TREASURE,...V02_TREASURE]).filter(d=>d.rarity===tier&&d.id!=='SUPPLY_CHEST'&&d.id!=='CHAMPION_CROWN');
  return pool[Math.floor(rng.nextFloat()*pool.length)]!.id;
}
