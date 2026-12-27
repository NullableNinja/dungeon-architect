// Package B prototype 02: the Sort pop-over and the Crew actions menu. Built like the shell's Menu (shell/Hud.tsx): a
// turn in the one overlay queue, Back and Escape close it, focus moves in and returns, a tap outside closes it.
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { useOverlay } from '../shell/overlay';

/** Small stroke icons the shell's set does not have (filter, down chevron). */
export function CrewIcon({ name }: { name: 'filter' | 'down' | 'check' | 'menu' | 'lock' | 'back' | 'next' | 'pen' }) {
  const d = {
    filter: 'M4 6h16M7 12h10M10 18h4', down: 'M6 9l6 6 6-6', check: 'M5 12.5l4.5 4.5L19 7', menu: 'M4 7h16M4 12h16M4 17h16',
    lock: 'M5 10.5h14v10H5zM8 10.5V8a4 4 0 0 1 8 0v2.5', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  }[name];
  return <svg className="ds-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d} /></svg>;
}

export interface Opt { id: string; label: string; line?: string; img?: string; checked?: boolean; disabled?: boolean }
/**
 * A pop-over menu under (or over) its anchor. `radio` options show a check on the current one (the Sort); plain options
 * are actions (the Crew actions menu).
 */
export function Popover({ id, open, anchor, label, options, radio = false, onPick, onClose, width = 272 }: {
  id: string; open: boolean; anchor: RefObject<HTMLElement | null>; label: string; options: readonly Opt[]; radio?: boolean;
  onPick: (id: string) => void; onClose: () => void; width?: number;
}) {
  const shown = useOverlay(`crew-pop:${id}`, 'sheet', open);
  const pop = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  useBack(shown, onClose);
  useDialogFocus(shown, pop, first);
  useLayoutEffect(() => {
    if (!shown || !anchor.current) return;
    const r = anchor.current.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight, h = pop.current?.offsetHeight ?? 0;
    const left = Math.max(8, Math.min(vw - width - 8, r.left));
    const below = r.bottom + 6;
    setAt({ left, top: below + h < vh - 8 ? below : Math.max(8, r.top - h - 6) });
  }, [shown, width]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const all = [...(pop.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]') ?? [])];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
  };
  if (!shown) return null;
  const firstIndex = Math.max(0, options.findIndex(o => o.checked));
  return <div className="ds-scrim ds-scrim--clear" onClick={onClose}>
    <div ref={pop} className="ds-popover cr-pop" role="menu" aria-label={label} onClick={e => e.stopPropagation()} onKeyDown={onKey}
      style={{ width, ...(at ? { top: at.top, left: at.left, right: 'auto' } : { visibility: 'hidden' }) }}>
      <p className="ds-cap-label cr-pop-title" aria-hidden="true">{label}</p>
      {options.map((o, i) => <button key={o.id} ref={i === firstIndex ? first : undefined} type="button" role={radio ? 'menuitemradio' : 'menuitem'} aria-checked={radio ? !!o.checked : undefined}
        aria-disabled={o.disabled || undefined} className="ds-opt ds-press" data-opt={o.id}
        onClick={() => { if (o.disabled) return; onClose(); onPick(o.id); }}>
        {o.img ? <img src={o.img} alt="" /> : <span />}<span><b>{o.label}</b>{o.line && <small>{o.line}</small>}</span>{radio && o.checked ? <CrewIcon name="check" /> : <span />}
      </button>)}
    </div>
  </div>;
}

/** Long-press (420 ms, cancelled by a move of more than 8 px) on any `[data-uid]` inside the root. The click that ends it is swallowed. */
export function useLongPress(onLong: (uid: string, el: HTMLElement) => void, ms = 420): { onPointerDown: (e: React.PointerEvent) => void; onPointerMove: (e: React.PointerEvent) => void; onPointerUp: () => void; onClickCapture: (e: React.MouseEvent) => void } {
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const fired = useRef(false);
  const clear = () => { if (t.current) clearTimeout(t.current); t.current = null; };
  return {
    onPointerDown: e => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-uid]');
      if (!el) return;
      fired.current = false; start.current = { x: e.clientX, y: e.clientY }; clear();
      t.current = setTimeout(() => { fired.current = true; onLong(el.dataset.uid!, el); }, ms);
    },
    onPointerMove: e => { if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) clear(); },
    onPointerUp: clear,
    onClickCapture: e => { if (fired.current) { e.stopPropagation(); e.preventDefault(); fired.current = false; } },
  };
}

/** One chip of the filter sheet. */
export function Chip({ on, onClick, children, count }: { on: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return <button type="button" className="cr-chip ds-press" aria-pressed={on} onClick={onClick}>{children}{count !== undefined && <span className="cr-count">{count}</span>}</button>;
}
