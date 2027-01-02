/**
 * S7, M6 groundwork (DA-055): the world map, the game's hub. A portrait map that scrolls up and down (no pinch, no pan
 * sideways) with one place per mode. Each place is a button that opens its mode and shows its live state; a place whose
 * mode the host has not mounted yet says so and opens nothing. No GO button, no "recommended" mark, no countdown: the
 * player picks (DA-055), and the map keeps its scroll position for the session, so coming back lands where they left.
 *
 * Art: the production Town facades (v05 town set, through artFiles) and the Town's sky and skyline. Placeholder-first:
 * positions and the ground are plain CSS until A1's world art exists (docs/104).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { v05File } from '../../v04/ui/artFiles';
import { ART_LIBRARY } from '../../v04/engine/artLibrary';
import { PLACES, placeMeta, type PlaceId, type PlaceState, type WorldMode } from './places';
import { JournalButton, journalIcon } from './Journal';
import { JournalPaper } from './JournalPaper';
import { WelcomeBack, WelcomeSlot, type WelcomeProps } from './WelcomeSlot';
import { awayFromSaves, awayLines, type AwayLine } from '../../away';
import { installPresence, markWelcomed, welcomeDue } from './presence';
import type { StoryThread } from './threads';
import { markJournalRead, newWorld, placesOf, readFacts, readWorld, serializeWorld, threadsOf, WORLD_KEY, type WorldFacts, type WorldState } from '../engine/world';
import { guildCombatPort } from '../../guild/combat';
import { sharedRoster } from '../../shift/ui/wallet';
import { UNLOCKS } from '../engine/content';
import type { KV } from '../../shift/ui/store';
import './world.css';

const town = (stem: string): string | undefined => v05File('town', stem);

/** Every image the map can show, for the shift build's art list (K1's shiftArt.test.tsx). */
export function worldArtUrls(): string[] {
  const stems = ['sky-base', 'skyline-far-base', 'skyline-mid-base', 'skyline-near-base', 'fog-base', 'lamp-base',
    ...PLACES.flatMap(p => [`${p.art}-base`, `${p.art}-lit`, ...(p.prop ? [`${p.prop}-base`] : [])])];
  return [...stems.map(town), journalIcon()].filter((u): u is string => !!u);
}

type Box = { x: number; y: number; w: number; h: number };
/** A box on a facade's canvas as percentages, so the lit windows stay registered as the facade scales (as the Town does). */
const box = (p: { w: number; h: number }, b: Box): React.CSSProperties => ({ left: `${(b.x / p.w) * 100}%`, top: `${(b.y / p.h) * 100}%`, width: `${(b.w / p.w) * 100}%`, height: `${(b.h / p.h) * 100}%` });

let keptScroll = 0; // the session's scroll position (module scope: survives the map unmounting while a mode is open)

export interface WorldMapProps {
  places: PlaceState[];
  /** The modes the host can open. A place whose mode is missing reads "Not open yet". */
  open: Partial<Record<WorldMode, () => void>>;
  title?: string;
  /** The story threads (DA-056). With them, the header carries the journal book; without, no book. */
  journal?: StoryThread[];
  /** Called when the player opens the journal (the host marks what they have now seen). */
  onJournalOpen?: () => void;
  /** Places opened since the player last went there: a small "New" chip until first visited. */
  fresh?: PlaceId[];
  /** The player went into a place (the host records the visit). */
  onVisit?: (id: PlaceId) => void;
  /** The shared adventure wallet (Gold), shown in the header when given. */
  gold?: number;
  /** The Welcome-back card, when a return is due (World decides): drawn at the top of the map, in the page's flow. */
  welcome?: React.ReactNode;
}

