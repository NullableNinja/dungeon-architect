import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT05, tileText, trapText } from '../engine/content05';
import { capacity, layoutOf, tempsAt, type DungeonState } from '../engine/dungeon';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { branchLabel, roomSpots } from '../engine/board';
import type { BossGate, ClassId } from '../engine/types';
import { BoardTileIcon, CharacterSprite, MonsterSprite, TrapIcon, boardBackgroundUrl, bossRoomUrl, dungeonKit, v1ArtUrl } from './art05';
import { activeDivision } from '../engine/divisions'; // art wire: division boards and tile atlases
import { GlyphTag, TileTip, categoryOf, plotTiles, tileInfo, useTileTips } from './boardLegibility'; // v0.8 board legibility
import type { HopeRead } from './juice/hope'; // v1 juice R-009
import type { ShownCallout } from './juice/RaidJuice'; // v1 juice R-009

const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const GATE_INDEX: Record<BossGate, number> = { mini: 0, mid: 1, final: 2 };
/** The last measured viewport of each kind of board (the raid's, Home's, the Remodel editor's): the next mount starts there. */
const lastView: Partial<Record<'raid' | 'home' | 'plan', { w: number; h: number }>> = {};

/**
 * The dungeon's top-down floor plan (design §12–14): corridors, tile nodes and the three boss rooms. Used by the home
 * screen (manage the dungeon) and the raid (party token, reachable tiles, forks). Any tile or boss room can be made
 * tappable for management.
 */
/** v0.8 franchise: the Franchise Builder's edit mode — every slot after START is tappable, with selection and synergy highlights (v0.9: `changed` marks the draft's edited slots). */
export interface FloorPlanEdit { selected: number | null; onSlot: (slot: number) => void; glow?: number[]; links?: [number, number][]; problems?: number[]; changed?: number[]; drop?: FloorPlanDrop }
/**
 * Drag-and-drop Remodel (20261225-claude-remodel-drag-001): while something is carried, each slot's fit (`ok` legal,
 * `warn` legal past the permit allowance, `bad` refused), the lifted slot, and the line its name gains ("swap with the
 * Vault, free"). The plan stays flat; only classes and names change.
 */
export interface FloorPlanDrop { tones: Readonly<Record<number, 'ok' | 'warn' | 'bad'>>; source?: number | null; says?: Readonly<Record<number, string>> }

