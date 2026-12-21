import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { boardTiles, routeCoordinates, type DieSides } from './engine/board';
import { TreasureArt } from './CompanyUI';
import { CONTRACTS } from './engine/operations';
import { CONTENT, ALL_ROOMS, contentFor } from './engine/content';
import type { QuarterState } from './engine/quarter';
import type { BattleSnapshot } from './engine/combat';
import atlas from './assets/board-atlas.webp';
import { AtlasArt, roomAtlasIndex, tileAtlasIndex } from './V03Art';
import { DoctrineStrip } from './V03UI';
import { clearedRecord } from './engine/campaign';
import { REGIONS } from './engine/shiftPlan';

export const roomArtIndex = (id: string) => ({ SPIKE_CORRIDOR: 12, GOBLIN_BARRACKS: 13, MIMIC_NEST: 14, BLACKSMITH: 15 })[id] ?? 2;
export function PaperArt({ index, className = '' }: {index: number; className?: string}) {
  return <span aria-hidden="true" className={`paper-art ${className}`} style={{
    backgroundImage: `url("${atlas}")`,
    backgroundPosition: `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`,
  }} />;
}

const coordinates = [[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]] as const;
const expeditionCoordinates: readonly (readonly [number,number])[]=[
  ...Array.from({length:7},(_,x)=>[x,0] as const),
  ...Array.from({length:6},(_,i)=>[6,i+1] as const),
  ...Array.from({length:6},(_,i)=>[5-i,6] as const),
  ...Array.from({length:5},(_,i)=>[0,5-i] as const)
];
const pipPositions: Record<number, number[]> = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
export function Die({ value, rolling, sides=6 }: {value: number | null; rolling: boolean;sides?:DieSides}) {
  const [tumbleValue,setTumbleValue]=useState(1);
  useEffect(()=>{if(!rolling)return;const t=window.setInterval(()=>setTumbleValue(v=>v%sides+1),90);return ()=>window.clearInterval(t);},[rolling,sides]);
  const band=value===null?'none':value<=Math.ceil(sides/3)?'low':value>=Math.floor(sides*2/3)+1?'high':'mid';
  if(sides!==6)return <div data-roll-band={band} className={`die die-special die-d${sides} ${rolling?'die-rolling':''}`} role="img" aria-label={value?`D${sides} showing ${value}`:`D${sides} ready`}><b>{rolling?tumbleValue:value??sides}</b><small>D{sides}</small></div>;
  const faceRotation:Record<number,string>={1:'rotateX(0deg) rotateY(0deg)',2:'rotateY(-90deg)',3:'rotateX(-90deg)',4:'rotateX(90deg)',5:'rotateY(90deg)',6:'rotateY(180deg)'};
  return <div data-roll-band={band} className={`die-cube-scene ${rolling?'cube-rolling':''}`} role="img" aria-label={rolling?'Dice rolling':value?`Die showing ${value}`:'Dice ready'}>
    <div className="die-cube" style={{transform:faceRotation[value??1]}}>{[1,2,3,4,5,6].map(n=><div key={n} className={`cube-face cube-face-${n}`}>{Array.from({length:9},(_,i)=><span key={i} className={pipPositions[n]!.includes(i)?'cube-pip visible':'cube-pip'}/>)}</div>)}</div>
  </div>;
}

