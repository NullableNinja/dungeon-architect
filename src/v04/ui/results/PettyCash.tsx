/**
 * Petty Cash on the statement: three face-down envelopes after about 1 in 6 frontier wins. The ladder is shown first;
 * the player picks one, it flips, then the other two show what was missed. Never blocks: under Auto-continue it is
 * picked at once, and Next raid opens an unopened one by itself (`settlePettyCash`). Reduced motion shows the result
 * straight away. Sound hooks `envelope_flip` and `jackpot` go to no-op stubs until the sound pack ships them.
 */
import { useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import type { RaidOutcome } from '../../engine/raid';
import { PETTY_CASH, PETTY_NAME, autoPick, openEnvelope, type Envelope } from '../../engine/pettyCash';
import type { Act } from '../act';
import type { Autopilot } from '../RaidView';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { pettySound } from './sfx';

/** The set this statement shows: still waiting, or the one this statement opened. */
export function pettyFor(c: CompanyState, o: RaidOutcome): { waiting: boolean; envelopes: Envelope[]; pick: number | null; pot: number } | null {
  const key = o.pettyCash?.key;
  if (!key) return null;
  const p = c.pettyCash?.pending;
  if (p?.key === key) return { waiting: true, envelopes: p.envelopes, pick: null, pot: p.pot };
  const l = c.pettyCash?.last;
  if (l?.key === key) return { waiting: false, envelopes: l.envelopes, pick: l.pick, pot: 0 };
  return null;
}

export function PettyCash({ company, act, o, autopilot }: { company: CompanyState; act: Act; o: RaidOutcome; autopilot: Autopilot }) {
  const set = pettyFor(company, o);
  const reduced = prefersReducedMotion();
  const [flipped, setFlipped] = useState<'none' | 'pick' | 'all'>(set && !set.waiting ? 'all' : 'none');
  // Auto-continue picks at once (the statement never waits for it).
  useEffect(() => { if (set?.waiting && autopilot === 'continue') act(c => openEnvelope(c, autoPick(o.pettyCash!.key), 'auto'), 'tap'); }, [set?.waiting, autopilot]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!set || set.waiting || set.pick === null || flipped === 'all') return;
    const got = set.envelopes[set.pick]!;
    pettySound(got.tier === 'large' ? 'jackpot' : 'envelope_flip', got.tier);
    announce(got.tier === 'blank' ? 'Petty Cash: this envelope was empty.' : `Petty Cash: ${PETTY_NAME[got.tier].toLowerCase()} prize, plus ${abbreviate(got.gold)} gold.`, { priority: 1 });
    if (reduced) { setFlipped('all'); return; }
    setFlipped('pick');
    const t = window.setTimeout(() => setFlipped('all'), 700);
    return () => window.clearTimeout(t);
  }, [set?.waiting, set?.pick]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!set) return null;
  const pot = set.pot || 0;
  const ladder = PETTY_CASH.table.slice().reverse();
  return <section className="pa-petty" data-petty={set.waiting ? 'waiting' : 'opened'} aria-label="Petty Cash: pick one envelope">
    <div className="pa-petty-head"><b>Petty Cash</b><span>{set.waiting ? 'Pick one envelope. Free.' : set.pick !== null && set.envelopes[set.pick]!.tier !== 'blank' ? `+${abbreviate(set.envelopes[set.pick]!.gold)} gold` : 'Empty this time'}</span></div>
    <ul className="pa-ladder" aria-label="What the envelopes hold">
      {ladder.map(r => <li key={r.id} data-tier={r.id}><b>{PETTY_NAME[r.id]}</b> {Math.round(r.p * 100)}%{r.value > 0 && pot > 0 ? <span className="pa-amt"> · {abbreviate(Math.round(pot * r.value))}</span> : null}</li>)}
    </ul>
    <div className="pa-envelopes">
      {set.envelopes.map((e, i) => {
        const open = !set.waiting && (flipped === 'all' || (flipped === 'pick' && i === set.pick));
        const mine = !set.waiting && i === set.pick;
        return <button key={i} type="button" className={`pa-env${open ? ' open' : ''}${mine ? ' mine' : ''}`} data-tier={open ? e.tier : undefined} disabled={!set.waiting}
          onClick={() => act(c => openEnvelope(c, i, 'hand'), 'tap')}>
          <span className="pa-env-face">{open ? (e.tier === 'blank' ? 'Empty' : <><b>+{abbreviate(e.gold)}</b><small>{PETTY_NAME[e.tier]}</small></>) : <small>Petty Cash</small>}
            <span className="a11y-sr">{open ? `${e.tier === 'blank' ? '' : ' gold'}${mine ? ', your pick' : ''}` : ` envelope ${i + 1}`}</span></span>
        </button>;
      })}
    </div>
  </section>;
}
