// E3c · the season's entry in Tommy's "New in preview" hub (doc 78 §6; src/v04/ui/preview). Shown only while the
// `liveEvents` switch is on. A lazy wrapper: the hub globs entries eagerly, so the season UI and engine load only
// when the entry opens (bundle budget, Q3). SeasonRoom carries the preview test kit (5 Swag Bags, 400 Merit).
import { Suspense, lazy } from 'react';
import type { PreviewEntry } from '../../preview/types';

const SeasonRoom = lazy(() => import('./register').then(() => import('./SeasonRoom')).then(m => ({ default: m.SeasonRoom })));

const entry: PreviewEntry = {
  id: 'liveEvents',
  order: 45,
  label: 'Season pass',
  blurb: 'The 7-week season, 30-tier pass, album and finale',
  render: ({ company, act, onClose }) => <Suspense fallback={null}><SeasonRoom company={company} onChange={next => act(() => next)} onDefend={onClose} /></Suspense>,
};
export default entry;
