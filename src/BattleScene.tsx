import { CONTENT } from './engine/content';
import type { BattleSession } from './engine/combat';
import type { RunState } from './engine/state';
import { battleFrame } from './encounterPresentation';
import { PaperArt, roomArtIndex } from './Board';
import roomScenes from './assets/battle-room-scenes.webp';
import { BattleSprite } from './BattleSprite';
import type { CSSProperties, ReactNode } from 'react';

type Speed = 1 | 2 | 4;
type Actor = { id: string; definitionId: string; name: string; hp: number; maxHp: number };

function Fighter({ actor, side, event, speed }: {actor: Actor; side: 'defender' | 'hero'; event: ReturnType<typeof battleFrame>['event']; speed: Speed}) {
  const attack = event?.kind === 'attack' && event.sourceId === actor.id;
  const hit = event?.kind === 'damage' && event.targetId === actor.id;
  const status = (event?.kind === 'status' || event?.kind === 'trap') && event.targetId === actor.id;
  const knockout=event?.kind==='ko'&&event.targetId===actor.id;
  const active = attack || hit || status || knockout;
  const spell=actor.definitionId==='MAGE'||actor.definitionId==='GOBLIN_KING';
  const poison=status&&/poison/i.test(event?.message??'');
  return <div className={`scene-fighter fighter-${side} ${actor.hp === 0 ? 'fighter-ko' : ''}`} style={{'--fx-ms':`${Math.max(105, 480 / speed)}ms`} as CSSProperties}>
    <div className="fighter-name">{actor.name}</div>
    <div className="fighter-hp"><progress aria-label={`${actor.name} HP`} max={actor.maxHp} value={actor.hp}/><b>{actor.hp}/{actor.maxHp}</b></div>
    <div className="fighter-stage">
      <div key={active ? event?.id : 'idle'} className={`fighter-motion ${attack ? 'fighter-attack' : hit ? 'fighter-hit' : status ? 'fighter-status' : knockout?'fighter-fall':''}`}>
        <BattleSprite id={actor.definitionId} action={attack}/>
        {attack&&<span className={`attack-effect ${spell?'attack-magic':actor.definitionId==='SPIDER'?'attack-venom':actor.definitionId==='MIMIC'?'attack-bite':'attack-sweep'}`} aria-hidden="true"><i/><i/><i/></span>}
        {hit && <><span className="fighter-slash" aria-hidden="true">✦</span><span className="impact-particles" aria-hidden="true">{Array.from({length:6},(_,i)=><i key={i} style={{'--angle':`${i*60}deg`} as CSSProperties}/>)}</span></>}
      </div>
      {hit && <span key={event.id} className="fighter-damage" aria-label={`${event.amount ?? 0} damage`}>−{event.amount ?? 0}</span>}
      {status && <span key={event.id} className={`fighter-status-spark ${poison?'poison-spark':'status-ring'}`} aria-hidden="true">✧</span>}
      {actor.hp === 0 && <span className="fighter-ko-label">KO</span>}
    </div>
  </div>;
}

