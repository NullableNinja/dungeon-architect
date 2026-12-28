// Raid event cards move to the ticker (Package D §7, prototype 05 and the 06 board's ticker; D2-09 "the info lane to
// the ticker"). The board's floating event cards covered the tiles the player was watching; now each event (icon,
// headline, the one line of why, a stamp for big moments) takes the yellow ticker strip under the board for its
// moment, one at a time (at least 1.2 s each, changing only while the board is still; minor cards merge at 2× and up),
// and the strip falls back to the narration line between events.
// Tap the strip to move on. Presentation only: the same eventCards.ts mapping and queue, no new state.
//
// Cheap: the ticker reads the raid it is given (no store subscription); a card change re-renders this strip only.
import { useEffect, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Landing, RaidState } from '../../engine/raid';
import { announce } from '../a11y/announce';
import { dname } from '../../engine/nextStep';
import { EventIconArt } from '../events/EventLayer';
import { EMPTY_QUEUE, cardDurationMs, cardsForChange, cardsForEntry, queueReducer, readableAtSpeed, type EventCard } from '../events/eventCards';
import { floorLine, floorText, type FloorLine } from '../events/floor';
import { dropSpeakers } from './speakerQueue';
import { publishTickerLine } from './tickerLine';
import './ticker.css';

const LEAVE_MS = 160;

