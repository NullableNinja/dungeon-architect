import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** How many drawers are open right now (autopilot pauses while you read or edit one — review I2). */
let openDrawers = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());
/** v0.8 rollout: the same, read right now (for a timer that must not open over a drawer that just appeared). */
export const anyDrawerOpenNow = () => openDrawers > 0;
export function useAnyDrawerOpen(): boolean {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, () => openDrawers > 0, () => false);
}
/** Count an open sheet as a drawer, so battle playback, Auto-continue and memos wait for it (v0.9.1: the away sheet too). */
export function useDrawerHold(open: boolean): void {
  useEffect(() => { if (!open) return; openDrawers += 1; notify(); return () => { openDrawers -= 1; notify(); }; }, [open]);
}
import { useBack } from './nav';
import { useDialogFocus } from './focus'; // v0.10 navigation: JUN-21 / R-033
import { stampArtUrl, stampKey } from './art'; // art wire: ui-kit stamps
import { useOverlay } from './shell/overlay'; // Package D §9: the one overlay queue
import { Icon } from './system/primitives';
import { featureOn } from '../engine/features';
/** K1 GO bar (navigation case study, rule 2): the ‹ Back · GO · Town bar is drawn above every sheet, outside it, so a sheet
 * is not modal for screen readers either (focus.tsx keeps the bar a Tab away; Escape and Back still close the sheet). */
const GO_BAR_MODELESS = () => featureOn('goBar');

