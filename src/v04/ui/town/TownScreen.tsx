// Home is the Town (Package B §2, Package D §5; Tommy: "home would be the town and would let you scroll left / right on
// a paper surface and interact with the different buildings like a blacksmith / forge / tavern"). A paper street you
// drag with momentum and snap; each building opens an existing screen; facades carry live counts and filling bars;
// closed departments are fenced lots that fill in as the dungeons that open them are cleared. Presentation only.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { Drawer } from '../paper';
import { v05File } from '../artFiles';
import { play } from '../sound';
import { haptic, nope } from '../system/feel';
import { Badge, Icon, Meter } from '../system/primitives';
import type { NavTarget } from '../rooms';
import { BUILDINGS, buildingLabel, DISTRICTS, facadeOf, LOT_ART, stickerUrl, TOWN_ART, townArtUrl, type Building, type FacadeState } from './buildings';
import { PARALLAX, useStreet } from './street';
import './town.css';

/** Design height of the street scene; the scene scales to the room between the HUD and the bar. */
const DESIGN_H = 640;
const GAP = 22, EDGE = 40, SIGN_W = 74;
/** Two monsters stroll the sidewalk (existing strips; the first frame of each). */
const walkerUrl = (id: string) => { const u = v05File('monsters', id); return u ? `url(${u})` : 'none'; };
const WALKERS = { '--tw-walker-1': walkerUrl('imp_marketing_a_01'), '--tw-walker-2': walkerUrl('goblin_grunt_a_02'),
  // the kraft cardstock of the road (theme library; doc 59's road strip replaces it)
  '--tw-kraft': (() => { const u = v05File('theme', 'paper_kraft'); return u ? `url(${u})` : 'none'; })() } as CSSProperties;
/** The buildings open when the player last walked the street, per company (the unfold beat). */
const openedSeen = new Map<string, string>();
/** The building the player left the Town at (coming back lands there; Package B). */
let lastStop = 1;
type Item = { kind: 'sign'; district: string; x: number } | { kind: 'building'; b: Building; x: number; w: number; h: number };

/** The street in design px: a signpost at each district, then its buildings; stops are the buildings' centres. */
export function streetLayout(): { items: Item[]; width: number; stops: number[] } {
  const items: Item[] = []; const stops: number[] = [];
  let x = EDGE;
  for (const d of DISTRICTS) {
    items.push({ kind: 'sign', district: d.name, x }); x += SIGN_W + GAP;
    for (const b of BUILDINGS.filter(q => q.district === d.id)) {
      const a = TOWN_ART[b.id];
      items.push({ kind: 'building', b, x, w: a.w, h: a.h }); stops.push(x + a.w / 2); x += a.w + GAP;
    }
  }
  return { items, width: x + EDGE, stops };
}

function StandIn({ b, locked }: { b: Building; locked: boolean }) {
  const a = TOWN_ART[b.id]; const s = a.standIn;
  if (locked) return <span className="tw-lot" aria-hidden="true"><span className="tw-fence" /><span className="tw-soon"><Icon name="lock" /></span></span>;
  const art = townArtUrl(b.id);
  if (art) return <img className="tw-art" src={art} width={a.w} height={a.h} alt="" loading="lazy" decoding="async" draggable={false} />;
  const sticker = stickerUrl(s.sticker);
  const style = { '--wall': `var(--v9-${s.wall})`, '--roof': `var(--v9-${s.roofTone})`, '--trim': `var(--v9-${s.trim})`, '--cols': Math.max(1, s.cols) } as CSSProperties;
  return <span className="tw-fac" data-roof={s.roof} style={style} aria-hidden="true">
    <span className="tw-roof" /><span className="tw-body" />
    {s.cols > 0 && <span className="tw-wins">{Array.from({ length: s.cols * s.rows }, (_, i) => <i key={i} className={(i * 7 + a.w) % 3 ? 'is-lit' : undefined} />)}</span>}
    {s.roof !== 'none' && <span className="tw-door" />}
    {(b.id === 'tavern' || b.id === 'forge') && <span className="tw-smoke"><i /><i /><i /></span>}
    {sticker && <img className="tw-sticker" src={sticker} alt="" loading="lazy" decoding="async" draggable={false} />}
  </span>;
}

