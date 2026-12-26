import { lazy, Suspense, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { claimableBestiaryPages } from '../../engine/bestiary/bestiary';
import type { BestiaryPageId } from '../../engine/bestiary/pages';
import { featureOn } from '../../engine/features';
import { Drawer } from '../paper';
import type { Act } from '../act';
import './bestiary.css';

/** The room and its 150 KB of copy load only when the Bestiary is first opened. */
const Room = lazy(() => import('./Bestiary').then(m => ({ default: m.Bestiary })));

/**
 * E4 (docs/75 §1): the Bestiary's entry, for HQ (the owner of HQ mounts it). Renders nothing while the `bestiary`
 * switch is off or the company has no slice yet. The badge counts pages ready to claim.
 */
export function BestiaryButton({ company, act, defaultOpen = false, page, onClosed }: { company: CompanyState; act: Act; defaultOpen?: boolean; page?: BestiaryPageId; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!featureOn('bestiary') || !company.bestiary) return null;
  const ready = claimableBestiaryPages(company).length;
  return <>
    <button type="button" className="b-entry-btn" data-spot="bestiary" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Bestiary</b>
      <small>Everyone who works here, and everyone who broke in</small>
      {ready > 0 && <span className="b-new">{ready}</span>}
    </button>
    <Drawer open={open} onClose={() => { setOpen(false); onClosed?.(); }} title="Bestiary" wide>
      {open && <Suspense fallback={<p className="b-sub">Opening the files…</p>}><Room company={company} act={act} initialPage={page} /></Suspense>}
    </Drawer>
  </>;
}
