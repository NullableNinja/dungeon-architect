// The toast (Package D §9): one line under the HUD, 2.6 s, through the one overlay queue: toasts take turns, repeats
// with the same key collapse into one ("3 level-ups"), and they wait while a popup or a takeover holds the screen. Read
// once through the app's live region (a11y/announce), the toast itself is not a live region (docs/47).
import { useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { announce } from '../a11y/announce';
import { overlays, useOverlayState } from './overlay';

export const TOAST_MS = 2600;
interface Message { text: string; key?: string; face?: ReactNode; names: string[] }
const messages = new Map<string, Message>();
let next = 0;

/**
 * Show a toast. `key` collapses repeats while one is waiting or showing (level-ups: "3 level-ups · Grunt, Pip, Bob");
 * `name` is what the collapsed line lists.
 */
export function pushToast(text: string, opts: { key?: string; name?: string; face?: ReactNode } = {}): void {
  const waiting = opts.key ? [...messages.entries()].find(([, m]) => m.key === opts.key) : undefined;
  if (waiting) { if (opts.name) waiting[1].names.push(opts.name); overlays.request(`toast:${next++}`, 'toast', { key: opts.key }); return; }
  const id = `toast:${next++}`;
  messages.set(id, { text, key: opts.key, face: opts.face, names: opts.name ? [opts.name] : [] });
  overlays.request(id, 'toast', { key: opts.key });
}
/** Tests: forget every toast. */
export function resetToasts(): void { for (const id of messages.keys()) overlays.release(id); messages.clear(); }

/** The toast on screen now (one at a time). */
/**
 * The toast last said, app-wide (K1, v0.34): the raid view mounts its own ToastHost, so a toast that was already showing
 * (and said) on the Town is not said again when GO opens the raid. Said twice, its toast priority would drop the raid's
 * own line ("Rolled 6. …") from the one live region.
 */
let saidToast: string | null = null;

/**
 * K1, the toast lane (the lead's audit, 2026-12-28: B13, B33; superseding the board-top placement of k1-078/084).
 * A toast never covers a primary action or the raid board's top:
 * - in a raid it sits in one lane just above the raid's action zone (the ticker, then Roll and Autopilot), off the
 *   board's top (Toast.tsx measures the zone and sets --k1-toast-bottom; raidHud.css);
 * - it waits (not shown, its 2.6 s not started) while a raid decision is open (the Incident Report card, the Big Call,
 *   a pick, a memo) or while the Quarterly Statement is open, and shows once it closes;
 * - outside a raid, under the HUD as before.
 */
const RAID = '.v6-raid-mode', DOCK = '.v5-raid .v5-raid-controls';
/** The ticker strip that sits between the board and the dock in the classic raid (S7's calm raid has none). */
const TICKER = '.v5-raid .rr-ticker';
/**
 * The raid's decision prompts: its dialogs (the Big Call, a pick, a memo, the build site), the Incident Report card on
 * the board, and a calm raid's choice (S7 docs/96: the dock becomes a prompt or the choice cards, and the targets light
 * up on the board; nothing transient over them, so the toast waits).
 */
const PROMPT = ':is(.v5-raid, .v6-raid-mode) :is(.v5-overlay, .v5-intro.s2-first, .v61-build, [data-raid-prompt], [data-calm-cards])';
/** The Quarterly Statement, open (B33: its Next raid / Do it row is never covered; the toast waits for it). */
const STATEMENT = ".pa-sheet[data-kind='statement']";
type Place = { hold: boolean; bottom: number | null };
function toastPlace(): Place {
  if (typeof document === 'undefined') return { hold: false, bottom: null };
  if (document.querySelector(STATEMENT)) return { hold: true, bottom: null };
  if (!document.querySelector(RAID)) return { hold: false, bottom: null };
  if (document.querySelector(PROMPT)) return { hold: true, bottom: null };
  // The lane sits above the action zone: the ticker when there is one, else the dock.
  const tops = [DOCK, TICKER].map(sel => document.querySelector(sel)?.getBoundingClientRect()).filter((r): r is DOMRect => !!r && r.height > 0).map(r => r.top);
  if (!tops.length) return { hold: false, bottom: null };
  return { hold: false, bottom: Math.round(Math.max(0, window.innerHeight - Math.min(...tops, window.innerHeight)) + 8) };
}
/** Where the toast goes while it is up (and whether it waits), kept current as dialogs open and the page scrolls. */
function useToastPlace(active: boolean): Place {
  const [place, setPlace] = useState<Place>(() => (active ? toastPlace() : { hold: false, bottom: null }));
  useLayoutEffect(() => {
    if (!active) return;
    const update = () => setPlace(p => { const n = toastPlace(); return n.hold === p.hold && n.bottom === p.bottom ? p : n; });
    update();
    const mo = new MutationObserver(update);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', update, { passive: true, capture: true });
    return () => { mo.disconnect(); window.removeEventListener('scroll', update, { capture: true }); };
  }, [active]);
  return place;
}

export function ToastHost({ collapsed }: { collapsed?: (count: number, names: string[]) => string }) {
  const { toast } = useOverlayState();
  const m = toast ? messages.get(toast.id) : undefined;
  const count = toast?.count ?? 0;
  const text = m && count > 1 && collapsed ? collapsed(count, m.names) : m?.text;
  const id = toast?.id;
  const { hold, bottom } = useToastPlace(!!id);
  // Said once per line (a collapsed "3 level-ups" is said again with its new count)…
  useEffect(() => {
    if (!id || hold || !text || saidToast === `${id}:${text}`) return;
    saidToast = `${id}:${text}`; announce(text, { kind: 'toast' });
  }, [id, count, hold]); // eslint-disable-line react-hooks/exhaustive-deps
  // …but shown for 2.6 s from when it first shows: K1 (audit B13), a repeat that collapses into it ("N level-ups") no
  // longer restarts the clock, so a stream of level-ups cannot pin one toast for a whole raid.
  useEffect(() => {
    if (!id || hold) return; // waiting for a raid decision or the Statement
    const t = window.setTimeout(() => { messages.delete(id); overlays.release(id); }, TOAST_MS);
    return () => window.clearTimeout(t);
  }, [id, hold]);
  if (!toast || !m || hold) return null;
  const style = bottom !== null ? ({ '--k1-toast-bottom': `${bottom}px` } as CSSProperties) : undefined;
  return <div className={`ds-toast v4-toast${m.face ? ' has-face' : ''}`} data-toast={m.key ?? 'note'} style={style}>
    {m.face && <span className="ds-toast-face" aria-hidden="true">{m.face}</span>}<span>{text}</span></div>;
}
