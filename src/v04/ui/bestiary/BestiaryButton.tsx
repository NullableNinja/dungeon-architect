import { lazy, Suspense, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { claimableBestiaryPages } from '../../engine/bestiary/bestiary';
import type { BestiaryPageId } from '../../engine/bestiary/pages';
import { featureOn } from '../../engine/features';
import { Drawer } from '../paper';
import type { Act } from '../act';
import './bestiary.css';
import { loadLazyArt } from '../artFiles';

/**
 * docs/75 §2 (approved): Case Files becomes the Bestiary's Visitors wing. The mount point shows the Bestiary in place of
 * the Case Files binder when this is true (every card, claim, chest and the shredder are kept in the Visitors wing).
 */
export const bestiaryReplacesCaseFiles = (company: CompanyState): boolean => featureOn('bestiary') && !!company.bestiary;

/** The room and its 150 KB of copy load only when the Bestiary is first opened. */
// A1 (bundle size): the Bestiary's art group loads with the room (artFiles.ts loadLazyArt), never after it renders.
const Room = lazy(() => Promise.all([import('./Bestiary'), loadLazyArt()]).then(([m]) => ({ default: m.Bestiary })));

/**
 * E4 (docs/75 §1): the Bestiary's entry, for HQ (the owner of HQ mounts it). Renders nothing while the `bestiary`
 * switch is off or the company has no slice yet. The badge counts pages ready to claim.
 */
export function BestiaryButton({ company, act, defaultOpen = false, page, entry, onClosed, label }: { company: CompanyState; act: Act; defaultOpen?: boolean; page?: BestiaryPageId; /** Deep link: open this entry's file (the Crew "File" link, the Boardroom biography). */ entry?: string; onClosed?: () => void; /** The entry's line (Case Files' old place says where it went). */ label?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!bestiaryReplacesCaseFiles(company)) return null;
  const ready = claimableBestiaryPages(company).length;
  return <>
    <button type="button" className="b-entry-btn" data-spot="bestiary" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Bestiary</b>
      <small>{label ?? 'Everyone who works here, and everyone who broke in'}</small>
      {ready > 0 && <span className="b-new">{ready}</span>}
    </button>
    <Drawer open={open} onClose={() => { setOpen(false); onClosed?.(); }} title="Bestiary" wide>
      {open && <Suspense fallback={<p className="b-sub">Opening the files…</p>}><Room company={company} act={act} initialPage={page} entry={entry} /></Suspense>}
    </Drawer>
  </>;
}
