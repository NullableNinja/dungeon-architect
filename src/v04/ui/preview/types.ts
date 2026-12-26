import type { ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import type { FeatureId } from '../../engine/features';

/**
 * Doc 78 §6: one entry in the "New in preview" hub. A feature stream adds `src/v04/ui/<its folder>/previewEntry.tsx`
 * whose default export is a PreviewEntry; the hub finds it by file name (no edit to the hub or to V04App needed).
 * The entry shows only while its switch is on, so the real game never sees it.
 */
export interface PreviewEntry {
  /** The switch that gates it (engine/features.ts). */
  id: FeatureId;
  /** Lower sorts first. */
  order?: number;
  label: string;
  /** One line: what Tommy can try. */
  blurb: string;
  /** The feature's screen, full screen; call onClose to come back to the hub. */
  render: (p: { company: CompanyState; act: Act; onClose: () => void }) => ReactNode;
}
