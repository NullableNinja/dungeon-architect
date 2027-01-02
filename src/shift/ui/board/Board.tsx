/**
 * M1 board scene (docs/99; design: GAMEPLAY_AND_ECONOMY §Dungeon Defense). `<Board state onChoose onDone />` draws the
 * shift's board as stitched tiles over an illustrated backdrop, the crew standing together on its tile (commander in
 * front), and plays each roll: a paper die tumbles over the crew, then they hop tile by tile with the steps counted.
 * At a fork (DA-067) the camera frames the crew and both exact landings, tagged A and B, with "N steps left"; a tap on
 * a tag or its tile chooses. The gate shows the next invasion, and near it what the board becomes after it.
 * The shell (K1) owns the engine calls: it calls `choose(i)` from onChoose(i), and `resolve` after onDone('move') (or on its
 * own timer: both callbacks are optional, so `<Board state />` is a drop-in for the placeholder BoardView).
 * Presentation only: everything comes from the ShiftState; nothing here changes it.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { MonsterId, ClassId } from '../../../v04/engine/types';
import { MonsterSprite, BoardTileIcon } from '../../../v04/ui/art05';
import { boardKitArt } from '../../../v04/ui/board/kitArt';
import { rollTiming } from '../../../v04/ui/dice/RaidDie';
import { hopMs, tokenFrame, LandingDust } from '../../../v04/ui/board/tokenMotion';
import { reducedMotion } from '../../../v04/ui/system/feel';
import type { ShiftState, CrewMember } from '../../engine/types';
import { board as boardOf, nextInvasion, nextLapChanges, stepsToGate, tileAt } from '../../engine/shift';
import { TILE, TILE_ART, TILE_NAME, fitCamera, planeTransform, tileEffect, toScreen, worldOf, type Pt } from './layout';
import { Skirmish, playOf, type SkirmishPlay } from './Skirmish';
import type { StageBattle } from '../stage/types';
import './board.css';

export type BoardDone = 'move' | 'skirmish';
export interface BoardProps {
  state: ShiftState;
  /** A fork's branch was chosen (0 = A, 1 = B): the shell calls `choose(state, i)`. */
  onChoose?: (i: number) => void;
  /** 'move': the roll's die and hops have played, resolve the landing. 'skirmish': the raid's on-board fight has played. */
  onDone?: (what: BoardDone) => void;
  /** Board speed (1 or 2): the die and the hops. */
  speed?: number;
  /** A raid's fight to play on the board: the shell's StageBattle (`shiftCombat.fight(...).stage`), or an already mapped
   *  play; null/absent: none. The board reports onDone('skirmish') when it has played. */
  skirmish?: StageBattle | SkirmishPlay | null;
  /** The board kit (production art), default the crypt (the fungal hollows). */
  kit?: string;
}

/** What the scene is doing with the last roll. */
type Anim = { k: 'idle' } | { k: 'die'; value: number; then: string[]; done: BoardDone | null } | { k: 'hop'; path: string[]; step: number; done: BoardDone | null };

