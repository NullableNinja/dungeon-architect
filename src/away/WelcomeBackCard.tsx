/**
 * S5, M8: the card for S7's Welcome-back slot (src/world/ui/WelcomeSlot.tsx: the map decides where and when, once per
 * return after an hour or more hidden). Takes S7's `WelcomeProps` { awayMs, facts, onClose }: the runs in progress come
 * from `facts`; the Guild and the District lines from their own settles over the saves (`kv`, default localStorage),
 * read only. Facts only (DA-055/056), an h2, no live region of its own, compact (the Gate stays in the first screen).
 */
import { awayFromSaves, awayLines, type AwayInput } from './awaySummary';
import type { Reader, WorldFacts } from '../world/engine/world';
import { duration } from '../enterprise/ui/WelcomeBack';
import './away.css';

export interface WelcomeBackCardProps {
  awayMs: number; facts: WorldFacts; onClose: () => void;
  /** Where the saves are read from (default window.localStorage); or the settle results themselves. */
  kv?: Reader; input?: AwayInput;
}
const storage = (): Reader | null => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; } };

export function WelcomeBackCard({ awayMs, facts, onClose, kv, input }: WelcomeBackCardProps) {
  const store = kv ?? storage(), now = facts.now ?? Date.now();
  const lines = awayLines(input ?? (store ? awayFromSaves(store, now, facts) : { defense: facts.defense.exists ? { inProgress: facts.defense.inProgress } : null, expedition: facts.expedition.exists ? { inProgress: facts.expedition.inProgress } : null, guild: null, enterprise: null }));
  return <section className="aw-card aw-compact" data-away-card aria-labelledby="aw-title">
    <header className="aw-head">
      <h2 id="aw-title">Welcome back <small data-away-time>· away {duration(awayMs / 1000)}</small></h2>
      <button type="button" className="aw-ok" data-away-close onClick={onClose}>Close</button>
    </header>
    {lines.length > 0 && <ul className="aw-lines">{lines.map(l => <li key={l.mode} data-away-line={l.mode} title={l.full}>
      <b>{l.label}:</b> {l.full ? <><span aria-hidden="true">{l.text}</span><span className="aw-sr">{l.full}</span></> : l.text}</li>)}</ul>}
  </section>;
}
