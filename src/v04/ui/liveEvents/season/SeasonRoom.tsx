// E3c · the one-line mount for the season room: reads the local date itself. Host (E3's Events hub):
//   {featureOn('liveEvents') && <SeasonRoom company={c} onChange={setCompany} onDefend={goRaid} />}
import { useEffect } from 'react';
import type { CompanyState } from '../../../engine/company';
import { localDateKey } from '../../../engine/daily';
import { localDayNumber, seasonStartDay, seasonTick } from '../../../engine/liveEvents/season';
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

export function SeasonRoom({ company, onChange, onDefend, now = Date.now() }: { company: CompanyState; onChange: (c: CompanyState) => void; onDefend?: () => void; now?: number }) {
  const day = seasonDay(new Date(now));
  // Start or advance the season (clock guard, finale, rollover) when the room opens on a new day.
  useEffect(() => { const next = seasonTick(company, day, now); if (next !== company) onChange(next); }, [company, day, now, onChange]);
  return <SeasonScreen company={company} localDay={day} now={now} onChange={onChange} onDefend={onDefend} />;
}
export function SeasonCard({ company, onOpen, now = Date.now() }: { company: CompanyState; onOpen?: () => void; now?: number }) {
  return <SeasonStrip company={company} localDay={seasonDay(new Date(now))} onOpen={onOpen} />;
}
