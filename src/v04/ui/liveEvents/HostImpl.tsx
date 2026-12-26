/**
 * Live events · the host V04App renders once: the hub when open, and (until the Town's Events building lands, S7) a
 * small launcher on the Town. Renders nothing while the switch is off or before the first event.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { EVENT_TEXT } from '../../engine/liveEvents/names';
import { claimable } from '../../engine/liveEvents/track';
import { eventsHidden } from '../../engine/liveEvents/plugins';
import type { HeadlineId } from '../../engine/liveEvents/calendar';
import type { Act } from '../act';
import { EventsHub } from './EventsHub';
import { BinIcon } from './icons';
import { openEvents, useEventsOpen } from './store';
import { BUILDINGS } from '../town/buildings';
/** S7's Town has its own Events place (claude/v1-town c8f1094): the stopgap launcher steps aside once it is in. */
const TOWN_HAS_EVENTS = BUILDINGS.some(b => (b as { id: string }).id === 'events');

export default function LiveEventsHostImpl({ company, act, launcher = false }: { company: CompanyState; act: Act; launcher?: boolean }) {
  const open = useEventsOpen();
  const ev = company.liveEvents;
  if (!featureOn('liveEvents') || !ev?.instance || eventsHidden(company)) return null;
  const text = EVENT_TEXT[(ev.instance.split('@')[0] || 'shred_week') as HeadlineId];
  const ready = claimable(ev) + (ev.finale ? 1 : 0);
  return <>
    {launcher && !open && !TOWN_HAS_EVENTS && <button type="button" className="le-launcher" onClick={() => openEvents('week', 'Town')} aria-label={`Events: ${text.name}${ready ? `, ${ready} waiting` : ''}`}>
      <BinIcon size={22} jackpot /><span>{text.name}</span>{ready > 0 && <i className="le-dot" aria-hidden="true" />}
    </button>}
    <EventsHub company={company} act={act} />
  </>;
}
