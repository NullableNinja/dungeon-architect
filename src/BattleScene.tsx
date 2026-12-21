import { CONTENT, contentFor } from './engine/content';
import type { BattleSession } from './engine/combat';
import type { RunState } from './engine/state';
import { battleFrame } from './encounterPresentation';
import { PaperArt, roomArtIndex } from './Board';
import roomScenes from './assets/battle-room-scenes.webp';
import { BattleSprite } from './BattleSprite';
import { AtlasArt, roomAtlasIndex, hasAtlas, variantFor } from './V03Art';
import { attackBeat, eventCaption, motionForActor, MotionEffect, RoomAtmosphere, stageEffect } from './Motion';
import type { CSSProperties, ReactNode } from 'react';

type Speed = 1 | 2 | 4;
type Actor = { id: string; definitionId: string; name: string; hp: number; maxHp: number };

function Fighter({ actor, side, event, previousSnapshot, heroId, speed, beat, variant }: {
  actor:Actor; side:'defender'|'hero'; event:ReturnType<typeof battleFrame>['event'];
  previousSnapshot:ReturnType<typeof battleFrame>['previousSnapshot']; heroId:string;
  speed:Speed; beat:number; variant?:number;
}) {
  const motion=motionForActor(actor,heroId,event,previousSnapshot,beat);
  const reaction=motion.phase!=='idle'&&motion.phase!=='defeated';
  const profile=actor.definitionId.toLowerCase().replaceAll('_','-');
  const frameKey=reaction?event?.id:motion.phase;
  const hit=event?.kind==='damage'&&event.targetId===actor.id;
  return <div className={`scene-fighter fighter-${side} motion-profile-${profile}`} data-motion-clip={motion.clip}
    data-speed={speed} style={{'--fx-ms':`${Math.max(225,600/speed)}ms`} as CSSProperties}>
    <div className="fighter-name">{actor.name}</div>
    <div className="fighter-hp"><progress aria-label={`${actor.name} HP`} max={actor.maxHp} value={actor.hp}/><b>{actor.hp}/{actor.maxHp}</b></div>
    <div className={`fighter-stage motion-phase-${motion.phase}`}>
      <div key={frameKey} className={`motion-clip motion-${motion.phase}`} style={{animationName:motion.clip}}>
        <BattleSprite id={actor.definitionId} phase={motion.phase} variant={variant}/>
      </div>
      {motion.effect&&<MotionEffect key={`${event?.id}:effect`} effect={motion.effect} palette={motion.palette}/>}
      {hit&&(event.amount??0)>0&&<span key={event.id} className="fighter-damage" aria-label={`${event.amount??0} damage`}>−{event.amount??0}</span>}
      {hit&&event.amount===0&&<span key={event.id} className="motion-status-value motion-value-zero">Blocked</span>}
      {motion.hpDelta>0&&<span key={`${event?.id}:heal`} className="motion-status-value" aria-label={`${motion.hpDelta} HP restored`}>+{motion.hpDelta}</span>}
      {actor.hp===0&&<span className="motion-ko-badge">KO</span>}
    </div>
  </div>;
}

