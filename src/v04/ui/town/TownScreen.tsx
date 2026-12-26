// Home is the Town (Package B §2, Package D §5; Tommy: "home would be the town and would let you scroll left / right on
// a paper surface and interact with the different buildings like a blacksmith / forge / tavern"). A paper street you
// drag with momentum and snap; each building opens an existing screen; facades carry live counts and filling bars;
// closed departments are fenced lots that fill in as the dungeons that open them are cleared. Presentation only.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { Drawer } from '../paper';
import { v05File } from '../artFiles';
import { play, setTownAmbience } from '../sound';
import { haptic, nope } from '../system/feel';
import { Badge, Icon, Meter } from '../system/primitives';
import type { NavTarget } from '../rooms';
import type { TownBox, TownPiece } from '../../engine/artLibrary';
import { BUILDINGS, buildingLabel, DISTRICTS, facadeOf, LOT_ART, PROP_ART, TOWN_ART, townArtUrl, townFile, townPiece, type Building, type FacadeState, type TownPart } from './buildings';
import { PARALLAX, useStreet } from './street';
import './town.css';

/** Design height of the street scene; the scene scales to the room between the HUD and the bar. */
const DESIGN_H = 640;
const GAP = 22, EDGE = 40, SIGN_W = PROP_ART.signpost.w, BENCH_W = PROP_ART.bench.w;
/** Two monsters stroll the sidewalk (existing strips; the first frame of each). */
const walkerUrl = (id: string) => { const u = v05File('monsters', id); return u ? `url(${u})` : 'none'; };
const cssUrl = (stem: string) => { const u = townFile(stem); return u ? `url(${u})` : 'none'; };
/** doc 59's scene strips (tileable: sky with the volcano, the mid ridges, the road, the bunting). */
const SCENE = { '--tw-walker-1': walkerUrl('imp_marketing_a_01'), '--tw-walker-2': walkerUrl('goblin_grunt_a_02'),
  '--tw-road-art': cssUrl('road-base'), '--tw-bunting-art': cssUrl('bunting-base') } as CSSProperties;
const FAR = { '--tw-sky-art': cssUrl('sky-base'), '--tw-ridge-art': cssUrl('ridge-base') } as CSSProperties;
/** The sky strip is 1024 css px wide (2048 at 2×); the lava pulse is placed on the volcano of every tile. */
const SKY_TILE = 1024;
/** The buildings open when the player last walked the street, per company (the unfold beat). */
const openedSeen = new Map<string, string>();
/** The building the player left the Town at (coming back lands there; Package B). */
let lastStop = 1;
type Item = { kind: 'sign'; district: string; sign: string; x: number } | { kind: 'bench'; x: number } | { kind: 'lamp'; x: number }
  | { kind: 'building'; b: Building; x: number; w: number; h: number };

/**
 * The street in design px: a signpost and a bench at each district, then its buildings, with a lamp post in front of
 * every other gap; stops are the buildings' centres.
 */
export function streetLayout(): { items: Item[]; width: number; stops: number[] } {
  const items: Item[] = []; const stops: number[] = [];
  let x = EDGE; let gaps = 0;
  for (const d of DISTRICTS) {
    items.push({ kind: 'sign', district: d.name, sign: d.sign, x }); x += SIGN_W + GAP / 2;
    items.push({ kind: 'bench', x }); x += BENCH_W + GAP;
    for (const b of BUILDINGS.filter(q => q.district === d.id)) {
      const a = TOWN_ART[b.id];
      items.push({ kind: 'building', b, x, w: a.w, h: a.h }); stops.push(x + a.w / 2); x += a.w + GAP;
      if (gaps++ % 2) items.push({ kind: 'lamp', x: x - GAP / 2 - PROP_ART.lamp.w / 2 });
    }
  }
  return { items, width: x + EDGE, stops };
}

