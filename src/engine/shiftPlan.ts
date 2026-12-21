/** Version-five-only staff, standing orders, region laws and temporary policies. */
export const REGIONS = [
  {id:'basement',name:'Abandoned Basement',description:'Resourceful locals. Construction costs 2 less; supply caches grant 2 extra run gold.',art:0},
  {id:'sewer',name:'Sewer Services',description:'First room applies a mild two-turn poison in every raid. Installed poison lasts one extra turn.',art:1},
  {id:'crypt',name:'Crypt & Co.',description:'The first fallen defender rises at 2 HP once per raid; staffed rooms restore 1 core HP after victory.',art:2},
  {id:'foundry',name:'Infernal Foundry',description:'Direct traps add 2 damage; attached support rooms deal one 2-damage hammer strike on entry.',art:3},
  {id:'tower',name:'Anomalous Tower',description:'Two different staffed room types create an arcane seal that cancels the first adventurer attack.',art:4},
  {id:'portal',name:'Portal Logistics',description:'Each distinct path room earns 2 gold on victory; first room triggers planar ricochet for 3 damage, but heroes have +1 attack.',art:5},
] as const;
export type RegionId=typeof REGIONS[number]['id'];
export const EMPLOYEES = [
  {id:'goblin',name:'Gibble the Floor Manager',description:'Supervisor: first defender strike gets a +2 damage assist. Promoted: stronger assist and a second assist at Veteran.',role:'Guard',art:0},
  {id:'skeleton',name:'Marrow Payroll',description:'Supervisor: once per raid, a lethal defender hit instead leaves a small amount of HP. Promoted: larger revival.',role:'Recovery',art:1},
  {id:'spider',name:'Miss Webber',description:'Supervisor: first trapped room applies poison; promotions increase its duration and damage.',role:'Trap',art:2},
  {id:'mimic',name:'Chester Accounts',description:'Supervisor: greed triggers an attack delay and a bonus payout; promotes into a stronger toll specialist.',role:'Revenue',art:3},
  {id:'slime',name:'Gloop Archivist',description:'Supervisor: first attack against the core is absorbed. Promoted: larger absorption and core repair after defense.',role:'Control',art:4},
  {id:'warden',name:'Brigadier Pebble',description:'Supervisor: first attack on a low-integrity core is canceled; promoted wardens raise the integrity trigger.',role:'Protection',art:5},
] as const;
export type EmployeeId=typeof EMPLOYEES[number]['id'];
export const ORDERS = [
  {id:'protective',name:'Protective',description:'Once per raid, block 3 damage against the core.'},
  {id:'frugal',name:'Frugal',description:'Traps cost 2 less; defenders who protect a flawless core earn 3 bonus run gold.'},
  {id:'aggressive',name:'Aggressive',description:'Each defender’s first strike does +2 damage, but adventurers attack with +1 power.'},
  {id:'salvage',name:'Salvage',description:'A victory yields 1 run gold per surviving assigned defender, plus 2 if any trap activated.'},
] as const;
export type OrderId=typeof ORDERS[number]['id'];
export interface ShiftPlan {
  readonly region:RegionId;
  readonly employee:EmployeeId;
  readonly promotion:number;
  readonly order:OrderId;
}
export const DEFAULT_SHIFT_PLAN:ShiftPlan={region:'basement',employee:'goblin',promotion:0,order:'protective'};
export function validateShiftPlan(value:unknown):ShiftPlan {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid shift plan.');
  const p=value as Partial<ShiftPlan>;
  if(Object.keys(p).length!==4||!REGIONS.some(d=>d.id===p.region)||!EMPLOYEES.some(d=>d.id===p.employee)||!ORDERS.some(d=>d.id===p.order)||!Number.isInteger(p.promotion)||p.promotion! < 0||p.promotion! > 3)throw new Error('Invalid shift plan.');
  return {region:p.region!,employee:p.employee!,promotion:p.promotion!,order:p.order!};
}

export const DOCTRINES = [
  {id:'ambush',name:'Ambush Committee',description:'Each defender’s first strike bypasses 2 defense.',tag:'Assault'},
  {id:'buddy',name:'Buddy System',description:'Two or more living defenders in a room grant each +2 attack.',tag:'Crew'},
  {id:'overtime',name:'Mandatory Overtime',description:'First defender in each room gets a second strike on round one.',tag:'Crew'},
  {id:'poison',name:'Toxic Work Culture',description:'Poison gains 1 damage per tick and 1 additional turn.',tag:'Trap'},
  {id:'cascade',name:'Chain of Custody',description:'Each direct trap after the first direct trap deals +3 damage.',tag:'Trap'},
  {id:'hazard',name:'Unregulated Hazards',description:'Direct traps deal +2 damage, but adventurer attacks deal +1 damage.',tag:'Trap'},
  {id:'toll',name:'Aggressive Accounting',description:'Greedy intruders lose 5 HP on first room entry, and every victory earns +3 gold.',tag:'Profit'},
  {id:'salvage',name:'Waste Not',description:'Victory awards 2 gold per armed trap in the layout.',tag:'Profit'},
  {id:'bargain',name:'Bulk Purchase Order',description:'Construction and recruitment cost 2 less (minimum 1).',tag:'Profit'},
  {id:'medic',name:'Mandatory Health Plan',description:'Each defender’s first strike while wounded heals up to 3 HP.',tag:'Recovery'},
  {id:'insurance',name:'Damage Waiver',description:'First core attack is reduced by 5; after victory the core recovers 2 HP.',tag:'Recovery'},
  {id:'union',name:'Union Benefits',description:'A lethal defender hit once per encounter instead leaves the defender at 3 HP.',tag:'Recovery'},
  {id:'adjacent',name:'Haunted Infrastructure',description:'Each room following another room deals a 2-damage resonance on entry; identical rooms deal 4.',tag:'Layout'},
  {id:'support',name:'Cross-Department Training',description:'Attached support rooms grant 2 extra attack to their beneficiaries.',tag:'Layout'},
  {id:'reinforce',name:'Emergency Ordinance',description:'Every path room with a trap and defender blocks the first hostile strike in that room.',tag:'Layout'},
  {id:'rebate',name:'Strategic Rebate',description:'Gain 8 run gold immediately; spend it on deeper room and staff synergies.',tag:'Profit'},
  {id:'clinic',name:'Restore the Break Room',description:'Restore 12 core HP immediately, gain 2 on each subsequent defense.',tag:'Recovery'},
  {id:'mimic',name:'Surprise Invoice',description:'On first staffed room entry, if any Mimic is assigned there, the intruder misses their next attack.',tag:'Assault'},
] as const;
export type DoctrineId=typeof DOCTRINES[number]['id'];
export const DOCTRINE_DRAFTS=[3,7,11] as const;
export function doctrineActive(run:{doctrineIds?:readonly DoctrineId[]},id:DoctrineId):boolean {
  return Boolean(run.doctrineIds?.includes(id));
}
export function roomPrice(run:{shiftPlan?:ShiftPlan;doctrineIds?:readonly DoctrineId[]},base:number):number {
  return Math.max(1,base-(run.shiftPlan?.region==='basement'?2:0)-(doctrineActive(run,'bargain')?2:0));
}
export function recruitPrice(run:{doctrineIds?:readonly DoctrineId[]},base:number):number {
  return Math.max(1,base-(doctrineActive(run,'bargain')?2:0));
}
export function cacheGold(run:{shiftPlan?:ShiftPlan}):number{return run.shiftPlan?.region==='basement'?7:5;}
