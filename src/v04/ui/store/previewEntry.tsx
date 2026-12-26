// Doc 78 §6: the Store's entry in the "New in preview" hub (shown only while FEATURES.store is on). `embedded`: the hub's
// own bar is the one back button (Q1-022).
import type { PreviewEntry } from '../preview/types';
import { StoreScreen } from './StoreScreen';

const entry: PreviewEntry = {
  id: 'store',
  order: 10,
  label: 'Store',
  blurb: 'Chests and contracts for gold and souls; gems never buy power',
  render: ({ company, onClose }) => <StoreScreen company={company} onBack={onClose} embedded />,
};
export default entry;
