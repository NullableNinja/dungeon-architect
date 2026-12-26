/**
 * The Auditor on the raid board (doc 72 §4.3): an overlay piece the board layer (E3's raid hook, S2's chrome) places on
 * a tile, and the Write-up moment when the party lands on him. Plum accent; the board itself is never redrawn.
 */
import { useEffect } from 'react';
import { AUDITOR } from '../../../engine/liveEvents/events/auditor';
import { buzz, play } from '../../sound';
import { ICON } from './art';

export function AuditorPawn(props: { /** Tile centre in the board layer's pixels. */ x: number; y: number; hot?: boolean }) {
  return <img className={`eg-auditor${props.hot ? ' is-hot' : ''}`} src={ICON.auditor} alt="The Auditor" style={{ left: props.x, top: props.y }} />;
}
/** The Write-up toast: plays once when it mounts (keyed by the catch). */
export function WriteUp(props: { writeUps: number }) {
  useEffect(() => { play('review_stamp'); setTimeout(() => play('star_pop'), 200); buzz(20); }, []);
  return (
    <div className="eg-writeup" role="status" aria-live="polite">
      <b>Write-up!</b><span>+{AUDITOR.writeUpBp} BP · he dropped {AUDITOR.drops} receipts</span><small>{props.writeUps} this week</small>
    </div>
  );
}
