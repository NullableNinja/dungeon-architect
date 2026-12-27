// Home is the Town (Redesign v2, town-d, Tommy's street mock-up): ONE place per screen, centred and big, its neighbours
// peeking in at both edges. ‹ › step one place (each carries the count of to-dos that way), a swipe snaps one place at a
// time (native scroll-snap), the arrow keys walk. The head says where you are and what is waiting ("Main Street · 2 of
// 9 · 5 to do") beside Directory. The place card under the street carries the name, one status line, a second line when
// there is one (on Dungeons, the supervisors' takings with Collect) and the one big Go in. Presentation only: every
// action is an existing engine call or a navigation.
import { memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { awaySummary, collectAll } from '../../engine/away';
import { abbreviate } from '../../engine/format';
import { Drawer } from '../paper';
import { UiIcon } from '../art';
import { play, setTownAmbience } from '../sound';
import { haptic, nope, reducedMotion } from '../system/feel';
import { Icon } from '../system/primitives';
import { KitButton, StreetArrow, StreetHead } from '../kit';
import type { NavTarget } from '../rooms';
import type { Act } from '../act';
import type { TownBox, TownPiece } from '../../engine/artLibrary';
import { artIdOf, standsIn, BUILDINGS, buildingLabel, DISTRICTS, facadeOf, partMotion, townArtUrl, townFile, townPiece, type Building, type FacadeState, type TownArtId } from './buildings';
import { districtName, duringFirstDungeon, startStop, todoSides, townStops, type TownStop } from './places';
import { TOWN_EXTRAS, type TownExtra } from './extras';
import { PREVIEW_ENTRIES } from '../preview/PreviewHub';
import type { PreviewEntry } from '../preview/types';
import { useBack } from '../nav';
import { dismissOutcome } from '../../engine/raid';
import { settlePettyCash } from '../../engine/pettyCash';
import { useCue, useMusicRoute } from '../music/cues';
import { readyForNext } from '../../engine/progression';
import { ECON_V2 } from '../../engine/econV2';
import './town.css';

/** Parallax factors per scroll px: the back row (T art) or the three skyline strips (S repaint), the road and the bunting. */
export const PARALLAX = { back: 0.26, road: 1, bunting: 0.8, far: 0.08, mid: 0.16, near: 0.28 } as const;
/** The back row: the town's own facades, small and in shadow with their windows lit (the skyline). Main Street's, which
 * the street loads anyway, so the skyline costs no extra image weight (LANGUAGE §8: ≤ 400 KB first view). */
const BACK_ROW: readonly TownArtId[] = ['tavern', 'headoffice', 'mergers', 'elevator', 'tavern', 'mergers', 'headoffice', 'elevator', 'tavern', 'mergers'];
/** The lamp between places keeps the library's proportions (T 96×360, S 120×560). */
const LAMP = (() => { const p = townPiece('lamp'); return p ? ({ aspectRatio: `${p.w} / ${p.h}` } as CSSProperties) : undefined; })();
/** Facades load this many places either side of the one in the middle (and stay once loaded). */
const LOAD_NEAR = 2;
const cssUrl = (stem: string) => { const u = townFile(stem); return u ? `url(${u})` : 'none'; };
/** The S1–S3 repaint (Town queue item 31) has landed when its skyline strips are in the build: the street then draws the
 * painted sky, the three skyline layers and the fog instead of the gradient sky and the back row of facades. */
export const PAINTED = !!townFile('skyline-far-base');
const SCENE = { '--tw-road-art': cssUrl('road-base'), '--tw-bunting-art': cssUrl('bunting-base'),
  ...(PAINTED ? { '--tw-sky-art': cssUrl('sky-base'), '--tw-sl-far-art': cssUrl('skyline-far-base'), '--tw-sl-mid-art': cssUrl('skyline-mid-base'),
    '--tw-sl-near-art': cssUrl('skyline-near-base'), '--tw-fog-art': cssUrl('fog-base') } : {}) } as CSSProperties;
/** The painted lamp's lit layer (S repaint: 120×560 with a lit glass), drawn over the lamp. */
const lampLit = () => { const p = townPiece('lamp'); const u = townArtUrl('lamp', 'lit'); return p?.lit && u ? { u, style: at(p, p.lit) } : null; };
/** The places open when the player last walked the street, per company (a newly opened place unfolds once). */
const openedSeen = new Map<string, string>();
/** The place the player left the Town at (coming back lands there); none yet = open on the next step. */
let lastPlace: TownArtId | null = null;
/** Tests start each case fresh. */
export const resetTownMemory = () => { lastPlace = null; openedSeen.clear(); };

/** A box on a piece's 2× canvas as percentages of the facade (the facade scales; the overlays stay registered). */
const at = (p: TownPiece, b: TownBox): CSSProperties => ({ left: `${(b.x / p.w) * 100}%`, top: `${(b.y / p.h) * 100}%`, width: `${(b.w / p.w) * 100}%`, height: `${(b.h / p.h) * 100}%` });
const img = (src: string | undefined, className: string, style?: CSSProperties) =>
  src ? <img className={className} src={src} style={style} alt="" loading="lazy" decoding="async" draggable={false} /> : null;

const LIT_LAMP = lampLit();

/** One animated part: every frame stacked; town.css runs the swap (or the state shows one frame). */
function Part({ id, piece, name, frame, busy }: { id: string; piece: TownPiece; name: string; frame?: number; busy: boolean }) {
  const box = piece.parts?.[name]; if (!box) return null;
  const part = partMotion(name);
  const n = box.frames;
  const still = part.motion === 'state' ? (frame ?? 1) : part.motion === 'busy' && !busy ? 1 : 0;
  if (part.motion === 'state' && still === 0) return null;
  const motion = still ? 'still' : part.motion === 'smoke' ? 'smoke' : 'cycle';
  return <span className={`tw-part is-${motion}${part.slow ? ' is-slow' : ''}`} data-n={n} style={at(piece, box)}>
    {Array.from({ length: n }, (_, i) => (still && i + 1 !== Math.min(n, still) ? null
      : img(townFile(`${id}-${name}-${i + 1}`), 'tw-fr', { '--i': i } as CSSProperties)))}
  </span>;
}

/** The facade art: doc 59's base (edge-free), the lit windows, the animated parts, and (near the middle) its reflection. */
function FacadeArt({ id, f, lot, near }: { id: string; f: FacadeState; lot: boolean; near: boolean }) {
  const piece = townPiece(id); const base = townArtUrl(id);
  if (!base) return null;
  const busy = !!(f.free || f.count);
  return <>
    {img(base, 'tw-face')}
    {!lot && piece?.lit && img(townArtUrl(id, 'lit'), piece.door ? 'tw-lit is-paint' // S repaint: a full painted lit facade, shown as painted
      : `tw-lit${(piece.lit.w * piece.lit.h) / (piece.w * piece.h) > 0.06 ? ' is-big' : ''}`, at(piece, piece.lit))}
    {!lot && piece && Object.keys(piece.parts ?? {}).map(name => <Part key={name} id={id} piece={piece} name={name} frame={f.frames?.[name]} busy={busy} />)}
    {near && <span className="tw-refl" aria-hidden="true">{img(base, '')}</span>}
  </>;
}

/** One stop on the street. Memoised: walking re-renders only the stops whose focus or state changed. */
const Stop = memo(function Stop({ s, j, here, near, load, fresh, onTap }: { s: TownStop; j: number; here: boolean; near: boolean; load: boolean; fresh: boolean; onTap: (j: number, el: HTMLElement) => void }) {
  const lot = s.kind === 'lot'; const id = artIdOf(lot ? 'lot' : s.b.id);
  const piece = townPiece(id);
  const ar = piece ? piece.w / piece.h : 0.6;
  const vis = piece ? (piece.h - (piece.top ?? 0)) / piece.h : 1;
  return <div className={`tw-slot${here ? ' is-here' : ''}${lot ? ' is-lot' : ''}${near ? ' is-near' : ''}${fresh ? ' is-new' : ''}`} data-stop={j}>
    <button type="button" className="tw-b ds-press" data-b={lot ? undefined : s.b.id} data-lot={lot ? s.b.id : undefined} tabIndex={here ? 0 : -1}
      style={{ '--ar': ar.toFixed(4), '--vis': vis.toFixed(3) } as CSSProperties}
      aria-label={lot ? `Empty lot: ${s.b.name} ${(s.f.locked ?? '').replace(/^Opens/, 'opens')}` : buildingLabel(s.b, s.f)}
      onClick={e => onTap(j, e.currentTarget)}>
      <span className="tw-pool" aria-hidden="true" style={piece?.door ? { left: `${((piece.door.x + piece.door.w / 2) / piece.w) * 100}%` } : undefined} />
      {load && <FacadeArt id={id} f={s.f} lot={lot} near={near} />}
      {!lot && standsIn(s.b.id) && <span className="tw-standin" aria-hidden="true">{s.b.name}</span>}
    </button>
    <span className="tw-lamp" aria-hidden="true" style={LAMP}>{img(townArtUrl('lamp'), '')}{LIT_LAMP && img(LIT_LAMP.u, 'tw-lamp-lit', LIT_LAMP.style)}<i className="tw-glow" /></span>
  </div>;
});

export function TownScreen({ company, now, today, onGo, act }: { company: CompanyState; now: number; today: string; onGo: (t: NavTarget) => void;
  /** Collect on the Dungeons card (the supervisors' takings); without it the card sends you to the Dungeons. */ act?: Act }) {
  const facades = useMemo(() => BUILDINGS.map(b => facadeOf(b, company, now, today)), [company, now, today]);
  const stops = useMemo(() => townStops(company, facades), [company, facades]);
  const intro = duringFirstDungeon(company);
  const [current, setCurrent] = useState(() => {
    const back = lastPlace ? stops.findIndex(s => s.kind === 'place' && s.b.id === lastPlace) : -1;
    return back >= 0 ? back : startStop(stops);
  });
  const cur = Math.min(current, stops.length - 1);
  const stop = stops[cur]!;
  const loaded = useRef(new Set<number>());
  for (let k = cur - LOAD_NEAR; k <= cur + LOAD_NEAR; k++) loaded.current.add(k);
  if (stop.kind === 'place') lastPlace = stop.b.id;
  const [directory, setDirectory] = useState(false);
  const street = useRef<HTMLDivElement>(null), back = useRef<HTMLDivElement>(null);
  const road = useRef<HTMLDivElement>(null), bunting = useRef<HTMLDivElement>(null), skyline = useRef<HTMLDivElement>(null);

  // Newly opened places unfold once (the town fills in as dungeons are cleared), remembered per company for the session.
  const opened = stops.filter(s => s.kind === 'place').map(s => s.b.id).join(',');
  const was = openedSeen.get(company.seed);
  const fresh = was === undefined ? [] : opened.split(',').filter(id => id && !was.split(',').includes(id));
  // E6: a place that opens while you are away from it, with something free there (the walkthrough's Tavern at b4, its free
  // hire), takes the street to it, so its coach mark rings a building on screen (the first stop is chosen only at mount).
  useEffect(() => {
    if (fresh.length) {
      play('building_open'); haptic('light', street.current);
      const j = stops.findIndex(s => s.kind === 'place' && fresh.includes(s.b.id) && !!s.f.free);
      if (j >= 0 && j !== curRef.current) goRef.current(j, false);
    }
    openedSeen.set(company.seed, opened);
  }, [opened, company.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  // doc 62 §2: the street's quiet bed plays only while the Town is on screen (and the Sound setting is on)
  useEffect(() => { setTownAmbience(true); return () => setTownAmbience(false); }, []);

  // ------------------------------------------------------------------ the strip: native scroll-snap, parallax by refs
  const curRef = useRef(cur); curRef.current = cur;
  const target = useRef<number | null>(null); // a step in flight (arrows, keys, Directory): the card waits for it
  const width = () => street.current?.querySelector<HTMLElement>('.tw-slot')?.offsetWidth || 0;
  const parallax = useCallback((x: number) => {
    if (back.current) back.current.style.transform = `translate3d(${-x * PARALLAX.back}px,0,0)`;
    if (road.current) road.current.style.backgroundPositionX = `${-x * PARALLAX.road}px`;
    if (bunting.current) bunting.current.style.backgroundPositionX = `${-x * PARALLAX.bunting}px`;
    const sl = skyline.current;
    if (sl) { sl.style.setProperty('--sx-far', `${-x * PARALLAX.far}px`); sl.style.setProperty('--sx-mid', `${-x * PARALLAX.mid}px`); sl.style.setProperty('--sx-near', `${-x * PARALLAX.near}px`); }
  }, []);
  // E7: the street's music lifts while walking and settles 250 ms after the strip stops; a step as each place snaps in.
  const [walking, setWalking] = useState(false);
  const settle = useRef(0);
  useMusicRoute('town.street', walking ? 0.5 : 0);
  useEffect(() => () => window.clearTimeout(settle.current), []);
  const frame = useRef(0);
  const onScroll = useCallback(() => {
    setWalking(true); window.clearTimeout(settle.current); settle.current = window.setTimeout(() => setWalking(false), 250);
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = street.current; const w = width(); if (!el || !w) return;
      parallax(el.scrollLeft);
      const i = Math.max(0, Math.min(stops.length - 1, Math.round(el.scrollLeft / w)));
      if (target.current !== null && i !== target.current) return;
      target.current = null;
      if (i !== curRef.current) setCurrent(i);
    });
  }, [stops.length, parallax]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  /** Step to stop `i`: the card follows at once; the strip glides there (or jumps, under Reduced motion). */
  const go = useCallback((i: number, smooth = true) => {
    const to = Math.max(0, Math.min(stops.length - 1, i));
    const el = street.current; const w = width();
    setCurrent(to);
    if (el && w && typeof el.scrollTo === 'function') {
      target.current = to;
      el.scrollTo({ left: to * w, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
    }
    window.setTimeout(() => { if (target.current === to) target.current = null; }, 900);
  }, [stops.length]);
  const goRef = useRef(go); goRef.current = go;
  // Open on the remembered place (or the next step) without a glide; a finger on the strip ends any step in flight.
  useLayoutEffect(() => {
    const el = street.current; const w = width();
    if (el && w) { el.scrollLeft = cur * w; parallax(el.scrollLeft); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const released = () => { target.current = null; };

  const focusStop = (i: number) => {
    go(i);
    window.setTimeout(() => street.current?.querySelector<HTMLElement>(`[data-stop="${Math.max(0, Math.min(stops.length - 1, i))}"] .tw-b`)?.focus({ preventScroll: true }), 0);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? stops.length - 1 : null;
    if (to === null) return;
    e.preventDefault(); play('tap'); focusStop(to);
  };

  // ------------------------------------------------------------------ going in
  const onGoRef = useRef(onGo); onGoRef.current = onGo;
  const openExtraRef = useRef<(x: TownExtra) => void>(() => {});
  /** Close a raid statement up on Dungeons, as "Back to the dungeon" does (an unopened envelope settles, never lost). */
  const closeStatement = () => { if (company.lastOutcome && act) act(c => settlePettyCash(dismissOutcome(c)), 'tap'); };
  const closeStatementRef = useRef(closeStatement); closeStatementRef.current = closeStatement;
  const enter = useCallback((b: Building, el: HTMLElement) => {
    const x = b.extra ? TOWN_EXTRAS.find(e => e.id === b.extra) : undefined;
    if (x) { haptic('light', el); openExtraRef.current(x); return; }
    if (!b.target) { nope(el); return; }
    // The lead (DEMO-1): a place opens its own thing directly, so a raid statement up on Dungeons is closed first when a
    // place other than Dungeons itself lands there (Temp Agency); on Dungeons the statement is what you came to read.
    if (b.target.room === 'dungeons' && b.id !== 'elevator') closeStatementRef.current();
    haptic('light', el); play('town_bell'); b.prepare?.(); onGoRef.current(b.target); // the shop-door bell as the player goes in
  }, []);
  const stopsRef = useRef(stops); stopsRef.current = stops;
  const tapStop = useCallback((j: number, el: HTMLElement) => {
    const s = stopsRef.current[j]!;
    if (j !== curRef.current) { play('tap'); go(j); return; } // a neighbour peeking in: walk to it
    if (s.kind === 'lot') { play('tap'); setDirectory(true); return; }
    enter(s.b, el);
  }, [go, enter]);

  useCue(`town:${stop.kind}:${stop.b.id}`, 'street_step');
  // E1b (doc 70 §3.6.6): "Ready for Dungeon N · it pays ×…" on the Dungeons card, under economy v2 only. The read runs
  // scratch raids the first time, so it is taken only while the Dungeons card is showing.
  const isDungeons = stop.kind === 'place' && stop.b.id === 'elevator';
  const ready = useMemo(() => { if (!isDungeons || !ECON_V2.enabled) return null; try { const r = readyForNext(company); return r.ready ? r.text : null; } catch { return null; } }, [company, isDungeons]);
  const street_ = todoSides(stops, cur);
  // Tommy: every feature two taps from the Town. The rows the street has no place for, and what is waiting at them.
  const extras = TOWN_EXTRAS.filter(x => { try { return x.shown(company); } catch { return false; } });
  // A feature with its own place on the street already counts there (the arrows); only the others add here.
  const extraTodo = extras.filter(x => !stops.some(s => s.b.extra === x.id)).reduce((n, x) => n + x.todo(company), 0);
  const sides = { ...street_, total: street_.total + extraTodo };
  const [feature, setFeature] = useState<{ label: string; entry: PreviewEntry } | null>(null);
  useBack(!!feature, () => setFeature(null));
  const openExtra = (x: TownExtra) => {
    setDirectory(false); play('town_bell');
    if (x.open.kind === 'nav') {
      // DEMO-1: a raid statement up on Dungeons would cover what the row opens (Remodel); close it first, as "Back to
      // the dungeon" does (an unopened envelope settles, never lost).
      if (x.open.target.room === 'dungeons') closeStatement();
      x.open.prepare?.(); onGo(x.open.target); return;
    }
    if (x.open.kind === 'call') { x.open.run(); return; }
    const o = x.open; const entry = PREVIEW_ENTRIES.find(e => e.id === o.feature && e.label === o.label);
    if (entry && act) setFeature({ label: x.name, entry });
  };  openExtraRef.current = openExtra;

  const away = stop.b.id === 'elevator' && stop.kind === 'place' ? awaySummary(company, now) : null;
  const take = !!(act && away?.meaningful);
  const lotLine = stop.kind === 'lot' ? `${stop.b.name} ${(stop.f.locked ?? 'opens later').replace(/^Opens/, 'opens')}` : '';
  const sub = stop.kind === 'lot' ? 'More places open as you clear dungeons' : take ? null : stop.f.free && stop.b.id === 'elevator' ? stop.f.free : stop.f.sub;
  const walk = (dir: 1 | -1) => { play('tap'); go(cur + dir); };

  return <section className={`tw${PAINTED ? ' is-painted' : ''}`} aria-label="Town" style={SCENE}>
    <StreetHead title={districtName(stop.b)}
      sub={<span className="tw-line">{cur + 1} of {stops.length} · {sides.total ? <b>{sides.total} to do</b> : 'All caught up'}</span>}
      action={<KitButton variant="outline" className="tw-district" aria-haspopup="dialog" onClick={() => { play('tap'); setDirectory(true); }}
        aria-label={`Directory: every place and what is waiting${sides.total ? `, ${sides.total} to do` : ''}`}>Directory</KitButton>} />
    <div className="tw-scene" onKeyDown={onKey}>
      <div className="tw-sky" aria-hidden="true" />
      {PAINTED && <div className="tw-skyline" ref={skyline} aria-hidden="true"><i className="tw-sl tw-sl-far" /><i className="tw-sl tw-sl-mid" /><i className="tw-sl tw-sl-near" /></div>}
      {!PAINTED && <div className="tw-back" ref={back} aria-hidden="true">
        {[...BACK_ROW, ...BACK_ROW].map((id, k) => { const p = townPiece(id); if (!p) return null;
          return <span key={k} className="tw-bb" style={{ '--ar': (p.w / p.h).toFixed(4), '--bh': `${Math.round(100 * Math.min(1, p.h / 800))}%` } as CSSProperties}>
            {img(townArtUrl(id), 'tw-bb-face')}{p?.lit && img(townArtUrl(id, 'lit'), 'tw-bb-lit', at(p, p.lit))}</span>; })}
      </div>}
      <div className="tw-haze" aria-hidden="true" />
      <div className="tw-curb" aria-hidden="true" />
      <div className="tw-road" ref={road} aria-hidden="true" />
      <div className="tw-wet" aria-hidden="true" />
      {PAINTED && <div className="tw-fog" aria-hidden="true" />}
      <div className="tw-street" ref={street} onScroll={onScroll} onPointerDown={released} onWheel={released} role="group"
        aria-label={`${districtName(stop.b)}: swipe, or use the arrow keys, to walk between places`}>
        {stops.map((s, j) => <Stop key={s.kind === 'lot' ? `lot:${s.b.id}` : s.b.id} s={s} j={j} here={j === cur} near={Math.abs(j - cur) <= 1} load={loaded.current.has(j)}
          fresh={s.kind === 'place' && fresh.includes(s.b.id)} onTap={tapStop} />)}
      </div>
      <div className="tw-bunting" ref={bunting} aria-hidden="true" />
      <div className="tw-vignette" aria-hidden="true" />
      <StreetArrow dir="prev" disabled={cur === 0} count={sides.left} onClick={() => walk(-1)}
        label={`Previous place${sides.left ? `, ${sides.left} to do` : ''}`} />
      <StreetArrow dir="next" disabled={cur === stops.length - 1} count={sides.right} onClick={() => walk(1)}
        label={`Next place${sides.right ? `, ${sides.right} to do` : ''}`} />
    </div>
    <div className={`k-place tw-ticket${stop.kind === 'lot' ? ' is-lot' : ''}${ready ? ' is-ready' : ''}`} aria-live="polite">
      <div className="tw-card-copy" key={`${stop.kind}:${stop.b.id}`}>
        <b className="tw-name">{stop.kind === 'lot' ? 'Empty lot' : stop.b.name}</b>
        <p className="tw-st">{stop.kind === 'lot' ? lotLine : ready ?? stop.f.status}</p>
      </div>
      {stop.kind === 'lot'
        ? <KitButton variant="outline" className="tw-go" onClick={() => { play('tap'); setDirectory(true); }}>Directory</KitButton>
        : <KitButton variant="primary" className="tw-go" data-intro={stop.b.id === 'tavern' ? 'town-tavern' : undefined}
            reason={stop.b.target || stop.b.extra ? undefined : 'Not open yet'} onClick={e => enter(stop.b, e.currentTarget)}>Go in</KitButton>}
      {take && away && <p className="tw-sub tw-take">
        <span className="tw-amt"><UiIcon name="gold" />+{abbreviate(away.gold)} gold</span>
        {away.souls > 0 && <span className="tw-amt"><UiIcon name="soul" />+{abbreviate(away.souls)}</span>}
        {away.gems > 0 && <span className="tw-amt">+{away.gems} gem{away.gems === 1 ? '' : 's'}</span>}
        <KitButton variant="buy" data-town-collect onClick={() => act!(c => collectAll(c, Date.now()), 'coin')}>Collect</KitButton>
      </p>}
      {!take && sub && <p className="tw-sub" key={`sub:${stop.b.id}`}>{sub}</p>}
    </div>
    <Drawer open={directory} onClose={() => setDirectory(false)} title="Town directory">
      <p className="tw-why">Every place on the street, what it says now, and what is waiting.</p>
      {DISTRICTS.map(d => {
        const rows = BUILDINGS.map((b, i) => ({ b, f: facades[i]! })).filter(x => x.b.district === d.id && !x.f.hidden && !(intro && x.f.locked));
        if (!rows.length) return null;
        return <section key={d.id} className="tw-dir" aria-label={d.name}><h3>{d.name}</h3>
          {rows.map(({ b, f }) => {
            const j = stops.findIndex(s => s.kind === 'place' && s.b.id === b.id);
            const face = img(townArtUrl(artIdOf(f.locked ? 'lot' : b.id)), '');
            if (f.locked || j < 0) return <div key={b.id} className="tw-dir-row is-locked" data-closed={b.id}>
              <span className="tw-dir-face" aria-hidden="true">{face}</span><span><b>{b.name}</b><small>{f.locked ?? 'Opens later'}</small></span><span /></div>;
            const t = stops[j]!.todo;
            return <button key={b.id} type="button" className={`tw-dir-row ds-press${j === cur ? ' is-here' : ''}`} data-go={b.id}
              onClick={e => { setDirectory(false); lastPlace = b.id; enter(b, e.currentTarget); }}>{/* the case study: a Directory row opens the place in one tap */}
              <span className="tw-dir-face" aria-hidden="true">{face}</span>
              <span><b>{b.name}</b><small>{f.status}</small></span>
              {t ? <span className="tw-pip" aria-label={`${t} to do`}>{t}</span> : <span />}
            </button>;
          })}
        </section>;
      })}
      {intro && <p className="tw-why">More places open as you clear dungeons.</p>}
      {extras.length > 0 && <section className="tw-dir" aria-label="More in the Town"><h3>More in the Town</h3>
        {extras.map(x => { const t = x.todo(company);
          return <button key={x.id} type="button" className="tw-dir-row tw-dir-extra ds-press" data-extra={x.id} onClick={() => openExtra(x)}>
            <span className="tw-dir-face" aria-hidden="true" /><span><b>{x.name}</b><small>{x.line(company)}</small></span>
            {t ? <span className="tw-pip" aria-label={`${t} to do`}>{t}</span> : <span />}
          </button>; })}
      </section>}
    </Drawer>
    {feature && act && <div className="tw-feature" role="dialog" aria-modal="true" aria-label={feature.label}>
      <div className="tw-feature-bar"><button type="button" className="ds-back ds-press" onClick={() => setFeature(null)} aria-label="Back to Town">‹ Town</button><b>{feature.label}</b></div>
      <div className="tw-feature-body"><Suspense fallback={<p className="tw-why">Opening…</p>}>{feature.entry.render({ company, act, onClose: () => setFeature(null) })}</Suspense></div>
    </div>}
  </section>;
}
