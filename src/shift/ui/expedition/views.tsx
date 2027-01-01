/**
 * K1, M2 Expedition shell: placeholder views, each with the props its real owner's view takes, so they are replaced
 * one for one (the M1 pattern):
 * - RoadView (S2): the road, today's spot, the days ahead (bosses, shrines, events);
 * - GiftCards / EventCards (S5): a shrine's gifts with what each adds to the build, or a road event's two trades;
 * - TripBattle (S5): the fight (the production battle from H1's adapter) while it plays;
 * - TripReport: what the trip brought home, banked once.
 * Nothing here opens by itself: each renders in the trip's one slot for the phase that owns it.
 */
import { DESTINATIONS, EVENTS, TRIP } from '../../../expedition/engine/content';
import { GIFTS, interactsWith } from '../../../expedition/engine/gifts';
import type { ExpeditionProfile } from '../../../expedition/engine/save';
import type { DayKind, Foe, TravelerState, TripState } from '../../../expedition/engine/types';
import { kindName } from '../names';
import { jobName, mastery } from './travelers';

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

/** S5 replaces: a shrine's gifts, each with its rule and what it adds to the build. */
export function GiftCards({ state: s, options, onPick }: { state: TripState; options: string[]; onPick: (i: number) => void }) {
  return <section className="sh-offer" aria-label="Choose a gift" data-offer="gift">
    <h2 className="sh-kicker">Shrine · choose a gift</h2>
    <div className="sh-cards">{options.map((id, i) => { const g = GIFTS[id]; const fits = interactsWith(id, s.gifts);
      return <button key={id} type="button" className="sh-card" data-card={id} onClick={() => onPick(i)}>
        <b>{g?.name ?? id}</b><span>{g?.text}</span>{fits.length > 0 && <small className="sh-card-tag">Plays with {fits.map(f => GIFTS[f]?.name ?? f).join(', ')}</small>}
      </button>; })}</div>
  </section>;
}

/** S5 replaces: a road event's two trades. */
export function EventCards({ id, onPick }: { id: string; onPick: (i: number) => void }) {
  const text = EVENT_TEXT[id];
  return <section className="sh-offer" aria-label={text?.title ?? 'Road event'} data-offer="event">
    <h2 className="sh-kicker">{text?.title ?? 'Someone on the road'}</h2>
    <div className="sh-cards">{(EVENTS[id]?.options ?? []).map((o, i) => <button key={o.id} type="button" className="sh-card" data-card={o.id} onClick={() => onPick(i)}>
      <b>{text?.options[o.id]?.name ?? o.id}</b><span>{text?.options[o.id]?.line}</span>
    </button>)}</div>
  </section>;
}

/** S5 replaces: the fight while it plays (the game applies it after the wait). */
export function TripBattle({ kind, foes }: { kind: 'battle' | 'elite' | 'boss'; foes: Foe[] }) {
  return <section className="sh-battle ex-battle" aria-label="Battle" data-battle={kind}>
    <h2>{kind === 'boss' ? 'A guardian blocks the road' : kind === 'elite' ? 'An elite ambush' : 'Ambush'}</h2>
    <ul>{foes.map((f, i) => <li key={i}>{kindName(f.kind)} · Lv {f.level}{f.boss ? ' · guardian' : ''}</li>)}</ul>
  </section>;
}

/** What the trip brought home (banked once on arrival), and the traveler's mastery after it. */
export function TripReport({ state: s, profile, onAgain, onHome }: { state: TripState; profile: ExpeditionProfile; onAgain: () => void; onHome: () => void }) {
  const r = s.phase.t === 'report' ? s.phase.result : 'loss';
  const m = mastery(profile, s.traveler.id, s.traveler.job);
  const title = r === 'clear' ? 'Trip cleared' : r === 'leave' ? 'Home early' : 'The road won this time';
  return <section className="sh-report ex-report" aria-labelledby="ex-report-title" data-report={r}>
    <p className="sh-kicker">Trip report · day {s.day} of {s.days}</p>
    <h2 id="ex-report-title">{title}</h2>
    <ul className="sh-xp">
      <li>Gold banked: +{s.earned.gold}{r === 'clear' ? ` (includes the ${TRIP.clearGold} clear reward)` : r === 'leave' ? ' (no clear reward)' : ''}</li>
      <li>Mastery: +{s.earned.xp} XP · {jobName(s.traveler.job)} rank {m.rank}{m.need ? ` (${m.have}/${m.need})` : ' (mastered)'}</li>
      {s.earned.finds.length > 0 && <li>Discoveries: {s.earned.finds.length}</li>}
      <li>Gifts expire: {s.gifts.map(g => GIFTS[g]?.name ?? g).join(', ') || 'none'}</li>
    </ul>
    <div className="sh-controls"><button type="button" className="sh-primary" data-again onClick={onAgain}>Another trip</button><button type="button" className="sh-link" data-modes onClick={onHome}>Modes</button></div>
  </section>;
}
