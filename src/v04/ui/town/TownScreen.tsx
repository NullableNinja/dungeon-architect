// Home is the Town hub (the navigation case study, approved by Tommy 2026-12-27; Redesign v2 street art): the painted
// street at the top (swipe or the arrows walk it; the building in the middle opens on a tap), and below it the six
// buildings as cards in a fixed order, each with its status, a badge only when something waits, and its one-tap action
// with the price. The card body opens the building's page (1 tap). The Directory lists the six, and under each the old
// places it took in, each opening directly. Presentation only: every action is an existing engine call or a navigation.
import { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { Drawer, useDrawerHold } from '../paper';
import { play, setTownAmbience } from '../sound';
import { haptic, nope, reducedMotion } from '../system/feel';
import { KitButton, StreetArrow, StreetHead } from '../kit';
import type { NavTarget } from '../rooms';
import type { Act } from '../act';
import type { TownBox, TownPiece } from '../../engine/artLibrary';
import { artIdOf, stageArtId, standsIn, partMotion, townArtUrl, townFile, townPiece, type FacadeState, type TownArtId } from './buildings';
import { withLevels } from './levels';
import { TAVERN_ACT1, duringFirstDungeon, goTaskHub, hubCards, hubShown, startHub, type HubAction, type HubCard, type HubId, type HubLink } from './hub';
import COMPACT from '../../content/town/compact.json'; // docs/93: the compact line's copy
import { TOWN_EXTRAS, type TownExtra } from './extras';
import { PREVIEW_ENTRIES } from '../preview/PreviewHub';
import type { PreviewEntry } from '../preview/types';
import { useBack } from '../nav';
import { featureOn } from '../../engine/features';
import { GO_RAID_IDS, currentGoTask, useCurrentGoTask, usePagePrimary } from '../shell/GoBar'; // K1: one red primary per screen // S7 ClearanceLine (leapfrog)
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
/** The buildings open when the player last saw the Town, per company (a newly opened building unfolds once). */
const openedSeen = new Map<string, string>();
/** The building the player left the Town from (coming back lands there). */
let lastHub: HubId | null = null;
/** Tests start each case fresh. */
export const resetTownMemory = () => { lastHub = null; openedSeen.clear(); };

/** A box on a piece's 2× canvas as percentages of the facade (the facade scales; the overlays stay registered). */
const at = (p: TownPiece, b: TownBox): CSSProperties => ({ left: `${(b.x / p.w) * 100}%`, top: `${(b.y / p.h) * 100}%`, width: `${(b.w / p.w) * 100}%`, height: `${(b.h / p.h) * 100}%` });
const img = (src: string | undefined, className: string, style?: CSSProperties) =>
  src ? <img className={className} src={src} style={style} alt="" loading="lazy" decoding="async" draggable={false} /> : null;

const LIT_LAMP = lampLit();
/** E9 leapfrog (preview): "Expansion on hold: clear rival level N", while the frontier gate holds the next dungeon. Its own chunk. */
const ClearanceLine = lazy(() => import('../system/ClearanceLine'));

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
function FacadeArt({ id, frames, busy, lot, near }: { id: string; frames?: FacadeState['frames']; busy: boolean; lot: boolean; near: boolean }) {
  const piece = townPiece(id); const base = townArtUrl(id);
  if (!base) return null;
  return <>
    {img(base, 'tw-face')}
    {!lot && piece?.lit && img(townArtUrl(id, 'lit'), piece.door ? 'tw-lit is-paint' // S repaint: a full painted lit facade, shown as painted
      : `tw-lit${(piece.lit.w * piece.lit.h) / (piece.w * piece.h) > 0.06 ? ' is-big' : ''}`, at(piece, piece.lit))}
    {!lot && piece && Object.keys(piece.parts ?? {}).map(name => <Part key={name} id={id} piece={piece} name={name} frame={frames?.[name]} busy={busy} />)}
    {near && <span className="tw-refl" aria-hidden="true">{img(base, '')}</span>}
  </>;
}

/** The art a building draws: its own facade, else the lot as a stand-in with its name on the board. */
/** docs/93: the compact Town shows the Act 1 Tavern as itself, dimmed, with its "Under new management" notice. */
const actClosed = (h: HubCard): boolean => h.locked === TAVERN_ACT1 && featureOn('townCompact') && artIdOf(h.art) !== 'lot';
const artOf = (h: HubCard): string => (actClosed(h) ? artIdOf(h.art) : h.locked ? 'lot' : stageArtId(artIdOf(h.art), h.lv?.level)); // BL1: the facade for the building's level
const standIn = (h: HubCard): boolean => !h.locked && (h.art === 'lot' || standsIn(h.art)); // the Mixer and S5 facades stand in until their files land
/** The accessible name: the building, then what its card says (WCAG 2.5.3). */
const hubLabel = (h: HubCard): string => [h.name, h.status, h.badge ? `${h.badge} waiting` : null].filter(Boolean).join('. ');
const actionText = (a: HubAction): string => (a.price ? `${a.label} · ${a.price}` : a.label);

/** One building on the street. Memoised: walking re-renders only the stops whose focus or state changed. */
const Stop = memo(function Stop({ h, j, here, near, load, fresh, onTap }: { h: HubCard; j: number; here: boolean; near: boolean; load: boolean; fresh: boolean; onTap: (j: number, el: HTMLElement) => void }) {
  const lot = !!h.locked; const id = artOf(h);
  const piece = townPiece(id);
  const ar = piece ? piece.w / piece.h : 0.6;
  const vis = piece ? (piece.h - (piece.top ?? 0)) / piece.h : 1;
  return <div className={`tw-slot${here ? ' is-here' : ''}${lot ? ' is-lot' : ''}${near ? ' is-near' : ''}${fresh ? ' is-new' : ''}`} data-stop={j}>
    <button type="button" className="tw-b ds-press" data-b={h.id} tabIndex={here ? 0 : -1}
      style={{ '--ar': ar.toFixed(4), '--vis': vis.toFixed(3) } as CSSProperties}
      aria-label={lot ? `${h.name}: ${h.locked}` : here ? `Go into ${hubLabel(h)}` : `Walk to ${h.name}`} onClick={e => onTap(j, e.currentTarget)}>
      <span className="tw-pool" aria-hidden="true" style={piece?.door ? { left: `${((piece.door.x + piece.door.w / 2) / piece.w) * 100}%` } : undefined} />
      {load && <FacadeArt id={id} frames={h.frames} busy={h.badge > 0} lot={lot} near={near} />}
      {actClosed(h) ? <span className="tw-closed" aria-hidden="true">{TAVERN_ACT1.split(' · ')[0]}</span>
        : (lot || standIn(h)) && <span className="tw-standin" aria-hidden="true">{h.name}</span>}
    </button>
    <span className="tw-lamp" aria-hidden="true" style={LAMP}>{img(townArtUrl('lamp'), '')}{LIT_LAMP && img(LIT_LAMP.u, 'tw-lamp-lit', LIT_LAMP.style)}<i className="tw-glow" /></span>
  </div>;
});

/** A building's card under the street: the body opens its page; the action (when there is one) works right here. */
const HubCardView = memo(function HubCardView({ h, here, ready, onOpen, onAct }: { h: HubCard; here: boolean; ready: string | null;
  onOpen: (h: HubCard, el: HTMLElement) => void; onAct: (h: HubCard, a: HubAction, el: HTMLElement) => void }) {
  const face = townArtUrl(artOf(h));
  const raidBtn = usePagePrimary(GO_RAID_IDS); // one red primary per screen: Defend is secondary while GO is Defend (K1)
  // The lead: the whole card opens the building (its padding too), except its own buttons.
  return <article className={`tw-card${here ? ' is-here' : ''}${h.locked ? ' is-locked' : ''}${ready ? ' is-ready' : ''}`} data-hub={h.id}
    onClick={e => { if (!(e.target as HTMLElement).closest('button')) onOpen(h, e.currentTarget); }}>
    <button type="button" className="tw-card-body ds-press" data-intro={h.id === 'mixer' ? 'town-mixer' : h.id === 'tavern' ? 'town-heroes' : undefined} onClick={e => onOpen(h, e.currentTarget)}>
      <span className="tw-thumb" aria-hidden="true">{face && <img src={face} alt="" loading="lazy" decoding="async" draggable={false} />}
        {(h.locked || standIn(h)) && <i>{h.name}</i>}{h.lv && <b className="tw-lv">Lv {h.lv.level}</b>}</span>
      <span className="tw-card-copy"><b className="tw-name">{h.name}{h.lv && <span className="ds-sr">, level {h.lv.level}</span>}</b><span className={`tw-st${h.lv ? ' is-one' : ''}`}>{ready ?? h.status}</span>{h.lv && <span className="tw-lvline">{h.lv.line}</span>}</span>
      {h.badge > 0 && <span className="tw-pip"><span aria-hidden="true">{h.badge}</span><span className="ds-sr">, {h.badge} waiting</span></span>}
    </button>
    {(h.action || h.chip) && <div className="tw-acts">
      {h.action && <KitButton variant={h.action.kind === 'defend' ? (raidBtn.primary ? 'primary' : 'secondary') : h.action.kind === 'run' ? 'buy' : 'secondary'} className="tw-act" data-act={h.id}
        {...(h.action.kind === 'defend' ? raidBtn.mark : {})} onClick={e => onAct(h, h.action!, e.currentTarget)}>{actionText(h.action)}</KitButton>}
      {h.chip && <button type="button" className="tw-chip ds-press" data-town-collect={h.chip.label === 'Collect' ? '' : undefined}
        onClick={e => onAct(h, h.chip!, e.currentTarget)}><span>{h.chip.label}</span> <b>{h.chip.price}</b></button>}
    </div>}
  </article>;
});

// ---------------------------------------------------------------------------------------------- docs/93: the compact Town
/** A tab's short label (Forge, Office, Notices); the full name stays on the facade sign and the detail card. */
const shortOf = (h: HubCard): string => (COMPACT.short as Record<string, string>)[h.id] ?? h.name;
const waitingText = (n: number): string => COMPACT.waiting.replace('{n}', String(n));
/** The facade pans to a tab in this long (doc 93: ≤ 240 ms, ease-out; none under Reduced motion). */
export const PAN_MS = 220;

/** The compact building line: one tab per building (icon, short label, badge). A tab selects; the arrow keys move along. */
const TownTabs = memo(function TownTabs({ shown, cur, onPick }: { shown: readonly HubCard[]; cur: number; onPick: (j: number) => void }) {
  const line = useRef<HTMLDivElement>(null);
  // the selected tab stays in view when the line scrolls sideways (only if six tabs do not fit)
  useEffect(() => {
    const el = line.current; const t = el?.querySelector<HTMLElement>(`[data-tab="${cur}"]`);
    if (!el || !t || el.scrollWidth <= el.clientWidth) return;
    const l = t.offsetLeft - el.offsetLeft, r = l + t.offsetWidth;
    if (l < el.scrollLeft) el.scrollLeft = l - 8; else if (r > el.scrollLeft + el.clientWidth) el.scrollLeft = r - el.clientWidth + 8;
  }, [cur]);
  const onKey = (e: React.KeyboardEvent) => {
    const last = shown.length - 1;
    const to = e.key === 'ArrowRight' ? Math.min(last, cur + 1) : e.key === 'ArrowLeft' ? Math.max(0, cur - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (to === null) return;
    e.preventDefault(); e.stopPropagation(); onPick(to);
    window.setTimeout(() => line.current?.querySelector<HTMLElement>(`[data-tab="${to}"]`)?.focus({ preventScroll: true }), 0);
  };
  return <div className="tw-tabs" role="tablist" aria-label={COMPACT.lineLabel} ref={line} onKeyDown={onKey}>
    {shown.map((h, j) => { const face = townArtUrl(artOf(h));
      return <button key={h.id} type="button" role="tab" id={`tw-tab-${h.id}`} aria-selected={j === cur} aria-controls="tw-panel" tabIndex={j === cur ? 0 : -1}
        className={`tw-tab ds-press${j === cur ? ' is-here' : ''}${h.locked ? ' is-locked' : ''}`} data-tab={j} data-hub-tab={h.id}
        data-intro={h.id === 'mixer' ? 'town-mixer' : h.id === 'tavern' ? 'town-heroes' : undefined} onClick={() => onPick(j)}>
        <span className="tw-tab-ico" aria-hidden="true">{face && <img src={face} alt="" loading="lazy" decoding="async" draggable={false} />}</span>
        {/* the name is the visible label, then what is not visible ("Tavern, 4 waiting"; axe: label in name) */}
        <span className="tw-tab-label">{shortOf(h)}</span>{h.locked && <span className="ds-sr">, {COMPACT.closed}</span>}
        {h.badge > 0 && <span className="tw-pip"><span aria-hidden="true">{h.badge}</span><span className="ds-sr">, {waitingText(h.badge)}</span></span>}
      </button>; })}
  </div>;
});

/** The one detail card for the selected building (the tabpanel): icon, full name (and level), one status line, and the
 * building's one action in the cream secondary style (GO keeps the only red primary). The card body opens the building. */
function DetailCard({ h, ready, onOpen, onAct }: { h: HubCard; ready: string | null; onOpen: (h: HubCard, el: HTMLElement) => void; onAct: (h: HubCard, a: HubAction, el: HTMLElement) => void }) {
  const face = townArtUrl(artOf(h));
  return <div className="tw-detail" role="tabpanel" id="tw-panel" aria-labelledby={`tw-tab-${h.id}`}>
    <article className={`tw-dcard${h.locked ? ' is-locked' : ''}${ready ? ' is-ready' : ''}`} data-hub={h.id}
      onClick={e => { if (!(e.target as HTMLElement).closest('button')) onOpen(h, e.currentTarget); }}>
      <button type="button" className="tw-card-body ds-press" onClick={e => onOpen(h, e.currentTarget)}>
        <span className="tw-thumb" aria-hidden="true">{face && <img src={face} alt="" loading="lazy" decoding="async" draggable={false} />}
          {(h.locked || standIn(h)) && <i>{h.name}</i>}</span>
        <span className="tw-card-copy"><b className="tw-name">{h.name}{h.lv && <span className="tw-lvchip"><span aria-hidden="true">Lv {h.lv.level}</span><span className="ds-sr">, level {h.lv.level}</span></span>}</b>
          <span className="tw-st">{ready ?? h.status}</span>{h.lv && <span className="tw-lvline">{h.lv.line}</span>}</span>
      </button>
      {(h.action || h.chip) && <div className="tw-acts">
        {h.action && <KitButton variant="secondary" className="tw-act" data-act={h.id} onClick={e => onAct(h, h.action!, e.currentTarget)}>{actionText(h.action)}</KitButton>}
        {h.chip && <button type="button" className="tw-chip ds-press" data-town-collect={h.chip.label === 'Collect' ? '' : undefined}
          onClick={e => onAct(h, h.chip!, e.currentTarget)}><span>{h.chip.label}</span> <b>{h.chip.price}</b></button>}
      </div>}
    </article>
  </div>;
}

export function TownScreen({ company, now, today, onGo, act, onDefend }: { company: CompanyState; now: number; today: string; onGo: (t: NavTarget) => void;
  /** The cards' one-tap actions (Collect, Post idle, Equip best…); without it an action opens its building instead. */ act?: Act;
  /** The Dungeons card's Defend / Resume: the app's own Defend; without it the card opens the Dungeons. */ onDefend?: () => void }) {
  const cards = useMemo(() => hubCards(company, now, today), [company, now, today]);
  // Building levels (docs/92): with the `buildingLevels` switch on, H1's engine adds each card's level and line.
  const shown = useMemo(() => withLevels(hubShown(company, cards), company, now), [company, cards, now]);
  const intro = duringFirstDungeon(company);
  const compact = featureOn('townCompact'); // docs/93
  // docs/93: the Town opens on GO's building, else the last one picked, else Dungeons (the old Town: no GO preference).
  const [current, setCurrent] = useState(() => startHub(shown, lastHub, compact ? goTaskHub(currentGoTask()?.id) : null));
  const cur = Math.min(current, shown.length - 1);
  const here = shown[cur]!;
  const loaded = useRef(new Set<number>());
  for (let k = cur - LOAD_NEAR; k <= cur + LOAD_NEAR; k++) loaded.current.add(k);
  lastHub = here.id;
  const [directory, setDirectory] = useState(false);
  const street = useRef<HTMLDivElement>(null), back = useRef<HTMLDivElement>(null);
  const road = useRef<HTMLDivElement>(null), bunting = useRef<HTMLDivElement>(null), skyline = useRef<HTMLDivElement>(null);

  // Newly opened buildings unfold once (the town fills in as you play), remembered per company for the session.
  const opened = shown.filter(h => !h.locked).map(h => h.id).join(',');
  const was = openedSeen.get(company.seed);
  const fresh = was === undefined ? [] : opened.split(',').filter(id => id && !was.split(',').includes(id));
  // E6: a building that opens with something free there (the walkthrough's Tavern at b4, its free hire) takes the
  // street to it, so its coach mark rings a building on screen (the first stop is chosen only at mount).
  useEffect(() => {
    if (fresh.length) {
      play('building_open'); haptic('light', street.current);
      const j = shown.findIndex(h => fresh.includes(h.id) && h.action?.price === 'Free');
      if (j >= 0 && j !== curRef.current) goRef.current(j, false);
    }
    openedSeen.set(company.seed, opened);
  }, [opened, company.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  // doc 62 §2: the street's quiet bed plays only while the Town is on screen (and the Sound setting is on)
  useEffect(() => { setTownAmbience(true); return () => setTownAmbience(false); }, []);

  // ------------------------------------------------------------------ the strip: native scroll-snap, parallax by refs
  const curRef = useRef(cur); curRef.current = cur;
  const compactRef = useRef(compact); compactRef.current = compact;
  // docs/93: the facade pans to a tab in PAN_MS, ease-out (the browser's smooth scroll takes longer); snap waits meanwhile.
  const panning = useRef(0);
  const pan = useCallback((el: HTMLElement, x: number, ms: number) => {
    cancelAnimationFrame(panning.current);
    if (!ms || typeof requestAnimationFrame !== 'function') { el.scrollLeft = x; return; }
    const from = el.scrollLeft, t0 = performance.now();
    el.style.scrollSnapType = 'none';
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3;
      el.scrollLeft = from + (x - from) * e;
      if (k < 1) panning.current = requestAnimationFrame(step); else { el.style.scrollSnapType = ''; panning.current = 0; }
    };
    panning.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => () => cancelAnimationFrame(panning.current), []);
  const target = useRef<number | null>(null); // a step in flight (arrows, keys): the focus waits for it
  const width = () => street.current?.querySelector<HTMLElement>('.tw-slot')?.offsetWidth || 0;
  const parallax = useCallback((x: number) => {
    if (back.current) back.current.style.transform = `translate3d(${-x * PARALLAX.back}px,0,0)`;
    if (road.current) road.current.style.backgroundPositionX = `${-x * PARALLAX.road}px`;
    if (bunting.current) bunting.current.style.backgroundPositionX = `${-x * PARALLAX.bunting}px`;
    const sl = skyline.current;
    if (sl) { sl.style.setProperty('--sx-far', `${-x * PARALLAX.far}px`); sl.style.setProperty('--sx-mid', `${-x * PARALLAX.mid}px`); sl.style.setProperty('--sx-near', `${-x * PARALLAX.near}px`); }
  }, []);
  // E7: the street's music lifts while walking and settles 250 ms after the strip stops; a step as each building snaps in.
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
      const i = Math.max(0, Math.min(shown.length - 1, Math.round(el.scrollLeft / w)));
      if (target.current !== null && i !== target.current) return;
      target.current = null;
      if (i !== curRef.current) setCurrent(i);
    });
  }, [shown.length, parallax]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  /** Step to building `i`: the strip glides there (or jumps, under Reduced motion). */
  const go = useCallback((i: number, smooth = true) => {
    const to = Math.max(0, Math.min(shown.length - 1, i));
    const el = street.current; const w = width();
    setCurrent(to);
    if (el && w && compactRef.current) { target.current = to; pan(el, to * w, smooth && !reducedMotion() ? PAN_MS : 0); }
    else if (el && w && typeof el.scrollTo === 'function') {
      target.current = to;
      el.scrollTo({ left: to * w, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
    }
    window.setTimeout(() => { if (target.current === to) target.current = null; }, 900);
  }, [shown.length]);
  const goRef = useRef(go); goRef.current = go;
  useLayoutEffect(() => {
    const el = street.current; const w = width();
    if (el && w) { el.scrollLeft = cur * w; parallax(el.scrollLeft); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const released = () => { target.current = null; moved.current = true; };
  const onKey = (e: React.KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? shown.length - 1 : null;
    if (to === null) return;
    moved.current = true; e.preventDefault(); play('tap'); go(to);
    window.setTimeout(() => street.current?.querySelector<HTMLElement>(`[data-stop="${Math.max(0, Math.min(shown.length - 1, to))}"] .tw-b`)?.focus({ preventScroll: true }), 0);
  };

  // ------------------------------------------------------------------ going in, and the one-tap actions
  const onGoRef = useRef(onGo); onGoRef.current = onGo;
  /** Close a raid statement up on Dungeons, as "Back to the dungeon" does (an unopened envelope settles, never lost). */
  const closeStatement = () => { if (company.lastOutcome && act) act(c => settlePettyCash(dismissOutcome(c)), 'tap'); };
  const [feature, setFeature] = useState<{ label: string; entry: PreviewEntry } | null>(null);
  useBack(!!feature, () => setFeature(null));
  useDrawerHold(!!feature); // E4b: counts as an open sheet, so the GO bar's ‹ Back is live over it in the Town (and battle playback waits)
  const openExtra = (x: TownExtra) => {
    setDirectory(false); play('town_bell');
    if (x.open.kind === 'nav') {
      // DEMO-1: a raid statement up on Dungeons would cover what the link opens (Remodel); close it first.
      if (x.open.target.room === 'dungeons') closeStatement();
      x.open.prepare?.(); onGo(x.open.target); return;
    }
    if (x.open.kind === 'call') { x.open.run(); return; }
    const o = x.open; const entry = PREVIEW_ENTRIES.find(e => e.id === o.feature && e.label === o.label);
    if (entry && act) setFeature({ label: x.name, entry });
  };
  /** Somewhere the Town sends you: a statement up on Dungeons closes first unless Dungeons itself is what you opened. */
  const navigate = (t: NavTarget, prepare?: () => void, keepStatement = false) => {
    if (t.room === 'dungeons' && !keepStatement) closeStatement();
    play('town_bell'); prepare?.(); onGoRef.current(t); // the shop-door bell as the player goes in
  };
  const openHub = (h: HubCard, el: HTMLElement) => {
    if (h.locked) { nope(el); return; }
    lastHub = h.id; haptic('light', el);
    if (h.extra) { const x = TOWN_EXTRAS.find(e => e.id === h.extra); if (x) openExtra(x); return; }
    if (h.target) navigate(h.target, undefined, h.id === 'dungeons'); else nope(el);
  };
  const openLink = (h: HubCard, l: HubLink, el: HTMLElement) => {
    setDirectory(false); lastHub = h.id; haptic('light', el);
    if (l.extra) { openExtra(l.extra); return; }
    const b = l.place!;
    if (b.extra) { const x = TOWN_EXTRAS.find(e => e.id === b.extra); if (x) openExtra(x); return; }
    if (b.target) navigate(b.target, b.prepare); else nope(el);
  };
  const doAction = (h: HubCard, a: HubAction, el: HTMLElement) => {
    lastHub = h.id; haptic('light', el);
    if (a.kind === 'run') { if (act) act(c => a.run(c, Date.now()), a.sound); else if (h.target) navigate(h.target); return; }
    if (a.kind === 'defend') { play('tap'); if (onDefend) onDefend(); else navigate({ room: 'dungeons' }, undefined, true); return; }
    if (a.kind === 'nav') { navigate(a.target, a.prepare); return; }
    const x = TOWN_EXTRAS.find(e => e.id === a.extra); if (x) openExtra(x);
  };
  const openHubRef = useRef(openHub); openHubRef.current = openHub;
  const doActionRef = useRef(doAction); doActionRef.current = doAction;
  const onOpen = useCallback((h: HubCard, el: HTMLElement) => openHubRef.current(h, el), []);
  const onAct = useCallback((h: HubCard, a: HubAction, el: HTMLElement) => doActionRef.current(h, a, el), []);
  const shownRef = useRef(shown); shownRef.current = shown;
  const tapStop = useCallback((j: number, el: HTMLElement) => {
    if (j !== curRef.current) { play('tap'); go(j); return; } // a neighbour peeking in: walk to it
    openHubRef.current(shownRef.current[j]!, el);
  }, [go]);

  useCue(`town:${here.id}`, 'street_step');
  // E1b (doc 70 §3.6.6): "Ready for Dungeon N · it pays ×…" on the Dungeons card, under economy v2 only. The read runs
  // scratch raids, so it is taken after the Town has drawn, not during the render.
  const [ready, setReady] = useState<string | null>(null);
  useEffect(() => {
    if (!ECON_V2.enabled) { setReady(null); return; }
    const t = window.setTimeout(() => { try { const r = readyForNext(company); setReady(r.ready ? r.text : null); } catch { setReady(null); } }, 0);
    return () => window.clearTimeout(t);
  }, [company]);
  const total = shown.reduce((n, h) => n + h.badge, 0);
  const left = shown.slice(0, cur).reduce((n, h) => n + h.badge, 0), right = shown.slice(cur + 1).reduce((n, h) => n + h.badge, 0);
  const walk = (dir: 1 | -1) => { moved.current = true; play('tap'); go(cur + dir); };
  // docs/93: on a cold open GO names its task after the Town has drawn; the Town takes it once, unless the player has
  // already moved (a tab, an arrow, a swipe). Later changes to GO's task never move the street.
  const goTask = useCurrentGoTask();
  const goAdopted = useRef(!compact || !!currentGoTask());
  const moved = useRef(false);
  useEffect(() => {
    if (goAdopted.current || !goTask) return;
    goAdopted.current = true;
    const id = goTaskHub(goTask.id); const j = id ? shownRef.current.findIndex(h => h.id === id) : -1;
    if (j >= 0 && !moved.current && j !== curRef.current) go(j, false);
  }, [goTask, go]);
  const pickTab = useCallback((j: number) => { moved.current = true; if (j === curRef.current) return; play('tap'); lastHub = shownRef.current[j]?.id ?? lastHub; go(j); }, [go]);

  return <section className={`tw${PAINTED ? ' is-painted' : ''}${compact ? ' is-compact' : ''}`} aria-label="Town" style={SCENE}>
    <StreetHead title="Town" sub={<span className="tw-line">{total ? <b>{total} waiting</b> : 'All caught up'}</span>}
      action={<KitButton variant="outline" className="tw-district" aria-haspopup="dialog" onClick={() => { play('tap'); setDirectory(true); }}
        aria-label={`Directory: every building and what is inside${total ? `, ${total} waiting` : ''}`}>Directory</KitButton>} />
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
        aria-label="The street: swipe, or use the arrow keys, to walk between buildings">
        {shown.map((h, j) => <Stop key={h.id} h={h} j={j} here={j === cur} near={Math.abs(j - cur) <= 1} load={loaded.current.has(j)} fresh={fresh.includes(h.id)} onTap={tapStop} />)}
      </div>
      <div className="tw-bunting" ref={bunting} aria-hidden="true" />
      <div className="tw-vignette" aria-hidden="true" />
      <StreetArrow dir="prev" disabled={cur === 0} count={left} onClick={() => walk(-1)} label={`Previous building${left ? `, ${left} waiting` : ''}`} />
      <StreetArrow dir="next" disabled={cur === shown.length - 1} count={right} onClick={() => walk(1)} label={`Next building${right ? `, ${right} waiting` : ''}`} />
    </div>
    {compact ? <div className="tw-compact">
      <TownTabs shown={shown} cur={cur} onPick={pickTab} />
      <DetailCard h={here} ready={here.id === 'dungeons' && !company.raid ? ready : null} onOpen={onOpen} onAct={onAct} />
      {here.id === 'dungeons' && featureOn('leapfrog') && <div className="tw-clearance"><Suspense fallback={null}>
        <ClearanceLine company={company} onOpen={() => navigate({ room: 'tavern', section: 'competitor' })} /></Suspense></div>}
      {intro && <p className="tw-why tw-more">More buildings open as you clear dungeons.</p>}
    </div> : <div className="tw-hub" aria-label="Buildings">
      {featureOn('leapfrog') && <div className="tw-clearance"><Suspense fallback={null}>
        <ClearanceLine company={company} onOpen={() => navigate({ room: 'tavern', section: 'competitor' })} /></Suspense></div>}
      {shown.map(h => <HubCardView key={h.id} h={h} here={h.id === here.id} ready={h.id === 'dungeons' && !company.raid ? ready : null} onOpen={onOpen} onAct={onAct} />)}
      {intro && <p className="tw-why tw-more">More buildings open as you clear dungeons.</p>}
    </div>}
    <Drawer open={directory} onClose={() => setDirectory(false)} title="Town directory">
      <p className="tw-why">The six buildings, what is waiting, and everything inside each one.</p>
      {shown.map(h => <section key={h.id} className="tw-dir" aria-label={h.name}>
        <button type="button" className={`tw-dir-row ds-press${h.id === here.id ? ' is-here' : ''}${h.locked ? ' is-locked' : ''}`} data-go={h.id}
          onClick={e => { setDirectory(false); openHub(h, e.currentTarget); }}>
          <span className="tw-dir-face" aria-hidden="true">{img(townArtUrl(artOf(h)), '')}</span>
          <span><b>{h.name}{h.lv && <span className="tw-lv"> Lv {h.lv.level}</span>}</b><small>{h.status}</small>{h.lv && <small className="tw-lvline">{h.lv.line}</small>}</span>
          {h.badge ? <span className="tw-pip" aria-label={`${h.badge} waiting`}>{h.badge}</span> : <span />}
        </button>
        {h.links.length > 0 && <div className="tw-dir-links">
          {h.links.map(l => <button key={l.id} type="button" className="tw-dir-link ds-press" data-go={l.id} onClick={e => openLink(h, l, e.currentTarget)}>
            {l.name}{l.line && <span className="ds-sr">: {l.line}</span>}{l.todo ? <span className="tw-pip"><span aria-hidden="true">{l.todo}</span><span className="ds-sr">, {l.todo} waiting</span></span> : null}</button>)}
        </div>}
      </section>)}
      {intro && <p className="tw-why">More buildings open as you clear dungeons.</p>}
    </Drawer>
    {feature && act && <div className="tw-feature" role="dialog" aria-modal="true" aria-label={feature.label}>
      <div className="tw-feature-bar">{/* K1's phase 3 (one back pattern): under the GO bar its ‹ Back closes this (useBack above) */}
        <b>{feature.label}</b></div>
      <div className="tw-feature-body"><Suspense fallback={<p className="tw-why">Opening…</p>}>{feature.entry.render({ company, act, onClose: () => setFeature(null) })}</Suspense></div>
    </div>}
  </section>;
}