/** One building. Memoised: walking the street re-renders only the facades whose focus or state changed. */
const Facade = memo(function Facade({ b, f, x, w, h, current, fresh, onOpen, onFocusMe }: { b: Building; f: FacadeState; x: number; w: number; h: number; current: boolean; fresh: boolean; onOpen: (b: Building, el: HTMLElement) => void; onFocusMe: (b: Building) => void }) {
  const locked = !!f.locked;
  const box = locked ? LOT_ART : { w, h };
  return <button type="button" className={`tw-b ds-press${locked ? ' is-locked' : ''}${fresh ? ' is-new' : ''}`} data-b={b.id}
    style={{ left: x + (w - box.w) / 2, width: box.w, height: box.h }} tabIndex={current ? 0 : -1} aria-label={buildingLabel(b, f)}
    aria-disabled={locked || undefined} onClick={e => onOpen(b, e.currentTarget)} onFocus={() => onFocusMe(b)}>
    <StandIn b={b} locked={locked} />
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
  const facades = useMemo(() => BUILDINGS.map(b => facadeOf(b, company, now, today)), [company, now, today]);
  const view = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLDivElement>(null), far = useRef<HTMLDivElement>(null), mid = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const scaleRef = useRef(1); scaleRef.current = scale;
  const [current, setCurrent] = useState(() => lastStop); // the building you left the Town at; the first visit opens on the Tavern
  const [directory, setDirectory] = useState(false);
  // Newly opened buildings unfold once (the town fills in as dungeons are cleared).
  const opened = BUILDINGS.map((b, i) => (facades[i]!.locked ? '' : b.id)).filter(Boolean).join(',');
  // Remembered per company for the session, so a building opened by a clear on the Dungeons tab unfolds when the
  // player next walks the street (the first look of a session only records what is open).
  const was = openedSeen.get(company.seed);
  const fresh = was === undefined ? [] : opened.split(',').filter(id => id && !was.split(',').includes(id));
  useEffect(() => { if (fresh.length) { play('stamp'); haptic('light', view.current); } openedSeen.set(company.seed, opened); }, [opened, company.seed]); // eslint-disable-line react-hooks/exhaustive-deps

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
  useLayoutEffect(() => {
    const fit = () => { const h = view.current?.clientHeight ?? DESIGN_H; setScale(Math.max(0.7, Math.min(1.1, h / DESIGN_H))); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);
  // A new scale moves every stop: keep the same building in the middle.
  const currentRef = useRef(current); currentRef.current = current; lastStop = current;
  useLayoutEffect(() => { api.glideTo(currentRef.current, 0); }, [scale, api]);

  const facadesRef = useRef(facades); facadesRef.current = facades;
  const onGoRef = useRef(onGo); onGoRef.current = onGo;
  const open = useCallback((b: Building, el: HTMLElement) => {
    const f = facadesRef.current[BUILDINGS.indexOf(b)]!;
    if (f.locked || !b.target) { nope(el); return; }
    haptic('light', el); onGoRef.current(b.target);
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
    <div className="tw-view" ref={view} onKeyDown={onKey} role="group" aria-label="The street: drag, or use the arrow keys, to walk between buildings">
      <div className="tw-sky" aria-hidden="true"><span className="tw-glow" /></div>
      <div className="tw-layer tw-far" ref={far} aria-hidden="true" style={{ width: layout.width * scale * PARALLAX.far + 480 }}><span className="tw-volcano" /><span className="tw-ridge" /></div>
      <div className="tw-layer tw-mid" ref={mid} aria-hidden="true" style={{ width: layout.width * scale * PARALLAX.mid + 480 }}>
        <span className="tw-banner">Hellmouth Business Park</span>
        {[60, 210, 420, 640, 860, 1080, 1290].map((l, i) => <span key={l} className="tw-tower" style={{ left: l, height: 110 + (i % 3) * 34 }} />)}
      </div>
      <div className="tw-layer tw-street" ref={street} style={{ width: layout.width * scale }}>
        <div className="tw-scale" style={{ width: layout.width, transform: `scale(${scale})`, ...WALKERS }}>
          <div className="tw-road" aria-hidden="true" />
          {layout.items.map((it, i) => it.kind === 'sign'
            ? <span key={`s${i}`} className="tw-post" style={{ left: it.x }} aria-hidden="true"><b>{it.district}</b></span>
            : <Facade key={it.b.id} b={it.b} f={facades[BUILDINGS.indexOf(it.b)]!} x={it.x} w={it.w} h={it.h} current={BUILDINGS.indexOf(it.b) === current}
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
          <span className="tw-dir-face" aria-hidden="true">{(() => { const u = stickerUrl(TOWN_ART[x.id].standIn.sticker); return u ? <img src={u} alt="" loading="lazy" /> : null; })()}</span>
          <span><b>{x.name}</b><small className={facades[i]!.free && !facades[i]!.locked ? 'is-free' : undefined}>{facades[i]!.locked ?? (facades[i]!.free ? `${facades[i]!.free} · ${facades[i]!.status}` : facades[i]!.status)}</small></span>
          {facades[i]!.locked ? <Badge kind="lock" /> : facades[i]!.free ? <Badge kind="dot" /> : null}
        </button>))}
      </section>)}
    </Drawer>
  </section>;
}
