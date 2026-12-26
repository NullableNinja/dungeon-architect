import { Suspense, useMemo, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import type { Act } from '../act';
import type { PreviewEntry } from './types';
import './preview.css';

// Every feature folder may carry a previewEntry.tsx (doc 78 §6); missing ones are simply absent.
const modules = import.meta.glob<{ default: PreviewEntry }>(['../*/previewEntry.tsx', '../*/*/previewEntry.tsx'], { eager: true });
export const PREVIEW_ENTRIES: PreviewEntry[] = Object.values(modules).map(m => m.default).filter(Boolean)
  .sort((a, b) => (a.order ?? 50) - (b.order ?? 50) || a.label.localeCompare(b.label));

/** Doc 78 §6: the "New in preview" button and sheet. Renders nothing unless at least one entry's switch is on. */
export function PreviewHub({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const live = useMemo(() => PREVIEW_ENTRIES.filter(e => featureOn(e.id)), []);
  if (live.length === 0) return null;
  const current = live.find(e => e.label === active);
  const close = () => setActive(null);
  return <>
    {!open && <button type="button" className="pv-fab" onClick={() => setOpen(true)} aria-label={`New · ${live.length}: new features in preview`}>New · {live.length}</button>}
    {open && <div className="pv-sheet" role="dialog" aria-modal="true" aria-label="New in preview">
      {current
        ? <div className="pv-screen">
            <div className="pv-bar"><button type="button" className="pv-back" onClick={close}>‹ New in preview</button><span className="pv-title">{current.label}</span></div>
            <div className="pv-body"><Suspense fallback={<p className="pv-wait">Loading…</p>}>{current.render({ company, act, onClose: close })}</Suspense></div>
          </div>
        : <div className="pv-list">
            <div className="pv-bar"><span className="pv-title">New in preview</span><button type="button" className="pv-back" onClick={() => setOpen(false)}>Close</button></div>
            <p className="pv-note">Work in progress: rough edges expected. This preview keeps its own save; your real game is untouched.</p>
            {live.map(e => <button type="button" key={e.label} className="pv-row" onClick={() => setActive(e.label)}>
              <span className="pv-row-label">{e.label}</span><span className="pv-row-blurb">{e.blurb}</span><span className="pv-go" aria-hidden="true">›</span>
            </button>)}
          </div>}
    </div>}
  </>;
}
