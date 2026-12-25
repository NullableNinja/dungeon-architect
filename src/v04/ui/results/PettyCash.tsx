/**
 * Petty Cash on the statement: three face-down envelopes after about 1 in 6 frontier wins. The ladder is shown first;
 * the player picks one, it flips, then the other two show what was missed. Never blocks: under Auto-continue it is
 * picked at once, and Next raid opens an unopened one by itself (`settlePettyCash`). Reduced motion shows the result
 * straight away. Sound hooks `envelope_flip` and `jackpot` go to no-op stubs until the sound pack ships them.
 */
import { useEffect, useMemo, useState } from 'react';
import { ladderGate, ladderMs, ladderRoot, useLadder, type Tier } from '../system/ladder'; // Package D §7
import '../system/pkga-ladder.css';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import type { RaidOutcome } from '../../engine/raid';
import { PETTY_CASH, PETTY_NAME, autoPick, openEnvelope, type Envelope, type PettyTier } from '../../engine/pettyCash';

/** Package D §7: the prize's tier on the reward ladder. */
export const PETTY_TIER: Record<PettyTier, Tier> = { blank: 'S', small: 'S', medium: 'M', large: 'B' };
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
  // Package D §7: the picked envelope pays on the reward ladder (blank and small S, medium M, large B); the other two
  // turn over when the tier's beat is done. A hand pick keeps its tier; an automatic one is game-started (60 s cap).
  const opened = !!set && !set.waiting && set.pick !== null;
  const got = opened ? set!.envelopes[set!.pick!]! : null;
  const tier = useMemo<Tier>(() => (got ? ladderGate(PETTY_TIER[got.tier], { caused: autopilot !== 'continue' }) : 'S'), [got?.tier, opened]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = opened && flipped !== 'all';
  const lad = useLadder(tier, { key: `petty:${o.pettyCash?.key}:${set?.pick}`, instant: !live || reduced, el: () => document.querySelector('.pa-env.mine') });
  useEffect(() => {
    if (!set || set.waiting || set.pick === null || flipped === 'all') return;
    pettySound(got!.tier === 'large' ? 'jackpot' : 'envelope_flip', got!.tier);
    announce(got!.tier === 'blank' ? 'Petty Cash: this envelope was empty.' : `Petty Cash: ${PETTY_NAME[got!.tier].toLowerCase()} prize, plus ${abbreviate(got!.gold)} gold.`, { priority: 1 });
    if (reduced) { setFlipped('all'); return; }
    setFlipped('pick');
    const t = window.setTimeout(() => setFlipped('all'), ladderMs(tier));
    return () => window.clearTimeout(t);
  }, [set?.waiting, set?.pick]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (lad.skipped && flipped === 'pick') setFlipped('all'); }, [lad.skipped]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!set) return null;
  const pot = set.pot || 0;
  const ladder = PETTY_CASH.table.slice().reverse();
  const root = ladderRoot(tier);
  return <section className={`pa-petty${opened ? ` ${root.className}` : ''}`} data-tier={opened ? tier : undefined} style={opened ? root.style : undefined} data-petty={set.waiting ? 'waiting' : 'opened'} aria-label="Petty Cash: pick one envelope"
    onClick={() => { if (flipped === 'pick') lad.tap(); }}>
    {flipped === 'pick' && tier === 'B' && <i className="pa-petty-burst" aria-hidden="true" />}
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
