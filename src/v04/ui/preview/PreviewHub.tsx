/**
 * "New in preview" (doc 78 §6, lead-delegated to I2): one sheet that reaches every v1.0 feature whose switch is on, so
 * Tommy can play them before their rooms grow proper entry points (the Store in the Treasury, the Bestiary off Crew…).
 * With every switch off `previewFeatures` is empty, the menu row is not offered and nothing here renders.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { withBestiary } from '../../engine/bestiary/bestiary';
import type { Act } from '../act';
import { Drawer } from '../paper';
import { BestiaryButton } from '../bestiary/BestiaryButton';
import { openEvents } from '../liveEvents/store';
import './preview.css';

const StoreScreen = lazy(() => import('../store/StoreScreen').then(m => ({ default: m.StoreScreen })));
const EndlessScreen = lazy(() => import('../endless/EndlessScreen').then(m => ({ default: m.EndlessScreen })));
const SeasonRoom = lazy(() => import('../liveEvents/season').then(m => ({ default: m.SeasonRoom })));

export type PreviewFeature = 'store' | 'bestiary' | 'endless' | 'liveEvents' | 'season';
interface Entry { id: PreviewFeature; label: string; line: string }
const ENTRIES: readonly (Entry & { on: () => boolean })[] = [
  { id: 'store', label: 'Store', line: 'Spend gems; packs arrive with the app', on: () => featureOn('store') },
  { id: 'bestiary', label: 'Bestiary', line: 'Every monster, hero and boss you have met, and their files', on: () => featureOn('bestiary') },
  { id: 'endless', label: 'Endless Dungeon', line: 'Build your own board, then run Overtime floor by floor', on: () => featureOn('endless') },
  { id: 'liveEvents', label: 'Live events', line: "This week's event, its track and its game", on: () => featureOn('liveEvents') },
  { id: 'season', label: 'Season pass', line: 'The pass, the album and the calendar', on: () => featureOn('liveEvents') },
];
/** The features the hub lists (switch on). Empty with every switch off. */
export const previewFeatures = (): Entry[] => ENTRIES.filter(e => e.on()).map(({ id, label, line }) => ({ id, label, line }));

export function PreviewHub({ company, act, open, onClose, onDefend }: { company: CompanyState; act: Act; open: boolean; onClose: () => void; onDefend?: () => void }) {
  const [shown, setShown] = useState<PreviewFeature | null>(null);
  const entries = previewFeatures();
  // A company made this session has no Bestiary slice until the next load backfills it; open it now so the entry shows.
  const needsBestiary = open && featureOn('bestiary') && !company.bestiary;
  useEffect(() => { if (needsBestiary) act(c => withBestiary(c)); }, [needsBestiary, act]);
  if (entries.length === 0) return null;
  const back = () => setShown(null);
  const pick = (id: PreviewFeature) => {
    if (id === 'liveEvents') { onClose(); openEvents('week'); return; } // E3's hub is its own full-screen sheet
    setShown(id);
  };
  return <>
    <Drawer open={open && shown === null} onClose={onClose} title="New in preview">
      <p className="pv-note">Preview build: features still being built. Each opens on its own; Back returns here.</p>
      <ul className="pv-list">
        {entries.map(e => <li key={e.id}>
          {e.id === 'bestiary'
            ? <div className="pv-row"><span className="pv-text"><b>{e.label}</b><small>{e.line}</small></span><BestiaryButton company={company} act={act} /></div>
            : <button type="button" className="pv-row pv-tap" data-preview={e.id} onClick={() => pick(e.id)}><span className="pv-text"><b>{e.label}</b><small>{e.line}</small></span><span className="pv-go" aria-hidden="true">›</span></button>}
        </li>)}
      </ul>
    </Drawer>
    {open && shown !== null && <div className="pv-full" data-feature={shown} role="dialog" aria-modal="true" aria-label={entries.find(e => e.id === shown)?.label}>
      <button type="button" className="pv-back" onClick={back}>‹ New in preview</button>
      <div className="pv-body">
        <Suspense fallback={<p className="pv-note">Loading…</p>}>
          {shown === 'store' && <StoreScreen company={company} onBack={back} />}
          {shown === 'endless' && <EndlessScreen company={company} act={act} onClose={back} />}
          {shown === 'season' && <SeasonRoom company={company} onChange={next => act(() => next)} onDefend={onDefend ? () => { setShown(null); onClose(); onDefend(); } : undefined} />}
        </Suspense>
      </div>
    </div>}
  </>;
}
