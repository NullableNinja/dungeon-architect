/**
 * S5 (spec from S2's brief): the speaker dialogue card. A centred Popup in the overlay queue's modal lane: the portrait
 * (a sprite node, which carries A1's crop data, or an image URL cropped by fitCrop's focal point; initials when neither), the name and role,
 * the whole line and Continue (focused on open). `role="dialog"`; Back and Escape continue too. With `autoDismissMs`
 * (Autopilot, 4×) it continues by itself; reduced motion drops the scale-in. Lazy (speakerQueue's host loads it).
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { Popup } from '../shell/Popup';
import type { SpeakerLine } from './speakerQueue';
import './speaker.css';

/** fitCrop: the CSS that crops a portrait to the round frame on its focal point (object-fit cover). */
export const fitCrop = (focus: SpeakerLine['focus'] = { x: 50, y: 30 }): CSSProperties => ({ objectFit: 'cover', objectPosition: `${focus.x}% ${focus.y}%` });
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');

export function SpeakerDialog({ speakerId, name, role, art, portrait, focus, line, onContinue, autoDismissMs = null }: SpeakerLine & {
  onContinue: () => void; autoDismissMs?: number | null; seq?: number;
}) {
  const go = useRef<HTMLButtonElement>(null);
  const done = useRef(onContinue); done.current = onContinue;
  useEffect(() => {
    if (!autoDismissMs) return;
    const t = window.setTimeout(() => done.current(), autoDismissMs);
    return () => window.clearTimeout(t);
  }, [autoDismissMs]);
  return <Popup id={`speaker:${speakerId}`} open className="sp-card" data-speaker={speakerId} initial={go} onBack={onContinue} label={`${name}${role ? `, ${role}` : ''}`}
    art={art ? <span className="sp-face sp-art">{art}</span> : portrait ? <img className="sp-face" src={portrait} alt="" draggable={false} style={fitCrop(focus)} /> : <span className="sp-face sp-initials">{initials(name)}</span>}
    title={<>{name}{role && <small className="sp-role">{role}</small>}</>}
    actions={<button ref={go} type="button" className="ds-btn ds-btn--primary sp-go" data-speaker-continue onClick={onContinue}>Continue</button>}>
    <p className="sp-line">{line}</p>
    {autoDismissMs ? <i className="sp-timer" aria-hidden="true" style={{ '--sp-ms': `${autoDismissMs}ms` } as CSSProperties} /> : null}
  </Popup>;
}
export default SpeakerDialog;
