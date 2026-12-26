// E3c · the one-line mount for the season room: reads the local date itself. Host (E3's Events hub):
//   {featureOn('liveEvents') && <SeasonRoom company={c} onChange={setCompany} onDefend={goRaid} />}
import { useEffect } from 'react';
import type { CompanyState } from '../../../engine/company';
import { localDateKey } from '../../../engine/daily';
import { newLiveEvents } from '../../../engine/liveEvents/state';
import { getSeason, localDayNumber, seasonAddMerit, seasonStartDay, seasonTick } from '../../../engine/liveEvents/season';
import { SeasonScreen, SeasonStrip } from './SeasonScreen';

/** Tommy's preview build (doc 78 §6) runs before Season 1 opens; there the season clock starts at Season 1's Monday. */
const PREVIEW = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PREVIEW === '1';
/**
 * The local day the season runs on. In the preview build only, a day before Season 1 reads as Season 1's first day, so
 * the room is playable now; once the real date reaches it, the two agree (the clock guard never freezes).
 */
export function seasonDay(d: Date, preview = PREVIEW): number {
  const day = localDayNumber(localDateKey(d));
  return preview ? Math.max(day, seasonStartDay(1)) : day;
}

/**
 * Preview build only (doc 78 §6): before 28 Dec live events have not opened, so nothing earns Merit or Swag Bags yet.
 * The test kit starts the event slice if needed and grants 5 Swag Bags, 400 Merit and 6 Raffle Tickets, so Tommy can
 * try the pass, the album, Swap and the week's mini-game (the Shredder) today. It exists only in the preview's isolated save; the real game never shows it.
 */
export function previewKit(c: CompanyState, day: number, now: number): CompanyState {
  const withEvents = c.liveEvents ? c : { ...c, liveEvents: newLiveEvents(day) };
  const ticked = seasonTick(withEvents, day, now);
  const bagged = { ...ticked, liveEvents: { ...ticked.liveEvents!, swag: ticked.liveEvents!.swag + 5, tickets: ticked.liveEvents!.tickets + 6 } };
  return seasonAddMerit(bagged, day, 400, now);
}

export function SeasonRoom({ company, onChange, onDefend, now = Date.now(), preview = PREVIEW }: { company: CompanyState; onChange: (c: CompanyState) => void; onDefend?: () => void; now?: number; preview?: boolean }) {
  const day = seasonDay(new Date(now), preview);
  // Start or advance the season (clock guard, finale, rollover) when the room opens on a new day.
  useEffect(() => { const next = seasonTick(company, day, now); if (next !== company) onChange(next); }, [company, day, now, onChange]);
  const kit = preview ? <div className="sz-room sz-card sz-strip" data-preview-kit>
    <span><h3>Preview test kit</h3><small>Preview build only: 5 Swag Bags, 400 Merit and 6 Raffle Tickets, so you can try the season and the mini-game now.</small></span>
    <button type="button" className="sz-btn sz-btn--outline" onClick={() => onChange(previewKit(company, day, now))}>Grant</button>
  </div> : null;
  // The kit leads only while there is nothing to try; once granted (or earned), the pass is the first screen.
  const s = getSeason(company);
  const empty = !s || (s.merit === 0 && (company.liveEvents?.swag ?? 0) === 0 && s.bagsOpened === 0);
  return <>
    {empty && kit}
    <SeasonScreen company={company} localDay={day} now={now} onChange={onChange} onDefend={onDefend} />
    {!empty && kit}
  </>;
}
export function SeasonCard({ company, onOpen, now = Date.now() }: { company: CompanyState; onOpen?: () => void; now?: number }) {
  return <SeasonStrip company={company} localDay={seasonDay(new Date(now))} onOpen={onOpen} />;
}
