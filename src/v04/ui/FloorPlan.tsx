import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT05, tileText, trapText } from '../engine/content05';
import { capacity, layoutOf, tempsAt, type DungeonState } from '../engine/dungeon';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { BOARD_ASPECT } from '../engine/board';
import type { BossGate, ClassId } from '../engine/types';
import { BoardTileIcon, CharacterSprite, MonsterSprite, TrapIcon, boardBackgroundUrl, bossRoomUrl, dungeonKit } from './art05';
import { activeDivision } from '../engine/divisions'; // art wire: division boards and tile atlases
import { GlyphTag, TileTip, categoryOf, plotTiles, tileInfo, useTileTips } from './boardLegibility'; // v0.8 board legibility
import type { HopeRead } from './juice/hope'; // v1 juice R-009
import type { ShownCallout } from './juice/RaidJuice'; // v1 juice R-009

const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const GATE_INDEX: Record<BossGate, number> = { mini: 0, mid: 1, final: 2 };

/**
 * The dungeon's top-down floor plan (design §12–14): corridors, tile nodes and the three boss rooms. Used by the home
 * screen (manage the dungeon) and the raid (party token, reachable tiles, forks). Any tile or boss room can be made
 * tappable for management.
 */
/** v0.8 franchise: the Franchise Builder's edit mode — every slot after START is tappable, with selection and synergy highlights (v0.9: `changed` marks the draft's edited slots). */
export interface FloorPlanEdit { selected: number | null; onSlot: (slot: number) => void; glow?: number[]; links?: [number, number][]; problems?: number[]; changed?: number[] }

