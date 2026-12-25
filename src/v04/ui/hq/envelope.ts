// The Board Meeting envelope cracks open (Package D §10, prototype 08): acknowledge (the seal glints and the press
// thumps), crack (the wax breaks: seal_crack, a medium haptic), flap (it folds back and the seal falls away: page_turn),
// letter (the minutes rise out of the envelope), then the minutes open. Reduced motion skips straight to the minutes
// with the same sounds and no movement. Presentation only: the engine's openEnvelope runs at the end, as before.
import { useEffect, useRef, useState } from 'react';
import { play } from '../sound';
import { haptic, reducedMotion } from '../system/feel';
import './envelope.css';

export type EnvelopePhase = 'sealed' | 'glint' | 'crack' | 'flap' | 'letter';
/** ms from the tap (prototype 08): glint 0, crack 500, flap 700, letter 1000, the minutes 1350. */
export const ENVELOPE_BEATS = { crack: 500, flap: 700, letter: 1000, done: 1350 } as const;

export function useEnvelopeCrack(onOpened: () => void): { phase: EnvelopePhase; open: (el?: Element | null) => void } {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const timers = useRef<number[]>([]);
  const done = useRef(onOpened); done.current = onOpened;
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const open = (el?: Element | null) => {
    if (phase !== 'sealed') return;
    haptic('light', el ?? null);
    if (reducedMotion()) { play('seal_crack', { rarity: 'epic' }); play('page_turn'); done.current(); return; }
    setPhase('glint');
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    at(ENVELOPE_BEATS.crack, () => { setPhase('crack'); play('seal_crack', { rarity: 'epic' }); haptic('medium', el ?? null); });
    at(ENVELOPE_BEATS.flap, () => { setPhase('flap'); play('page_turn'); });
    at(ENVELOPE_BEATS.letter, () => setPhase('letter'));
    at(ENVELOPE_BEATS.done, () => { setPhase('sealed'); done.current(); });
  };
  return { phase, open };
}
