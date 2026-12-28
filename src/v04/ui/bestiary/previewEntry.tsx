import { lazy, Suspense, useEffect } from 'react';
import type { PreviewEntry } from '../preview/types';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { withBestiary } from '../../engine/bestiary/bestiary';
import { loadLazyArt } from '../artFiles';

/** The room and its 150 KB of copy load only when the entry is opened (the hub imports entries eagerly). */
// A1 (bundle size): the Bestiary's art group loads with the room (artFiles.ts loadLazyArt), never after it renders.
const Room = lazy(() => Promise.all([import('./Bestiary'), loadLazyArt()]).then(([m]) => ({ default: m.Bestiary })));

/**
 * Doc 78 §6: the Bestiary in the "New in preview" hub. Until `withBestiary` runs in the save's repair, opening it
 * backfills the slice once from the save (docs/75 §4), so a preview player sees their own company on day one.
 */
/** The hub draws its own back bar (onClose), so the room goes in without its own. */
function Open({ company, act }: { company: CompanyState; act: Act }) {
  useEffect(() => { if (!company.bestiary) act(c => (c.bestiary ? c : withBestiary(c, true))); }, [company.bestiary, act]);
  return <Suspense fallback={<p className="b-sub">Opening the files…</p>}><div className="b-page"><Room company={company} act={act} /></div></Suspense>;
}

export default {
  id: 'bestiary', order: 20, label: 'Bestiary',
  blurb: 'Dossiers, backstories and stats; finish pages for gems',
  render: ({ company, act }) => <Open company={company} act={act} />,
} satisfies PreviewEntry;
