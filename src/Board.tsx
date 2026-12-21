import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BOARD_TILES } from './engine/board';
import { CONTENT } from './engine/content';
import type { QuarterState } from './engine/quarter';
import type { BattleSnapshot } from './engine/combat';
import atlas from './assets/board-atlas.webp';

export const roomArtIndex = (id: string) => ({ SPIKE_CORRIDOR: 12, GOBLIN_BARRACKS: 13, MIMIC_NEST: 14, BLACKSMITH: 15 })[id] ?? 2;
export function PaperArt({ index, className = '' }: {index: number; className?: string}) {
  return <span aria-hidden="true" className={`paper-art ${className}`} style={{
    backgroundImage: `url("${atlas}")`,
    backgroundPosition: `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`,
  }} />;
}

const coordinates = [[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]] as const;
const pipPositions: Record<number, number[]> = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
export function Die({ value, rolling }: {value: number | null; rolling: boolean}) {
  return <div className={`die ${rolling ? 'die-rolling' : ''}`} role="img" aria-label={value ? `Die showing ${value}` : 'Dice ready'}>
    {Array.from({length:9},(_, i)=><span className={pipPositions[value ?? 5]?.includes(i) ? 'pip visible' : 'pip'} key={i}/>)}
  </div>;
}

const overrideLabels = {combat:'Scheduled raid',construction:'Construction permit','elite-review':'Elite inspection',champion:'Final champion',loot:'All slots unavailable — supply cache'};
export function Board({ quarter, snapshot, moving, setMoving }: {
  quarter: QuarterState; snapshot?: BattleSnapshot; moving: boolean; setMoving: (value: boolean)=>void;
}) {
  const {board, run, stage} = quarter;
  const [animationStep, setAnimationStep] = useState(0);
  const coreHp = stage === 'combat' ? snapshot?.coreHp ?? run.core.hp : run.core.hp;
  const previousGold = useRef(run.gold);
  const previousHp = useRef(coreHp);
  const [goldChange, setGoldChange] = useState(0);
  const [hpChange, setHpChange] = useState(0);
  useEffect(() => {
    const delta = run.gold - previousGold.current;
    previousGold.current = run.gold;
    if (!delta) return;
    setGoldChange(delta);
    const timer = window.setTimeout(() => setGoldChange(0), 1000);
    return () => window.clearTimeout(timer);
  }, [run.gold]);
  useEffect(() => {
    const delta = coreHp - previousHp.current;
    previousHp.current = coreHp;
    if (!delta) return;
    setHpChange(delta);
    const timer = window.setTimeout(() => setHpChange(0), 750);
    return () => window.clearTimeout(timer);
  }, [coreHp]);
  const roll = board?.lastRoll ?? 0;
  useEffect(() => {
    if (!moving || !board) {setAnimationStep(0); return;}
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {setMoving(false); return;}
    setAnimationStep(0);
    let step = 0;
    const timer = window.setInterval(() => {
      step++;
      setAnimationStep(step);
      if (step > roll) {window.clearInterval(timer); setMoving(false);}
    }, 135);
    return () => window.clearInterval(timer);
  }, [moving, board, roll, setMoving]);
  if (!board) return null;
  const pos = moving ? (board.from + Math.min(animationStep,roll)) % BOARD_TILES.length : board.position;
  const path = run.rooms.filter(room=>CONTENT.rooms.find(def=>def.id===room.definitionId)?.kind==='path');
  const supports = run.rooms.filter(room=>CONTENT.rooms.find(def=>def.id===room.definitionId)?.kind==='support');
  const currentTile = BOARD_TILES[board.position]!;
  const freshRoll = board.rolledIncident === run.incident;
  const isCombat = stage === 'combat';
  const event = isCombat && quarter.battle && quarter.battle.cursor > 0 ? quarter.battle.events[quarter.battle.cursor - 1] : undefined;
  const impact = event && ['damage','trap','ko'].includes(event.kind);
  const rollResult = freshRoll && !moving;
  const celebration = goldChange > 0 && (stage === 'review' || stage === 'complete') &&
    quarter.battle?.outcome === 'win';


  return <section className="board-game" aria-label="Dungeon board">
    <div className="board-status"><div className="incident-hud"><span>SHIFT {run.shift}</span><strong>Incident {run.incident}/{CONTENT.rules.incidentCount}</strong></div><div className="resource-hud">
      <span className="gold-hud" title="Run gold" aria-label={`Run gold: ${run.gold}`}><PaperArt index={9}/><strong>{run.gold}</strong>{goldChange !== 0 && <span key={run.gold} className={`resource-float ${goldChange > 0 ? 'gain' : 'spend'}`} aria-hidden="true">{goldChange > 0 ? '+' : ''}{goldChange}g</span>}</span>
      <span className={`core-hud ${hpChange < 0 ? 'core-hit' : ''}`}>♥ <strong>{coreHp}/{run.core.maxHp}</strong>{hpChange !== 0 && <span key={coreHp} className={`resource-float ${hpChange > 0 ? 'gain' : 'spend'}`} aria-hidden="true">{hpChange > 0 ? '+' : ''}{hpChange} HP</span>}</span></div></div>
    <div className="board-space"><div className={`tabletop ${hpChange < 0 ? 'tabletop-hit' : ''}`} aria-label={`Board position ${pos+1}: ${BOARD_TILES[pos]!.label}`}>
      <div className="board-castle" aria-hidden="true"/>
      {celebration && <div key={run.gold} className="victory-confetti" aria-hidden="true">
        {Array.from({length:16},(_,i)=><i key={i} style={{'--piece':i,'--drift':((i%2===0?-1:1)*(10+i*3))+'px','--angle':(i*47)+'deg'} as CSSProperties}/>)}
      </div>}
      <div className="board-track">
        {BOARD_TILES.map((tile,i)=>{
          const [x,y]=coordinates[i]!;
          return <div className={`board-tile tile-${tile.kind} ${pos===i?'tile-active':''}`} key={i} style={{'--tx':x,'--ty':y} as CSSProperties} aria-current={pos===i?'location':undefined}>
            <PaperArt index={tile.art} className="tile-symbol"/>
            <span className="tile-caption">{tile.label}</span>
            {pos===i && <PaperArt index={10} className="board-pawn"/>}
            {pos===i && rollResult && <span key={board.rolledIncident} className="landing-spark" aria-hidden="true">✦</span>}
          </div>
        })}
      </div>
      <div className="dungeon-cutaway" aria-label="Dungeon layout">
        <div className="cutaway-title">YOUR DUNGEON</div>
        <div className="cutaway-rooms">
          {Array.from({length:CONTENT.rules.pathSlots},(_,i)=>{
            const room=path[i];
            const def=CONTENT.rooms.find(d=>d.id===room?.definitionId);
            const active=isCombat&&room&&snapshot?.roomId===room.id;
            const support=supports.find(s=>s.attachedPathId===room?.id);
            return <div className={`cutaway-room ${room?'room-built':'room-vacant'} ${active?'room-fighting':''}`} key={room?.id??i}>
              {room ? <><PaperArt index={roomArtIndex(room.definitionId)} className="cutaway-art"/><div className="cutaway-info"><strong>{def?.name}</strong><small>{room.occupantIds.length ? `${room.occupantIds.length} guard${room.occupantIds.length>1?'s':''}` : 'No guards'}{room.trapId?' · Trap':''}</small>{support&&<small>Forge attached</small>}{active&&<small className="attack-marker">⚔ Fighting</small>}</div>{active && impact && <span key={event?.id} className="combat-impact" aria-hidden="true">{event?.kind==='damage' && event.amount ? `−${event.amount}` : '✦'}</span>}</> : <span>＋ Empty room</span>}
            </div>
          })}
        </div>
        <div className={`cutaway-core ${hpChange<0?'core-room-hit':''}`}><PaperArt index={11}/><div><strong>Dungeon core</strong><small>{isCombat ? snapshot?.coreHp ?? run.core.hp : run.core.hp}/{run.core.maxHp} HP</small></div></div>
      </div>
      <span className="board-banner banner-left" aria-hidden="true">◆</span><span className="board-banner banner-right" aria-hidden="true">◆</span>
    </div></div>
    <div className="dice-tray">
      <div className={`dice-cup ${moving?'dice-cup-active':''}`}><Die value={board.lastRoll} rolling={moving}/></div>
      <div className="dice-copy" aria-live="polite">{moving?<strong>Rolling…</strong>:stage==='starter'?<strong>Choose your first room</strong>:stage==='roll'?<><strong>Ready to roll</strong><small>Move clockwise · 1–6 spaces</small></>:freshRoll?<><strong>Rolled {board.lastRoll} · {currentTile.label}</strong>{board.override&&<small>{overrideLabels[board.override]}{board.override!=='loot'?' takes priority':''}</small>}</>:<strong>Board ready</strong>}</div>

    </div>
  </section>;
}