/** v0.12: BoardStage (ui/board/BoardStage.tsx) takes exactly these props, so the raid HUD can change around either board. */
export type FloorPlanProps = Parameters<typeof FloorPlan>[0];
export function FloorPlan({ company, d, token, reach, forkOptions = [], onChoose, onTile, onBossRoom, monsterHp = {}, gatesDone, follow = true, spotlight, promoted, scrollTail, burnt = [], edit, hope, callout }: {
  company: CompanyState; d: DungeonState;
  /** v0.8 WP-01: campfires this raid has burnt out (drawn as cold ashes). */
  burnt?: number[];
  token?: { at: number; look: string; classId: ClassId; count: number; hopping?: boolean; /** S5: the beat before a room fight */ brace?: boolean; /** S5: board speed (1× or 2×) for the token's motion */ pace?: number };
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
  // v1.0 W5/W8 (docs/47 §7): start from the last size this kind of board had, and let the ResizeObserver report the real
  // one after the browser's own layout. Reading clientWidth in a layout effect forced a synchronous layout of the whole
  // raid screen inside the Defend tap (~120 ms on the 20 h save at 4x CPU). Without a ResizeObserver (jsdom), measure once.
  const kind = follow ? 'raid' : scrollTail !== undefined ? 'home' : 'plan';
  const [view, setView] = useState(() => lastView[kind] ?? { w: 360, h: 420 });
  useLayoutEffect(() => {
    const el = viewport.current; if (!el) return;
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      if (!next.w) return;
      lastView[kind] = next;
      setView(v => (v.w === next.w && v.h === next.h ? v : next));
    };
    if (typeof ResizeObserver === 'undefined') { setView({ w: el.clientWidth, h: el.clientHeight }); return; }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kind]);
  const W = Math.max(edit ? 160 : 280, view.w), H = W * layout.aspect; // v0.12: each shape has its own height (the Remodel editor fits the whole plan, so it may draw narrower)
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
  // v0.12: the ring keeps its three bands; every other shape puts its boss rooms in the space its road leaves (smaller cards).
  const spots = layout.shape === 'ring' ? null : roomSpots(layout);
  const rooms: { gate: BossGate; band: number[] }[] = [{ gate: 'final', band: bands[0]! }, { gate: 'mid', band: bands[1]! }, { gate: 'mini', band: bands[2]! }];
  const roomBox = (gate: BossGate, band: number[]) => (spots
    ? { left: Math.max(4, Math.min(W * 0.62 - 4, spots[gate].x * W - W * 0.19)), width: W * 0.38, top: spots[gate].y * W - W * 0.11, height: W * 0.22 }
    : { left: W * 0.24, width: W * 0.52, top: (band[0]! + band[1]!) / 2 - W * 0.14, height: W * 0.28 });
  return <div className={`v5-board-viewport ${scrollTail !== undefined ? 'v61-scroll' : ''}`} ref={viewport} style={edit ? { height: H } : undefined}>{/* the editor shows the whole plan: the viewport is the plan's own height */}
    {scrollTail !== undefined && <div className="v61-scroll-spacer" aria-hidden="true" style={{ height: H + scrollTail }} />}
    <div className="v5-board v5-plan v8b-legible" style={{ width: W, height: H, transform: `translateY(${camY}px)` } as CSSProperties}>
      {bg ? <img className="v5-plan-bg" src={bg} alt="" aria-hidden="true" draggable={false} /> : <div className="v5-plan-bg v5-plan-fallback" />}
      {rooms.map(({ gate, band }) => {
        const staff = d.bosses[gate];
        const done = gatesDone !== undefined && gatesDone > GATE_INDEX[gate], next = gatesDone === GATE_INDEX[gate];
        const url = bossRoomUrl(kit, gate);
        const Tag = onBossRoom ? 'button' : 'div';
        // v1.0 W5 R-034: the name starts with the visible text (WCAG 2.5.3); "Staff the … room" follows as screen-reader text
        return <Tag key={gate} {...(onBossRoom ? { type: 'button' as const, onClick: () => onBossRoom(gate), 'data-boss-room': gate } : {})}
          className={`v5-plan-room ${done ? 'done' : ''} ${next ? 'next' : ''} ${onBossRoom ? 'tappable' : ''}`} style={roomBox(gate, band)}>
          {url && <img src={url} alt="" aria-hidden="true" draggable={false} />}
          <span><b><GlyphTag kind={gate} />{CONTENT05.board.bosses[gate]}</b>
            <small>{GATE_LABEL[gate]} · {staff.length ? `${staff.length} on duty` : 'unstaffed'}{done ? ' · cleared' : next ? ' · next' : ''}</small>
            <i className="v6-room-crew">{staff.map(uid => { const m = company.monsters.find(x => x.uid === uid); return m ? <MonsterSprite key={uid} look={m.look} type={m.type} className={(monsterHp[uid] ?? 1) <= 0 ? 'down' : ''} /> : null; })}</i>
            {onBossRoom && <span className="a11y-sr">. Staff the {GATE_LABEL[gate]} room</span>}
          </span>
        </Tag>;
      })}
      <svg className="v5-plan-paths" width={W} height={H} aria-hidden="true">
        {layout.links.flatMap((next, i) => next.map(j => { const a = at(i), b = at(j); return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={layout.branches.some(c => c.nodes.includes(j) || c.nodes.includes(i)) ? 'shortcut' : layout.end === i && j === 0 ? 'lift' : ''} />; }))}
        {edit?.links && <SynergyThreads links={edit.links} at={at} />}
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
        // v1.0 W5 R-034 / R-087: the number badges are hidden from the name (they are not words), so the name says what
        // they show: level, desks filled, steps away, and where the party stands.
        const desks = tile.kind === 'minion_room' ? capacity(d, { kind: 'room', tile: i }, company) : 0;
        const filled = tile.kind === 'minion_room' ? alive + tempsAt(d, { kind: 'room', tile: i }, company) : 0;
        const facts = [tile.level > 1 && (tile.kind === 'trap' || tile.kind === 'minion_room') ? `level ${tile.level}` : '', tile.kind === 'minion_room' ? `${filled} of ${desks} desks filled` : '',
          step ? `${step} step${step === 1 ? '' : 's'} away` : '', token?.at === i ? 'the party is here' : ''].filter(Boolean).join(', ');
        const named = facts ? `${label}, ${facts}` : label;
        // The Remodel editor has no tile tips: it owns the long-press (it lifts the tile) and shows its own fit badge.
        const tone = edit?.drop?.tones[i], says = edit?.drop?.says?.[i];
        return <Tag {...(click ? { type: 'button' as const, onClick: click, 'aria-label': editable ? `Edit ${named}${edit!.selected === i ? ' (selected)' : ''}${says ? `. ${says}` : ''}` : fork ? `Send them this way: ${named} (${branchLabel(layout, i, token?.at)})` : `Manage ${named}`, ...(editable ? { 'aria-pressed': edit!.selected === i } : {}) } : { role: 'group', 'aria-label': named })}
          {...(edit ? {} : tipProps(i))} aria-describedby={tip?.tile === i ? tipId : undefined} data-cat={categoryOf(tile.kind)} {...(edit ? { 'data-slot': i } : {})}
          className={`v5-node v5-tile-${tile.kind} v8b-chit ${plot.circle >= 52 ? 'v8b-roomy' : ''} ${step ? 'reach' : ''} ${fork ? 'fork-option' : ''} ${manageable ? 'manageable' : ''} ${token?.at === i ? 'here' : ''} ${spotlight === i ? 'v61-spotlight' : ''} ${promoted?.tile === i ? 'v61-promoted' : ''} ${tile.kind === 'campfire' && burnt.includes(i) ? 'v8-ash' : ''}${step && hope?.best === i ? ' jc-best' : ''}${edit ? ` v8-slot${edit.selected === i ? ' v8-selected' : ''}${edit.glow?.includes(i) ? ' v8-glow' : ''}${edit.problems?.includes(i) ? ' v8-problem' : ''}${edit.changed?.includes(i) ? ' v9-changed' : ''}${tone ? ` dl-${tone}` : ''}${edit.drop?.source === i ? ' dl-source' : ''}` : ''}`}
          key={promoted?.tile === i ? `p${promoted.key}` : i}
          style={{ left: p.x - plot.box / 2, top: p.y - plot.box / 2, width: plot.box, height: plot.box, '--chit': `${plot.circle}px`, '--chit-inset': `${(plot.box - plot.circle) / 2}px` } as CSSProperties}>
          {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} level={tile.level} triggered={token?.at === i} /> : <BoardTileIcon id={tile.kind} kit={kit} />}
          <GlyphTag kind={tile.kind} />
          <i className="a11y-ring" aria-hidden="true" />{/* v1.0 W5 R-056: the side's ring pattern */}
          {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && <span className="v5-tile-level" aria-hidden="true" data-badge={tile.level} />}
          {/* v0.8 WP-10: the badge reads filled/capacity (monsters still standing plus temps, out of the room's desks). */}
          {tile.kind === 'minion_room' && <span className={`v5-tile-staff ${!filled ? 'empty' : filled >= desks ? 'full' : ''}`} aria-hidden="true" data-badge={`${filled}/${desks}`} />}
          {step && <span className="v5-tile-step" data-hope={hope?.tiles.get(i)?.hope} aria-hidden="true" data-badge={step} />}
        </Tag>;
      })}
      {promoted && (() => { const p = at(promoted.tile); const shift = Math.max(72 - p.x, Math.min(0, W - 72 - p.x)); return <div key={promoted.key} className="v61-promo" style={{ left: p.x, top: p.y, '--shift': `${shift}px` } as CSSProperties} aria-live="polite">
        {Array.from({ length: 18 }, (_, k) => <i key={k} style={{ '--a': `${k * 20}deg`, '--d': `${40 + (k % 3) * 18}px`, '--c': ['var(--gold6)', 'var(--hot)', 'var(--crimson)', '#fff3c4'][k % 4] } as CSSProperties} />)}
        <b>{promoted.label}</b>
      </div>; })()}
      {callout && (() => { const p = at(callout.tile); return <div key={callout.key} className="jc-callout" data-kind={callout.kind} style={{ left: Math.max(106, Math.min(W - 106, p.x)), top: p.y }}>{callout.text}</div>; })()}{/* v1 juice R-009 */}
      {tip && tipInfo && <TileTip info={tipInfo} anchor={tip.el} id={tipId} />}
      {token && <div className={`v5-token ${token.hopping ? 'hop' : ''}`} style={{ transform: `translate(${focus.x - 29}px, ${focus.y - 46}px)` }}>
        <CharacterSprite look={token.look} classId={token.classId} pose="idle" />
        <span className="v5-token-count">{token.count}</span>
      </div>}
    </div>
  </div>;
}

