import { lazy, Suspense, useEffect } from 'react';
import type { PreviewEntry } from '../preview/types';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { withBestiary } from '../../engine/bestiary/bestiary';

/** The room and its 150 KB of copy load only when the entry is opened (the hub imports entries eagerly). */
const Room = lazy(() => import('./Bestiary').then(m => ({ default: m.BestiaryRoom })));

/**
 * Doc 78 §6: the Bestiary in the "New in preview" hub. Until `withBestiary` runs in the save's repair, opening it
 * backfills the slice once from the save (docs/75 §4), so a preview player sees their own company on day one.
 */
function Open({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  useEffect(() => { if (!company.bestiary) act(c => (c.bestiary ? c : withBestiary(c, true))); }, [company.bestiary, act]);
  return <Suspense fallback={<p className="b-sub">Opening the files…</p>}><Room company={company} act={act} onBack={onClose} /></Suspense>;
}

export default {
  id: 'bestiary', order: 20, label: 'Bestiary',
  blurb: 'Dossiers, backstories and stats; finish pages for gems',
  render: ({ company, act, onClose }) => <Open company={company} act={act} onClose={onClose} />,
} satisfies PreviewEntry;