export function Board({ state, onChoose = () => {}, onDone = () => {}, speed = 1, skirmish = null, kit = 'crypt' }: BoardProps) {
  const b = boardOf(state);
  const world = useMemo(() => worldOf(b), [b]);
  const art = useMemo(() => boardKitArt(kit), [kit]);
  const view = useViewSize();
  const [shown, setShown] = useState(() => (state.phase.t === 'landed' ? prevOf(state) : state.at));
  const [anim, setAnim] = useState<Anim>({ k: 'idle' });
  const seen = useRef({ seq: state.seq, rolls: state.rolls, phase: state.phase.t });
  const done = useRef(onDone); done.current = onDone;
  const reduced = useRef(reducedMotion()).current;
  // The lap-change beat (after an invasion win): the tiles the lap changes flip, and one line says what changed. The shell
  // unmounts the board during the invasion, so the beat is found from the state itself (the engine's "Invasion repelled"
  // line on a ready state), and plays once per shift step.
  const [beat, setBeat] = useState<{ lap: number; ids: string[]; notes: string[] } | null>(null);
  useEffect(() => {
    const last = state.log[state.log.length - 1] ?? '';
    const key = `${state.shiftId}:${state.seq}`;
    if (state.phase.t !== 'ready' || state.lap < 1 || !last.startsWith('Invasion repelled') || BEATS_PLAYED.has(key)) return;
    BEATS_PLAYED.add(key);
    const ch = b.lapChanges[state.lap - 1] ?? [];
    if (!ch.length) return;
    setBeat({ lap: state.lap, ids: ch.map(c => c.id), notes: ch.map(c => c.note) });
    const t = window.setTimeout(() => setBeat(null), reduced ? 1600 : LAP_BEAT_MS);
    return () => window.clearTimeout(t);
  }, [state.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new state: start what it asks the board to play (a roll's die and hops, or the chosen branch's hops).
  useEffect(() => {
    const last = seen.current; seen.current = { seq: state.seq, rolls: state.rolls, phase: state.phase.t };
    if (state.seq === last.seq) return;
    const p = state.phase;
    const rolled = state.rolls > last.rolls;
    if (p.t === 'landed' || p.t === 'fork') {
      const path = p.t === 'landed' ? p.path : p.pathA[0] ?? [];
      const then: BoardDone | null = p.t === 'landed' ? 'move' : null;
      if (reduced) { setShown(state.at); setAnim({ k: 'idle' }); if (then) window.setTimeout(() => done.current(then), 0); return; }
      setAnim(rolled ? { k: 'die', value: p.roll, then: path, done: then } : { k: 'hop', path, step: 0, done: then });
      return;
    }
    setAnim({ k: 'idle' }); setShown(state.at);
  }, [state.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mounted mid-move (the shell remounts the board while a landing waits): play the hops from where the crew stood and
  // report the move, so the landing never waits on the shell's safety net (Q3, M1 live QA).
  useEffect(() => {
    const p = state.phase;
    if (p.t !== 'landed') return;
    if (reduced) { setShown(state.at); const t = window.setTimeout(() => done.current('move'), 0); return () => window.clearTimeout(t); }
    setAnim({ k: 'hop', path: p.path, step: 0, done: 'move' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The die: tumbles for its landing time, holds the face, then the hops start.
  useEffect(() => {
    if (anim.k !== 'die') return;
    const t = window.setTimeout(() => setAnim({ k: 'hop', path: anim.then, step: 0, done: anim.done }), rollTiming(speed).hopAt);
    return () => window.clearTimeout(t);
  }, [anim, speed]);

  // The hops: one arc per tile (S5's curves), the crew landing on each in turn; then the move is done.
  const crewEl = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (anim.k !== 'hop') return;
    if (anim.step >= anim.path.length) { setAnim({ k: 'idle' }); if (anim.done) done.current(anim.done); return; }
    const from = world.at(anim.step === 0 ? shown : anim.path[anim.step - 1]!), to = world.at(anim.path[anim.step]!);
    // Each hop ends by the clock as well as by the frames: rAF pauses in a hidden tab, and a walk must still report
    // (Q3, M1 live QA: a landing hung 8.6 s until the shell's 8 s safety net).
    const ms = hopMs('hop', speed), t0 = performance.now(); let raf = 0, over = false;
    const land = () => { if (over) return; over = true; cancelAnimationFrame(raf); window.clearTimeout(byClock); setShown(anim.path[anim.step]!); setAnim({ ...anim, step: anim.step + 1 }); };
    const byClock = window.setTimeout(land, ms + 80);
    const frame = (now: number) => {
      const k = Math.min(1, (now - t0) / ms), f = tokenFrame('hop', k);
      const x = from.x + (to.x - from.x) * f.along, y = from.y + (to.y - from.y) * f.along - f.lift;
      if (crewEl.current) crewEl.current.style.transform = `translate(${x}px, ${y}px) scale(${f.sx}, ${f.sy})`;
      if (k < 1) raf = requestAnimationFrame(frame);
      else land();
    };
    raf = requestAnimationFrame(frame);
    return () => { over = true; cancelAnimationFrame(raf); window.clearTimeout(byClock); };
  }, [anim]); // eslint-disable-line react-hooks/exhaustive-deps

  const moving = anim.k !== 'idle';
  useEffect(() => { if (moving && beat) setBeat(null); }, [moving]); // eslint-disable-line react-hooks/exhaustive-deps -- the lap beat ends when the crew sets off
  const fork = !moving && state.phase.t === 'fork' ? state.phase : null;
  const here = world.at(shown);
  // The camera: at a fork the crew and both landings (room for the banner at the top); otherwise it follows the crew.
  const crewBox = [{ x: here.x - 96, y: here.y - 110 }, { x: here.x + 96, y: here.y }]; // the party stands wider and taller than its tile
  const tagRoom = (p: Pt) => [{ x: p.x - 110, y: p.y - TILE / 2 - 70 }, { x: p.x + 110, y: p.y + TILE / 2 }]; // a tag stands above its landing
  // A raid on the board: the camera frames the whole skirmish, the raiders beside the crew included (Q3, 360: near the
  // right column the last raider was cut off by the board's edge).
  const raid = !moving && skirmish && state.phase.t === 'battle' && state.phase.kind === 'raid' ? state.phase : null;
  const raidBox = raid ? skirmishBox(here, (raid as { enemies?: unknown[] }).enemies?.length ?? 1) : null;
  // The lap-change line shows only while the crew stands still outside a fight (Q3, 360: on a top-row raid it covered
  // the party); the camera keeps its measured height free, so it never sits over the crew.
  const showBeat = beat && !fork && !moving && state.phase.t !== 'battle' ? beat : null;
  const beatH = showBeat ? lapNoteHeight(`Lap ${showBeat.lap + 1}: ${showBeat.notes.join(' · ')}`, view.w) : 0;
  const cam = fork ? fitCamera(world, view, [...crewBox, ...fork.landings.flatMap(id => tagRoom(world.at(id)))], 12, { top: 64, bottom: 0 })
    : showBeat ? fitCamera(world, view, [...crewBox, ...showBeat.ids.map(world.at)], 24, { top: beatH + 12, bottom: 0 })
    : raidBox ? fitCamera(world, view, [...crewBox, ...raidBox], 10, { top: 0, bottom: 0 })
    : fitCamera(world, view, [...crewBox, ...tilesAhead(b, shown, 3).map(world.at)], 12, { top: 0, bottom: 0 }); // K1's walk: the crew and the path ahead (never clipped at the edge), moving or still
  const hopStep = anim.k === 'hop' ? anim.step : -1;
  const counted = anim.k === 'hop' ? anim.path : anim.k === 'die' ? anim.then : [];
  const battle = state.phase.t === 'battle' && state.phase.kind === 'raid' ? state.phase : null;

  // Near the gate (within a roll), what the board becomes after the invasion.
  const toGate = stepsToGate(state);
  const changes = toGate <= 6 ? nextLapChanges(state) : [];
  const inv = nextInvasion(state);

  return <div className="sb-view" ref={view.ref} role="group" aria-label="The board" data-moving={moving || undefined}
    style={{ ['--sb-hi' as string]: art?.sky.hi ?? '#46305a', ['--sb-lo' as string]: art?.sky.lo ?? '#170f1f', ...(art?.floor ? { ['--sb-floor' as string]: `url("${art.floor}")` } : {}) } as CSSProperties}>
    <div className="sb-plane" data-board-plane style={{ width: world.w, height: world.h, transform: planeTransform(cam, view), ...(art?.floor ? { backgroundImage: `url("${art.floor}")` } : {}) }}>
      <svg className="sb-stitch" width={world.w} height={world.h} aria-hidden="true">
        {b.nodes.flatMap(n => n.next.map(nx => { const a = world.at(n.id), c = world.at(nx); return <line key={`${n.id}-${nx}`} x1={a.x} y1={a.y} x2={c.x} y2={c.y} />; }))}
        {fork && fork.pathA.slice(1).map((p, i) => <polyline key={i} className={`sb-route is-${'ab'[i]}`} points={[fork.at, ...p].map(id => { const q = world.at(id); return `${q.x},${q.y}`; }).join(' ')} />)}
      </svg>
      {b.nodes.map(n => {
        const t = tileAt(state, n.id), p = world.at(n.id), src = art?.stop(TILE_ART[t]) ?? (t === 'path' ? art?.slab.plain : undefined);
        const landing = fork ? fork.landings.indexOf(n.id) : -1;
        const change = changes.find(c => c.id === n.id);
        const step = counted.indexOf(n.id);
        const Tag = landing >= 0 ? 'button' : 'div';
        return <Tag key={n.id} className={`sb-tile is-${t}${landing >= 0 ? ` is-landing is-${'ab'[landing]}` : ''}${change ? ' is-changing' : ''}${beat?.ids.includes(n.id) ? ' is-flipped' : ''}${!moving && n.id === shown ? ' is-here' : ''}`} data-node={n.id} data-tile={t}
          style={{ left: p.x - TILE / 2, top: p.y - TILE / 2, width: TILE, height: TILE, ...(src ? { backgroundImage: `url("${src}")` } : {}) }}
          {...(landing >= 0 ? { type: 'button' as const, tabIndex: -1, 'aria-hidden': true, onClick: () => onChoose(landing) } : { 'aria-hidden': true })}>
          {!src && <BoardTileIcon id={TILE_ART[t] as never} kit={kit} className="sb-tile-art" />}
          {step >= 0 && <b className={`sb-coin${step < hopStep ? ' is-passed' : ''}`} style={art?.coin ? { backgroundImage: `url("${art.coin}")` } : undefined}>{step + 1}</b>}
          {change && <span className="sb-change">→ {TILE_NAME[change.set]}</span>}
        </Tag>;
      })}
      {/* The gate: the next invasion (and, within a roll of it, what changes after it). */}

      {/* You are here: a ring on the crew's tile, peeking out around the party (while they stand still). */}
      {!moving && <span className="sb-here" data-here={shown} aria-hidden="true" style={{ left: here.x, top: here.y }} />}
      {/* The crew on their tile: commander in front, companions and temps behind. */}
      <div ref={crewEl} className="sb-crew" data-crew style={anim.k === 'hop' ? undefined : { transform: `translate(${here.x}px, ${here.y}px)` }}>
        <Party crew={state.crew} />
        {anim.k === 'idle' && !reduced && <LandingDust key={shown} size={56} />}
        {anim.k === 'die' && <PaperDie key={state.rolls} value={anim.value} speed={speed} />}
      </div>
      {battle && skirmish && <Skirmish key={battle.seed} at={world.at(battle.at)} play={'units' in skirmish ? playOf(skirmish) : skirmish} speed={speed} crewAt={hpRow(state.crew)} onDone={() => done.current('skirmish')} />}
    </div>
    {/* The gate's plate, on the view under the gate while the gate is on screen (never scaled; kept inside the view). */}
    {(() => { const g = toScreen(cam, view, world.at(b.gate)), half = (TILE / 2) * cam.zoom;
      if (!(state.lap < b.laps && g.x > -half && g.x < view.w + half && g.y > -half && g.y < view.h + half)) return null; // no invasion left: no plate (K1: "Invasion 6 of 5")
      const at = gatePlateSpot(g, half, changes.length ? 140 : 66, toScreen(cam, view, here), cam.zoom, view);
      return at ? <GatePlate at={at} name={inv?.id ?? ''} heroes={inv?.enemies.length ?? 0} toGate={toGate} lap={state.lap} laps={b.laps} notes={changes.map(c => c.note)} /> : null; })()}
    {/* The fork's tags sit on the view at their landings' screen points (never scaled: 48 px targets at any zoom). */}
      {fork && fork.landings.map((id, i) => {
        const p = toScreen(cam, view, world.at(id)), t = tileAt(state, id);
        return <button key={id} type="button" className={`sb-tag is-${'ab'[i]}`} data-choice={i} style={{ left: clampX(p.x, view.w, TAG_HALF), top: Math.max(60, p.y - (TILE / 2) * cam.zoom - 6) }} onClick={() => onChoose(i)}>
          {/* K1 (a11y pass): the name is the visible text, spaced ("A Sanctuary +38% HP"), so speech and sight match. */}
          <b>{'AB'[i]}</b> <span>{TILE_NAME[t]}</span> <small>{tileEffect(t, state.lap)}</small>
        </button>;
      })}
    {/* The one active decision: at a fork, the steps left. */}
    {showBeat && <p className="sb-decision sb-lapnote" data-lap-beat>{/* read by the shell's one status line (K1 a11y pass) */}<b>Lap {showBeat.lap + 1}:</b> {showBeat.notes.join(' · ')}</p>}
    {fork && <p className="sb-decision" data-fork-banner>{/* read by the shell's one status line (K1 a11y pass), not live here */}<b>{fork.stepsLeft} step{fork.stepsLeft === 1 ? '' : 's'} left</b> · Pick a landing</p>}
  </div>;
}

/** The lap-change beat's length (ms), and the steps it has already played (a remount never replays one). */
const LAP_BEAT_MS = 2800;
const BEATS_PLAYED = new Set<string>();

/**
 * Where the gate's plate goes on the view (its top centre), or null when it fits nowhere: under the gate; else beside it
 * on the roomier side; else above it (and above the party when it stands by the gate). Never over the crew (Q3, 360 px: the party sat behind the plate at the bottom
 * edge) and never over the top band where the decision banner sits.
 */
export function gatePlateSpot(g: Pt, half: number, tall: number, crew: Pt, zoom: number, view: { w: number; h: number }): Pt | null {
  const crewBox = { l: crew.x - 96 * zoom, r: crew.x + 96 * zoom, t: crew.y - 120 * zoom, b: crew.y + 14 * zoom };
  const clear = (p: Pt) => p.y >= 56 && p.y + tall <= view.h - 4 && (p.x + GATE_HALF < crewBox.l || p.x - GATE_HALF > crewBox.r || p.y + tall < crewBox.t || p.y > crewBox.b);
  const roomy = g.x < view.w / 2 ? 1 : -1;
  const spots: Pt[] = [
    { x: clampX(g.x, view.w, GATE_HALF), y: g.y + half + 6 },
    { x: clampX(g.x + roomy * (half + 8 + GATE_HALF), view.w, GATE_HALF), y: Math.max(56, Math.min(view.h - tall - 6, g.y - tall / 2)) },
    { x: clampX(g.x - roomy * (half + 8 + GATE_HALF), view.w, GATE_HALF), y: Math.max(56, Math.min(view.h - tall - 6, g.y - tall / 2)) },
    { x: clampX(g.x, view.w, GATE_HALF), y: g.y - half - 6 - tall },
    { x: clampX(g.x, view.w, GATE_HALF), y: Math.min(g.y - half - 6, crewBox.t - 6) - tall }, // above the party too (it stands by the gate)
  ];
  return spots.find(clear) ?? null;
}

/** Half a tag's and the gate plate's widest width, px: their centres stay this far inside the view's sides. */
const TAG_HALF = 108, GATE_HALF = 118;
const clampX = (x: number, w: number, half: number) => Math.max(half, Math.min(w - half, x));

/** Where the crew stood before a landed move (the path's start), for a mount mid-move. */
function prevOf(s: ShiftState): string {
  if (s.phase.t !== 'landed') return s.at;
  const b = boardOf(s), first = s.phase.path[0];
  return b.nodes.find(n => n.next.includes(first ?? ''))?.id ?? s.at;
}

/** The crew standing together: [0] the commander in front, the companions behind it, temps at the back. */
function Party({ crew }: { crew: CrewMember[] }) {
  const standing = crew.map((c, i) => ({ c, i })).filter(x => !x.c.down);
  const back = standing.filter(x => x.i > 0);
  return <div className="sb-party" aria-hidden="true">
    {back.map((x, j) => <span key={x.c.id} className={`sb-puppet is-back${x.c.temp ? ' is-temp' : ''}`} style={{ ['--sb-slot' as string]: slot(j, back.length) } as CSSProperties}>
      <MonsterSprite type={x.c.kind as MonsterId} />
    </span>)}
    {standing[0]?.i === 0 && <span className="sb-puppet is-lead"><MonsterSprite type={crew[0]!.kind as MonsterId} /></span>}
  </div>;
}
/**
 * Where each crew member's feet are, relative to the crew's tile point (px), by crew order; null for one who is down
 * (not standing). The raid skirmish puts each HP bar there, so the bars sit under their own puppets (Q3: they stacked
 * under the commander). Matches Party's layout: the commander 124 px wide at top 14, the back row 86 px (temps 72) at
 * −8, spread by slot × 44 px; puppets stand on 86% of their height.
 */
export function partyFeet(crew: CrewMember[]): ({ x: number; y: number } | null)[] {
  const back = crew.map((c, i) => ({ c, i })).filter(x => !x.c.down && x.i > 0);
  return crew.map((c, i) => {
    if (c.down) return null;
    if (i === 0) return { x: 0, y: Math.round(14 + 124 * 0.14) + 4 };
    const j = back.findIndex(x => x.i === i), w = c.temp ? 72 : 86;
    return { x: Math.round(slot(j, back.length) * 44), y: Math.round(-8 + w * 0.14) + 2 };
  });
}
/**
 * The raid skirmish's crew HP bars: one bar per standing crew member, in a row under the crew's tile, spaced so no two
 * touch (Q3, 360: bars under the puppets ran into each other and the raiders' bars lay across them; the raiders' bars
 * sit under their own feet, higher, on the tile's right). Null for one who is down.
 */
export const HP_BAR = 34, HP_GAP = 6;
export function hpRow(crew: CrewMember[]): ({ x: number; y: number } | null)[] {
  const up = crew.map((c, i) => ({ c, i })).filter(x => !x.c.down), n = up.length;
  return crew.map((c, i) => { const k = up.findIndex(x => x.i === i); return k < 0 ? null : { x: Math.round((k - (n - 1) / 2) * (HP_BAR + HP_GAP)), y: Math.round(TILE / 2 + 10) }; });
}
/** The tiles within `n` steps ahead of `from`, every branch (the stretch a roll can reach next; the idle camera frames it). */
export function tilesAhead(b: { nodes: { id: string; next: string[] }[] }, from: string, n: number): string[] {
  const by = new Map(b.nodes.map(x => [x.id, x])), out: string[] = [];
  let ring = [from];
  for (let k = 0; k < n; k++) {
    ring = ring.flatMap(id => by.get(id)?.next ?? []).filter(id => id !== from && !out.includes(id));
    out.push(...ring);
  }
  return out;
}
/** The world box a raid skirmish takes beside the crew's tile: the raiders stand from TILE × 0.85 on, 66 px apart,
 *  84 px wide (Skirmish's layout), as tall as a puppet, their bars under their feet. */
export function skirmishBox(at: Pt, raiders: number): Pt[] {
  const right = at.x + TILE * 0.85 - 18 + 66 * Math.max(0, raiders - 1) + 84 + 6;
  return [{ x: at.x + TILE * 0.5, y: at.y - 120 }, { x: right, y: at.y + 22 }];
}
/** How tall the lap-change line is on a view this wide (px): its text wrapped at about 7 px a character, 13 px type. */
export function lapNoteHeight(text: string, w: number): number {
  const perLine = Math.max(10, Math.floor((w - 16 - 24) / 7));
  return 12 + Math.ceil(text.length / perLine) * 17;
}

/** A back-row slot's offset (−1…1) spread behind the commander. */
const slot = (j: number, n: number) => (n <= 1 ? 0.6 : -1 + (2 * j) / (n - 1));

/** The paper die: tumbles through faces for its landing time, then rests on the roll. */
export function PaperDie({ value, speed }: { value: number; speed: number }) {
  const [face, setFace] = useState(1 + (value % 6));
  useEffect(() => {
    const t = rollTiming(speed);
    const flick = window.setInterval(() => setFace(f => 1 + (f % 6)), 70);
    const land = window.setTimeout(() => { window.clearInterval(flick); setFace(value); }, t.landAt);
    return () => { window.clearInterval(flick); window.clearTimeout(land); };
  }, [value, speed]);
  return <span className={`sb-die${face === value ? ' is-landed' : ''}`} data-die={face} aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[face]!.includes(i) ? 'on' : ''} />)}
  </span>;
}
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

/** The gate's plate: the next invasion, the steps to it, and near it what the board becomes after it. */
function GatePlate({ at, name, heroes, toGate, lap, laps, notes }: { at: Pt; name: string; heroes: number; toGate: number; lap: number; laps: number; notes: string[] }) {
  return <div className="sb-gate" data-gate-plate style={{ left: at.x, top: at.y }}>
    <small>Invasion {lap + 1} of {laps}</small>
    <b>{INVASION_NAME[name] ?? name} · {heroes} heroes</b>
    <span>{toGate} to the gate</span>
    {notes.length > 0 && <ul className="sb-notes" data-lap-changes>{notes.map(n => <li key={n}>{n}</li>)}</ul>}
  </div>;
}
const INVASION_NAME: Record<string, string> = { novices: 'Novices', organized: 'An organised party', veterans: 'Veterans', elites: 'Elites', legends: 'Legends' };

/** The view's size (the camera's frame), kept current. */
export function useViewSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 390, h: 600 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => { if (el.clientWidth && el.clientHeight) setSize(s => (s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight })); };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ...size, ref };
}

export type { ClassId };
