/**
 * K1, building levels (docs/92): what a building page places at its top. Renders nothing until the engine is
 * registered (the `buildingLevels` switch is on); then it loads the Expand section as its own small lazy chunk.
 *   <BuildingExpand company={company} act={act} building="blacksmith" name="Blacksmith" />
 */
import { lazy, Suspense } from 'react';
import type { CompanyState } from '../../../engine/company';
import type { Act } from '../../act';
import type { HubId } from '../../town/hub';
import { useBuildingLevels } from './api';

const ExpandSection = lazy(() => import('./ExpandSection'));

export function BuildingExpand(props: { company: CompanyState; act: Act; building: HubId; name: string }) {
  const api = useBuildingLevels();
  if (!api) return null;
  return <Suspense fallback={null}><ExpandSection {...props} api={api} /></Suspense>;
}
