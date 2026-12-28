/** Doc 78 §6: the "New in preview" hub entry for live events (shown only while the `liveEvents` switch is on). The screen is a lazy chunk. */
import { Suspense, lazy } from 'react';
import type { PreviewEntry } from '../preview/types';

const EventsScreen = lazy(() => import('./EventsHub').then(m => ({ default: m.EventsScreen })));
const entry: PreviewEntry = {
  id: 'liveEvents', order: 40, label: 'Live events', blurb: "This week's event, the track, the Shredder and mini-games",
  render: ({ company, act, onClose }) => <Suspense fallback={null}><EventsScreen company={company} act={act} onBack={onClose} backLabel="Preview" embedded /></Suspense>,
};
export default entry;