export function WorldMap({ places, open, title = 'The Town', journal, onJournalOpen, fresh = [], onVisit, gold, welcome }: WorldMapProps) {
  // The threads as they were when the journal opened, so "New" stays on what was new while the player reads it.
  const [reading, setReading] = useState<StoryThread[] | null>(null);
  const book = useRef<HTMLButtonElement>(null);
  const closeJournal = useCallback(() => { setReading(null); book.current?.focus({ preventScroll: true }); }, []);
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const el = scroller.current; if (el) el.scrollTop = keptScroll; }, []);
  const keep = () => { if (scroller.current) keptScroll = scroller.current.scrollTop; };
  const sky = town('sky-base');
  return <main className="wm" data-screen="world">
    <header className="wm-top"><h1 className="wm-title">{title}</h1>
      {gold !== undefined && <span className="wm-gold" data-wallet>{Math.floor(gold).toLocaleString('en-US')} Gold</span>}
      {journal && <JournalButton fresh={journal.filter(t => t.fresh && !t.closed).length} onOpen={() => { setReading(journal); onJournalOpen?.(); }} btnRef={book} />}</header>
    <div className="wm-scroll" ref={scroller} onScroll={keep}>
      <div className="wm-map" style={sky ? { '--wm-sky': `url("${sky}")` } as React.CSSProperties : undefined}>
        <div className="wm-skyline" aria-hidden="true">
          {(['far', 'mid', 'near'] as const).map(l => { const u = town(`skyline-${l}-base`); return u ? <img key={l} className={`wm-skyline-${l}`} src={u} alt="" draggable={false} /> : null; })}
        </div>
        {welcome && <WelcomeSlot>{welcome}</WelcomeSlot>}
        <ul className="wm-places">
          {drawOrder(places).map((p, i) => <Place key={p.id} p={p} side={i % 2 ? 'right' : 'left'} isNew={fresh.includes(p.id)} onOpen={open[p.mode]} onBefore={() => { keep(); onVisit?.(p.id); }} />)}
        </ul>
      </div>
    </div>
    {reading && <JournalPaper threads={reading} onClose={closeJournal} />}
  </main>;
}

/**
 * The map's drawing order, fixed (the lead's ruling on K1's new-player walk, M8 item 12): players learn where things are,
 * so places never move as they unlock. The Gate comes first, so a new town's first screen holds it (Q3's fold fix). Sides
 * alternate by position, so the road still winds. Not a ranking.
 */
export const MAP_ORDER: readonly PlaceId[] = ['gate', 'road', 'forge', 'guild', 'district'];
export function drawOrder(places: PlaceState[]): PlaceState[] {
  const at = (p: PlaceState) => { const i = MAP_ORDER.indexOf(p.id); return i < 0 ? MAP_ORDER.length : i; };
  return [...places].sort((a, b) => at(a) - at(b));
}

function Place({ p, side, isNew, onOpen, onBefore }: { p: PlaceState; side: 'left' | 'right'; isNew: boolean; onOpen?: () => void; onBefore: () => void }) {
  const m = placeMeta(p.id);
  const baseUrl = town(`${m.art}-base`), lit = p.busy && !p.locked ? town(`${m.art}-lit`) : undefined, prop = m.prop ? town(`${m.prop}-base`) : undefined;
  const closed = !onOpen || !!p.locked;
  const piece = ART_LIBRARY.town?.[m.art];
  return <li className={`wm-place wm-place--${p.id} is-${side}${p.busy ? ' is-busy' : ''}${closed ? ' is-closed' : ''}${p.locked ? ' is-locked' : ''}`}>
    <button type="button" className="wm-hit" data-place={p.id} data-mode={p.mode} aria-disabled={closed || undefined}
      onClick={() => { if (closed || !onOpen) return; onBefore(); onOpen(); }}>
      <span className="wm-art" aria-hidden="true">
        {baseUrl ? <span className="wm-fac" style={piece ? { aspectRatio: `${piece.w} / ${piece.h}`, '--ar': piece.w / piece.h } as React.CSSProperties : undefined}>
          <img className="wm-facade" src={baseUrl} alt="" draggable={false} />
          {lit && piece?.lit && <img className="wm-lit" src={lit} alt="" draggable={false} style={box(piece, piece.lit)} />}
        </span> : <i className="wm-standin" />}
        {prop && <img className="wm-prop" src={prop} alt="" draggable={false} />}
      </span>
      <span className="wm-sign">
        <b className="wm-name">{p.name}</b>
        {isNew && !closed && <span className="wm-chip is-new" data-new-place>New</span>}
        <span className="wm-line">{p.locked ?? (onOpen ? p.line : 'Not open yet')}</span>
        {p.flag && !closed && <span className="wm-chip">{p.flag}</span>}
      </span>
    </button>
  </li>;
}

/**
 * The map on real saves, through H1's world engine: the places (unlocks applied; the Guild's return through its combat
 * port), the journal's threads, the shared wallet (K1's `sharedRoster`) and which newly opened places the player has not
 * been to yet. Read on mount, every 30 s (the Guild's "back in N min"), and whenever the page comes back into view.
 * Writes: the journal read (`markJournalRead`, `da:world:1`) and the places visited (`VISITED_KEY`), once each.
 */
