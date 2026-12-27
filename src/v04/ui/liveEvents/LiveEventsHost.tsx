/**
 * Live events · the host V04App renders once (eager, tiny): the real host (the Events hub) is a lazy chunk,
 * loaded only while the switch is on and an event exists (doc 78 bundle budget).
 */
import { Suspense, lazy } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { eventsHidden } from '../../engine/liveEvents/plugins';
import type { Act } from '../act';
import './eager';

const HostImpl = lazy(() => import('./lazyCore').then(m => ({ default: m.HostImpl })));
export function LiveEventsHost({ company, act, launcher = false }: { company: CompanyState; act: Act; launcher?: boolean }) {
  if (!featureOn('liveEvents') || !company.liveEvents?.instance || eventsHidden(company)) return null;
  return <Suspense fallback={null}><HostImpl company={company} act={act} launcher={launcher} /></Suspense>;
}
