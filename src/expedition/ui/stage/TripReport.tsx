/**
 * S5, M2 (docs/103 decisions 8, 9): the trip report. Cleared, fell on a day or went home; days travelled, Gold, gear
 * (banked for the Blacksmith) and discoveries; mastery XP with the rank change (and the signature gift it unlocks); and,
 * on its own line, the gifts that expire with the trip. Actions: Another trip (the one primary), Prep, Inspect last
 * fight. Numbers come from the finished TripState and the profile before banking.
 */
import { MASTERY } from '../../engine/content';
import { masteryRank, settleTrip, type ExpeditionProfile } from '../../engine/save';
import type { TripState } from '../../engine/types';
import { kindName } from '../../../shift/ui/names';
import { giftName, jobName, signatureOf, unlocksSignature } from './copy';
import '../../../shift/ui/stage/stage.css';

/** The mastery change this trip makes once banked (profile before settlement). */
export function masteryChange(s: TripState, before: ExpeditionProfile): { xp: number; from: number; to: number; signature: string | null } {
  const from = masteryRank(before, s.traveler.id, s.traveler.job), to = masteryRank(settleTrip(before, s), s.traveler.id, s.traveler.job);
  const sig = signatureOf(s.traveler.job);
  return { xp: s.earned.xp, from, to, signature: sig && unlocksSignature(from, to) ? sig : null };
}
export const tripHeadline = (s: TripState): string => {
  const r = s.phase.t === 'report' ? s.phase.result : 'loss';
  return r === 'clear' ? 'Road cleared' : r === 'leave' ? `Home on day ${s.day}` : `Fell on day ${s.day}`;
};

export interface TripReportProps { state: TripState; before: ExpeditionProfile; onAnother: () => void; onPrep: () => void; onInspect?: () => void }

export function TripReport({ state: s, before, onAnother, onPrep, onInspect }: TripReportProps) {
  const result = s.phase.t === 'report' ? s.phase.result : 'loss';
  const m = masteryChange(s, before);
  const gear = s.earned.gear; // one per guardian beaten, banked for the Blacksmith (docs/103 M2 §9)
  return <section className="sh-report" aria-labelledby="ex-report-title" data-won={result === 'clear' || undefined} data-result={result} data-report={result}>
    <p className="sh-kicker">Trip report · {jobName(s.traveler.job)} {kindName(s.traveler.classId)}</p>
    <h2 id="ex-report-title" className="sh-report-title">{tripHeadline(s)}</h2>
    <dl className="sh-report-facts">
      <div><dt>Days travelled</dt><dd>{s.day}/{s.days}</dd></div>
      <div><dt>Gold banked</dt><dd data-gold>+{s.earned.gold}</dd></div>
      {gear && <div><dt>Gear for the Blacksmith</dt><dd data-gear>{gear.length}</dd></div>}
      <div><dt>Discoveries</dt><dd data-finds>{s.earned.finds.length}</dd></div>
    </dl>
    {result !== 'clear' && <p className="sh-report-expire" data-no-clear>{result === 'leave' ? 'Heading home keeps what you hold; the clear reward stays on the road.' : 'What you collected is kept; the clear reward is lost.'}</p>}
    <ul className="sh-report-xp" aria-label="Mastery">
      <li data-mastery data-level-up={m.to > m.from || undefined}><span>{jobName(s.traveler.job)} mastery</span><span>+{m.xp} XP</span>
        {m.to > m.from ? <b>Rank {m.from} → {m.to}</b> : <small>Rank {m.from}{m.from < MASTERY.maxRank ? '' : ' · max'}</small>}</li>
      {m.signature && <li data-signature><span>Signature gift unlocked</span><b>{giftName(m.signature)}</b><small>every trip</small></li>}
    </ul>
    <p className="sh-report-expire" data-expire>
      {s.gifts.length ? <>Expire now: {s.gifts.map(giftName).join(', ')}. Gifts last one trip.</> : <>Gifts last one trip; none were taken.</>}
    </p>
    <div className="sh-report-actions">
      <button type="button" className="sh-primary" onClick={onAnother} data-another>Another trip</button>
      <div className="sh-report-links">
        <button type="button" className="sh-link" onClick={onPrep} data-prep>Prep</button>
        {onInspect && <button type="button" className="sh-link" onClick={onInspect} data-inspect>Inspect last fight</button>}
      </div>
    </div>
  </section>;
}