export function BattleScene({run, battle, paused, speed, onPause, onSpeed, onContinue, loot, lootPreview}: {
  run: RunState; battle: BattleSession; paused: boolean; speed: Speed;
  onPause: () => void; onSpeed: (speed: Speed) => void; onContinue: () => void; loot?: ReactNode; lootPreview?:ReactNode;
}) {
  const { event, snapshot, room, lord, path, defenders, roomName, settled, visited } = battleFrame(run,battle);
  const hero = battle.hero;
  const className = CONTENT.classes.find(item => item.id === hero.classId)?.name;
  const personality = CONTENT.personalities.find(item => item.id === hero.personalityId)?.name;
  const art = room ? roomArtIndex(room.definitionId) - 12 : -1;
  const heroActor: Actor = {id:hero.id, definitionId: hero.classId, name:hero.name, hp:snapshot.heroHp, maxHp:hero.maxHp};
  const trap = room?.trapId ? CONTENT.traps.find(item => item.id === room.trapId) : undefined;
  return <section className="battle-scene" aria-label="Auto battle scene">
    <div className="battle-meta">
      <span className="battle-kind">{battle.kind === 'champion' ? 'CHAMPION RAID' : battle.kind === 'elite' ? 'ELITE RAID' : 'DUNGEON RAID'}</span>
      <span>Incident {run.incident} · {paused && !settled ? 'Paused' : settled ? 'Settled' : 'Auto battle'}</span>
    </div>
    <div className="battle-journey" aria-label="Adventurer route">
      {path.map((item,index)=><div key={item.id} className={`journey-step ${snapshot.roomId===item.id ? 'journey-active' : visited.has(item.id) ? 'journey-seen' : ''}`} aria-current={snapshot.roomId===item.id?'step':undefined} title={CONTENT.rooms.find(d=>d.id===item.definitionId)?.name}>
        <PaperArt index={roomArtIndex(item.definitionId)}/><span>{index+1}</span>
      </div>)}
      <div className={`journey-step ${lord?'journey-active':visited.has(CONTENT.lord.id)?'journey-seen':''}`} aria-current={lord?'step':undefined}><PaperArt index={11}/><span>Core</span></div>
      <div className="battle-core"><span>♥ CORE</span><strong>{snapshot.coreHp}/{run.core.maxHp}</strong><progress aria-label="Core integrity" value={snapshot.coreHp} max={run.core.maxHp}/></div>
    </div>
    <div className="battle-stage-caption"><strong>{roomName}</strong><span>{className} · {personality} · Lv. {hero.level}</span></div>
    {!settled&&lootPreview}
    <div className={`battle-theater ${lord?'theater-core':''} ${settled?'theater-settled':''} ${paused?'theater-paused':''}`} aria-label={roomName}>
      {art >= 0 && art <= 3 && <div key={room?.id} className="theater-scenery" aria-hidden="true"><img src={roomScenes} alt="" style={{left:art%2 ? '-100%' : '0',top:art>=2 ? '-112%' : '0'}}/></div>}
      {art < 0 && <div className="theater-stone" aria-hidden="true"><i/><i/><i/><i/><span>◆</span></div>}
      <div className="theater-floor" aria-hidden="true"/>
      {event?.kind==='entry'&&<span key={event.id} className="room-entry-flash" aria-hidden="true"/>}
      {event?.kind==='damage'&&event.targetId===CONTENT.lord.id&&<span key={event.id} className="core-crack-flash" aria-hidden="true"/>}
      <div className="arena-team">
        {defenders.length ? defenders.map(actor => <Fighter actor={actor} side="defender" event={event} speed={speed} key={actor.id}/>) :
          <div className="empty-defense"><BattleSprite id={room?.definitionId === 'SPIKE_CORRIDOR' || trap ? 'TRAP' : 'EMPTY'} action={event?.kind==='trap'}/>
          {event?.kind==='trap'&&<span key={event.id} className="trap-burst" aria-hidden="true">✹</span>}<span>{trap?.name ?? (room?.definitionId==='SPIKE_CORRIDOR'?'Spike trap':room?'No stationed defenders':'Entrance')}</span></div>}
      </div>
      <div className="arena-versus" aria-hidden="true">⚔</div>
      <div className="arena-hero"><Fighter actor={heroActor} side="hero" event={event} speed={speed}/></div>
    </div>
    <div className="battle-action">
      <span className="battle-event-type">{event?.kind === 'damage' ? 'HIT' : event?.kind === 'trap' ? 'TRAP' : event?.kind === 'status' ? 'STATUS' : event?.kind === 'ko' ? 'KNOCKOUT' : event?.kind === 'entry' ? 'ROOM ENTERED' : event?.kind === 'reward' ? 'REWARD' : settled ? 'RESULT' : 'BATTLE LOG'}</span>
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
