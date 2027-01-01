/**
 * M2 Expedition road scene (docs/103 §M2; built like the Defense board, ../board/Board.tsx). `<Road state onChoose
 * onDone speed />` draws the trip's winding road across its three regions (each on its production board kit), the
 * traveler on their stop, the day marker, and the boss posts at days 10, 20 and 30. Each roll plays as the Defense
 * board's does: a paper die over the traveler, then hops stop by stop with the steps counted. At a fork (DA-067) the
 * camera frames the traveler and both exact landings, tagged A and B, with "N steps left"; a tap on a tag or its stop
 * chooses. A routine fight plays on the road (the Defense board's skirmish, foes as monsters); elites and bosses are
 * S5's stage, so the shell unmounts or covers the road for them.
 * The shell owns the engine calls: `choose(i)` from onChoose(i), `resolve` after onDone('move'), `fight`'s result after
 * onDone('skirmish'). Presentation only: everything comes from the scene (./types), which ./trip builds from the trip;
 * the public component is `<Road state={TripState} />` in ./TripRoad.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { ClassId } from '../../../v04/engine/types';
import { pickAppearance } from '../../../v04/engine/appearances';
import { BoardTileIcon, CharacterSprite } from '../../../v04/ui/art05';
import { boardKitArt, type BoardKitArt } from '../../../v04/ui/board/kitArt';
import { rollTiming } from '../../../v04/ui/dice/RaidDie';
import { hopMs, tokenFrame, LandingDust } from '../../../v04/ui/board/tokenMotion';
import { reducedMotion } from '../../../v04/ui/system/feel';
import { TILE, fitCamera, followCamera, planeTransform, toScreen, type Pt } from '../board/layout';
import { PaperDie, useViewSize } from '../board/Board';
import { Skirmish, playOf, type SkirmishPlay } from '../board/Skirmish';
import type { StageBattle } from '../stage/types';
import { BOSS_GATE, POST, STOP_ART, STOP_EFFECT, STOP_NAME, regionLabel, roadWorld } from './layout';
import type { RoadScene, RoadStop } from './types';
import '../board/board.css';
import './road.css';

export type RoadDone = 'move' | 'skirmish';
export interface RoadSceneProps {
  state: RoadScene;
  /** A fork's branch was chosen (0 = A, 1 = B). */
  onChoose?: (i: number) => void;
  /** 'move': the roll's die and hops have played, resolve the landing. 'skirmish': the road fight has played. */
  onDone?: (what: RoadDone) => void;
  /** Board speed (1 or 2). */
  speed?: number;
  /** A routine fight to play on the road: the trip fight's stage (`expeditionCombat.fight(...).stage`) or a mapped play. */
  skirmish?: StageBattle | SkirmishPlay | null;
}

type Anim = { k: 'idle' } | { k: 'die'; value: number; then: string[]; done: RoadDone | null } | { k: 'hop'; path: string[]; step: number; done: RoadDone | null };

/** The day marker's height on the view (px): the fork banner and the camera keep clear of it. */
const HUD = 52;

