import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { dungeonOf, layoutOf } from '../../engine/dungeon';
import { FX } from '../../engine/fx';
import type { Landing, RaidState } from '../../engine/raid';
import { UiIcon } from '../art';
import { RedTapeIcon } from '../RedTape'; // v1.0 polish: the HR complaint incident's stand-in art
import { BoardTileIcon, EffectSprite, FxSprite, TrapIcon, fxUrl, v1ArtUrl } from '../art05';
import { EMPTY_QUEUE, cardDurationMs, cardsForChange, cardsForEntry, queueReducer, type EventCard } from './eventCards';
import './events.css';
import { announce } from '../a11y/announce'; // v1.0 W5 R-087

/**
 * v0.8 board events: every meaningful landing pops a short paper card near its tile (icon or fx, bold headline, one
 * line of why), then the card floats into a small stacked feed. One card at a time, timed by speed (shorter under
 * autopilot), tap to dismiss. Cards wait while the die tumbles and the token hops (`ready`) and are filed away when a
 * battle opens (`blocked`).
 */
const LEAVE_MS = 220;
/** Raid room: how long the feed of past cards stays once the last card has left (ms). */
export const feedHoldMs = (speed: number) => Math.max(1800, Math.round(4000 / Math.max(1, speed)));

/** Named frames of the fx-library 'states' entries (loot ceremony), in manifest order; fx.json may carry its own. */
export const FX_STATES: Record<string, readonly string[]> = {
  loot_sack_states: ['empty', 'half', 'full', 'bursting'],
  vault_door_states: ['closed', 'ajar', 'open', 'open_glowing'],
};
/** Frame index of a named state (sack/vault), or null when the effect or state is unknown. */
export function fxStateFrame(id: string, state: string): number | null {
  const meta = FX[id] as (typeof FX)[string] & { states?: string[] } | undefined;
  const names = meta?.states ?? FX_STATES[id];
  const i = names?.indexOf(state) ?? -1;
  return i >= 0 ? i : null;
}
const hasFx = (id: string) => !!FX[id] && !!fxUrl(id);

function FxStateFrame({ id, state }: { id: string; state: string }) {
  const meta = FX[id]!, url = fxUrl(id)!, n = Math.max(1, meta.frames), i = fxStateFrame(id, state) ?? 0;
  return <span className="event-fx-state" data-fx={id} data-state={state} aria-hidden="true"
    style={{ backgroundImage: `url("${url}")`, backgroundSize: `${n * 100}% 100%`, backgroundPosition: `${n > 1 ? (i / (n - 1)) * 100 : 0}% 0%` }} />;
}

export function EventIconArt({ card }: { card: EventCard }) {
  const i = card.icon.type === 'incident' && !v1ArtUrl(`incident_${card.icon.id}`) ? card.icon.fallback : card.icon;
  if (i.type === 'incident') return <img className="v5-icon v5-icon-tile" src={v1ArtUrl(`incident_${i.id}`)} alt="" aria-hidden="true" draggable={false} />;
  if (i.type === 'trap') return <TrapIcon trap={i.id} />;
  if (i.type === 'skill') return <EffectSprite skill={i.id} />;
  if (i.type === 'ui') return <UiIcon name={i.id} />;
  if (i.type === 'emblem') return <RedTapeIcon />;
  return <BoardTileIcon id={i.id} />;
}
export function EventArt({ card, ms }: { card: EventCard; ms: number }) {
  const fx = card.fx && hasFx(card.fx.id) ? card.fx : null;
  const states = fx && fx.state && (FX[fx.id]!.kind as string) === 'states';
  return <span className="event-art" data-fx={card.fx?.id} data-fx-art={fx ? 'true' : 'false'}>
    {states ? <FxStateFrame id={fx!.id} state={fx!.state!} /> : <EventIconArt card={card} />}
    {fx && !states && <span className="event-fx"><FxSprite id={fx.id} play="once" durationMs={Math.min(700, Math.max(300, ms * 0.5))} /></span>}
    {!fx && card.fx && <span className={`event-fx-fallback event-fx-fallback--${card.tone}`} aria-hidden="true">{Array.from({ length: 6 }, (_, k) => <i key={k} style={{ '--k': k } as CSSProperties} />)}</span>}
  </span>;
}

