/**
 * Regional competition and acquisitions (M7): the view contract is S7's (src/regions/ui/types.ts: Rival, District,
 * RegionView, Quote), which the engine (./regions.ts) emits; the persisted state is Q2's `EnterpriseState.regions`
 * (open, acquired, kept, absorbing) inside the Enterprise save. Replaces the contract H1 published first (fh-h1-031).
 */
export type { District, DistrictStatus, DealChoice, Quote, RegionView, Rival, RivalId, Revenue } from '../ui/types';
export type { AcquireChoice } from '../../enterprise/sim/economy';