/** Company paperwork (design §4.4): report, statement, memo, work order, letter, CV. */
export function Sheet({ kind, title, meta = [], stamp, children, className = '', level = 3 }: { kind: 'report' | 'statement' | 'memo' | 'order' | 'letter' | 'cv'; title: string; meta?: [string, string][]; stamp?: ReactNode; children?: ReactNode; className?: string;
  /** v1.0 polish (axe heading-order): 2 when the sheet is a dialog's or a room's first heading (no drawer title above it). */ level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3';
  return <section className={`v6-sheet ${className}`} data-kind={kind}>
    <header className="v6-sheet-head"><H className="v6-sheet-title">{title}</H>{stamp}</header>
    {meta.length > 0 && <dl className="v6-sheet-meta">{meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    <div className="v6-sheet-body">{children}</div>
  </section>;
}
/**
 * Rubber stamp. Art wire: when the label is one of the ui-kit stamps (Approved, Void, Written off, Certified, Filed,
 * Promoted, Confidential, Past due) or `art` names a stamp image (`audited`), the inked image replaces the CSS text.
 */
export function Stamp({ text, tone, art }: { text: string; tone: 'approved' | 'void' | 'pending' | 'certified'; art?: string }) {
  const url = stampArtUrl(art ?? text);
  if (url) return <span className="v6-stamp v8-stamp-art" data-tone={tone} data-stamp={art ?? stampKey(text)} role="img" aria-label={text}><img src={url} alt="" draggable={false} /></span>;
  return <span className="v6-stamp" data-tone={tone} aria-label={text}>{text}</span>;
}
export function Ledger({ rows }: { rows: { label: ReactNode; value: ReactNode; tone?: 'gain' | 'loss' | 'total' }[] }) {
  return <table className="v6-ledger"><tbody>{rows.map((r, i) => <tr key={i} data-tone={r.tone}><th scope="row">{r.label}</th><td>{r.value}</td></tr>)}</tbody></table>;
}
/**
 * v0.10 navigation (docs/42): open drawers, oldest first. Only the newest one is shown; a drawer opened from inside
 * another replaces it on screen (never two sheets deep) and its header gets "‹ <the one below>" to go back to it.
 */
type Open = { id: string; title: string };
let openStack: Open[] = [];
const stackListeners = new Set<() => void>();
const setOpenStack = (next: Open[]) => { openStack = next; stackListeners.forEach(l => l()); };
function useOpenStack(): Open[] {
  return useSyncExternalStore(l => { stackListeners.add(l); return () => stackListeners.delete(l); }, () => openStack, () => openStack);
}
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Inside a surface the overlay queue already shows (the unlock memo, the shift report), its own Drawer joins that turn
 * instead of asking for another one (shell/overlay.ts).
 */
export const OverlayTurn = createContext<string | null>(null);

/**
 * Bottom sheet over the current screen (Package D's <Sheet>: handle, one ✕, title focus); closes on the scrim, the ✕,
 * a drag down on the handle, Escape or the phone's Back. v0.10: it takes focus (its title), keeps Tab inside, gives
 * focus back on close, and shows only the top sheet when one opens another. Package D §9: it takes its turn in the one
 * overlay queue, so a sheet never opens over a promotion or a memo, and the game's own sheets wait for it to close.
 */
export function Drawer({ open, onClose, title, children, wide = false, inline = false, className = '', modal = false }: { open: boolean; onClose: () => void; title: ReactNode; children?: ReactNode; wide?: boolean;
  /** H1 h1-032: modal under every bar (the away sheet: nothing behind it may act; GO is its own primary). */ modal?: boolean;
  /** Render in place instead of in a portal (a sheet mounted at the app root, which static-markup tests render). */ inline?: boolean; className?: string }) {
  const id = useId();
  const turn = useContext(OverlayTurn);
  const queued = useOverlay(`sheet:${id}`, 'sheet', open && turn === null);
  const shown = open && (turn !== null || queued);
  useBack(shown, onClose); // Escape and the phone's Back both run the back stack (nav.ts); a waiting sheet does not
  useDrawerHold(shown);
  const label = typeof title === 'string' ? title : 'Panel';
  useIsoLayoutEffect(() => {
    if (!shown) return;
    setOpenStack([...openStack.filter(o => o.id !== id), { id, title: label }]);
    return () => setOpenStack(openStack.filter(o => o.id !== id));
  }, [shown, id]);
  useIsoLayoutEffect(() => { if (shown && openStack.some(o => o.id === id && o.title !== label)) setOpenStack(openStack.map(o => (o.id === id ? { ...o, title: label } : o))); }, [label]);
  const stackNow = useOpenStack();
  const at = stackNow.findIndex(o => o.id === id);
  const under = at >= 0 && at < stackNow.length - 1; // another drawer is open on top of this one
  const below = at > 0 ? stackNow[at - 1] : undefined;
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useDialogFocus(shown, panel, heading);
  // Drag the handle down to close: transform only, released past 120 px or with a quick flick.
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const onHandleDown = (e: ReactPointerEvent<HTMLDivElement>) => { drag.current = { y: e.clientY, t: performance.now(), dy: 0 }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const onHandleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d || !panel.current) return;
    d.dy = Math.max(0, e.clientY - d.y); panel.current.style.transform = d.dy ? `translateY(${d.dy}px)` : '';
  };
  const onHandleUp = () => {
    const d = drag.current; drag.current = null; if (!d) return;
    if (panel.current) panel.current.style.transform = '';
    const v = d.dy / Math.max(1, performance.now() - d.t);
    if (d.dy < 4 || d.dy > 120 || v > 0.6) onClose();
  };
  if (!shown) return null;
  const sheet = <div className={`ds-scrim v6-drawer-scrim${under ? ' is-under v10-under' : ''}`} onClick={onClose} inert={under || undefined} aria-hidden={under || undefined}>
    <div ref={panel} className={`ds-sheet v6-drawer${wide ? ' wide' : ''}${className ? ` ${className}` : ''}`} role="dialog" aria-modal={GO_BAR_MODELESS() && !modal ? 'false' : 'true'} aria-label={typeof title === 'string' ? title : undefined} onClick={e => e.stopPropagation()}>
      <div className="ds-handle" aria-hidden="true" onPointerDown={onHandleDown} onPointerMove={onHandleMove} onPointerUp={onHandleUp} onPointerCancel={onHandleUp} />
      <header className="ds-ov-head v6-drawer-head">
        {below && !GO_BAR_MODELESS() /* K1 Phase 3: under the GO bar its ‹ Back pops the top sheet; no second back */ && <button type="button" className="ds-crumb v10-drawer-back ds-press" onClick={onClose} aria-label={`Back to ${below.title}`}><Icon name="back" /><span>{below.title}</span></button>}
        <h2 ref={heading} tabIndex={-1} className="v10-dialog-title">{title}</h2>
        <button type="button" className="ds-close v6-drawer-x ds-press" aria-label="Close" onClick={onClose}><Icon name="close" /></button></header>
      {/* v1.0 W5: the body scrolls, so it is focusable (keyboard scrolling of a drawer with no controls, e.g. the board legend) */}
      <div className="ds-ov-body v6-drawer-body" tabIndex={0}>{children}</div>
    </div>
  </div>;
  // Portal to <body> so no screen's stacking context (e.g. Home's PLAY button) can sit above a drawer (art audit 4.6.1).
  return !inline && typeof document !== 'undefined' && document.body ? createPortal(sheet, document.body) : sheet;
}
