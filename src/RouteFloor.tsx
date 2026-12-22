import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CONTENT, ALL_ROOMS, ALL_TRAPS, ALL_CLASSES } from './engine/content';
import type { QuarterState } from './engine/quarter';
import { routeHeroPreview } from './engine/quarter';
import type { BattleSnapshot } from './engine/combat';
import type { RunState } from './engine/state';
import { branchLabel, branchOf, landingOdds, type SquareId } from './engine/route';
import { REGIONS } from './engine/shiftPlan';
import { AtlasArt, actorArt, roomAtlasIndex, variantFor } from './V03Art';
import { DoctrineStrip } from './V03UI';
import { Die, PaperArt } from './Board';
import { clearedRecord } from './engine/campaign';

type Cell = { id: SquareId | 'entrance' | 'king'; x: number; y: number };
/**
 * Snake layout on a 4×4 grid (DEC-036):
 * ENT → s1 → s2 → s3 / a3 ← a2 ← a1 ← s4 / s5 ← b3 ← b2 ← b1 / s6 → s7 → s8 → KING.
 * s4 forks left (a-branch, row 2) and down (b-branch, row 3); both rejoin at s5.
 */
export const FLOOR_CELLS: readonly Cell[] = [
  { id: 'entrance', x: 0, y: 0 }, { id: 's1', x: 1, y: 0 }, { id: 's2', x: 2, y: 0 }, { id: 's3', x: 3, y: 0 },
  { id: 'a3', x: 0, y: 1 }, { id: 'a2', x: 1, y: 1 }, { id: 'a1', x: 2, y: 1 }, { id: 's4', x: 3, y: 1 },
  { id: 's5', x: 0, y: 2 }, { id: 'b3', x: 1, y: 2 }, { id: 'b2', x: 2, y: 2 }, { id: 'b1', x: 3, y: 2 },
  { id: 's6', x: 0, y: 3 }, { id: 's7', x: 1, y: 3 }, { id: 's8', x: 2, y: 3 }, { id: 'king', x: 3, y: 3 },
];
const cellOf = (id: Cell['id']) => FLOOR_CELLS.find(cell => cell.id === id)!;
const LINKS: readonly [Cell['id'], Cell['id'], 'a' | 'b' | null][] = [
  ['entrance', 's1', null], ['s1', 's2', null], ['s2', 's3', null], ['s3', 's4', null],
  ['s4', 'a1', 'a'], ['a1', 'a2', 'a'], ['a2', 'a3', 'a'], ['a3', 's5', 'a'],
  ['s4', 'b1', 'b'], ['b1', 'b2', 'b'], ['b2', 'b3', 'b'], ['b3', 's5', 'b'],
  ['s5', 's6', null], ['s6', 's7', null], ['s7', 's8', null], ['s8', 'king', null],
];

export interface RouteFloorProps {
  quarter: QuarterState;
  snapshot?: BattleSnapshot;
  selected: string | null;
  onSelect: (roomId: string | null) => void;
  onPlace: (roomId: string, square: SquareId) => void;
  onBuildAt: (square: SquareId) => void;
  /** True while the walk is paused waiting for the player to roll. */
  awaitingRoll?: boolean;
}

/** The battle theatre opens only for a fight: a guarded room the hero landed in, or the King. */
export function routeFightOpen(run: RunState, snapshot: BattleSnapshot | undefined): boolean {
  const roomId = snapshot?.roomId;
  if (!roomId) return false;
  if (roomId === CONTENT.lord.id) return true;
  return (run.rooms.find(room => room.id === roomId)?.occupantIds.length ?? 0) > 0;
}

/** After a workshop build: move the new room to the tapped square, and close only when a tapped-square build succeeded. */
export function afterBuildAt(buildSquare: SquareId | null, roomIdsBefore: readonly string[], after: QuarterState):
  { place: { roomId: string; square: SquareId } | null; close: boolean } {
  const added = after.run.rooms.find(room => !roomIdsBefore.includes(room.id) && room.square);
  if (!buildSquare || !added) return { place: null, close: false };
  return { place: added.square === buildSquare ? null : { roomId: added.id, square: buildSquare }, close: true };
}

const shortName = (name: string) => name.replace(/^(Goblin|Emergency|Stamping) /, '');

