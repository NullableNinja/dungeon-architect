/**
 * K1, M2 Expedition shell: the trip's own views (the M1 pattern):
 * - TravelerCard: the traveler's HP, energy, rescue and gifts;
 * - the day and event names the status line and the fork panel use.
 * S2's TripRoad replaced the placeholder road, and S5's GiftCards, EventCards, BattleStage and TripReport the rest.
 * Nothing here opens by itself: each renders in the trip's one slot for the phase that owns it.
 */
import { GIFTS } from '../../../expedition/engine/gifts';
import type { DayKind, TravelerState, TripState } from '../../../expedition/engine/types';
import { jobName } from './travelers';

export const DAY_NAME: Record<DayKind, string> = { battle: 'Battle', elite: 'Elite', boss: 'Guardian', treasure: 'Treasure', camp: 'Camp', discovery: 'Discovery', gift: 'Shrine', event: 'Road event' };
export const EVENT_TEXT: Record<string, { title: string; options: Record<string, { name: string; line: string }> }> = {
  lunch: { title: 'A traveller shares their lunch', options: { feast: { name: 'Eat well', line: 'Heal 40% of max HP' }, share: { name: 'Trade stories', line: '+50% Gold for the rest of the trip' } } },
  broth: { title: 'A pot of broth by the road', options: { rest: { name: 'Rest a while', line: 'Heal 30% of max HP' }, spice: { name: 'Add the spice', line: 'Start the next fight at full energy' } } },
};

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