export function EventLayer({ company, raid: r, speed, autopilot, ready, blocked }: {
  company: CompanyState; raid: RaidState; speed: number; autopilot: boolean; ready: boolean; blocked: boolean;
}) {
  const seen = useRef<WeakSet<Landing> | null>(null);
  if (!seen.current) seen.current = new WeakSet(r.log);
  const prev = useRef(r);
  const pending = useRef<EventCard[]>([]);
  const serial = useRef(0);
  const [waiting, setWaiting] = useState(0);
  const [q, dispatch] = useReducer(queueReducer, EMPTY_QUEUE);
  const [leaving, setLeaving] = useState(false);

  // Collect cards from new log entries and from state changes the log does not record (battle aftermath, picks).
  useEffect(() => {
    const before = prev.current; prev.current = r;
    const cards = before === r ? [] : cardsForChange(before, r, `c${++serial.current}`);
    for (const e of r.log) {
      if (seen.current!.has(e)) continue;
      seen.current!.add(e);
      cards.push(...cardsForEntry(e, `e${++serial.current}`));
    }
    if (cards.length) { pending.current.push(...cards); setWaiting(w => w + 1); }
  }, [r]);

  // Release them once the token has landed; a battle opening files whatever is on screen into the feed.
  useEffect(() => {
    if (!ready || blocked || !pending.current.length) return;
    dispatch({ type: 'push', cards: pending.current }); pending.current = [];
  }, [ready, blocked, waiting]);
  useEffect(() => { if (blocked) { dispatch({ type: 'flush' }); setLeaving(false); } }, [blocked]);

  const current = q.current;
  const ms = current ? cardDurationMs(current, speed, autopilot, q.queue.length) : 0;
  useEffect(() => { if (current && !blocked) announce(`${current.headline}. ${current.why}`); }, [current?.key, blocked]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!current || blocked) return;
    const t = window.setTimeout(() => setLeaving(true), ms);
    return () => window.clearTimeout(t);
  }, [current?.key, ms, blocked]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => { setLeaving(false); dispatch({ type: 'next' }); }, LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);
  // Raid room (20261225-claude-raidroom-001): the feed leaves the board a few seconds after the last card has gone
  // (sooner at speed), so the stack never sits over the board for the rest of the raid. The announcer already read them.
  useEffect(() => {
    if (current || !q.feed.length) return;
    const t = window.setTimeout(() => dispatch({ type: 'reset' }), feedHoldMs(speed));
    return () => window.clearTimeout(t);
  }, [current, q.feed, speed]);

  const layout = layoutOf(dungeonOf(company, r.dungeon));
  const x = current && current.tile !== null ? Math.round((layout.pos[current.tile]?.x ?? 0.5) * 100) : 50;
  return <div className="event-layer" data-testid="event-layer">
    {current && !blocked && <button type="button" key={current.key} className={`event-card event-card--${current.tone} ${current.stamp ? 'event-card--big' : ''} ${leaving ? 'is-leaving' : ''}`}
      style={{ '--event-x': `${x}%`, '--event-ms': `${ms}ms` } as CSSProperties} onClick={() => setLeaving(true)} aria-label={`${current.headline}. ${current.why} Tap to dismiss.`}
      data-event-key={current.key}>
      <EventArt card={current} ms={ms} />
      <span className="event-text"><b className="event-headline">{current.headline}</b><small className="event-why">{current.why}</small></span>
      {current.stamp && <span className="event-stamp">{current.stamp}</span>}
      <i className="event-timer" aria-hidden="true" />
    </button>}
    {q.feed.length > 0 && <ol className="event-feed" aria-label="Recent board events">
      {q.feed.map((c, i) => <li key={c.key} className={`event-feed-item event-card--${c.tone}`} style={{ '--i': i } as CSSProperties} title={c.why}>
        <EventIconArt card={c} /><span>{c.headline}</span>
      </li>)}
    </ol>}
  </div>;
}
