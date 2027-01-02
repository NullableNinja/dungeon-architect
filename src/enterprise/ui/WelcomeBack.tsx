/**
 * S5, M3 (DESIGN "transparent offline rules"): the Welcome-back sheet. How long you were away, what counted (supervisors
 * work up to the cap, 8 h, and the sheet says so when it applied), the Revenue earned, and who earned it. Nothing is
 * offered or sold here; the Revenue is already in the ledger. A dialog: focus on its one button; Escape closes it.
 */
import { useEffect, useRef } from 'react';
import type { AwayView } from './model';
import { revenue } from './revenue';
import { Rev } from './Rev';
import './enterprise.css';

/** "3 h 12 min", "45 min", "40 s". */
export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

export function WelcomeBack({ away, onClose }: { away: AwayView; onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => { ok.current?.focus(); const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onClose]);
  return <div className="en-sheet-back">
    <section className="en-sheet" role="dialog" aria-modal="true" aria-labelledby="en-away-title" data-welcome-back>
      <h2 id="en-away-title">Welcome back</h2>
      <p className="en-away-time">You were away {duration(away.awaySeconds)}.</p>
      {away.capped && <p className="en-away-cap" data-capped>Supervisors work up to {away.capHours} h while you're away, so {duration(away.countedSeconds)} counted.</p>}
      <p className="en-away-total" data-away-total><b>+<Rev x={away.earned} /></b> <small>Revenue</small></p>
      {away.lines.length
        ? <ul className="en-away-lines" aria-label="Who earned it">{away.lines.map(l => <li key={l.id} data-away={l.id}>
            <span>{l.name}</span><small>{l.how === 'supervised' ? 'supervised' : 'finished its batch'}</small><b>+<Rev x={l.earned} /></b></li>)}</ul>
        : <p className="en-away-none">Nothing was supervised. A supervisor keeps a business earning while you're away.</p>}
      <button ref={ok} type="button" className="en-secondary" data-away-ok onClick={onClose} aria-label={`Back to the district, ${revenue(away.earned)} banked`}>Back to the district</button>
    </section>
  </div>;
}
