/**
 * S5, M8: the map's Welcome-back card. A paper card (not a dialog) with a line per mode, a "Close" button, nothing that
 * sends the player anywhere (DA-056). `AwayOnce` decides: away at least an hour since the map was last seen, then once;
 * it records the visit when it mounts and whenever the page is hidden, so a reload doesn't show it again.
 */
import { useEffect, useState } from 'react';
import { AWAY_MIN_MS, awayFromSaves, awayLines, awaySince, markVisit, type AwayInput, type AwayKV, type AwayLine } from './awaySummary';
import { duration } from '../enterprise/ui/WelcomeBack';
import './away.css';

export function AwayCard({ lines, awayMs, onClose }: { lines: AwayLine[]; awayMs: number; onClose: () => void }) {
  return <section className="aw-card" data-away-card aria-labelledby="aw-title">
    <h2 id="aw-title">While you were away</h2>
    <p className="aw-time" data-away-time>{duration(awayMs / 1000)} away</p>
    <ul className="aw-lines">{lines.map(l => <li key={l.mode} data-away-line={l.mode} title={l.full}><b>{l.label}:</b> {l.full ? <><span aria-hidden="true">{l.text}</span><span className="aw-sr">{l.full}</span></> : l.text}</li>)}</ul>
    <button type="button" className="aw-ok" data-away-close onClick={onClose}>Close</button>
  </section>;
}

/** On the map: `<AwayOnce kv={localStorage} now={Date.now()} />`. `input` overrides reading the saves (tests, a shell). */
export function AwayOnce({ kv, now, input }: { kv: AwayKV; now: number; input?: AwayInput }) {
  const [card] = useState(() => {
    const away = awaySince(kv, now);
    if (away === null || away < AWAY_MIN_MS) return null;
    const lines = awayLines(input ?? awayFromSaves(kv, now));
    return lines.length ? { lines, away } : null;
  });
  const [open, setOpen] = useState(card !== null);
  useEffect(() => {
    markVisit(kv, now);
    const seen = () => markVisit(kv, Date.now());
    const hide = () => { if (document.visibilityState === 'hidden') seen(); };
    window.addEventListener('pagehide', seen); document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('pagehide', seen); document.removeEventListener('visibilitychange', hide); };
  }, [kv]); // eslint-disable-line react-hooks/exhaustive-deps -- `now` is the mount time
  return open && card ? <AwayCard lines={card.lines} awayMs={card.away} onClose={() => setOpen(false)} /> : null;
}