const overrideLabels = {combat:'Scheduled raid',construction:'Construction permit','elite-review':'Elite inspection',champion:'Final champion',loot:'All slots unavailable — supply cache'};
export function Board({ quarter, snapshot, moving, setMoving, dieSides=6, onDieSides }: {
  quarter: QuarterState; snapshot?: BattleSnapshot; moving: boolean; setMoving: (value: boolean)=>void; dieSides?:DieSides;onDieSides?:(value:DieSides)=>void;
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
    let timer:number;const hop=()=>{step++;setAnimationStep(step);if(step>roll)setMoving(false);else timer=window.setTimeout(hop,220);};
    timer=window.setTimeout(hop,550);
    return () => window.clearTimeout(timer);
  }, [moving, board, roll, setMoving]);
  if (!board) return null;
  const tiles=boardTiles(board);
  const expanded=board.version===3;
  const region=run.shiftPlan?.region;
  const pos = moving ? (board.from + Math.min(animationStep,roll)) % tiles.length : board.position;
  const reachable=new Set(expanded&&stage==='roll'&&!moving?Array.from({length:dieSides},(_,i)=>(board.position+i+1)%tiles.length):[]);
  const path = run.rooms.filter(room=>ALL_ROOMS.find(def=>def.id===room.definitionId)?.kind==='path');
  const supports = run.rooms.filter(room=>ALL_ROOMS.find(def=>def.id===room.definitionId)?.kind==='support');
  const coords=board.route?routeCoordinates(board):expanded?expeditionCoordinates:coordinates;
  const [cameraX,cameraY]=coords[pos]!;
  const currentTile = tiles[board.position]!;
  const freshRoll = board.rolledIncident === run.incident;
  const isCombat = stage === 'combat';
  const event = isCombat && quarter.battle && quarter.battle.cursor > 0 ? quarter.battle.events[quarter.battle.cursor - 1] : undefined;
  const impact = event && ['damage','trap','ko'].includes(event.kind);
  const rollResult = freshRoll && !moving;
  const celebration = goldChange > 0 && (stage === 'review' || stage === 'complete') &&
    quarter.battle?.outcome === 'win';


  return <section className={`board-game ${region?'v03-board':''}`} aria-label="Dungeon board">
    <div className="board-status"><div className="incident-hud"><span>{run.campaign?'STAGE '+(run.campaign.startStage+Math.max(0,quarter.history.filter(clearedRecord).length-((stage==='review'||stage==='complete')&&quarter.history.at(-1)&&clearedRecord(quarter.history.at(-1)!)?1:0))):'PHASE '+run.shift}</span><strong>{run.campaign?'Shift ':'Incident '}{run.incident}/{CONTENT.rules.incidentCount}</strong></div><div className="resource-hud">
      <span className="gold-hud" title="Run gold" aria-label={`Run gold: ${run.gold}`}><PaperArt index={9}/><strong>{run.gold}</strong>{goldChange !== 0 && <span key={run.gold} className={`resource-float ${goldChange > 0 ? 'gain' : 'spend'}`} aria-hidden="true">{goldChange > 0 ? '+' : ''}{goldChange}g</span>}</span>
      <span className={`core-hud ${hpChange < 0 ? 'core-hit' : ''}`}>♥ <strong>{coreHp}/{run.core.maxHp}</strong>{hpChange !== 0 && <span key={coreHp} className={`resource-float ${hpChange > 0 ? 'gain' : 'spend'}`} aria-hidden="true">{hpChange > 0 ? '+' : ''}{hpChange} HP</span>}</span></div></div>
    {region&&<DoctrineStrip run={run}/>}
    <div className="board-space"><div data-region={region} className={`tabletop camera-tabletop ${expanded?'expedition-tabletop':''} ${hpChange < 0 ? 'tabletop-hit' : ''}`} aria-label={`Board position ${pos+1}: ${tiles[pos]!.label}`}>
      <div className="board-castle" aria-hidden="true"/>
      {celebration && <div key={run.gold} className="victory-confetti" aria-hidden="true">
        {Array.from({length:16},(_,i)=><i key={i} style={{'--piece':i,'--drift':((i%2===0?-1:1)*(10+i*3))+'px','--angle':(i*47)+'deg'} as CSSProperties}/>)}
      </div>}
      <div className="board-track camera-track" style={{'--camera-x':cameraX,'--camera-y':cameraY} as CSSProperties}>
        {tiles.map((tile,i)=>{
          const [x,y]=coords[i]!;
          return <div className={`board-tile tile-${tile.kind} ${pos===i?'tile-active':''} ${reachable.has(i)?'tile-reachable':''}`} key={i} title={`Space ${i+1}: ${tile.label}`} aria-label={`Space ${i+1}: ${tile.label}${reachable.has(i)?', reachable':''}`} style={{'--tx':x,'--ty':y} as CSSProperties} aria-current={pos===i?'location':undefined}>
            {region?<AtlasArt sheet="rooms" index={tileAtlasIndex(tile.kind,region)} className="tile-symbol"/>:expanded&&(tile.kind==='vault'||tile.kind==='relic-raid')?<TreasureArt index={tile.kind==='vault'?10:9} className="tile-symbol"/>:<PaperArt index={tile.art} className="tile-symbol"/>}
            <span className="tile-caption">{tile.kind==='relic-raid'?'Relic':tile.label}</span>
            {tile.kind==='fork'&&<span className="fork-mark" aria-hidden="true">↗</span>}
            {reachable.has(i)&&<span className="reachable-mark" aria-hidden="true"/>}

            {pos===i && rollResult && <span key={board.rolledIncident} className={`landing-spark landing-${tile.kind}`} aria-hidden="true">✦</span>}
          </div>
        })}
      </div>
      <div className={`camera-pawn ${moving&&animationStep>0?'camera-pawn-moving':''}`} aria-hidden="true"><PaperArt index={10}/><span className="pawn-shadow"/></div>
      <div className="camera-route-label"><b>{region?REGIONS.find(r=>r.id===region)?.name:'Dungeon route'}</b><small>{pos+1} / {tiles.length} spaces{board.route?' · Route '+(board.route.phase??1):''}</small></div>
      <div className="camera-room-strip" aria-label="Dungeon room capacity"><span>Dungeon {path.length}/{contentFor(run).rules.pathSlots}</span><div>{Array.from({length:contentFor(run).rules.pathSlots},(_,i)=>path[i]?<AtlasArt key={i} sheet="rooms" index={roomAtlasIndex(path[i]!.definitionId,region)}/>:<i key={i} aria-label="Empty room"/>)}</div></div>
    </div></div>
    <div className="dice-tray">
      <div className={`dice-cup ${moving&&animationStep===0?'dice-cup-active':''}`}><Die value={stage==='roll'&&!moving?null:board.lastRoll} rolling={moving&&animationStep===0} sides={expanded?(stage==='roll'&&!moving?dieSides:board.lastSides??6):6}/></div>
      <div className="dice-copy" aria-live="polite">{moving?<strong>{animationStep===0?'Rolling…':'Moving '+Math.min(animationStep,roll)+'/'+roll}</strong>:stage==='starter'?<strong>Choose your first room</strong>:stage==='roll'?<><strong>Ready to roll</strong><small>Move along route · 1–{expanded?dieSides:6} spaces</small></>:freshRoll?<><strong>Rolled {board.lastRoll} · {currentTile.label}</strong>{board.branchFrom!==undefined&&<small>Fork route → {currentTile.label}</small>}{board.override&&<small>{overrideLabels[board.override]}{board.override!=='loot'?' takes priority':''}</small>}</>:<strong>Board ready</strong>}</div>

      {expanded&&stage==='roll'&&!moving&&<div className="die-options" role="group" aria-label="Choose dice">{([4,6,8] as const).map(s=><button type="button" key={s} aria-pressed={dieSides===s} onClick={()=>onDieSides?.(s)} title={s===4?'Careful route':s===6?'Standard route':'Long route'}>D{s}</button>)}</div>}
    </div>
  </section>;
}
