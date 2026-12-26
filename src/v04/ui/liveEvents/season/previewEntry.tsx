// E3c · the season's entry in Tommy's "New in preview" hub (doc 78 §6; src/v04/ui/preview). Shown only while the
// `liveEvents` switch is on. SeasonRoom carries the preview test kit (5 Swag Bags, 400 Merit) because events open 28 Dec.
import type { PreviewEntry } from '../../preview/types';
import { SeasonRoom } from './SeasonRoom';
import './register';

const entry: PreviewEntry = {
  id: 'liveEvents',
  order: 45,
  label: 'Season pass',
  blurb: 'The 7-week season, 30-tier pass, album and finale',
  render: ({ company, act, onClose }) => <SeasonRoom company={company} onChange={next => act(() => next)} onDefend={onClose} />,
};
export default entry;
