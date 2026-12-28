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
 * K1 (the lead's ruling, 2026-12-27, Q3): in a raid the toast sits just under the status band, at the top of the board,
 * never over the action zone (Roll, Autopilot, the ticker) or S5's won banner at the bottom; and it never covers a
 * decision prompt: while one of the raid's dialogs (the Incident Report card, the Big Call, a pick, a memo) is
 * open the toast waits (not shown, its 2.6 s not started) and shows once it closes. Outside a raid nothing changes.
 */
const RAID = '.v6-raid-mode', BOARD = '.v5-board-wrap';
/** The raid's status band: the classic one, or S7's calm band (docs/96, raidCalm). The toast goes under whichever is there. */
const BAND = '.v5-raid :is(.rr-status, .rc-band)';
/** The raid's decision prompts: its dialogs (the Big Call, a pick, a memo) and the Incident Report card on the board. */
const PROMPT = ':is(.v5-raid, .v6-raid-mode) :is(.v5-overlay, .v5-intro.s2-first)';
function raidPlace(): { hold: boolean; top: number | null } {
  if (typeof document === 'undefined' || !document.querySelector(RAID)) return { hold: false, top: null };
  if (document.querySelector(PROMPT)) return { hold: true, top: null };
  const board = document.querySelector(BOARD)?.getBoundingClientRect();
  const band = document.querySelector(BAND)?.getBoundingClientRect();
  const under = Math.max(board?.top ?? 0, band?.bottom ?? 0, 8);
  return { hold: false, top: board || band ? Math.round(under + 8) : null };
}
/** Where the toast goes while it is up (and whether it waits), kept current as the raid's dialogs open and the page scrolls. */
function useRaidPlace(active: boolean): { hold: boolean; top: number | null } {
  const [place, setPlace] = useState(() => (active ? raidPlace() : { hold: false, top: null }));
  useLayoutEffect(() => {
    if (!active) return;
    const update = () => setPlace(p => { const n = raidPlace(); return n.hold === p.hold && n.top === p.top ? p : n; });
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
  const { hold, top } = useRaidPlace(!!id);
  useEffect(() => {
    if (!id || hold) return; // K1: a raid decision is open; the toast waits for it
    if (text && saidToast !== `${id}:${text}`) { saidToast = `${id}:${text}`; announce(text, { kind: 'toast' }); }
    const t = window.setTimeout(() => { messages.delete(id); overlays.release(id); }, TOAST_MS);
    return () => window.clearTimeout(t);
  }, [id, count, hold]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!toast || !m || hold) return null;
  const style = top !== null ? ({ '--k1-toast-top': `${top}px` } as CSSProperties) : undefined;
  return <div className={`ds-toast v4-toast${m.face ? ' has-face' : ''}`} data-toast={m.key ?? 'note'} style={style}>
    {m.face && <span className="ds-toast-face" aria-hidden="true">{m.face}</span>}<span>{text}</span></div>;
}
