import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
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
 * Bottom drawer over the current screen; closes on the scrim, the ✕, Escape or the phone's Back. v0.10: it takes focus
 * (its title), keeps Tab inside, gives focus back on close, and shows only the top drawer when one opens another.
 */
export function Drawer({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: ReactNode; children?: ReactNode; wide?: boolean }) {
  useBack(open, onClose); // Escape and the phone's Back both run the back stack (nav.ts)
  useDrawerHold(open);
  const id = useId();
  const label = typeof title === 'string' ? title : 'Panel';
  useIsoLayoutEffect(() => {
    if (!open) return;
    setOpenStack([...openStack.filter(o => o.id !== id), { id, title: label }]);
    return () => setOpenStack(openStack.filter(o => o.id !== id));
  }, [open, id]);
  useIsoLayoutEffect(() => { if (open && openStack.some(o => o.id === id && o.title !== label)) setOpenStack(openStack.map(o => (o.id === id ? { ...o, title: label } : o))); }, [label]);
  const stackNow = useOpenStack();
  const at = stackNow.findIndex(o => o.id === id);
  const under = at >= 0 && at < stackNow.length - 1; // another drawer is open on top of this one
  const below = at > 0 ? stackNow[at - 1] : undefined;
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useDialogFocus(open, panel, heading);
  if (!open) return null;
  const sheet = <div className={`v6-drawer-scrim${under ? ' v10-under' : ''}`} onClick={onClose} inert={under || undefined} aria-hidden={under || undefined}>
    <div ref={panel} className={`v6-drawer ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} onClick={e => e.stopPropagation()}>
      <header className="v6-drawer-head"><span className="v6-drawer-grip" aria-hidden="true" />
        {below && <button type="button" className="v10-drawer-back" onClick={onClose} aria-label={`Back to ${below.title}`}>‹ <span>{below.title}</span></button>}
        <h2 ref={heading} tabIndex={-1} className="v10-dialog-title">{title}</h2><button type="button" className="v6-drawer-x" aria-label="Close" onClick={onClose}>✕</button></header>
      {/* v1.0 W5: the body scrolls, so it is focusable (keyboard scrolling of a drawer with no controls, e.g. the board legend) */}
      <div className="v6-drawer-body" tabIndex={0}>{children}</div>
    </div>
  </div>;
  // Portal to <body> so no screen's stacking context (e.g. Home's PLAY button) can sit above a drawer (art audit 4.6.1).
  return typeof document !== 'undefined' && document.body ? createPortal(sheet, document.body) : sheet;
}
