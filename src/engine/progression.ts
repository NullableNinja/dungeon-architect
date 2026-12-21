import { treasureDefinition, RARITY_ORDER, type CompanyState, type CompanyProgression, type TreasureItem } from './treasure';
import type { RunBonuses } from './state';
export type UpgradeId=keyof CompanyProgression['levels'];
export const COMPANY_UPGRADES=[
  {id:'funding',name:'Opening Capital',description:'+6 starting run gold per level',art:8,base:10,currency:'gold'},
  {id:'fortification',name:'Core Fortification',description:'+5 maximum core HP per level',art:1,base:14,currency:'gold'},
  {id:'training',name:'Defender Training',description:'+2 HP to every defender per level',art:2,base:12,currency:'gold'},
  {id:'workshop',name:'Trap Research',description:'+1 direct room/trap entry damage per level',art:3,base:3,currency:'parts'},
] as const;
export const MAX_UPGRADE=5;
export function progress(company:CompanyState):CompanyProgression {
  return company.progression??{levels:{funding:0,fortification:0,training:0,workshop:0},parts:0,spentGold:0,equippedId:null};
}
export function upgradeCost(company:CompanyState,id:UpgradeId):number {
  const def=COMPANY_UPGRADES.find(d=>d.id===id);if(!def)throw new Error('Unknown company upgrade.');
  return def.base*(progress(company).levels[id]+1);
}
export function buyUpgrade(company:CompanyState,id:UpgradeId):CompanyState {
  const p=progress(company),def=COMPANY_UPGRADES.find(d=>d.id===id);
  if(!def||p.levels[id]>=MAX_UPGRADE)throw new Error('Upgrade already at maximum level.');
  const cost=upgradeCost(company,id);
  if(def.currency==='gold'?company.treasury<cost:p.parts<cost)throw new Error('Not enough resources.');
  return {...company,treasury:company.treasury-(def.currency==='gold'?cost:0),progression:{...p,levels:{...p.levels,[id]:p.levels[id]+1},parts:p.parts-(def.currency==='parts'?cost:0),spentGold:p.spentGold+(def.currency==='gold'?cost:0)}};
}
export function equipmentBonus(item:TreasureItem):Partial<RunBonuses>|null {
  const d=treasureDefinition(item.definitionId);
  if(d.kind!=='Equipment'&&d.kind!=='Relic')return null;
  const tier=RARITY_ORDER[d.rarity]+1;
  if(['WOOD_SHIELD','GOLD_HELM','CHAMPION_CROWN'].includes(d.id))return {coreHp:tier*3};
  if(['SPELLBOOK','RUBY_RING','EMERALD'].includes(d.id))return {guardHp:tier};
  return {lordAttack:tier};
}
export function bonusLabel(item:TreasureItem):string {
  const b=equipmentBonus(item);if(!b)return 'Not equippable';
  return b.coreHp?`+${b.coreHp} core HP`:b.guardHp?`+${b.guardHp} defender HP`:`+${b.lordAttack} lord ATK`;
}
export function equipTreasure(company:CompanyState,id:string|null):CompanyState {
  if(id!==null){const item=company.inventory.find(i=>i.id===id);if(!item||!equipmentBonus(item))throw new Error('That item cannot be equipped.');}
  return {...company,progression:{...progress(company),equippedId:id}};
}
export function salvageValue(item:TreasureItem):number{return 1+RARITY_ORDER[treasureDefinition(item.definitionId).rarity];}
export function salvageTreasure(company:CompanyState,id:string):CompanyState {
  const p=progress(company),item=company.inventory.find(i=>i.id===id);
  if(!item||item.locked||id===p.equippedId)throw new Error('Locked, equipped or missing treasure cannot be salvaged.');
  const parts=p.parts+salvageValue(item);if(!Number.isSafeInteger(parts))throw new Error('Parts limit reached.');
  return {...company,inventory:company.inventory.filter(i=>i.id!==id),progression:{...p,parts}};
}
export function startingBonuses(company:CompanyState):RunBonuses {
  const p=progress(company),item=company.inventory.find(i=>i.id===p.equippedId),b=item?equipmentBonus(item):null;
  return {gold:p.levels.funding*6,coreHp:p.levels.fortification*5+(b?.coreHp??0),guardHp:p.levels.training*2+(b?.guardHp??0),lordAttack:b?.lordAttack??0,trapDamage:p.levels.workshop};
}
