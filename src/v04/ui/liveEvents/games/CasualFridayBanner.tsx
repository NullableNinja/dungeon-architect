/**
 * Casual Friday (doc 72 §4.6): the flash's strip for the events hub and the board's Multiplier pop-over. "Dress code
 * suspended. So is the Red Tape." It says what changed (×5 for 2 Red Tape, a free Vending pull a day), how long is
 * left, and, after a window you missed, offers the Rain Check.
 */
import { play } from '../../sound';
import { ICON } from './art';

const left = (hours: number) => (hours >= 24 ? `${Math.floor(hours / 24)} d ${Math.round(hours % 24)} h` : hours >= 1 ? `${Math.floor(hours)} h ${Math.round((hours % 1) * 60)} min` : `${Math.max(1, Math.round(hours * 60))} min`);

export function CasualFridayBanner(props: { live: boolean; hoursLeft?: number; rainCheck?: boolean; onRainCheck?(): void; freePullReady?: boolean; onOpenVending?(): void }) {
  if (!props.live && !props.rainCheck) return null;
  return (
    <aside className={`eg-cf${props.live ? ' is-live' : ''}`} aria-label="Casual Friday">
      <img src={ICON.breakRoom} alt="" className="eg-cf-art" />
      <div className="eg-cf-text">
        <b>Casual Friday{props.live && props.hoursLeft != null ? ` · ${left(props.hoursLeft)} left` : ''}</b>
        <span>{props.live ? 'Dress code suspended. So is the Red Tape: Multiplier ×5 costs 2.' : 'You missed it. Take your Rain Check: 48 hours, any time before Sunday midnight.'}</span>
      </div>
      {props.live && props.freePullReady && props.onOpenVending ? <button type="button" className="eg-btn eg-btn--free eg-btn--sm" onClick={props.onOpenVending}>Free pull</button> : null}
      {!props.live && props.rainCheck && props.onRainCheck ? <button type="button" className="eg-btn eg-btn--primary eg-btn--sm" onClick={() => { play('alarm_bell'); props.onRainCheck!(); }}>Start Rain Check</button> : null}
    </aside>
  );
}
export default CasualFridayBanner;