export function RouteFloor({ quarter, snapshot, selected, onSelect, onPlace, onBuildAt, awaitingRoll = false }: RouteFloorProps) {
  const { run, stage, battle } = quarter;
  const region = run.shiftPlan?.region;
  const combat = stage === 'combat' && battle;
  const editable = run.phase === 'planning' && (stage === 'ready' || stage === 'review' || stage === 'choice');
  const canBuild = run.phase === 'planning' && (stage === 'ready' || stage === 'review');
  const preview = routeHeroPreview(quarter);
  const odds = editable ? landingOdds(preview?.die ?? 6, preview?.branch ?? null) : null;
  const coreHp = combat ? snapshot?.coreHp ?? run.core.hp : run.core.hp;
  const heroSquare = combat ? snapshot?.square ?? 'entrance' : null;
  const cursor = battle?.cursor ?? 0;
  const event = combat && cursor > 0 ? battle.events[cursor - 1] : undefined;
  const lastRoll = combat ? [...battle.events.slice(0, cursor)].reverse().find(e => e.kind === 'roll') : undefined;
  const takenBranch = combat ? branchOf((battle.events.slice(0, cursor).find(e => e.kind === 'move' && e.targetId && branchOf(e.targetId as SquareId))?.targetId ?? 's1') as SquareId) : null;
  const highlight = takenBranch ?? preview?.branch ?? null;
  const roomsBySquare = new Map(run.rooms.filter(room => room.square).map(room => [room.square!, room] as const));
  const supports = run.rooms.filter(room => ALL_ROOMS.find(def => def.id === room.definitionId)?.kind === 'support');
  const hero = battle?.hero ?? quarter.pending?.hero;
  const art = hero && actorArt(hero.classId, variantFor(hero.id));
  const heroHp = combat ? snapshot?.heroHp ?? hero?.hp : hero?.hp;

  // Tumble the die briefly whenever a new roll event appears.
  const [tumbling, setTumbling] = useState(false);
  const rollId = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!lastRoll || lastRoll.id === rollId.current) return;
    rollId.current = lastRoll.id;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setTumbling(true);
    const timer = window.setTimeout(() => setTumbling(false), 520);
    return () => window.clearTimeout(timer);
  }, [lastRoll]);

  const latest = quarter.history.at(-1);
  const clearedStages = Math.max(0, quarter.history.filter(clearedRecord).length - ((stage === 'review' || stage === 'complete') && latest && clearedRecord(latest) ? 1 : 0));
  function tap(square: SquareId) {
    if (!editable) return;
    const room = roomsBySquare.get(square);
    if (selected) {
      if (room?.id === selected) onSelect(null);
      else onPlace(selected, square);
      return;
    }
    if (room) onSelect(room.id);
    else if (canBuild) onBuildAt(square);
  }

  const heroCell = heroSquare ? cellOf(heroSquare) : null;
  const pawnHit = event?.kind === 'damage' && event.targetId === hero?.id && (event.amount ?? 0) > 0;
  const dieSize = combat ? (battle.kind === 'champion' ? 4 : preview?.die) : preview?.die;
  return <section className={`board-game route-board ${region ? 'v03-board' : ''}`} aria-label="Dungeon floor">
    <div className="board-status">
      <div className="incident-hud"><span>{run.campaign ? `STAGE ${run.campaign.startStage + clearedStages}` : `PHASE ${run.shift}`}</span><strong>Incident {run.incident}/{CONTENT.rules.incidentCount}</strong></div>
      <div className="resource-hud">
        <span className="gold-hud" aria-label={`Run gold: ${run.gold}`}><PaperArt index={9} /><strong>{run.gold}</strong></span>
        <span className="core-hud">♥ <strong>{coreHp}/{run.core.maxHp}</strong></span>
      </div>
    </div>
    {region && <DoctrineStrip run={run} />}
    <div className="board-space">
      <div className={`route-floor ${selected ? 'route-floor-selecting' : ''}`} data-region={region} aria-label={`${REGIONS.find(r => r.id === region)?.name ?? 'Dungeon'} floor`}>
        <svg className="route-links" viewBox="0 0 4 4" preserveAspectRatio="none" aria-hidden="true">
          {LINKS.map(([from, to, branch]) => {
            const a = cellOf(from), b = cellOf(to);
            return <line key={`${from}-${to}`} x1={a.x + 0.5} y1={a.y + 0.5} x2={b.x + 0.5} y2={b.y + 0.5}
              className={`route-link ${branch ? `route-link-branch ${highlight && highlight !== branch ? 'route-link-dim' : 'route-link-lit'}` : ''}`} />;
          })}
        </svg>
        {FLOOR_CELLS.map(cell => {
          const style = { '--cx': cell.x, '--cy': cell.y } as CSSProperties;
          if (cell.id === 'entrance') return <div key="entrance" className="floor-cell floor-end floor-entrance" style={style}><span className="floor-end-icon" aria-hidden="true">🚪</span><b>Entrance</b></div>;
          if (cell.id === 'king') return <div key="king" className={`floor-cell floor-end floor-king ${heroSquare === 'king' ? 'floor-cell-hero' : ''}`} style={style}>
            <PaperArt index={11} className="floor-room-art" /><b>{CONTENT.lord.name}</b><small>♥ {coreHp}/{run.core.maxHp}</small></div>;
          const square = cell.id;
          const room = roomsBySquare.get(square);
          const definition = room && ALL_ROOMS.find(def => def.id === room.definitionId);
          const trap = room?.trapId ? ALL_TRAPS.find(t => t.id === room.trapId) : undefined;
          const branch = branchOf(square);
          const support = room && supports.find(s => s.attachedPathId === room.id);
          const percent = odds ? Math.round(odds[square] * 100) : null;
          const classes = ['floor-cell', room ? 'floor-room' : 'floor-corridor',
            branch && highlight && branch !== highlight ? 'floor-cell-dim' : '',
            selected && room?.id === selected ? 'floor-cell-selected' : '',
            selected && room?.id !== selected ? 'floor-cell-target' : '',
            heroSquare === square ? 'floor-cell-hero' : ''].filter(Boolean).join(' ');
          const label = room ? `${definition?.name ?? room.definitionId}, ${room.occupantIds.length} guards${trap ? `, ${trap.name}` : ''}` : 'Empty corridor';
          return <button type="button" key={square} data-square={square} className={classes} style={style} onClick={() => tap(square)}
            disabled={!editable || (!room && !selected && !canBuild)} aria-pressed={selected === room?.id && !!room}
            aria-label={`${label}${percent !== null ? `, ${percent}% landing chance` : ''}`}>
            {room && definition && <>
              {region ? <AtlasArt sheet="rooms" index={roomAtlasIndex(room.definitionId, region)} className="floor-room-art" /> : <PaperArt index={13} className="floor-room-art" />}
              <span className="floor-room-name">{shortName(definition.name)}</span>
              <span className="floor-badges">
                {room.occupantIds.length > 0 && <span className="floor-guards" title="Guards">{'●'.repeat(room.occupantIds.length)}</span>}
                {trap && <span className="floor-trap" title={trap.name}>⚠</span>}
                {support && <span className="floor-support" title="Support attached">⚒</span>}
                {room.renovation && <span className="floor-specialty" title="Specialty">★{room.renovation.level}</span>}
              </span>
            </>}
            {!room && canBuild && !selected && <span className="floor-build-hint" aria-hidden="true">+</span>}
            {percent !== null && <span className={`floor-odds ${percent >= 25 ? 'floor-odds-high' : ''}`}>{percent}%</span>}
          </button>;
        })}
        {heroCell && hero && <div className={`floor-pawn ${pawnHit ? 'floor-pawn-hit' : ''}`} style={{ '--cx': heroCell.x, '--cy': heroCell.y } as CSSProperties} aria-hidden="true">
          {art ? <AtlasArt {...art} className="floor-pawn-art" /> : <PaperArt index={10} />}
          {pawnHit && <span key={event!.id} className="floor-pawn-damage">−{event!.amount}</span>}
        </div>}
      </div>
    </div>
    <div className="dice-tray route-tray">
      <div className={`dice-cup ${tumbling ? 'dice-cup-active' : ''}`}>
        <Die value={combat ? lastRoll?.amount ?? null : null} rolling={tumbling} sides={dieSize ?? 6} />
      </div>
      <div className="dice-copy" aria-live="polite">
        {combat ? <>
          <strong>{awaitingRoll ? `${hero?.name ?? 'Hero'}'s turn to roll` : event?.message ?? `${hero?.name} approaches.`}</strong>
          <small>{ALL_CLASSES.find(c => c.id === hero?.classId)?.name} · D{dieSize} · HP {heroHp}/{hero?.maxHp}</small>
        </> : preview && hero ? <>
          <strong>{hero.name} · D{preview.die} · {branchLabel(preview.branch)} branch</strong>
          <small>{preview.reason}</small>
        </> : selected ? <>
          <strong>Choose a square</strong><small>Tap any square to move the room there, or tap it again to cancel.</small>
        </> : editable ? <>
          <strong>Arrange your floor</strong><small>Tap a room to move it{canBuild ? ', or an empty square to build' : ''}. % = chance a D6 hero stops there.</small>
        </> : <strong>{stage === 'complete' ? 'Shift over' : 'Heroes approach…'}</strong>}
      </div>
    </div>
  </section>;
}
