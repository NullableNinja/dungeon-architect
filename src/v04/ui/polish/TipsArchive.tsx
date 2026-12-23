// v1.0 polish (R-057, JUN-15): the Handbook's "Tips & memos" (every memo, explainer and tour already shown, each one
// re-openable; "Show me again" replays a department's Spotlight tour) and Company HQ's "New departments" tray
// (departments that opened but have not been visited yet). Presentation only (see memoLog.ts).
import { useId, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureUnlock, type FeatureId } from '../../engine/unlocks';
import type { ExplainerId } from '../help/handbook';
import { archiveOf, newDepartments, requestReplay, type ArchiveEntry } from './memoLog';

const KIND_LABEL: Record<ArchiveEntry['kind'], string> = { memo: 'Memo', explainer: 'Policy', tour: 'Tour' };

/** One archive row: what it was, and the way to see it again. */
function ArchiveRow({ entry, onClose, onPage }: { entry: ArchiveEntry; onClose: () => void; onPage: (id: ExplainerId) => void }) {
  const [open, setOpen] = useState(false);
  const body = useId();
  const replay = (detail: Parameters<typeof requestReplay>[0]) => { onClose(); requestReplay(detail); };
  return <li className="v1p-tip" data-tip={entry.key} data-tip-kind={entry.kind}>
    <span className="v1p-tip-kind">{KIND_LABEL[entry.kind]}</span>
    <b className="v1p-tip-title">{entry.title}</b>
    {entry.kind === 'explainer'
      ? <>
          {open && <p className="v1p-tip-line" id={body}>{entry.line}</p>}
          <span className="v1p-tip-actions">
            <button type="button" className="v1p-tip-btn" aria-expanded={open} aria-controls={open ? body : undefined} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Read again'}</button>
            <button type="button" className="v1p-tip-btn" onClick={() => onPage(entry.id)}>Handbook page</button>
          </span>
        </>
      : <>
          <p className="v1p-tip-line">{entry.line}</p>
          <span className="v1p-tip-actions">
            {entry.kind === 'memo' && <button type="button" className="v1p-tip-btn primary" aria-label={`Show me again: ${entry.title}`} onClick={() => replay({ kind: 'memo', id: entry.id })}>{entry.tour ? 'Show me again' : 'Go there'}</button>}
            {entry.kind === 'tour' && <button type="button" className="v1p-tip-btn primary" aria-label={`Show me again: ${entry.title}`} onClick={() => replay(entry.id === 'first-home' ? { kind: 'first-home' } : { kind: 'orientation' })}>Show me again</button>}
          </span>
        </>}
  </li>;
}

/** The Handbook's Tips & memos page. */
export function TipsArchive({ company, onClose, onPage }: { company: CompanyState; onClose: () => void; onPage: (id: ExplainerId) => void }) {
  const entries = archiveOf(company);
  return <section className="v1p-tips" aria-labelledby="v1p-tips-h">
    <h3 id="v1p-tips-h" className="v1p-tips-h">Tips &amp; memos</h3>
    <p className="v6h-fineprint">Everything the company has told you so far, in the order it arrived. Open any of it again.</p>
    {entries.length
      ? <ol className="v1p-tip-list">{entries.map(e => <ArchiveRow key={e.key} entry={e} onClose={onClose} onPage={onPage} />)}</ol>
      : <p className="v4-muted">Nothing filed yet. New departments, tips and tours land here once you have seen them.</p>}
  </section>;
}

/** Company HQ's tray of newly opened departments not visited yet; nothing when there are none. */
export function NewDepartmentsTray({ company, onOpen, onClear }: { company: CompanyState; onOpen: (id: FeatureId) => void; onClear: (ids: FeatureId[]) => void }) {
  const ids = newDepartments(company);
  if (!ids.length) return null;
  return <section className="v10-hq-group v1p-tray" aria-labelledby="v1p-tray-h" data-new-departments={ids.length}>
    <div className="v1p-tray-head">
      <h2 className="v10-hq-h" id="v1p-tray-h">New departments</h2>
      <button type="button" className="v1p-tip-btn" onClick={() => onClear(ids)}>Mark all seen</button>
    </div>
    <ul className="v10-hq-list">{ids.map(id => {
      const f = featureUnlock(id);
      return <li key={id}><button type="button" className="v10-hq-row v1p-tray-row" data-new-department={id} onClick={() => onOpen(id)}>
        <span className="v1p-tray-tag" aria-hidden="true">New</span>
        <span className="v10-hq-copy"><b>{f.name}</b><small>{f.line}</small></span>
        <span className="v10-badge">Show me</span>
        <span className="v10-hq-go" aria-hidden="true">›</span>
      </button></li>;
    })}</ul>
  </section>;
}