export function RoadScene({ state, onChoose = () => {}, onDone = () => {}, speed = 1, skirmish = null }: RoadSceneProps) {
  const road = state.road;
  const world = useMemo(() => roadWorld(road), [road]);
  const kits = useMemo(() => road.regions.map(r => boardKitArt(r.kit)), [road]);
  const stopById = useMemo(() => new Map(road.stops.map(s => [s.id, s])), [road]);
  const view = useViewSize();
  const [shown, setShown] = useState(() => (state.phase.t === 'travel' ? prevOf(state) : state.at));
  const [anim, setAnim] = useState<Anim>({ k: 'idle' });
  const seen = useRef({ seq: state.seq, rolls: state.rolls, road: road.id });
  const done = useRef(onDone); done.current = onDone;
  const reduced = useRef(reducedMotion()).current;

  // A new state: play the roll's die and hops, or the chosen branch's hops.
  useEffect(() => {
    const last = seen.current; seen.current = { seq: state.seq, rolls: state.rolls, road: road.id };
    if (state.seq === last.seq) return;
    const p = state.phase;
    // A new day's road: the traveler sets out from its start (the walk begins there, not where yesterday ended).
    if (road.id !== last.road) setShown(road.start);
    if (p.t === 'travel' || p.t === 'fork') {
      const path = p.t === 'travel' ? p.path : p.pathA[0] ?? [];
      const then: RoadDone | null = p.t === 'travel' ? 'move' : null;
      if (reduced) { setShown(state.at); setAnim({ k: 'idle' }); if (then) window.setTimeout(() => done.current(then), 0); return; }
      setAnim(state.rolls > last.rolls ? { k: 'die', value: p.roll, then: path, done: then } : { k: 'hop', path, step: 0, done: then });
      return;
    }
    setAnim({ k: 'idle' }); setShown(state.at);
  }, [state.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mounted mid-walk (the shell remounts the road while a walk waits): play it and report, as the Defense board does.
  useEffect(() => {
    const p = state.phase;
    if (p.t !== 'travel') return;
    if (reduced) { setShown(state.at); const t = window.setTimeout(() => done.current('move'), 0); return () => window.clearTimeout(t); }
    setAnim({ k: 'hop', path: p.path, step: 0, done: 'move' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (anim.k !== 'die') return;
    const t = window.setTimeout(() => setAnim({ k: 'hop', path: anim.then, step: 0, done: anim.done }), rollTiming(speed).hopAt);
    return () => window.clearTimeout(t);
  }, [anim, speed]);

  const walker = useRef<HTMLDivElement>(null);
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
      if (walker.current) walker.current.style.transform = `translate(${x}px, ${y}px) scale(${f.sx}, ${f.sy})`;
      if (k < 1) raf = requestAnimationFrame(frame);
      else land();
    };
    raf = requestAnimationFrame(frame);
    return () => { over = true; cancelAnimationFrame(raf); window.clearTimeout(byClock); };
  }, [anim]); // eslint-disable-line react-hooks/exhaustive-deps

  const moving = anim.k !== 'idle';
  const fork = !moving && state.phase.t === 'fork' ? state.phase : null;
  const here = world.at(shown);
  const region = stopById.get(shown)?.region ?? road.stops[0]?.region ?? 0; // a new day's road: its own region (never a blip to 0)
  const walkerBox = [{ x: here.x - 70, y: here.y - 120 }, { x: here.x + 70, y: here.y }];
  const tagRoom = (p: Pt) => [{ x: p.x - 110, y: p.y - TILE / 2 - 70 }, { x: p.x + 110, y: p.y + TILE / 2 }];
  // A short view (the shell's slot can be 260 px): the fork's line joins the day marker, so the tags sit right under it.
  const compact = view.h < COMPACT_H, floor = compact ? TAG_FLOOR_COMPACT : TAG_FLOOR;
  const forkWalker = compact ? [{ x: here.x - 40, y: here.y - 40 }, { x: here.x + 40, y: here.y + 8 }] : walkerBox; // short view: the feet (the head overlaps the lanes)
  // While hopping the camera leads to the tile being hopped to, so the traveler never outruns it into the day marker.
  const aim = anim.k === 'hop' && anim.path.length ? world.at(anim.path[Math.min(anim.step, anim.path.length - 1)]!) : here;
  const cam = fork ? fitCamera(world, view, [...forkWalker, ...fork.landings.flatMap(id => tagRoom(world.at(id)))], 12, { top: floor - TAG_H, bottom: 0 }, compact ? FORK_MIN_ZOOM_COMPACT : FORK_MIN_ZOOM)
    : clearOfHud(followCamera(world, view, { x: aim.x, y: aim.y - 40 }), aim, view);
  const hopStep = anim.k === 'hop' ? anim.step : -1;
  const counted = anim.k === 'hop' ? anim.path : anim.k === 'die' ? anim.then : [];
  const battle = state.phase.t === 'battle' && state.phase.kind === 'battle' ? state.phase : null;
  const look = state.traveler.look ?? pickAppearance(state.traveler.classId as ClassId, state.traveler.id);
  const sky = kits[region]?.sky;
  // The region-change beat: crossing into a new region (after its boss post) names it once, and its band lights up.
  const [entered, setEntered] = useState<number | null>(null);
  const lastRegion = useRef(region);
  useEffect(() => {
    const was = lastRegion.current; lastRegion.current = region;
    if (region <= was) return;
    setEntered(region);
    const t = window.setTimeout(() => setEntered(null), reduced ? 1600 : REGION_BEAT_MS);
    return () => window.clearTimeout(t);
  }, [region]); // eslint-disable-line react-hooks/exhaustive-deps
  // Today: the stop the traveler stands on for the day, flagged above them while they stand still (not in a fight).
  const today = !moving && state.phase.t !== 'battle' && state.phase.t !== 'fork' ? stopById.get(shown) : undefined;

  return <div className="sb-view rd-view" ref={view.ref} role="group" aria-label="The road" data-moving={moving || undefined} data-region={region}
    style={{ ['--sb-hi' as string]: sky?.hi ?? '#2c2f5e', ['--sb-lo' as string]: sky?.lo ?? '#0f1024' } as CSSProperties}>
    <div key={road.id} /* a new day's road appears in place (no camera slide across from yesterday's) */ className="sb-plane rd-plane" data-road-plane style={{ width: world.w, height: world.h, transform: planeTransform(cam, view) }}>
      {world.bands.map(b => <div key={b.region} className={`rd-band${entered === b.region ? ' is-entered' : ''}`} data-band={b.region} aria-hidden="true"
        style={{ top: b.top, height: b.bottom - b.top, ...(kits[b.region]?.floor ? { backgroundImage: `url("${kits[b.region]!.floor}")` } : {}), ['--rd-lo' as string]: kits[b.region]?.sky.lo ?? '#0f1024' } as CSSProperties}>
        <span className="rd-band-name">{regionLabel(road.regions[b.region])}</span>
      </div>)}
      <svg className="rd-road" width={world.w} height={world.h} aria-hidden="true">
        {road.stops.flatMap(s => s.next.map(nx => { const a = world.at(s.id), c = world.at(nx); return <line key={`b${s.id}-${nx}`} className="rd-bed" x1={a.x} y1={a.y} x2={c.x} y2={c.y} />; }))}
        {road.stops.flatMap(s => s.next.map(nx => { const a = world.at(s.id), c = world.at(nx); return <line key={`d${s.id}-${nx}`} className="rd-dash" x1={a.x} y1={a.y} x2={c.x} y2={c.y} />; }))}
        {fork && fork.pathA.slice(1).map((p, i) => <polyline key={i} className={`sb-route is-${'ab'[i]}`} points={[fork.at, ...p].map(id => { const q = world.at(id); return `${q.x},${q.y}`; }).join(' ')} />)}
      </svg>
      {road.stops.map(s => {
        const p = world.at(s.id), landing = fork ? fork.landings.indexOf(s.id) : -1, step = counted.indexOf(s.id);
        const kit = kits[s.region] ?? null, post = s.kind === 'boss', size = post ? POST : TILE;
        const src = post ? kit?.bossroom[BOSS_GATE[Math.min(2, s.region)]!] : stopArt(kit, s);
        const Tag = landing >= 0 ? 'button' : 'div';
        return <Tag key={s.id} className={`sb-tile rd-stop is-${s.kind}${landing >= 0 ? ` is-landing is-${'ab'[landing]}` : ''}${!moving && s.id === shown ? ' is-here' : ''}`} data-stop={s.id} data-kind={s.kind}
          style={{ left: p.x - size / 2, top: p.y - size / 2, width: size, height: size, ...(src ? { backgroundImage: `url("${src}")` } : {}) }}
          {...(landing >= 0 ? { type: 'button' as const, tabIndex: -1, 'aria-hidden': true, onClick: () => onChoose(landing) } : { 'aria-hidden': true })}>
          {!src && <BoardTileIcon id={STOP_ART[s.kind] as never} kit={kit?.kit} className="sb-tile-art" />}
          {step >= 0 && <b className={`sb-coin${step < hopStep ? ' is-passed' : ''}`} style={kit?.coin ? { backgroundImage: `url("${kit.coin}")` } : undefined}>{step + 1}</b>}
          {post && s.day && <span className={`rd-post${state.day >= s.day ? ' is-due' : ''}`} data-boss-post={s.day}><b>Day {s.day}</b> Guardian</span>}
        </Tag>;
      })}
      {!moving && <span className="sb-here" data-here={shown} aria-hidden="true" style={{ left: here.x, top: here.y }} />}
      <div ref={walker} className="sb-crew rd-walker" data-traveler style={anim.k === 'hop' ? undefined : { transform: `translate(${here.x}px, ${here.y}px)` }}>
        <span className="rd-puppet" aria-hidden="true"><CharacterSprite look={look} classId={state.traveler.classId as ClassId} pose="idle" /></span>
        {anim.k === 'idle' && !reduced && <LandingDust key={shown} size={56} />}
        {today && <span className="rd-today" data-today={today.id}><b>{state.day >= 1 ? `Day ${state.day}` : 'Start'}</b> {STOP_NAME[today.kind]}</span>}
        {anim.k === 'die' && <PaperDie key={state.rolls} value={anim.value} speed={speed} />}
      </div>
      {battle && skirmish && <Skirmish key={battle.seed} at={world.at(state.at)} play={'units' in skirmish ? playOf(skirmish) : skirmish} speed={speed} foes="monsters" crewAt={[{ x: 0, y: 28 }]} onDone={() => done.current('skirmish')} />}
    </div>
    <DayMarker day={state.day} days={state.days} region={regionLabel(road.regions[region])} posts={road.posts ?? road.stops.filter(s => s.kind === 'boss' && s.day).map(s => s.day!)} hp={state.traveler.hp} maxHp={state.traveler.maxHp} forkLine={fork && compact ? `${fork.stepsLeft} step${fork.stepsLeft === 1 ? '' : 's'} left` : undefined} />
    {fork && tagSpots(fork.landings.map(id => toScreen(cam, view, world.at(id))), cam.zoom, view.w, floor).map((at, i) => {
      const id = fork.landings[i]!, s = stopById.get(id)!;
      return <button key={id} type="button" className={`sb-tag is-${'ab'[i]}`} data-choice={i} style={{ left: at.x, top: at.y, minWidth: at.half * 2, maxWidth: at.half * 2 }} onClick={() => onChoose(i)}>
        <b>{'AB'[i]}</b> <span>{STOP_NAME[s.kind]}</span> <small>{STOP_EFFECT[s.kind]}</small>
      </button>;
    })}
    {entered !== null && !fork && <p className="sb-decision rd-decision rd-region-beat" data-region-beat={entered}><small>Region {entered + 1} of {road.regions.length}</small> <b>{regionLabel(road.regions[entered])}</b></p>}
    {fork && !compact && <p className="sb-decision rd-decision" data-fork-banner><b>{fork.stepsLeft} step{fork.stepsLeft === 1 ? '' : 's'} left</b> · Pick a landing</p>}
  </div>;
}

/** A stop's art from its region's kit (the biome tile atlas or the kit's own stop sheet); none: the icon sheet. */
function stopArt(kit: BoardKitArt | null, s: RoadStop): string | undefined {
  if (!kit) return undefined;
  return kit.stop(STOP_ART[s.kind]) ?? (s.kind === 'path' ? kit.slab.plain : undefined);
}

/** The day marker: the day of the trip, the region, the traveler's HP, and the trip's track with its boss posts. */
function DayMarker({ day, days, region, posts, hp, maxHp, forkLine }: { day: number; days: number; region: string; posts: number[]; hp: number; maxHp: number; forkLine?: string }) {
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / Math.max(1, days)) * 100))}%`;
  return <div className="rd-day" data-day-marker>
    <p><b>Day {Math.max(1, day)} of {days}</b> {forkLine ? <span className="rd-forkline" data-fork-banner>{forkLine}</span> : <span>{region}</span>}</p>
    <span className="rd-hp" role="meter" aria-label="HP" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={Math.max(0, hp)} aria-valuetext={`${Math.max(0, hp)} of ${maxHp} HP`}>{/* K1 (axe: aria-label on a plain span is prohibited) */}<i style={{ width: `${Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100))}%` }} /></span>
    <span className="rd-track" aria-hidden="true">
      <i className="rd-track-fill" style={{ width: pct(day) }} />
      {posts.map(d => <i key={d} className={`rd-track-post${day >= d ? ' is-past' : ''}`} style={{ left: pct(d) }} />)}
    </span>
  </div>;
}

/** The region-change beat's length (ms). */
const REGION_BEAT_MS = 2400;
/**
 * The follow camera, moved so the traveler stands clear of the day marker (Q3, M2 QA: at the top of a day's road the
 * plate covered them, and at 360 the flag went under it): the flag or die above them (ABOVE world px over the feet)
 * below the marker, and the feet above the bottom edge. On a view too short for both, the feet win.
 */
const ABOVE = 196;
export function clearOfHud(cam: { zoom: number; x: number; y: number }, at: Pt, view: { w: number; h: number }) {
  const maxY = at.y - ABOVE - (HUD + 22 - view.h / 2) / cam.zoom; // the top of the flag under the marker (room for a hop's arc)
  const minY = at.y + 12 - (view.h / 2 - 6) / cam.zoom;          // the feet above the bottom edge
  return { ...cam, y: Math.max(minY, Math.min(cam.y, maxY)) };
}

/** How far out a fork's camera may go (the stops get small; the tags on the view stay full size). */
const FORK_MIN_ZOOM = 0.3, FORK_MIN_ZOOM_COMPACT = 0.24;
/** A fork tag's half width (the road's tags are at most 160 px wide) and height, px. */
const TAG_HALF = 80, TAG_H = 50;
/** The lowest a tag's bottom edge may sit: under the day marker and the fork banner (its tags hang above their point). */
const TAG_FLOOR = HUD + 14 + 44 + 8 + TAG_H;
/** Below this view height the fork's line rides in the day marker, and the tags' floor is just under the marker. */
const COMPACT_H = 320, TAG_FLOOR_COMPACT = HUD + 10 + TAG_H;
const clampX = (x: number, w: number, half: number) => Math.max(half + 4, Math.min(w - half - 4, x));
/**
 * Where the two fork tags sit on the view: above their landings, never under the day marker or the banner, and never
 * over each other (lanes drawn close at a low zoom push their tags apart, each kept inside the view).
 */
export function tagSpots(pts: Pt[], zoom: number, w: number, floor = TAG_FLOOR): (Pt & { half: number })[] {
  const half = Math.min(TAG_HALF, Math.floor((w - 16) / 4)); // two side by side fit any view (320 px: 76)
  const at = pts.map(p => ({ x: clampX(p.x, w, half), y: Math.max(floor, p.y - (TILE / 2) * zoom - 6), half }));
  if (at.length === 2 && Math.abs(at[0]!.y - at[1]!.y) < TAG_H + 6 && Math.abs(at[0]!.x - at[1]!.x) < half * 2 + 8) {
    const [l, r] = at[0]!.x <= at[1]!.x ? [at[0]!, at[1]!] : [at[1]!, at[0]!];
    const mid = Math.max(half * 2 + 8, Math.min(w - half * 2 - 8, (l.x + r.x) / 2));
    l.x = mid - half - 4; r.x = mid + half + 4;
  }
  return at;
}

/** Where the traveler stood before a travel phase's walk (for a mount mid-walk). */
function prevOf(s: RoadScene): string {
  if (s.phase.t !== 'travel') return s.at;
  const first = s.phase.path[0];
  return s.road.stops.find(n => n.next.includes(first ?? ''))?.id ?? s.at;
}
