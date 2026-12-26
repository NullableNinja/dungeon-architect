/** Doc 78 §6: the "New in preview" hub entry for live events (shown only while the `liveEvents` switch is on). */
import type { PreviewEntry } from '../preview/types';
import { EventsScreen } from './EventsHub';

const entry: PreviewEntry = {
  id: 'liveEvents', order: 40, label: 'Live events', blurb: "This week's event, the track, the Shredder and mini-games",
  render: ({ company, act, onClose }) => <EventsScreen company={company} act={act} onBack={onClose} backLabel="Preview" />,
};
export default entry;
