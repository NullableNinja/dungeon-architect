/**
 * K1, M2 Expedition shell: the trip's own views (the M1 pattern):
 * - RoadView (S2): the road, today's spot, the days ahead (bosses, shrines, events). S2's Road (src/shift/ui/road)
 *   replaces it once H1's road movement lands in the trip engine;
 * - TravelerCard: the traveler's HP, energy, rescue and gifts.
 * S5's GiftCards, EventCards, BattleStage and TripReport (src/expedition/ui/stage) replaced the rest (fh-k1-011).
 * Nothing here opens by itself: each renders in the trip's one slot for the phase that owns it.
 */
import { DESTINATIONS } from '../../../expedition/engine/content';
import { GIFTS } from '../../../expedition/engine/gifts';
import type { DayKind, TravelerState, TripState } from '../../../expedition/engine/types';
import { jobName } from './travelers';

export const DAY_NAME: Record<DayKind, string> = { battle: 'Battle', elite: 'Elite', boss: 'Guardian', treasure: 'Treasure', camp: 'Camp', discovery: 'Discovery', gift: 'Shrine', event: 'Road event' };
export const EVENT_TEXT: Record<string, { title: string; options: Record<string, { name: string; line: string }> }> = {
  lunch: { title: 'A traveller shares their lunch', options: { feast: { name: 'Eat well', line: 'Heal 40% of max HP' }, share: { name: 'Trade stories', line: '+50% Gold for the rest of the trip' } } },
  broth: { title: 'A pot of broth by the road', options: { rest: { name: 'Rest a while', line: 'Heal 30% of max HP' }, spice: { name: 'Add the spice', line: 'Start the next fight at full energy' } } },
};

/** What a fixed day on the road holds (a rolled day is unknown until rolled). */
export function fixedDay(s: Pick<TripState, 'destination'>, day: number): DayKind | null {
  const d = DESTINATIONS[s.destination]!;
  return d.bossDays.includes(day) ? 'boss' : d.eliteDays.includes(day) ? 'elite' : d.giftDays.includes(day) ? 'gift' : d.eventDays.includes(day) ? 'event'
    : d.discoveryDays.includes(day) ? 'discovery' : d.battleDays.includes(day) ? 'battle' : null;
}

/** S2 replaces: the road as a strip of days, today's spot, and the next guardian. */
export function RoadView({ state: s }: { state: TripState }) {
  const next = Array.from({ length: s.days - s.day }, (_, i) => s.day + 1 + i).find(d => fixedDay(s, d) === 'boss');
  return <section className="ex-road" aria-label={`Day ${s.day} of ${s.days}${next ? `, guardian on day ${next}` : ''}`} data-road data-day={s.day}>
    <ol className="ex-days" aria-hidden="true">{Array.from({ length: s.days }, (_, i) => i + 1).map(d => {
      const k = fixedDay(s, d);
      return <li key={d} className={`${d <= s.day ? 'is-past' : ''}${d === s.day ? ' is-here' : ''}`} data-kind={k ?? 'open'} title={`Day ${d}${k ? `: ${DAY_NAME[k]}` : ''}`} />;
    })}</ol>
    <p className="ex-road-line">{next ? `Guardian on day ${next} · ${next - s.day} day${next - s.day === 1 ? '' : 's'} away` : 'The road home'}</p>
  </section>;
}

/** The traveler: HP, energy, the rescue left, and this trip's gifts as chips. */
export function TravelerCard({ state: s, name }: { state: TripState; name: string }) {
  const t: TravelerState = s.traveler;
  return <section className="ex-traveler" aria-label="Traveler" data-traveler>
    <b>{name}</b><small>{jobName(t.job)} · rank {t.rank}</small>
    <span className="sh-hp" role="meter" aria-label="HP" aria-valuemin={0} aria-valuemax={t.maxHp} aria-valuenow={t.hp}><i style={{ width: `${Math.round(100 * t.hp / t.maxHp)}%` }} /></span>
    <small>{t.hp}/{t.maxHp} HP · energy {t.energy} · {s.rescues ? 'rescue ready' : 'rescue used'}</small>
    {s.gifts.length > 0 && <ul className="sh-temps" aria-label="Gifts this trip">{s.gifts.map(g => <li key={g} data-gift={g}>{GIFTS[g]?.name ?? g}</li>)}</ul>}
  </section>;
}