/**
 * Doc 48 B3: a synergy in the Remodel plan is red detective-board string between the two tiles, a mustard map pin at each
 * end (where the thread leaves the tile). The thread is the 256 x 32 strip, drawn 16 high and tiled along the link (an SVG pattern in the link's own turned frame, so it follows
 * the angle). Without the art, a plain red line.
 */
function SynergyThreads({ links, at }: { links: [number, number][]; at: (i: number) => { x: number; y: number } }) {
  const thread = v1ArtUrl('synergy_thread'), pin = v1ArtUrl('synergy_pin');
  return <g data-synergy-threads>
    {thread && <defs><pattern id="v1-synergy-thread" patternUnits="userSpaceOnUse" width={128} height={16} y={-8}><image href={thread} width={128} height={16} preserveAspectRatio="none" /></pattern></defs>}
    {links.map(([a0, b0], k) => {
      const a = at(a0), b = at(b0), len = Math.hypot(b.x - a.x, b.y - a.y), turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return thread ? <rect key={k} x={0} y={-8} width={len} height={16} fill="url(#v1-synergy-thread)" transform={`translate(${a.x} ${a.y}) rotate(${turn})`} />
        : <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#c8321e" strokeWidth={5} strokeLinecap="round" />;
    })}
    {pin && links.flatMap(([a0, b0], k) => {
      // a pin where the thread leaves each tile's chit (about 30 px from its centre), so the chit never hides it
      const a = at(a0), b = at(b0), len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), ux = (b.x - a.x) / len, uy = (b.y - a.y) / len, r = Math.min(30, len / 2);
      return [[a.x + ux * r, a.y + uy * r], [b.x - ux * r, b.y - uy * r]].map(([x, y], e) => <image key={`pin-${k}-${e}`} href={pin} x={x! - 12} y={y! - 12} width={24} height={24} />);
    })}
  </g>;
}