export function World({ kv, open, title, Welcome = WelcomeBack }: { kv: KV; open: WorldMapProps['open']; title?: string;
  /** The Welcome-back card (default: S5's AwayCard; tests may pass the stand-in). */ Welcome?: (p: WelcomeProps) => React.ReactNode }) {
  const read = () => {
    const facts: WorldFacts = readFacts(kv, { now: Date.now(), guildPort: guildCombatPort }), world = worldOf(kv);
    const gold = (() => { try { return sharedRoster(kv).state.gold; } catch { return undefined; } })();
    return { places: withFacts(placesOf(facts), facts), threads: threadsOf(facts, world), facts, world, gold, visited: visitedOf(kv) };
  };
  const [view, setView] = useState(read);
  // After an hour or more away, once per return (presence.ts): marked welcomed as soon as it shows.
  const [away, setAway] = useState<{ ms: number; lines: AwayLine[] } | null>(null);
  const checkWelcome = () => {
    const now = Date.now(), due = welcomeDue(kv, now);
    if (due === null) return;
    markWelcomed(kv); // this return is settled either way
    const lines = (() => { try { return awayLines(awayFromSaves(kv, now)); } catch { return []; } })();
    if (lines.length) setAway({ ms: due, lines });
  };
  useEffect(() => { installPresence(kv); checkWelcome(); }, [kv]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const again = () => { if (document.visibilityState === 'visible') { setView(read()); checkWelcome(); } };
    const tick = window.setInterval(again, 30_000);
    document.addEventListener('visibilitychange', again); window.addEventListener('focus', again);
    return () => { window.clearInterval(tick); document.removeEventListener('visibilitychange', again); window.removeEventListener('focus', again); };
  }, [kv]); // eslint-disable-line react-hooks/exhaustive-deps
  const seen = () => {
    const world = markJournalRead(view.world, view.facts);
    if (world === view.world) return;
    try { kv.setItem(WORLD_KEY, serializeWorld(world)); } catch { /* storage full or blocked: read again next time */ }
    setView(v => ({ ...v, world, threads: threadsOf(v.facts, world) }));
  };
  const visit = (id: PlaceId) => {
    if (view.visited.includes(id)) return;
    const visited = [...view.visited, id];
    try { kv.setItem(VISITED_KEY, JSON.stringify(visited)); } catch { /* shown as new again next time */ }
    setView(v => ({ ...v, visited }));
  };
  return <WorldMap places={view.places} open={open} title={title} journal={view.threads} onJournalOpen={seen}
    fresh={freshPlaces(view.places, view.visited)} onVisit={visit} gold={view.gold}
    welcome={away ? <Welcome awayMs={away.ms} lines={away.lines} facts={view.facts} onClose={() => setAway(null)} /> : undefined} />;
}

/** The places the player has gone into (the map's own record until the world save carries it). */
export const VISITED_KEY = 'da:world:visited:1';
const visitedOf = (kv: KV): PlaceId[] => {
  try { const v: unknown = JSON.parse(kv.getItem(VISITED_KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is PlaceId => typeof x === 'string') : []; } catch { return []; }
};
/** "New" on a place that opened during play (not one open from the start) until the player first goes in. */
export const freshPlaces = (places: PlaceState[], visited: PlaceId[]): PlaceId[] =>
  places.filter(p => !p.locked && UNLOCKS[p.id].when.t !== 'always' && !visited.includes(p.id)).map(p => p.id);
/**
 * Facts the place lines add (the lead, M8 item 17): after a Defense shift without a clear yet, the Gate says so, and what
 * a clear opens, while that place is still locked. A fact, never a push: no arrow, no "try again" (DA-056).
 */
export function withFacts(places: PlaceState[], f: WorldFacts): PlaceState[] {
  const guildLocked = places.find(p => p.id === 'guild')?.locked;
  return places.map(p => (p.id === 'gate' && f.defense.exists && f.defense.clears === 0 && !f.defense.inProgress && guildLocked
    ? { ...p, line: 'Not cleared yet · a clear opens the Guild Hall' } : p));
}

const worldOf = (kv: KV): WorldState => { try { return readWorld(kv.getItem(WORLD_KEY)).state ?? newWorld(); } catch { return newWorld(); } };
