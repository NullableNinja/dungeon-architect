import type { CompanyState } from './treasure';
import type { QuarterState, IncidentRecord } from './quarter';
import { ensureOperations, operations } from './operations';
import { dungeonLevel, type CampaignSnapshot } from './campaignRules';
export interface CampaignState {
 cleared:number; xp:number; lifetime:number; best:number; prestige:number; seals:number;
 bankedRun:number; bankedThrough:number; carnival:number; carnivalClaimed:number; relay:number; relayClaimed:number;
}
export function campaign(c:CompanyState):CampaignState {return c.campaign??{cleared:0,xp:0,lifetime:0,best:0,prestige:0,seals:0,bankedRun:c.runNumber,bankedThrough:c.bankedThrough,carnival:0,carnivalClaimed:0,relay:0,relayClaimed:0};}
export function ensureCampaign(c:CompanyState):CompanyState {return c.campaign?c:{...c,campaign:campaign(c)};}
export function campaignSnapshot(c:CompanyState):CampaignSnapshot {const p=campaign(c);return {startStage:p.cleared+1,dungeonLevel:dungeonLevel(p.xp),prestige:p.prestige,seals:p.seals};}
export const defense=(r:IncidentRecord)=>['combat','elite-review','champion'].includes(r.kind);
export const clearedRecord=(r:IncidentRecord)=>!defense(r)||r.defeated;
export function awardCampaign(c:CompanyState,q:QuarterState):CompanyState {
 const p=campaign(c),through=c.bankedThrough;if(p.bankedRun!==c.runNumber||through<p.bankedThrough)throw new Error('Campaign checkpoint mismatch.');
 if(through===p.bankedThrough)return ensureCampaign(c);
 const records=q.run.campaign?q.history.filter(r=>r.incident>p.bankedThrough&&r.incident<=through&&clearedRecord(r)):[];
 const wins=records.filter(defense).length,cleared=p.cleared+records.length;
 return {...c,campaign:{...p,cleared,xp:p.xp+records.length*2+wins,lifetime:p.lifetime+records.length,best:Math.max(p.best,cleared),carnival:p.carnival+records.length,relay:p.relay+wins,bankedThrough:through}};
}
export function prestigeCompany(c:CompanyState,q:QuarterState|null):CompanyState {
 const p=campaign(c);if(p.cleared<100||q?.stage!=='complete')throw new Error('Complete a shift after clearing stage 100 to prestige.');
 return {...c,campaign:{...p,cleared:0,xp:0,prestige:p.prestige+1,seals:p.seals+Math.floor(p.cleared/100)}};
}
export const EVENT_TRACKS={carnival:{name:'Goblin Carnival',target:15,reward:35,description:'Bank cleared stages to earn tickets for the carnival.'},relay:{name:'Dungeon Relay',target:8,reward:50,description:'Bank successful defenses to move your company through the relay.'}} as const;
export type EventTrack=keyof typeof EVENT_TRACKS;
export function eventProgress(p:CampaignState,k:EventTrack){const e=EVENT_TRACKS[k],claimed=k==='carnival'?p.carnivalClaimed:p.relayClaimed;return {claimed,points:p[k]-claimed*e.target,ready:p[k]>=(claimed+1)*e.target};}
export function claimCampaignEvent(company:CompanyState,k:EventTrack):CompanyState {
 const c=ensureOperations(ensureCampaign(company)),p=campaign(c),e=EVENT_TRACKS[k],progress=eventProgress(p,k);
 if(!progress.ready)throw new Error('Event reward is not ready.');
 const gold=e.reward+Math.min(20,progress.claimed)*5;
 return {...c,treasury:c.treasury+gold,operations:{...operations(c),earned:operations(c).earned+gold},campaign:{...p,[k==='carnival'?'carnivalClaimed':'relayClaimed']:progress.claimed+1}};
}
export function parseCampaign(v:unknown,c:CompanyState,q:QuarterState|null):CampaignState {
 if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Invalid campaign ledger.');
 const baseline=campaign(c),r=v as Record<string,unknown>,keys=Object.keys(baseline) as (keyof CampaignState)[];
 if(Object.keys(r).length!==keys.length||!keys.every(k=>Number.isSafeInteger(r[k])&&Number(r[k])>=0))throw new Error('Invalid campaign ledger.');
 const p=Object.fromEntries(keys.map(k=>[k,r[k]])) as unknown as CampaignState;
 if(p.bankedRun!==c.runNumber||p.bankedThrough!==c.bankedThrough||p.lifetime<p.best||p.best<p.cleared||p.xp<p.cleared*2||p.xp>p.cleared*3||p.prestige>p.seals||p.carnival!==p.lifetime||p.relay>p.lifetime||p.carnivalClaimed*15>p.carnival||p.relayClaimed*8>p.relay)throw new Error('Campaign ledger does not agree with checkpoints.');
 const snap=q?.run.campaign;
 if(snap){
  const credited=q!.history.filter(r=>r.incident<=p.bankedThrough&&clearedRecord(r)),n=credited.length;
  if(snap.prestige===p.prestige){const oldXp=p.xp-2*n-credited.filter(defense).length;if(snap.seals!==p.seals||snap.startStage+n-1!==p.cleared||oldXp<0||snap.dungeonLevel!==dungeonLevel(oldXp))throw new Error('Campaign shift does not match ledger.');}
  else if(q!.stage!=='complete'||snap.prestige!==p.prestige-1||p.cleared!==0||snap.seals>=p.seals)throw new Error('Campaign prestige does not match shift.');
 }
 return p;
}