/** A box on a piece's 2× canvas as percentages of the facade (the facade scales; the overlays stay registered). */
const at = (p: TownPiece, b: TownBox): CSSProperties => ({ left: `${(b.x / p.w) * 100}%`, top: `${(b.y / p.h) * 100}%`, width: `${(b.w / p.w) * 100}%`, height: `${(b.h / p.h) * 100}%` });
const img = (src: string | undefined, className: string, style?: CSSProperties) =>
  src ? <img className={className} src={src} style={style} alt="" loading="lazy" decoding="async" draggable={false} /> : null;

/** One animated part: every frame stacked; town.css runs the swap (or the state shows one frame). */
function Part({ id, piece, part, frame, busy }: { id: string; piece: TownPiece; part: TownPart; frame?: number; busy: boolean }) {
  const box = piece.parts?.[part.name]; if (!box) return null;
  const n = box.frames;
  const still = part.motion === 'state' ? (frame ?? 1) : part.motion === 'busy' && !busy ? 1 : 0;
  if (part.motion === 'state' && still === 0) return null;
  const motion = still ? 'still' : part.motion === 'smoke' ? 'smoke' : 'cycle';
  return <span className={`tw-part is-${motion}${part.slow ? ' is-slow' : ''}`} data-n={n} style={at(piece, box)}>
    {Array.from({ length: n }, (_, i) => (still && i + 1 !== Math.min(n, still) ? null
      : img(townFile(`${id}-${part.name}-${i + 1}`), 'tw-fr', { '--i': i } as CSSProperties)))}
  </span>;
}

/** The facade: doc 59's base (die-cut edge baked), the lit windows as an overlay that fades in, the animated parts. */
function FacadeArt({ b, f, lit }: { b: Building; f: FacadeState; lit: boolean }) {
  const piece = townPiece(b.id); const base = townArtUrl(b.id);
  if (!piece || !base) return null;
  const busy = !!(f.free || f.count);
  return <span className="tw-art" aria-hidden="true">
    {img(base, 'tw-base')}
    {piece.lit && img(townArtUrl(b.id, 'lit'), `tw-lit${lit ? ' is-on' : ''}`, at(piece, piece.lit))}
    {TOWN_ART[b.id].parts?.map(part => <Part key={part.name} id={b.id} piece={piece} part={part} frame={f.frames?.[part.name]} busy={busy} />)}
  </span>;
}

/** A closed department: doc 59's fenced lot with its blank board (the lock sits on the board; the sign says when). */
function Lot() {
  return <span className="tw-lot" aria-hidden="true">{img(townArtUrl('lot'), 'tw-base')}<span className="tw-soon"><Icon name="lock" /></span></span>;
}

/** One building. Memoised: walking the street re-renders only the facades whose focus or state changed. */
const Facade = memo(function Facade({ b, f, x, w, h, current, near, fresh, onOpen, onFocusMe }: { b: Building; f: FacadeState; x: number; w: number; h: number; current: boolean; near: boolean; fresh: boolean; onOpen: (b: Building, el: HTMLElement) => void; onFocusMe: (b: Building) => void }) {
  const locked = !!f.locked;
  const box = locked ? LOT_ART : { w, h };
  const piece = townPiece(locked ? 'lot' : b.id);
  const top = piece?.top ? `${(piece.top / piece.h) * 100}%` : '0%'; // where the art starts: the sign and tags hang here
  return <button type="button" className={`tw-b ds-press${locked ? ' is-locked' : ''}${near ? ' is-near' : ''}${fresh ? ' is-new' : ''}`} data-b={b.id}
    style={{ left: x + (w - box.w) / 2, width: box.w, height: box.h, '--tw-art-top': top } as CSSProperties} tabIndex={current ? 0 : -1} aria-label={buildingLabel(b, f)}
    aria-disabled={locked || undefined} onClick={e => onOpen(b, e.currentTarget)} onFocus={() => onFocusMe(b)}>
    {locked ? <Lot /> : <FacadeArt b={b} f={f} lit={current || !!(f.free || f.count)} />}
    {/* the spaces keep the visible words apart, so the name (WCAG 2.5.3) contains them as they read */}
    <span className="tw-sign" aria-hidden="true">{b.name}{' '}<small>{locked ? f.locked : b.office}</small></span>{' '}
    {!locked && (f.free || f.count) && <span className="tw-badges" aria-hidden="true">
      {f.free && <span className="tw-tag is-free"><Badge kind="dot" />{f.free}</span>}{' '}
      {f.count && <span className="tw-tag">{f.count}</span>}
    </span>}{' '}
    {!locked && f.meter && <span className="tw-meter" aria-hidden="true"><span>{f.meter.label}</span><Meter value={f.meter.value} tone="gold" /></span>}
  </button>;
});

