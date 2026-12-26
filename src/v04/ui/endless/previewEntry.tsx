/** Doc 78 §6: the Endless Dungeon in the "New in preview" hub (shown only while the `endless` switch is on). */
import type { PreviewEntry } from '../preview/types';
import { EndlessScreen } from './EndlessScreen';

const entry: PreviewEntry = {
  id: 'endless', order: 30, label: 'Endless Dungeon', blurb: 'Build your own showcase dungeon and farm it',
  // EndlessScreen carries the whole flow: open, board, crew, boards, the Remodel floor plan, and Overtime (Clock in →
  // E2b's run screen → results).
  render: ({ company, act, onClose }) => <EndlessScreen company={company} act={act} onClose={onClose} />,
};
export default entry;