export function RaidTicker({ company, raid: r, speed, autopilot, ready, blocked, decision = false, calm = false, children }: {
  company?: CompanyState; raid: RaidState; speed: number; autopilot: boolean;
  /** the token has landed (cards wait while the die tumbles and the token hops) */ ready: boolean;
  /** a battle or a pick holds the screen: whatever is showing is filed */ blocked: boolean;
  /**
   * S5 (audit B01): a decision is open on the raid screen (the Red Tape choice). Transient UI never takes pointer events
   * over a decision: the card steps out of the way (the narration shows) and the queue waits, untouched, until it closes.
   */
  decision?: boolean;
  /** S5 with S7 (`raidCalm`): nothing over the board. RaidView renders this in the status band's slot: one compact line. */
  calm?: boolean;
  /** the narration strip, shown between events */ children: ReactNode;
}) {
  const d = company?.dungeons.find(x => x.n === r.dungeon);
  const name = d ? dname(d) : undefined; // the floor line names the dungeon when the raid screen passes the company
  const seen = useRef<WeakSet<Landing> | null>(null);
  if (!seen.current) seen.current = new WeakSet(r.log);
  const prev = useRef(r);
  // S5: a line with a speaker (the party's intro and mid-boss line) is also the speaker pop-up, once per speaker per raid.
  const speak = (e: Landing) => { if (mayHaveSpeaker(e)) void import('../events/raidSpeakers').then(m => m.speakEntry(company, r, e, { autopilot, speed })); };
  useEffect(() => { const intro = r.log[0]; if (r.turn === 0 && intro) speak(intro); const seed = r.seed; return () => dropSpeakers(seed); }, [r.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const pending = useRef<EventCard[]>([]);
  const serial = useRef(0);
  const [waiting, setWaiting] = useState(0);
  const [q, dispatch] = useReducer(queueReducer, EMPTY_QUEUE);
  const [leaving, setLeaving] = useState(false);
  // S5 (the lead's rebalance): the floor change. A lap (the lift back to the lobby) shows the floor banner over the board
  // once the token is still, for FLOOR_BANNER_MS; the strip holds meanwhile, then its lap card says the same words
  // (floorLine), unannounced. S2 keeps the token's sink and drop-in.
  const laps = useRef(r.laps);
  const [floorDue, setFloorDue] = useState<number | null>(null);
  const [floorUp, setFloorUp] = useState<number | null>(null);
  useEffect(() => { if (r.laps > laps.current) setFloorDue(r.laps + 1); laps.current = r.laps; }, [r.laps]);
  useEffect(() => {
    if (floorDue === null || !ready || blocked || decision) return;
    setFloorUp(floorDue); setFloorDue(null);
    announce(floorText(floorLine(floorDue, name)), { priority: 2 });
  }, [floorDue, ready, blocked, decision]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (floorUp === null) return;
    const t = window.setTimeout(() => setFloorUp(null), FLOOR_BANNER_MS);
    return () => window.clearTimeout(t);
  }, [floorUp]);
  const still = ready && floorUp === null && floorDue === null;

  useEffect(() => {
    const before = prev.current; prev.current = r;
    const cards = before === r ? [] : cardsForChange(before, r, `c${++serial.current}`);
    let floor = 1; // S5: the floor an entry ends on (each lap is a floor; floor.ts)
    for (const e of r.log) {
      if (e.lap) floor++;
      if (seen.current!.has(e)) continue;
      seen.current!.add(e);
      cards.push(...cardsForEntry(e, `e${++serial.current}`, { floor, name }));
      speak(e);
    }
    if (cards.length) { pending.current.push(...cards); setWaiting(w => w + 1); }
  }, [r]);
  useEffect(() => {
    if (!still || blocked || decision || !pending.current.length) return;
    dispatch({ type: 'push', cards: readableAtSpeed(pending.current, speed) }); pending.current = [];
  }, [still, blocked, decision, waiting]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (blocked) { dispatch({ type: 'flush' }); setLeaving(false); } }, [blocked]);

  const current = blocked || decision ? null : q.current;
  const ms = current ? cardDurationMs(current, speed, autopilot, q.queue.length) : 0;
  const said = useRef<string | null>(null); // a card held for a decision and shown again is not read twice
  useEffect(() => { if (current && current.key !== said.current) { said.current = current.key; if (!current.key.endsWith(':lap')) announce(`${current.headline}. ${current.why}`); } }, [current?.key]); // the floor banner announced the lap // eslint-disable-line react-hooks/exhaustive-deps
  // S5 (the lead's readability rule): a card holds its time, then waits for the board to be still: no headline change
  // while the die tumbles or the token hops (`ready` is false). A tap still moves on at once.
  const [expired, setExpired] = useState<string | null>(null);
  useEffect(() => {
    if (!current) return;
    const t = window.setTimeout(() => setExpired(current.key), ms);
    return () => window.clearTimeout(t);
  }, [current?.key, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (current && expired === current.key && still) setLeaving(true); }, [expired, still, current?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => { setLeaving(false); dispatch({ type: 'next' }); }, LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // No wrapper: the strip stays a direct child of the raid screen (v05.css skips it under the battle overlay).
  // Under calm (S7's docs/96 slot): nothing over the board. RaidView renders this inside the status band's line (S7's
  // `.rc-ticker-slot`), so the card is one compact line there (the headline; the why is read, not shown), and the floor
  // line takes the same slot instead of the banner. tickerLine carries the same line for anything else that wants it.
  const floorNow = floorUp !== null && !blocked && !decision ? floorLine(floorUp, name) : null;
  useEffect(() => {
    if (!calm) return;
    publishTickerLine(floorNow ? { key: `floor:${floorUp}`, text: floorText(floorNow), tone: 'info' } : current ? { key: current.key, text: current.headline, tone: current.tone } : null);
  }, [calm, floorNow?.title, current?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (calm) publishTickerLine(null); }, [calm]);
  if (calm && floorNow) return <>{children}<p className="v6-ticker ds-ticker ds-ticker--info is-compact" data-floor-line aria-hidden="true"><span className="ds-ticker-text"><b>{floorText(floorNow)}</b></span></p></>;
  const banner = floorNow && !calm ? <FloorBanner line={floorNow} /> : null;
  if (!current) return <>{children}{banner}</>;
  return <>{banner}<button type="button" key={current.key} className={`v6-ticker ${calm ? 'is-compact' : 'w7-strip rr-ticker'} ds-ticker ds-ticker--${current.tone}${current.stamp ? ' is-big' : ''}${leaving ? ' is-leaving' : ''}`}
      style={{ '--ticker-ms': `${ms}ms` } as CSSProperties} data-ticker-card={current.key} data-testid="raid-ticker" data-a11y="announced" onClick={() => setLeaving(true)}>
      {/* No aria-label: the name is the visible text plus a hidden hint, so speech-input users can say what they see (WCAG 2.5.3). */}
      <span className="ds-ticker-art" aria-hidden="true"><EventIconArt card={current} /></span>
      <span className="ds-ticker-text"><b>{current.headline}</b>{' '}{calm ? <span className="a11y-sr">{current.why}</span> : <small>{current.why}</small>}</span>
      <span className="a11y-sr"> Tap for the next.</span>
      {current.stamp && <span className="ds-ticker-stamp" aria-hidden="true">{current.stamp}</span>}
      <i className="ds-ticker-timer" aria-hidden="true" />
    </button></>;
}

/** Cheap: only the party's opening line and its mid-boss line can speak (events/raidSpeakers decides the rest, lazily). */
const mayHaveSpeaker = (e: Landing) => (e.kind === 'start' && e.turn === 0) || (e.kind === 'boss' && e.gate === 'mid' && e.ev?.step === 'past');

export const FLOOR_BANNER_MS = 1600;
/** The floor banner: "Floor 2 / Deeper into Crypt Annex", over the board's top while the token is still (no flash). */
function FloorBanner({ line }: { line: FloorLine }) {
  return <div className="flr-banner" data-floor-banner aria-hidden="true"><b>{line.title}</b><span>{line.sub}</span></div>;
}