export function FloorPlan({ company, d, token, reach, forkOptions = [], onChoose, onTile, onBossRoom, monsterHp = {}, gatesDone, follow = true, spotlight, promoted, scrollTail, burnt = [], edit, hope, callout }: {
  company: CompanyState; d: DungeonState;
  /** v0.8 WP-01: campfires this raid has burnt out (drawn as cold ashes). */
  burnt?: number[];
  token?: { at: number; look: string; classId: ClassId; count: number; hopping?: boolean };
  reach?: Map<number, number>; forkOptions?: number[]; onChoose?: (n: number) => void;
  onTile?: (target: { tile: number }) => void; onBossRoom?: (gate: BossGate) => void;
  monsterHp?: Record<string, number>; gatesDone?: number; follow?: boolean;
  /** v0.6.1: a tile the player is being offered (build pick) — highlighted, and the camera pans to it. */
  spotlight?: number | null;
  /** v0.6.1: a tile that was just built or levelled — flips, shimmers, confetti and a stamp. */
  promoted?: { tile: number; label: string; key: number } | null;
  /**
   * Playtest audit: the home plan scrolls instead of following a party, with this much room (px) below the plan so its
   * last row clears the OPEN FOR RAIDS button. Without it the lower rooms were unreachable on phones.
   */
  scrollTail?: number;
  /** v0.8 franchise: edit mode (optional; without it the plan behaves exactly as before). */
  edit?: FloorPlanEdit;
  /** v1 juice R-009: hope pips on the reachable tiles (what each means for you; the best one pulses). */
  hope?: HopeRead | null;
  /** v1 juice R-009: the Bullseye! / So close chip over the tile just landed on. */
  callout?: ShownCallout | null;
}) {
  const layout = layoutOf(d);
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 360, h: 420 });
  useLayoutEffect(() => {
    const el = viewport.current; if (!el) return;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const W = Math.max(280, view.w), H = W * BOARD_ASPECT;
  // v0.8 board legibility: tiles sized from the space the layout leaves (44 px tap target minimum, 64 px cap).
  const plot = plotTiles(layout, W);
  const at = (i: number) => plot.pos[i] ?? plot.pos[0]!;
  const { tip, props: tipProps } = useTileTips(token?.at);
  const tipInfo = tip ? tileInfo(company, d, tip.tile, monsterHp, burnt) : null; // v0.8 WP-01: burnt campfires
  const tipId = `v8b-tip-${d.n}`;
  const focus = token ? at(token.at) : { x: W / 2, y: H / 2 };
  const lookAt = spotlight != null ? at(spotlight) : promoted ? at(promoted.tile) : focus;
  // Camera: follow the party (or centre the room), clamped to the plan.
  const camY = follow ? Math.min(0, Math.max(view.h - H - (spotlight != null ? view.h * 0.6 : 0), (spotlight != null ? view.h * 0.28 : view.h / 2) - lookAt.y)) : 0;
  const kit = dungeonKit(d.theme, activeDivision(company)); // art wire: the theme's (or division's) board, tiles and boss rooms
  const bg = boardBackgroundUrl(d.theme, activeDivision(company));
  const ys = layout.chords.map(c => c.y * W).sort((a, b) => a - b);
  const bands = ys.length === 2 ? [[0.11 * W, ys[0]!], [ys[0]!, ys[1]!], [ys[1]!, H - 0.11 * W]] : [[0, H / 3], [H / 3, (2 * H) / 3], [(2 * H) / 3, H]];
  const rooms: { gate: BossGate; band: number[] }[] = [{ gate: 'final', band: bands[0]! }, { gate: 'mid', band: bands[1]! }, { gate: 'mini', band: bands[2]! }];
  return <div className={`v5-board-viewport ${scrollTail !== undefined ? 'v61-scroll' : ''}`} ref={viewport}>
    {scrollTail !== undefined && <div className="v61-scroll-spacer" aria-hidden="true" style={{ height: H + scrollTail }} />}
    <div className="v5-board v5-plan v8b-legible" style={{ width: W, height: H, transform: `translateY(${camY}px)` } as CSSProperties}>
      {bg ? <img className="v5-plan-bg" src={bg} alt="" aria-hidden="true" draggable={false} /> : <div className="v5-plan-bg v5-plan-fallback" />}
      {rooms.map(({ gate, band }) => {
        const staff = d.bosses[gate];
        const done = gatesDone !== undefined && gatesDone > GATE_INDEX[gate], next = gatesDone === GATE_INDEX[gate];
        const url = bossRoomUrl(kit, gate);
        const Tag = onBossRoom ? 'button' : 'div';
        return <Tag key={gate} {...(onBossRoom ? { type: 'button' as const, onClick: () => onBossRoom(gate), 'aria-label': `Staff the ${GATE_LABEL[gate]} room` } : {})}
          className={`v5-plan-room ${done ? 'done' : ''} ${next ? 'next' : ''} ${onBossRoom ? 'tappable' : ''}`} style={{ left: W * 0.24, width: W * 0.52, top: (band[0]! + band[1]!) / 2 - W * 0.14, height: W * 0.28 }}>
          {url && <img src={url} alt="" aria-hidden="true" draggable={false} />}
          <span><b><GlyphTag kind={gate} />{CONTENT05.board.bosses[gate]}</b>
            <small>{GATE_LABEL[gate]} · {staff.length ? `${staff.length} on duty` : 'unstaffed'}{done ? ' · cleared' : next ? ' · next' : ''}</small>
            <i className="v6-room-crew">{staff.map(uid => { const m = company.monsters.find(x => x.uid === uid); return m ? <MonsterSprite key={uid} look={m.look} type={m.type} className={(monsterHp[uid] ?? 1) <= 0 ? 'down' : ''} /> : null; })}</i>
          </span>
        </Tag>;
      })}
      <svg className="v5-plan-paths" width={W} height={H} aria-hidden="true">
        {layout.links.flatMap((next, i) => next.map(j => { const a = at(i), b = at(j); return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={layout.chords.some(c => c.nodes.includes(j) || c.nodes.includes(i)) ? 'shortcut' : ''} />; }))}
        {edit?.links?.map(([a0, b0], k) => { const a = at(a0), b = at(b0); return <line key={`syn-${k}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="v8-link" />; })}
      </svg>
      {d.tiles.map((tile, i) => {
        const p = at(i);
        const staff = tile.kind === 'minion_room' ? (d.rooms[String(i)] ?? []) : [];
        const alive = staff.filter(uid => (monsterHp[uid] ?? 1) > 0).length;
        const step = reach?.get(i);
        const fork = forkOptions.includes(i);
        const manageable = !!onTile && (tile.kind === 'minion_room' || tile.kind === 'trap' || tile.kind === 'corridor');
        const label = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tile.kind === 'minion_room' ? roomName(d, i) : tileText(tile.kind).name;
        const editable = !!edit && i > 0; // v0.8 franchise
        const click = editable ? () => edit!.onSlot(i) : fork ? () => onChoose?.(i) : manageable ? () => onTile!({ tile: i }) : undefined;
        const Tag = click ? 'button' : 'div';
        return <Tag {...(click ? { type: 'button' as const, onClick: click, 'aria-label': editable ? `Edit ${label}${tile.level > 1 ? `, level ${tile.level}` : ''}${edit!.selected === i ? ' (selected)' : ''}` : fork ? `Send them this way: ${label}` : `Manage ${label}`, ...(editable ? { 'aria-pressed': edit!.selected === i } : {}) } : { role: 'group', 'aria-label': label })}
          {...tipProps(i)} aria-describedby={tip?.tile === i ? tipId : undefined} data-cat={categoryOf(tile.kind)}
          className={`v5-node v5-tile-${tile.kind} v8b-chit ${plot.circle >= 52 ? 'v8b-roomy' : ''} ${step ? 'reach' : ''} ${fork ? 'fork-option' : ''} ${manageable ? 'manageable' : ''} ${token?.at === i ? 'here' : ''} ${spotlight === i ? 'v61-spotlight' : ''} ${promoted?.tile === i ? 'v61-promoted' : ''} ${tile.kind === 'campfire' && burnt.includes(i) ? 'v8-ash' : ''}${step && hope?.best === i ? ' jc-best' : ''}${edit ? ` v8-slot${edit.selected === i ? ' v8-selected' : ''}${edit.glow?.includes(i) ? ' v8-glow' : ''}${edit.problems?.includes(i) ? ' v8-problem' : ''}${edit.changed?.includes(i) ? ' v9-changed' : ''}` : ''}`}
          key={promoted?.tile === i ? `p${promoted.key}` : i}
          style={{ left: p.x - plot.box / 2, top: p.y - plot.box / 2, width: plot.box, height: plot.box, '--chit': `${plot.circle}px`, '--chit-inset': `${(plot.box - plot.circle) / 2}px` } as CSSProperties}>
          {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} level={tile.level} triggered={token?.at === i} /> : <BoardTileIcon id={tile.kind} kit={kit} />}
          <GlyphTag kind={tile.kind} />
          {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && <span className="v5-tile-level">{tile.level}</span>}
          {tile.kind === 'minion_room' && (() => {
            // v0.8 WP-10: the badge reads filled/capacity (monsters still standing plus temps, out of the room's desks).
            const desks = capacity(d, { kind: 'room', tile: i }, company), filled = alive + tempsAt(d, { kind: 'room', tile: i }, company);
            return <span className={`v5-tile-staff ${!filled ? 'empty' : filled >= desks ? 'full' : ''}`} aria-label={`${label}: ${filled} of ${desks} desks filled`}>{filled}/{desks}</span>;
          })()}
          {step && <span className="v5-tile-step" data-hope={hope?.tiles.get(i)?.hope}>{step}</span>}
        </Tag>;
      })}
      {promoted && (() => { const p = at(promoted.tile); const shift = Math.max(72 - p.x, Math.min(0, W - 72 - p.x)); return <div key={promoted.key} className="v61-promo" style={{ left: p.x, top: p.y, '--shift': `${shift}px` } as CSSProperties} aria-live="polite">
        {Array.from({ length: 18 }, (_, k) => <i key={k} style={{ '--a': `${k * 20}deg`, '--d': `${40 + (k % 3) * 18}px`, '--c': ['var(--gold6)', 'var(--hot)', 'var(--crimson)', '#fff3c4'][k % 4] } as CSSProperties} />)}
        <b>{promoted.label}</b>
      </div>; })()}
      {callout && (() => { const p = at(callout.tile); return <div key={callout.key} className="jc-callout" data-kind={callout.kind} role="status" style={{ left: Math.max(106, Math.min(W - 106, p.x)), top: p.y }}>{callout.text}</div>; })()}{/* v1 juice R-009 */}
      {tip && tipInfo && <TileTip info={tipInfo} anchor={tip.el} id={tipId} />}
      {token && <div className={`v5-token ${token.hopping ? 'hop' : ''}`} style={{ transform: `translate(${focus.x - 29}px, ${focus.y - 46}px)` }}>
        <CharacterSprite look={token.look} classId={token.classId} pose="idle" />
        <span className="v5-token-count">{token.count}</span>
      </div>}
    </div>
  </div>;
}
