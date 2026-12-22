/** v6 replay configuration. Stage numbers are deliberately independent of a 15-incident shift. */
export interface CampaignSnapshot { startStage:number; dungeonLevel:number; prestige:number; seals:number }
export const ROOM_SPECIALTIES = {
  barricade:{name:'Barricades',description:'Reduce normal adventurer damage in this room by 2 per level.'},
  arcane:{name:'Arcane workshop',description:'Deal 4 direct damage on room entry per level.'},
  training:{name:'Training hall',description:'Room defenders gain 2 attack per level.'},
  treasury:{name:'Toll office',description:'Earn 3 extra run gold per level for visiting this room and winning.'},
} as const;
export type RoomSpecialty=keyof typeof ROOM_SPECIALTIES;
export function validateSpecialty(v:unknown):RoomSpecialty {if(typeof v!=='string'||!Object.hasOwn(ROOM_SPECIALTIES,v))throw new Error('Unknown room specialty.');return v as RoomSpecialty;}
export function validateCampaignSnapshot(v:unknown):CampaignSnapshot {
 if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Invalid campaign configuration.');
 const r=v as Record<string,unknown>,keys=['startStage','dungeonLevel','prestige','seals'] as const;
 if(Object.keys(r).length!==4||!keys.every(k=>typeof r[k]==='number'&&Number.isSafeInteger(r[k])&&Number(r[k])>=(k==='startStage'||k==='dungeonLevel'?1:0)&&Number(r[k])<=1_000_000_000)||Number(r.prestige)>Number(r.seals))throw new Error('Invalid campaign configuration.');
 return {startStage:Number(r.startStage),dungeonLevel:Number(r.dungeonLevel),prestige:Number(r.prestige),seals:Number(r.seals)};
}
export const dungeonLevel=(xp:number)=>1+Math.floor(xp/10);
export const campaignTier=(stage:number)=>Math.floor((stage-1)/100);
export function campaignCapacity(c:CampaignSnapshot) {const t=Math.min(4,campaignTier(c.startStage));return {pathSlots:6+t,supportSlots:3+Math.min(2,t),rosterCapacity:12+2*t};}
export function campaignPower(c?:CampaignSnapshot){const l=(c?.dungeonLevel??1)-1,s=c?.seals??0;return {gold:Math.floor(l/2)+2*s,coreHp:3*l+6*s,guardHp:2*l+3*s,lordAttack:Math.floor(l/2)+s,guardAttack:Math.floor(l/3)+s,trapDamage:Math.floor(l/4)+s};}
export const campaignThreat=(c:CampaignSnapshot,incident:number)=>Math.floor((c.startStage+incident-2)/10);
