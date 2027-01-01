/**
 * S5, M2 (the lead): the compact build sheet, reachable from the trip screen. `BuildChip` is the button ("Build · 4 gifts")
 * that opens it; the sheet lists the traveler's line (HP, energy, job, mastery) and every gift held with what it does to
 * this traveler. A dialog: focus moves to Close, Escape and the backdrop close it, focus returns to the chip. It renders
 * on document.body (a portal), so no shell footer or stacking context can cover it (Q3 M2-2); its head and Close stay
 * pinned while the list scrolls.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TripState } from '../../engine/types';
import { kindName } from '../../../shift/ui/names';
import { buildLines, jobLine } from './build';
import { jobName } from './copy';
import '../../../shift/ui/stage/stage.css';

export function BuildSheet({ trip, onClose }: { trip: Pick<TripState, 'traveler' | 'gifts'>; onClose: () => void }) {
  const t = trip.traveler, close = useRef<HTMLButtonElement>(null);
  const rows = buildLines(t, trip.gifts);
  useEffect(() => { close.current?.focus(); const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onClose]);
  return createPortal(<div className="sh-sheet-back" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="sh-sheet" role="dialog" aria-modal="true" aria-labelledby="ex-build-title" data-build-sheet>
      <header className="sh-sheet-head"><h2 id="ex-build-title">Build · {jobName(t.job)} {kindName(t.classId)}</h2>
        <button ref={close} type="button" className="sh-link" onClick={onClose}>Close</button></header>
      <p className="sh-sheet-line" data-traveler>HP {t.hp}/{t.maxHp} · energy {t.energy} · {jobLine(t)}</p>
      {rows.length ? <ul className="sh-build" aria-label="Gifts held">
        {rows.map(r => <li key={r.id} data-gift={r.id}>
          <b>{r.name}{r.starting && <small> · job gift</small>}</b>
          {r.lines.map(l => <span key={l}>{l}</span>)}
          {r.plays.length > 0 && <em>Plays with {r.plays.join(', ')}</em>}
        </li>)}
      </ul> : <p className="sh-sheet-line">No gifts yet. Shrines on the road offer them.</p>}
      <p className="sh-sheet-line" data-expire>Gifts last this trip only.</p>
    </section>
  </div>, document.body);
}

/** The trip screen's button that opens the build sheet. */
export function BuildChip({ trip }: { trip: Pick<TripState, 'traveler' | 'gifts'> }) {
  const [open, setOpen] = useState(false);
  const chip = useRef<HTMLButtonElement>(null);
  const shut = () => { setOpen(false); chip.current?.focus(); };
  return <>
    <button ref={chip} type="button" className="sh-chip sh-build-chip" data-build-chip aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      Build · {trip.gifts.length} gift{trip.gifts.length === 1 ? '' : 's'}</button>
    {open && <BuildSheet trip={trip} onClose={shut} />}
  </>;
}
