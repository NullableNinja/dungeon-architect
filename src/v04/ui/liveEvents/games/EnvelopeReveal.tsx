/**
 * The Petty Cash move (doc 72 §5.4): the envelope ceremony in the events' reveal language. Three face-down envelopes,
 * the ladder printed first; pick one, it flips (`envelope_flip`), its prize lands (`jackpot` for Large, `jam` for the
 * rare blank), then the other two turn over to show what was in them. During an event one envelope also holds a
 * ticket stub. The odds, pity and gold are `engine/pettyCash.ts` (stream E5); this screen only shows them.
 */
import { useState } from 'react';
import { PETTY_CASH, PETTY_NAME, type Envelope } from '../../../engine/pettyCash';
import { ENVELOPE_SFX } from '../../../engine/liveEvents/events/pettyCash';
import { abbreviate } from '../../../engine/format';
import { buzz, play } from '../../sound';
import { ICON } from './art';
import { useBeats, useSleep } from './shared';

export function EnvelopeReveal(props: { envelopes: readonly Envelope[]; /** Envelope holding the event's stub, if an event runs. */ stubAt?: number | null; onPick(i: number): void; picked?: number | null }) {
  const [pick, setPick] = useState<number | null>(props.picked ?? null);
  const [shown, setShown] = useState<boolean[]>(props.envelopes.map((_, i) => i === props.picked));
  const beat = useBeats(), sleep = useSleep();
  async function choose(i: number) {
    if (pick !== null) return;
    setPick(i); props.onPick(i);
    play('envelope_flip'); if (!(await sleep(beat(380)))) return;
    setShown((s) => s.map((x, j) => x || j === i));
    const e = props.envelopes[i]!; play(ENVELOPE_SFX[e.tier]); if (e.tier === 'large') buzz(30);
    if (!(await sleep(beat(700)))) return;
    for (let j = 0; j < props.envelopes.length; j += 1) if (j !== i) { setShown((s) => s.map((x, k) => x || k === j)); play('card_flip'); if (!(await sleep(beat(240)))) return; }
  }
  return (
    <section className="eg-env" aria-label="Petty Cash">
      <h3 className="eg-env-title">Petty Cash</h3>
      <p className="eg-env-ladder">{PETTY_CASH.table.filter((r) => r.id !== 'blank').map((r) => `${PETTY_NAME[r.id]} ${Math.round(r.value * 100)}% of the pot`).join(' · ')}</p>
      <div className="eg-env-row">
        {props.envelopes.map((e, i) => (
          <button key={i} type="button" disabled={pick !== null} onClick={() => void choose(i)}
            className={`eg-envelope${shown[i] ? ' is-open' : ''}${pick === i ? ' is-picked' : ''} eg-env--${e.tier}`}
            aria-label={shown[i] ? `${PETTY_NAME[e.tier]}: ${e.gold ? `${abbreviate(e.gold)} gold` : 'nothing this time'}${props.stubAt === i ? ', plus a ticket stub' : ''}` : `Envelope ${i + 1}`}>
            <img src={ICON.envelope} alt="" className="eg-envelope-art" />
            {shown[i] ? <span className="eg-envelope-prize"><b>{PETTY_NAME[e.tier]}</b>{e.gold ? `+${abbreviate(e.gold)} gold` : 'Nothing'}{props.stubAt === i ? <em><img src={ICON.stub} alt="" />+1 stub</em> : null}</span> : null}
          </button>))}
      </div>
      <p className="eg-env-hint">{pick === null ? 'Pick one envelope.' : 'Filed. The other two show what was in them.'}</p>
    </section>
  );
}
export default EnvelopeReveal;
