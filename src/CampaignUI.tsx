import { useState } from 'react';
import { AtlasArt, branchArt } from './V03Art';
import { TreasureArt } from './CompanyUI';
import { campaign, eventProgress, EVENT_TRACKS, type EventTrack } from './engine/campaign';
import { campaignCapacity, campaignTier, dungeonLevel, ROOM_SPECIALTIES, type RoomSpecialty } from './engine/campaignRules';
import { contentFor } from './engine/content';
import { roomPrice } from './engine/shiftPlan';
import type { CompanyState } from './engine/treasure';
import type { QuarterState, QuarterCommand } from './engine/quarter';
import type { RunState } from './engine/state';

export function CampaignLink({company,onOpen}:{company:CompanyState;onOpen:()=>void}){
 const p=campaign(company),level=dungeonLevel(p.xp),milestone=(Math.floor(p.cleared/100)+1)*100;
 return <button className="campaign-link" onClick={onOpen} type="button"><AtlasArt {...branchArt('basement',Math.min(20,1+campaignTier(p.cleared+1)*5))}/><span><strong>Stage {p.cleared+1} · Dungeon Lv. {level}</strong><small>{p.cleared}/{milestone} to next dungeon tier · Prestige {p.prestige}</small><progress value={p.cleared%100} max={100} aria-label="Dungeon tier progress"/></span><b>›</b></button>;
}
export function CampaignPanel({company,quarter,onPrestige,onClaim}:{company:CompanyState;quarter:QuarterState|null;onPrestige:()=>void;onClaim:(k:EventTrack)=>void}){
 const p=campaign(company),level=dungeonLevel(p.xp),tier=campaignTier(p.cleared+1),next=(tier+1)*100,capacity=campaignCapacity({startStage:p.cleared+1,dungeonLevel:level,prestige:p.prestige,seals:p.seals}),eligible=p.cleared>=100&&quarter?.stage==='complete';
 return <div className="campaign-page">
  <section className="campaign-hero"><AtlasArt {...branchArt('basement',Math.min(20,1+tier*5))}/><div><small>Dungeon tier {tier+1}</small><h2>Stage {p.cleared+1}</h2><strong>Dungeon level {level}</strong><progress value={p.xp%10} max={10} aria-label="Dungeon XP"/><small>{p.xp%10}/10 XP to next level</small></div></section>
  <div className="campaign-metrics"><span><b>{capacity.pathSlots}</b>Path slots</span><span><b>{capacity.supportSlots}</b>Support slots</span><span><b>{p.best}</b>Best stage cleared</span></div>
  <section className="campaign-card"><h2>Dungeon expansion</h2><p>Clear stage {next} to reach dungeon tier {tier+2}. New shifts use larger routes and room capacity expands up to 10 path rooms.</p><progress value={p.cleared%100} max={100} aria-label="Expansion progress"/><small>{p.cleared%100}/100 stages in this tier</small></section>
  <section className="campaign-card prestige-card"><h2>Prestige · {p.prestige}</h2><p><b>{p.seals} permanent seals</b> · Each seal grants +6 starting core HP, +3 guard HP, +1 ATK and trap damage, and +2 starting gold.</p><p>Reset current stage and dungeon XP, but keep company wealth, employees, research, treasure, event progress, and your record. Earn {Math.max(1,Math.floor(p.cleared/100))} seal{p.cleared>=200?'s':''}.</p><button className="primary-action" disabled={!eligible} onClick={onPrestige}>{eligible?'Prestige dungeon':p.cleared<100?'Unlock at stage 100':'Finish your current shift'}</button></section>
  <h2 className="event-heading">Company events</h2>
  <p className="event-desc">Every banked stage and successful defense contributes automatically. Claim each repeatable milestone.</p>
  {(Object.keys(EVENT_TRACKS) as EventTrack[]).map((k,i)=>{const e=EVENT_TRACKS[k],v=eventProgress(p,k);return <section className="campaign-card event-track" key={k}><div className="event-track-head"><TreasureArt index={i?9:10}/><div><h2>{e.name}</h2><small>Milestone {v.claimed+1}</small></div></div><p>{e.description}</p><progress value={Math.min(v.points,e.target)} max={e.target} aria-label={e.name}/><div className="event-track-footer"><span>{v.points}/{e.target}</span><button className="secondary-action" disabled={!v.ready} onClick={()=>onClaim(k)}>Claim {e.reward+Math.min(20,v.claimed)*5}g</button></div></section>})}
 </div>;
}
export function RoomWorkshop({run,planning,dispatch}:{run:RunState;planning:boolean;dispatch:(c:QuarterCommand)=>void}){
 const content=contentFor(run),paths=run.rooms.filter(r=>content.rooms.find(d=>d.id===r.definitionId)?.kind==='path'),supports=run.rooms.filter(r=>r.attachedPathId!==undefined||content.rooms.find(d=>d.id===r.definitionId)?.kind==='support');
 const [blueprint,setBlueprint]=useState(content.rooms.find(r=>r.kind==='path')!.id),[target,setTarget]=useState(''),[selected,setSelected]=useState<Record<string,RoomSpecialty>>({});
 const def=content.rooms.find(r=>r.id===blueprint)!,price=roomPrice(run,def.cost)+3,occupied=paths.filter(r=>r.occupantIds.length),targetId=occupied.some(r=>r.id===target)?target:occupied[0]?.id;
 if(!run.campaign)return null;
 const buildable=planning&&run.gold>=price&&(def.kind==='path'?paths.length<content.rules.pathSlots:supports.length<content.rules.supportSlots&&run.incident>content.rules.supportUnlockIncident&&!!targetId);
 return <section className="room-workshop">
 <h3>Construction workshop</h3><small>{paths.length}/{content.rules.pathSlots} path · {supports.length}/{content.rules.supportSlots} support · {run.gold}g budget</small>
 <div className="workshop-build"><AtlasArt sheet="rooms" index={0}/><div><label>Build blueprint<select value={blueprint} onChange={e=>setBlueprint(e.target.value)}>{content.rooms.map(r=><option value={r.id} key={r.id}>{r.name} · {roomPrice(run,r.cost)+3}g ({r.kind})</option>)}</select></label>{def.kind==='support'&&<label>Attach to<select value={targetId??''} onChange={e=>setTarget(e.target.value)}>{occupied.map(r=><option value={r.id} key={r.id}>{content.rooms.find(d=>d.id===r.definitionId)?.name} · {r.id}</option>)}</select></label>}<p>{def.description.split(' The free starter')[0]}</p><button type="button" className="secondary-action" disabled={!buildable} onClick={()=>dispatch({type:'build-room',incident:run.incident,definitionId:blueprint,attachedPathId:def.kind==='support'?targetId!:null})}>Build · {price}g</button></div></div>
 <h3>Room specialties</h3><p>Develop each room in one direction. Specialties stack with its original function, guards, and traps, up to level 3.</p>
 {paths.map((r,i)=>{const type=r.renovation?.kind??selected[r.id]??'barricade',l=r.renovation?.level??0,price=(l+1)*6;return <div className="renovation" key={r.id}><strong>{i+1}. {content.rooms.find(d=>d.id===r.definitionId)?.name}</strong><label><span>Specialty {l?'· Lv. '+l:''}</span><select value={type} disabled={!!r.renovation} onChange={e=>setSelected(x=>({...x,[r.id]:e.target.value as RoomSpecialty}))}>{Object.entries(ROOM_SPECIALTIES).map(([id,d])=><option value={id} key={id}>{d.name}</option>)}</select></label><small>{ROOM_SPECIALTIES[type].description}</small><button className="secondary-action" disabled={!planning||l>=3||run.gold<price} onClick={()=>dispatch({type:'renovate',incident:run.incident,roomId:r.id,specialty:type})}>{l===3?'Fully renovated':l?'Upgrade · '+price+'g':'Specialize · '+price+'g'}</button></div>})}
 </section>
}
