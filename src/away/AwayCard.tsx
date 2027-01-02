/**
 * S5, M8: the Welcome-back card, presentational only: `AwayCard({ awayMs, lines, onClose })`. S7's map decides when it
 * shows and puts it at the top of the map in its flow; the lines come from `awayFromSaves`. A paper card, not a dialog:
 * an h2 with the time away and Close, then a line per mode. No live region, no links, nothing that sends the player
 * anywhere (DA-055/056). Long Revenue names show short, with the full name in the title and for screen readers.
 */
import type { AwayLine } from './awaySummary';
import { duration } from '../enterprise/ui/WelcomeBack';
import './away.css';

export interface AwayCardProps { awayMs: number; lines: AwayLine[]; onClose: () => void }

export function AwayCard({ awayMs, lines, onClose }: AwayCardProps) {
  return <section className="aw-card aw-compact" data-away-card aria-labelledby="aw-title">
    <header className="aw-head">
      <h2 id="aw-title">Welcome back <small data-away-time>· away {duration(awayMs / 1000)}</small></h2>
      <button type="button" className="aw-ok" data-away-close onClick={onClose}>Close</button>
    </header>
    {lines.length > 0 && <ul className="aw-lines">{lines.map(l => <li key={l.mode} data-away-line={l.mode} title={l.full}>
      <b>{l.label}:</b> {l.full ? <><span aria-hidden="true">{l.text}</span><span className="aw-sr">{l.full}</span></> : l.text}</li>)}</ul>}
  </section>;
}
