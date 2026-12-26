/**
 * Live events · the host V04App renders once (lazy chunk): the Events hub when open. The way in is S7's Events place in
 * the Town (and the raid strip, the Memo and "What should I do next?"); the stopgap floating launcher is gone (lead,
 * 2026-12-26). Renders nothing while the switch is off, before the first event, or during the walkthrough.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { eventsHidden } from '../../engine/liveEvents/plugins';
import type { Act } from '../act';
import { EventsHub } from './EventsHub';

/** `launcher` is accepted for V04App's call and ignored (the launcher was retired). */
export default function LiveEventsHostImpl({ company, act }: { company: CompanyState; act: Act; launcher?: boolean }) {
  if (!featureOn('liveEvents') || !company.liveEvents?.instance || eventsHidden(company)) return null;
  return <EventsHub company={company} act={act} />;
}