export function BattleScene({run, battle, paused, speed, onPause, onSpeed, onContinue, loot, lootPreview}: {
  run: RunState; battle: BattleSession; paused: boolean; speed: Speed;
  onPause: () => void; onSpeed: (speed: Speed) => void; onContinue: () => void; loot?: ReactNode; lootPreview?:ReactNode;
}) {
  const { event, snapshot, previousSnapshot, room, lord, path, defenders, roomName, settled, visited } = battleFrame(run,battle);
  const hero = battle.hero;
  const content=contentFor(run);
  const region=run.shiftPlan?.region;
  const v03=!!region&&hasAtlas('rooms');
  const className = content.classes.find(item => item.id === hero.classId)?.name;
  const personality = content.personalities.find(item => item.id === hero.personalityId)?.name;
  const art = room ? roomArtIndex(room.definitionId) - 12 : -1;
  const heroActor: Actor = {id:hero.id, definitionId: hero.classId, name:hero.name, hp:snapshot.heroHp, maxHp:hero.maxHp};
  const trap = room?.trapId ? content.traps.find(item => item.id === room.trapId) : undefined;
  const beat=attackBeat(battle.events,battle.cursor);
  const theaterEffect=stageEffect(event,room?.definitionId,CONTENT.lord.id);
  const fighterProps={event,previousSnapshot,heroId:hero.id,speed,beat};
  return <section className="battle-scene" aria-label="Auto battle scene">
    <div className="battle-meta">
      <span className="battle-kind">{battle.kind === 'champion' ? 'CHAMPION RAID' : battle.kind === 'elite' ? 'ELITE RAID' : 'DUNGEON RAID'}</span>
      <span>Incident {run.incident} · {paused && !settled ? 'Paused' : settled ? 'Settled' : 'Auto battle'}</span>
    </div>
    <div className="battle-journey" aria-label="Adventurer route">
      {path.map((item,index)=><div key={item.id} className={`journey-step ${snapshot.roomId===item.id ? 'journey-active' : visited.has(item.id) ? 'journey-seen' : ''}`} aria-current={snapshot.roomId===item.id?'step':undefined} title={content.rooms.find(d=>d.id===item.definitionId)?.name}>
        <>{v03?<AtlasArt sheet="rooms" index={roomAtlasIndex(item.definitionId,region)} className="room-journey-art"/>:<PaperArt index={roomArtIndex(item.definitionId)}/>}</><span>{index+1}</span>
      </div>)}
      <div className={`journey-step ${lord?'journey-active':visited.has(CONTENT.lord.id)?'journey-seen':''}`} aria-current={lord?'step':undefined}><PaperArt index={11}/><span>Core</span></div>
      <div className="battle-core"><span>♥ CORE</span><strong>{snapshot.coreHp}/{run.core.maxHp}</strong><progress aria-label="Core integrity" value={snapshot.coreHp} max={run.core.maxHp}/></div>
    </div>
    <div className="battle-stage-caption"><strong>{roomName}</strong><span>{className} · {personality} · Lv. {hero.level}</span></div>
    {!settled&&lootPreview}
    <div className={`battle-theater ${lord?'theater-core':''} ${settled?'theater-settled':''} ${paused&&!settled?'theater-paused':''}`} aria-label={roomName} data-speed={speed} style={{'--event-fx-ms':`${Math.max(225,600/speed)}ms`} as CSSProperties}>
      {v03&&room&&<div key={room.id} className="theater-v03-diorama" aria-hidden="true"><AtlasArt sheet="rooms" index={roomAtlasIndex(room.definitionId,region)}/></div>}
      {!v03&&art >= 0 && art <= 3 && <div key={room?.id} className="theater-scenery" aria-hidden="true"><img src={roomScenes} alt="" style={{left:art%2 ? '-100%' : '0',top:art>=2 ? '-112%' : '0'}}/></div>}
      {(!room||!v03&&art<0) && <div className="theater-stone" aria-hidden="true"><i/><i/><i/><i/><span>◆</span></div>}
      <div className="theater-floor" aria-hidden="true"/>
      <RoomAtmosphere region={region} room={room?.definitionId} lord={lord}/>
      {theaterEffect&&<MotionEffect key={event?.id} effect={theaterEffect} layer="stage"/>}
      <div className="arena-team">
        {defenders.length ? defenders.map(actor => <Fighter actor={actor} side="defender" {...fighterProps} key={actor.id}/>) :
          <div className="empty-defense"><BattleSprite id={room?.definitionId === 'SPIKE_CORRIDOR' || trap ? 'TRAP' : 'EMPTY'} phase={event?.kind==='trap'?'attack':'idle'}/>
          <span>{trap?.name ?? (room?.definitionId==='SPIKE_CORRIDOR'?'Spike trap':room?'No stationed defenders':'Entrance')}</span></div>}
      </div>
      <div className="arena-versus" aria-hidden="true">⚔</div>
      <div className="arena-hero"><Fighter actor={heroActor} side="hero" {...fighterProps} variant={run.shiftPlan?variantFor(hero.id):undefined}/></div>
    </div>
    <div className="battle-action">
      <span className="battle-event-type">{eventCaption(event)}</span>
      <p key={event?.id ?? 'intro'}>{event?.message ?? `${hero.name} approaches the dungeon entrance.`}</p>
      <div className="battle-progress"><progress aria-label="Combat progress" max={battle.events.length} value={battle.cursor}/><span>{battle.cursor}/{battle.events.length}</span></div>
    </div>
    {settled ? <div className={`battle-settlement ${battle.outcome === 'loss' ? 'settlement-loss' : 'settlement-win'}`} role="status">
      {battle.outcome === 'win' && <div className="receipt-confetti victory-confetti" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--piece':i,'--drift':((i%2===0?-1:1)*(10+i*3))+'px','--angle':(i*47)+'deg'} as CSSProperties}/>)}</div>}
      <div className="settlement-title"><PaperArt index={battle.outcome==='loss'?8:6}/><div><strong>{battle.outcome==='loss'?'CORE DESTROYED':battle.outcome==='retreat'?'ADVENTURER RETREATED':'DUNGEON DEFENDED!'}</strong><small>{battle.outcome==='loss'?'The shift is over.':'Your dungeon survived the raid.'}</small></div></div>
      <div className="settlement-metrics"><div><span>Run gold earned</span><b className="positive">+{battle.reward}g</b></div><div><span>Core lost</span><b className={snapshot.coreHp < battle.initial.coreHp?'negative':''}>{snapshot.coreHp-battle.initial.coreHp} HP</b></div></div>
      {loot}
      <button className="primary-action" onClick={onContinue}>Continue ›</button>
    </div> : <div className="battle-playback playback-buttons">
      <button type="button" aria-pressed={paused} onClick={onPause}>{paused ? '▶ Resume' : 'Ⅱ Pause'}</button>
      <div className="speed-controls" role="group" aria-label="Combat speed">{([1,2,4] as const).map(value => <button type="button" key={value} aria-pressed={speed===value} onClick={()=>onSpeed(value)}>{value}×</button>)}</div>
    </div>}
    <details className="scene-log"><summary>Combat log ({battle.cursor})</summary><ol reversed start={battle.cursor}>{battle.events.slice(0,battle.cursor).reverse().map(item=><li key={item.id}>{item.message}</li>)}</ol></details>
  </section>;
}
