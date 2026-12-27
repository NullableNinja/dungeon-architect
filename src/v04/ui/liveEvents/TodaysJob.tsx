/**
 * Live events · Today's Job as one entry in the Memo from the Board (doc 72 §5.5). Drop-in for the Memo's owner:
 * `<TodaysJobMemoEntry company act />`. Eager and tiny; the entry itself is a lazy chunk, loaded only while a job exists.
 */
import { Suspense, lazy } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { eventsHidden } from '../../engine/liveEvents/plugins';
import type { Act } from '../act';

const Impl = lazy(() => import('./lazyCore').then(m => ({ default: m.TodaysJobImpl })));
export function TodaysJobMemoEntry({ company, act }: { company: CompanyState; act: Act }) {
  if (!featureOn('liveEvents') || !company.liveEvents?.instance || !company.liveEvents.jobs.length || eventsHidden(company)) return null;
  return <Suspense fallback={null}><Impl company={company} act={act} /></Suspense>;
}
