// v1.0 S6 (doc 69 lane 5): "Where did it go?" One sheet, three groups, each row "old (crossed out) → new home", one tap to go.
import type { CompanyState } from '../../engine/company';
import { Drawer } from '../paper';
import type { NavTarget } from '../rooms';
import { play } from '../sound';
import { Icon } from '../system/primitives';
import { MOVE_GROUPS, movesFor } from './moved';

export function MovedSheet({ open, company, onClose, onGo }: { open: boolean; company: CompanyState; onClose: () => void; onGo: (t: NavTarget) => void }) {
  return <Drawer open={open} onClose={onClose} title="Where did it go?" className="hh-sheet">{open && <MovedList company={company} onGo={onGo} />}</Drawer>;
}

export function MovedList({ company, onGo }: { company: CompanyState; onGo: (t: NavTarget) => void }) {
  const rows = movesFor(company);
  return <div className="hh hh-moved">
    <p className="hh-lede">Some rooms and buttons moved. Nothing you earned was lost.</p>
    {MOVE_GROUPS.map(g => {
      const mine = rows.filter(m => m.group === g);
      if (!mine.length) return null;
      return <section key={g} aria-label={g}><p className="hh-cap">{g}</p><div className="hh-list">
        {mine.map(m => {
          const body = <span><b><s>{m.was}</s> <span aria-hidden="true">→</span><span className="hh-sr"> is now </span> {m.now}</b><small>{m.line}</small></span>;
          return m.target
            ? <button key={m.id} type="button" className="hh-row ds-press" data-moved={m.id} onClick={() => { play('tap'); onGo(m.target!); }}>{body}<Icon name="next" /></button>
            : <div key={m.id} className={`hh-row${m.now.startsWith('Nowhere') ? ' is-retired' : ''}`} data-moved={m.id}>{body}</div>;
        })}
      </div></section>;
    })}
  </div>;
}
