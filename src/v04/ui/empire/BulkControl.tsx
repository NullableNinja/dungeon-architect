import { useEffect, useId, useRef, useState } from 'react';
import { BULK_MODES, type BulkMode } from '../../engine/empireBulk';
import { play } from '../sound';
import { useBack } from '../nav';
import { useOverlay } from '../shell/overlay';

/**
 * Package C (docs/proposals/pkg-C §8, prototype 06): the bulk-buy mode chip with its pop-over. Package C's own stand-in
 * behind the tiny interface `{ mode, setMode, plan }`; the Crew economy team's shared `ui/bulk/BulkControl.tsx` replaces
 * it at merge (each screen keeps its key and default).
 */
export interface BulkControlProps { mode: BulkMode; setMode: (m: BulkMode) => void; /** what "Next" means here: "Next ×2", "Next review" */ nextLabel?: string }

const remembered = new Map<string, BulkMode>();
const listeners = new Set<() => void>();
/** Set a screen's mode from outside (tests, the lead's swap). */
export function setBulkMode(key: string, mode: BulkMode) { remembered.set(key, mode); listeners.forEach(f => f()); }
/** Each screen remembers its own mode for the session. */
export function useBulkMode(key: string, fallback: BulkMode): [BulkMode, (m: BulkMode) => void] {
  const [mode, setLocal] = useState<BulkMode>(() => remembered.get(key) ?? fallback);
  useEffect(() => { const on = () => setLocal(remembered.get(key) ?? fallback); listeners.add(on); return () => { listeners.delete(on); }; }, [key, fallback]);
  return [mode, (m: BulkMode) => setBulkMode(key, m)];
}

export const bulkLabel = (m: BulkMode, nextLabel = 'Next target') => (m === 'x1' ? '×1' : m === 'x10' ? '×10' : m === 'next' ? nextLabel : 'Max');
const LINE: Record<BulkMode, string> = { x1: 'one at a time', x10: 'ten at once', next: 'up to the next target', max: 'as many as you can afford now' };

export function BulkControl({ mode, setMode, nextLabel = 'Next target' }: BulkControlProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  // v0.14 shell: the pop-over takes its turn in the one overlay queue, and Back / Escape close it first.
  const shown = useOverlay(`popover:${id}`, 'sheet', open);
  useBack(open && shown, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return <span className="em-bulk" ref={box} data-bulk={mode}>
    <button type="button" className="em-chip" aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => { play('tap'); setOpen(o => !o); }}>
      Buy <b>{bulkLabel(mode, nextLabel)}</b><i className="em-caret" aria-hidden="true" />
    </button>
    {open && shown && <span className="em-pop" role="menu" id={id} aria-label="How many to buy">
      {BULK_MODES.map(m => <button key={m} type="button" role="menuitemradio" aria-checked={m === mode} className="em-pop-item" onClick={() => { play('tap'); setMode(m); setOpen(false); }}>
        <b>{bulkLabel(m, nextLabel)}</b><small>{m === 'next' ? `up to the ${nextLabel.replace(/^Next /, 'next ')}` : LINE[m]}</small>
      </button>)}
    </span>}
  </span>;
}
