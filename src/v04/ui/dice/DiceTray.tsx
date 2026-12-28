// S2, redesign C step 2 (docs/98, Tommy 2026-12-28): the raid's dice tray. The roll lives in a desk-blotter tray under
// the board instead of tumbling over it (rule 4, one stage): a paper die, "Their roll · Hopping to Lost & Found", the
// landing's line, the number, and the hops counted ("Hop 2 of 3"). The tray's foot keeps the raid's own Autopilot chip
// and Roll button, so every coach id, hold-to-roll and disabled reason stays as it is. Presentation only: the engine has
// already rolled and moved when this plays; the timings are the die's own (rollTiming), so the hops start on cue.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { play } from '../sound';
import { haptic, reducedMotion } from '../system/feel';
import { rollTiming } from './RaidDie';
import './tray.css';

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

/** The tray's paper die: it rattles through faces while the roll lands, then rests on the value (with the thunk). */
function TrayDie({ value, rolling, speed, hand }: { value: number; rolling: boolean; speed: number; hand: boolean }) {
  const [face, setFace] = useState(value);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!rolling) { setFace(value); return; } // 0: no roll yet, a blank die
    const t = rollTiming(speed, { hand, reduced: reducedMotion() });
    if (!t.landAt) { setFace(value); play('dice_land'); return; }
    play('dice_shake');
    const flick = window.setInterval(() => setFace(f => 1 + (f % 6)), 70);
    const land = window.setTimeout(() => { window.clearInterval(flick); setFace(value); play('dice_land'); if (hand) haptic('medium', el.current); }, t.landAt);
    return () => { window.clearInterval(flick); window.clearTimeout(land); };
  }, [rolling, value]); // eslint-disable-line react-hooks/exhaustive-deps
  const landed = !rolling || face === value;
  return <span ref={el} className={`dt-die${rolling && !landed ? ' is-rolling' : ''}`} aria-hidden="true" data-face={face}>
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={face && PIPS[face]?.includes(i) ? 'on' : ''} />)}
  </span>;
}

export interface TrayRoll {
  /** the die's value (the last roll when nothing is moving) */ value: number;
  /** the die is still landing */ rolling: boolean;
  /** the player threw it (the haptic) */ hand: boolean;
  /** where this roll takes them ("Lost & Found"); null before the first roll */ dest: string | null;
  /** what happens there, in the landing's words ("2 of your crew fight"), or what they passed */ line: string;
  /** the hops: how many in all, and how many taken */ hops: { total: number; done: number } | null;
}

/**
 * The tray: the blotter (die, words, the number) over the hop counter, then the raid's own Autopilot chip and Roll button.
 * `roll` null: no roll yet this raid ("Your roll", the button says what to do).
 */
export function DiceTray({ roll, speed, auto, button }: { roll: TrayRoll | null; speed: number; auto: ReactNode; button: ReactNode }) {
  const moving = !!roll && (roll.rolling || (!!roll.hops && roll.hops.done < roll.hops.total));
  const hop = roll?.hops ? Math.min(roll.hops.done + 1, roll.hops.total) : 0;
  return <section className="dt-tray" aria-label="Dice tray" data-dice-tray data-moving={moving || undefined}>
    <div className="dt-blot">
      <TrayDie value={roll?.value ?? 0} rolling={!!roll?.rolling} speed={speed} hand={!!roll?.hand} />
      <div className="dt-words" role="status" aria-live="off">
        <small>{roll ? 'Their roll' : 'Your roll'}</small>
        <b>{!roll ? 'Roll to send them in' : roll.rolling ? 'Rolling…' : roll.dest ? `${moving ? 'Hopping to' : 'Landed on'} ${roll.dest}` : `Rolled ${roll.value}`}</b>
        {roll && !roll.rolling && roll.line && <span>{roll.line}</span>}
      </div>
      {roll && !roll.rolling && <b className="dt-num" aria-hidden="true">{roll.value}</b>}
    </div>
    {roll?.hops && roll.hops.total > 0 && <div className="dt-hops" aria-hidden="true">
      {Array.from({ length: roll.hops.total }, (_, i) => <i key={i} className={i < roll.hops!.done ? 'on' : i === roll.hops!.done && moving ? 'now' : ''} />)}
      <span>{moving ? `Hop ${hop} of ${roll.hops.total}` : `${roll.hops.total} hop${roll.hops.total === 1 ? '' : 's'}`}</span>
    </div>}
    <div className="dt-row">{auto}{button}</div>
  </section>;
}
