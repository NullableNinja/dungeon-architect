// The pop-up family (Package D §9, prototype 07). The sheet is the shared Drawer (paper.tsx), the HUD's menu is a
// pop-over (Hud.tsx) and the toast is Toast.tsx; this file adds the rest:
// - Popover: a mode or bulk-amount chip's menu, anchored to the chip; the choice shows a check.
// - Popup: one decision or reward, taped to the desk. A title (focused on open), at most two actions, no ✕.
// - Takeover: the whole screen for a ceremony (a promotion, a reveal, a Grand Opening); the page under it is frozen.
// Both take their turn in the one overlay queue (shell/overlay.ts), take, trap and return focus (docs/47), close on the
// phone's Back and Escape when they can be dismissed, and pause battles and Auto-continue like any sheet.
import { useContext, useEffect, useId, useRef, type HTMLAttributes, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { OverlayTurn, useDrawerHold } from '../paper';
import { Icon } from '../system/primitives';
import { useOverlay, type OverlayOrigin } from './overlay';

type DataProps = { [k: `data-${string}`]: string | number | boolean | undefined };
interface Turn {
  /** Queue id (unique per surface). */
  id: string;
  open: boolean;
  /** Who asked: the player's tap or the game itself (the default). */
  origin?: OverlayOrigin;
  /** Queue tier when it is not the kind's own (overlay.ts TIER). */
  tier?: number;
  /** Phone Back and Escape. Leave out for a surface that must be answered. */
  onBack?: () => void;
  /** What takes focus on open (the title when left out). */
  initial?: RefObject<HTMLElement | null>;
  /** false: shown as soon as `open` (a system alert over everything, e.g. the second-tab lock). */
  queue?: boolean;
}
const noop = () => {};

/** The turn, the Back key, the battle hold and focus: shared by both frames. */
function useTurn(kind: 'popup' | 'takeover', { id, open, origin, tier, onBack, queue = true }: Turn): boolean {
  const joined = useContext(OverlayTurn) !== null; // inside a surface that already holds the turn (the memo, the report)
  const queued = useOverlay(`${kind}:${id}`, kind, open && queue && !joined, { origin, tier });
  const shown = open && (joined || !queue || queued);
  useBack(shown && !!onBack, onBack ?? noop);
  useDrawerHold(shown);
  return shown;
}

/**
 * One decision or reward. `title` is the h2 that takes focus; `art` sits above it (a seal or a sticker, 64 px);
 * `actions` is the stack of at most two buttons (primary first, then a ghost or secondary).
 */
export function Popup({ title, art, children, actions, className = '', role = 'dialog', label, onScrim, ...turn }: Turn & DataProps & {
  title: ReactNode; art?: ReactNode; children?: ReactNode; actions?: ReactNode; className?: string;
  role?: 'dialog' | 'alertdialog'; /** Accessible name when the title is not plain text. */ label?: string; /** Tapping the dim area (a reward). */ onScrim?: () => void;
}) {
  const shown = useTurn('popup', turn);
  const box = useRef<HTMLElement>(null), heading = useRef<HTMLHeadingElement>(null);
  useDialogFocus(shown, box, turn.initial ?? heading);
  const hid = useId();
  if (!shown) return null;
  const data = Object.fromEntries(Object.entries(turn).filter(([k]) => k.startsWith('data-')));
  return <div className="ds-scrim ds-scrim--mid" onClick={onScrim}>
    <section ref={box} className={`ds-popup ${className}`} role={role} aria-modal="true" {...(label ? { 'aria-label': label } : { 'aria-labelledby': hid })} {...data}
      onClick={(e: MouseEvent) => e.stopPropagation()}>
      {art && <div className="ds-popup-art" aria-hidden="true">{art}</div>}
      <h2 ref={heading} id={hid} tabIndex={-1} className="ds-popup-title v10-dialog-title">{title}</h2>
      {children && <div className="ds-popup-body">{children}</div>}
      {actions && <div className="ds-popup-actions">{actions}</div>}
    </section>
  </div>;
}

/**
 * A ceremony: the whole screen, dark desk with the warm glow, content centred. `label` names the dialog; the content
 * brings its own heading and actions. Extra props (data-*, onClick, style) go on the frame.
 */
export function Takeover({ label, children, className = '', id, open, origin, tier, onBack, initial, queue, frameRef, ...rest }: Turn & Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'role'> & DataProps & {
  label: string; children?: ReactNode; className?: string;
  /** The frame element, for a ceremony that paces or measures itself (the reward ladder). */ frameRef?: RefObject<HTMLDivElement | null>;
}) {
  const shown = useTurn('takeover', { id, open, origin, tier, onBack, queue });
  const own = useRef<HTMLDivElement>(null), box = frameRef ?? own;
  useDialogFocus(shown, box, initial);
  if (!shown) return null;
  return <div {...rest} ref={box} className={`ds-takeover ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>;
}

/**
 * A chip's pop-over (Autopilot, a bulk amount, a window): anchored above or below its chip inside `anchor` (a relative
 * box that holds the chip too), the chip's name as a caption over at most six options, the current one checked and focused. A tap outside the box, Back
 * or Escape closes it; focus goes back to the chip.
 */
export function Popover({ id, label, open, onClose, anchor, up = false, start = false, children }: {
  id: string; label: string; open: boolean; onClose: () => void; anchor: RefObject<HTMLElement | null>;
  /** open above the chip */ up?: boolean; /** line up with the chip's left edge (else its right) */ start?: boolean; children: ReactNode;
}) {
  const shown = useOverlay(`popover:${id}`, 'sheet', open);
  useBack(open && shown, onClose);
  const pop = useRef<HTMLDivElement>(null);
  useDialogFocus(open && shown, pop, undefined, { trap: false });
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (anchor.current && !anchor.current.contains(e.target as Node)) onClose(); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open || !shown) return null;
  return <div ref={pop} id={id} className={`ds-popover ds-popover--chip${up ? ' is-up' : ''}${start ? ' is-start' : ''}`} role="menu" aria-label={label} tabIndex={-1}>
    <div className="ds-popover-title" aria-hidden="true"><span className="ds-cap-label">{label}</span></div>{children}</div>;
}
/** One option of a Popover: the value in bold, one line of explanation, the check when it is the current one. */
export function PopoverOption({ checked, onPick, line, children }: { checked: boolean; onPick: () => void; line?: ReactNode; children: ReactNode }) {
  return <button type="button" role="menuitemradio" aria-checked={checked} autoFocus={checked} className="ds-opt ds-opt--text ds-press" onClick={onPick}>
    <span><b>{children}</b>{line && <small>{line}</small>}</span><Icon name="check" className="ds-check" /></button>;
}
