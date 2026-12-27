// The toast (Package D §9): one line under the HUD, 2.6 s, through the one overlay queue: toasts take turns, repeats
// with the same key collapse into one ("3 level-ups"), and they wait while a popup or a takeover holds the screen. Read
// once through the app's live region (a11y/announce), the toast itself is not a live region (docs/47).
import { useEffect, type ReactNode } from 'react';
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

export function ToastHost({ collapsed }: { collapsed?: (count: number, names: string[]) => string }) {
  const { toast } = useOverlayState();
  const m = toast ? messages.get(toast.id) : undefined;
  const count = toast?.count ?? 0;
  const text = m && count > 1 && collapsed ? collapsed(count, m.names) : m?.text;
  const id = toast?.id;
  useEffect(() => {
    if (!id) return;
    if (text && saidToast !== `${id}:${text}`) { saidToast = `${id}:${text}`; announce(text, { kind: 'toast' }); }
    const t = window.setTimeout(() => { messages.delete(id); overlays.release(id); }, TOAST_MS);
    return () => window.clearTimeout(t);
  }, [id, count]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!toast || !m) return null;
  return <div className={`ds-toast v4-toast${m.face ? ' has-face' : ''}`} data-toast={m.key ?? 'note'}>
    {m.face && <span className="ds-toast-face" aria-hidden="true">{m.face}</span>}<span>{text}</span></div>;
}