export function TownScreen({ company, now, today, onGo }: { company: CompanyState; now: number; today: string; onGo: (t: NavTarget) => void }) {
  const layout = useMemo(streetLayout, []);
  const sky = townPiece('sky'); const lava = sky?.parts?.lava;
  const facades = useMemo(() => BUILDINGS.map(b => facadeOf(b, company, now, today)), [company, now, today]);
  const view = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLDivElement>(null), far = useRef<HTMLDivElement>(null), mid = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const scaleRef = useRef(1); scaleRef.current = scale;
  const farW = layout.width * scale * PARALLAX.far + 480;
  const [current, setCurrent] = useState(() => lastStop); // the building you left the Town at; the first visit opens on the Tavern
  const [directory, setDirectory] = useState(false);
  // Newly opened buildings unfold once (the town fills in as dungeons are cleared).
  const opened = BUILDINGS.map((b, i) => (facades[i]!.locked ? '' : b.id)).filter(Boolean).join(',');
  // Remembered per company for the session, so a building opened by a clear on the Dungeons tab unfolds when the
  // player next walks the street (the first look of a session only records what is open).
  const was = openedSeen.get(company.seed);
  const fresh = was === undefined ? [] : opened.split(',').filter(id => id && !was.split(',').includes(id));
  // doc 62 §2: a newly opened building's paper door unfolds (building_open)
  useEffect(() => { if (fresh.length) { play('building_open'); haptic('light', view.current); } openedSeen.set(company.seed, opened); }, [opened, company.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  // doc 62 §2: the street's quiet bed plays only while the Town is on screen (and the Sound setting is on)
  useEffect(() => { setTownAmbience(true); return () => setTownAmbience(false); }, []);

  const api = useStreet(view, {
    width: () => layout.width * scaleRef.current,
    stops: () => layout.stops.map(s => s * scaleRef.current),
    start: 0,
    apply: x => {
      const t = (k: number) => `translate3d(${-x * k}px,0,0)`;
      if (street.current) street.current.style.transform = t(PARALLAX.street);
      if (far.current) far.current.style.transform = t(PARALLAX.far);
      if (mid.current) mid.current.style.transform = t(PARALLAX.mid);
    },
    onStop: setCurrent,
  });
  // The scene scales to the room it has (a 360 × 640 phone gets about 0.87); measured once per resize, not per frame.
  // Perf (C10, change 20261225-claude-perf-001): in a browser the size comes from a ResizeObserver, whose first report
  // arrives after the browser's own layout and before the first paint. Reading it in a layout effect forced a full
  // layout of the first screen inside the render task (~95 ms of the start-up task at 4x CPU). The new scale renders at
  // once (flushSync) and the street is placed, so the first paint is the same. Without one (jsdom), as before.
  const currentRef = useRef(current); currentRef.current = current; lastStop = current;
  const observed = typeof ResizeObserver === 'function';
  useLayoutEffect(() => {
    const fitTo = (h: number) => Math.max(0.7, Math.min(1.1, h / DESIGN_H));
    const fit = () => setScale(fitTo(view.current?.clientHeight ?? DESIGN_H));
    const el = view.current;
    let ro: ResizeObserver | null = null;
    if (observed && el) {
      // Only the first report (the same layout a layout-effect read would see), then window resizes as before. It places
      // the street on the building the Town opened at: the street's own first paint may have reported another by then.
      const opened = currentRef.current;
      ro = new ResizeObserver(() => {
        ro?.disconnect(); ro = null;
        flushSync(() => { setScale(fitTo(el.clientHeight)); });
        flushSync(() => { api.glideTo(opened, 0); });
      });
      ro.observe(el);
    } else fit();
    window.addEventListener('resize', fit);
    return () => { ro?.disconnect(); window.removeEventListener('resize', fit); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // A new scale moves every stop: keep the same building in the middle (in a browser, the first placement is the
  // observer's; after that every new scale re-centres, as before).
  const placed = useRef(!observed);
  useLayoutEffect(() => { if (placed.current) api.glideTo(currentRef.current, 0); else placed.current = true; }, [scale, api]); // eslint-disable-line react-hooks/exhaustive-deps

  const facadesRef = useRef(facades); facadesRef.current = facades;
  const onGoRef = useRef(onGo); onGoRef.current = onGo;
  const open = useCallback((b: Building, el: HTMLElement) => {
    const f = facadesRef.current[BUILDINGS.indexOf(b)]!;
    if (f.locked || !b.target) { nope(el); return; }
    haptic('light', el); play('town_bell'); onGoRef.current(b.target); // the shop-door bell as the player goes in
  }, []);
  const focusMe = useCallback((b: Building) => { const n = BUILDINGS.indexOf(b); if (n !== currentRef.current) { setCurrent(n); api.glideTo(n); } }, [api]);
  const focusBuilding = (i: number) => { setCurrent(i); view.current?.querySelector<HTMLElement>(`[data-b="${BUILDINGS[i]!.id}"]`)?.focus({ preventScroll: true }); api.glideTo(i); };
  const onKey = (e: React.KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? current + 1 : e.key === 'ArrowLeft' ? current - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? BUILDINGS.length - 1 : null;
    if (to === null) return;
    e.preventDefault(); play('tap'); focusBuilding(Math.max(0, Math.min(BUILDINGS.length - 1, to)));
  };
  const b = BUILDINGS[current]!; const f = facades[current]!;
  const district = DISTRICTS.find(d => d.id === b.district)!;
  const todo = facades.filter(x => !x.locked && (x.free || x.count)).length;
  // Edge arrows carry a red dot while something free waits off to that side.
  const freeLeft = facades.slice(0, current).some(x => !x.locked && x.free), freeRight = facades.slice(current + 1).some(x => !x.locked && x.free);
  const walk = (dir: 1 | -1) => { play('tap'); focusBuilding(Math.max(0, Math.min(BUILDINGS.length - 1, current + dir))); };

  return <section className="tw" aria-label="Town">
    <div className="tw-view" ref={view} style={{ '--tw-k': scale } as CSSProperties} onKeyDown={onKey} role="group" aria-label="The street: drag, or use the arrow keys, to walk between buildings">
      <div className="tw-sky" aria-hidden="true" />
      <div className="tw-layer tw-far" ref={far} aria-hidden="true" style={{ width: farW, ...FAR }}>
        {lava && Array.from({ length: Math.ceil(farW / SKY_TILE) }, (_, k) => (
          <span key={k} className="tw-part is-pulse tw-lava" data-n={lava.frames} style={{ left: k * SKY_TILE + lava.x / 2, bottom: `calc(${(sky!.h - lava.y - lava.h) / 2}px + var(--tw-sky-y) * var(--tw-k, 1))`, width: lava.w / 2, height: lava.h / 2 }}>
            {Array.from({ length: lava.frames }, (_, i) => img(townFile(`sky-lava-${i + 1}`), 'tw-fr', { '--i': i } as CSSProperties))}
          </span>))}
      </div>
      <div className="tw-layer tw-mid" ref={mid} aria-hidden="true" style={{ width: layout.width * scale * PARALLAX.mid + 480, ...FAR }}>
        <span className="tw-ridge" />
        <span className="tw-banner">Hellmouth Business Park</span>
      </div>
      <div className="tw-layer tw-street" ref={street} style={{ width: layout.width * scale }}>
        <div className="tw-scale" style={{ width: layout.width, transform: `scale(${scale})`, ...SCENE }}>
          <div className="tw-road" aria-hidden="true" />
          <div className="tw-bunting" aria-hidden="true" />
          {layout.items.map((it, i) => it.kind === 'sign'
            ? <span key={`s${i}`} className="tw-post" style={{ left: it.x }} aria-hidden="true">{img(townArtUrl(it.sign), 'tw-base')}<b>{it.district}</b></span>
            : it.kind === 'bench' ? <span key={`p${i}`} className="tw-prop tw-bench" style={{ left: it.x }} aria-hidden="true">{img(townArtUrl('bench'), 'tw-base')}</span>
            : it.kind === 'lamp' ? <span key={`p${i}`} className="tw-prop tw-lamp" style={{ left: it.x }} aria-hidden="true">{img(townArtUrl('lamp'), 'tw-base')}{img(townArtUrl('lamp', 'lit'), 'tw-lit is-on', (() => { const p = townPiece('lamp'); return p?.lit ? at(p, p.lit) : undefined; })())}</span>
            : <Facade key={it.b.id} b={it.b} f={facades[BUILDINGS.indexOf(it.b)]!} x={it.x} w={it.w} h={it.h} current={BUILDINGS.indexOf(it.b) === current} near={Math.abs(BUILDINGS.indexOf(it.b) - current) <= 2}
                fresh={fresh.includes(it.b.id)} onOpen={open} onFocusMe={focusMe} />)}
          <span className="tw-walker w1" aria-hidden="true" /><span className="tw-walker w2" aria-hidden="true" />
        </div>
      </div>
    </div>
    <button type="button" className="tw-district ds-press" aria-haspopup="dialog" onClick={() => { play('tap'); setDirectory(true); }}
      aria-label={`${district.name} ${current + 1} of ${BUILDINGS.length} · ${todo} to do. Open the Town directory`}>
      <b>{district.name}</b>{' '}<small>{current + 1} of {BUILDINGS.length} · {todo} to do</small>
    </button>
    <button type="button" className="tw-walk is-left ds-press" aria-label={`Walk left${freeLeft ? ', something free that way' : ''}`} aria-disabled={current === 0 || undefined} onClick={() => walk(-1)}>
      <Icon name="back" />{freeLeft && <Badge kind="dot" />}</button>
    <button type="button" className="tw-walk is-right ds-press" aria-label={`Walk right${freeRight ? ', something free that way' : ''}`} aria-disabled={current === BUILDINGS.length - 1 || undefined} onClick={() => walk(1)}>
      <Icon name="next" />{freeRight && <Badge kind="dot" />}</button>
    <div className="tw-ticket" aria-live="off">
      <span className="tw-ticket-copy"><b>{b.name}</b><small className={f.free && !f.locked ? 'is-free' : undefined}>{f.locked ?? (f.free ? `${f.free} · ${f.status}` : f.status)}</small></span>
      <button type="button" className="ds-btn ds-btn--secondary ds-press tw-go" aria-disabled={!!f.locked || !b.target || undefined}
        onClick={e => open(b, e.currentTarget)}>{f.locked ? 'Locked' : b.id === 'elevator' ? 'Go down' : 'Go in'}<span className="ds-sr">: {b.name}</span></button>
    </div>
    <Drawer open={directory} onClose={() => setDirectory(false)} title="Town directory">
      {DISTRICTS.map(d => <section key={d.id} className="tw-dir" aria-label={d.name}><h3 className="ds-cap-label">{d.name}</h3>
        {BUILDINGS.map((x, i) => (x.district !== d.id ? null : <button key={x.id} type="button" className="tw-dir-row ds-press" data-go={x.id}
          onClick={() => { setDirectory(false); play('tap'); window.setTimeout(() => focusBuilding(i), 0); }}>
          <span className="tw-dir-face" aria-hidden="true">{img(townArtUrl(facades[i]!.locked ? 'lot' : x.id), '')}</span>
          <span><b>{x.name}</b><small className={facades[i]!.free && !facades[i]!.locked ? 'is-free' : undefined}>{facades[i]!.locked ?? (facades[i]!.free ? `${facades[i]!.free} · ${facades[i]!.status}` : facades[i]!.status)}</small></span>
          {facades[i]!.locked ? <Badge kind="lock" /> : facades[i]!.free ? <Badge kind="dot" /> : null}
        </button>))}
      </section>)}
    </Drawer>
  </section>;
}
