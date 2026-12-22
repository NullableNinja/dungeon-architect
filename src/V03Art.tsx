import type { CSSProperties } from 'react';
import legacyAtlas from './assets/board-atlas.webp';

/** 6×6 production sheets. Cells carry original illustrations, not tinted copies.
 * Vite resolves only sheets that ship with the build; legacy fallback is visible.
 */
export type ArtSheet = 'employees'|'adventurers'|'gear'|'oddities'|'rooms'|'incidents'|'poses-a'|'poses-b'|'poses-c'|'effects'|'doctrines'|'branches';
export interface ArtRef { sheet:ArtSheet; index:number }
const urls=import.meta.glob('./assets/v03-*.webp',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
export function hasAtlas(sheet:ArtSheet){return !!urls[`./assets/v03-${sheet}.webp`];}
export function AtlasArt({sheet,index,className='',style={}}:ArtRef&{className?:string;style?:CSSProperties}){
 const url=urls[`./assets/v03-${sheet}.webp`], i=((Math.trunc(index)%36)+36)%36;
 const cell=url?i:i%16, cols=url?6:4;
 return <span aria-hidden="true" className={`atlas-art ${className}`} style={{backgroundImage:`url("${url??legacyAtlas}")`,backgroundSize:`${cols*100}% ${cols*100}%`,backgroundPosition:`${(cell%cols)*100/(cols-1)}% ${Math.floor(cell/cols)*100/(cols-1)}%`,...style}}/>;
}
export const REGION_IDS=['basement','sewer','crypt','foundry','tower','portal'] as const;
export const regionIndex=(id?:string)=>Math.max(0,REGION_IDS.findIndex(r=>r===id));
export const ROOM_COLUMNS:Record<string,number>={SPIKE_CORRIDOR:2,GOBLIN_BARRACKS:1,MIMIC_NEST:4,BLACKSMITH:5,WEB_WORKSHOP:5,BONE_OFFICE:1,SLIME_DRAIN:2,GAUNTLET:2,VAULT_DESK:4,HAUNTED_HALL:0,REPAIR_BAY:5};
export function roomAtlasIndex(id:string,region?:string){return regionIndex(region)*6+(ROOM_COLUMNS[id]??1);}
export function tileAtlasIndex(kind:string,region?:string){const column:Record<string,number>={combat:1,construction:5,event:0,merchant:3,recruit:1,upgrade:5,loot:4,fork:0,vault:4,'relic-raid':4};return regionIndex(region)*6+(column[kind]??2);}
const adventurerRows:Record<string,number>={WARRIOR:0,MAGE:1,PALADIN:2,ROGUE:3,CLERIC:4,RANGER:5};
const monsterCells:Record<string,number>={GOBLIN_GUARD:5,SKELETON_CLERK:6,SPIDER:16,MIMIC:25,SLIME_ARCHIVIST:13,WARDEN:18,GARGOYLE:14,GHOST:24,GOBLIN_KING:30,TRAP:22};
export function actorArt(id:string,variant=0):ArtRef|undefined{
 const upper=id.toUpperCase(), row=adventurerRows[upper], col=Math.abs(Math.trunc(variant))%6;
 if(row!==undefined)return col===0?(actorPoseArt(upper,'recover')??{sheet:'adventurers',index:row*6}):{sheet:'adventurers',index:row*6+col};
 const index=monsterCells[upper];return index===undefined?undefined:actorPoseArt(upper,'recover')??{sheet:'employees',index};
}
const poses:Record<string,[ArtSheet,number]>={WARRIOR:['poses-a',0],MAGE:['poses-a',1],PALADIN:['poses-a',2],GOBLIN_GUARD:['poses-a',3],SPIDER:['poses-a',4],MIMIC:['poses-a',5],GOBLIN_KING:['poses-b',0],TRAP:['poses-b',1],SKELETON_CLERK:['poses-b',2],SLIME_ARCHIVIST:['poses-b',3],WARDEN:['poses-b',4],GARGOYLE:['poses-b',5],GHOST:['poses-c',0],ROGUE:['poses-c',1],CLERIC:['poses-c',2],RANGER:['poses-c',3]};
const poseNames=['anticipate','attack','recover','hit','celebrate','defeat'] as const;
export type ActorPose=typeof poseNames[number];
export function actorPoseArt(id:string,pose:ActorPose):ArtRef|undefined {const row=poses[id.toUpperCase()],col=poseNames.indexOf(pose);return row&&col>=0&&hasAtlas(row[0])?{sheet:row[0],index:row[1]*6+col}:undefined;}
export function employeeArt(id:string,promotion=0):ArtRef {const base:Record<string,number>={goblin:2,skeleton:6,spider:16,mimic:25,slime:13,warden:18};const role:Record<string,string>={goblin:'GOBLIN_GUARD',skeleton:'SKELETON_CLERK',spider:'SPIDER',mimic:'MIMIC',slime:'SLIME_ARCHIVIST',warden:'WARDEN'};return actorPoseArt(role[id]??'GOBLIN_GUARD','recover')??{sheet:'employees',index:base[id]??0};}
export function branchArt(region:string,level=1):ArtRef {return {sheet:'branches',index:Math.max(0,Math.min(5,Math.floor(level/5)))*6+regionIndex(region)};}
export function eventArt(id:string,incident=1):ArtRef{const groups:Record<string,number>={DUNGEON_INSPECTOR:0,GOBLIN_UNION:1,LOST_TOURIST:2,SUSPICIOUS_EGG:3,MIMIC_ACCOUNTANT:4};return {sheet:'incidents',index:(groups[id]??(Math.abs(incident)%6))*6+(Math.abs(incident-1)%6)};}
export function doctrineArt(id:string):ArtRef{const cells:Record<string,number>={ambush:1,buddy:25,overtime:2,poison:14,cascade:12,hazard:13,toll:18,salvage:20,bargain:23,medic:24,insurance:8,union:26,adjacent:31,support:28,reinforce:9,rebate:21,clinic:8,mimic:19};return {sheet:'doctrines',index:cells[id]??0}}

export const variantFor=(identity:string)=>[...identity].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0)%6;
