import { useEffect, useState, type ReactNode } from 'react';
import { BULK_LABEL, type BulkSize } from '../../engine/bulk';
import './bulk.css';

/**
 * Package B bulk kit (docs/proposals/pkg-B §6): one order-size control (×1 / ×10 / Max / All) and one commit that states
 * its total, shared by the Forge, the Treasury and (once the economy lands) the Tavern and Staffing. The screen supplies
 * a quote for each size from the engine's own plan, so the total shown is the total the tap does.
 * The chosen size is remembered per room for the session (the Forge opens on Max).
 */
export interface BulkQuote {
  /** The total line under the sizes, e.g. "+31 levels on 31 items · 751 bones". */
  line: ReactNode;
  /** The commit button's label, e.g. "Optimise and upgrade · +31". */
  commit: ReactNode;
  /** Small text under the commit label (cost, result). */
  sub?: ReactNode;
  /** Why the commit can't act right now (it shows disabled with this reason), or null. */
  reason?: string | null;
}
const MEMORY = new Map<string, BulkSize>();
/** Test hook: forget the remembered sizes. */
export const resetBulkMemory = () => MEMORY.clear();

export function BulkControl({ room, sizes, initial = sizes[0]!, quote, onCommit, label, busy = false, commitLabel, onSize }: {
  room: string; sizes: readonly BulkSize[]; initial?: BulkSize; quote: (size: BulkSize) => BulkQuote; onCommit: (size: BulkSize) => void;
  /** What the size group chooses, for screen readers ("How much to upgrade"). */
  label: string; busy?: boolean;
  /** The commit's accessible name for a size, when the visible label is not enough. */
  commitLabel?: (size: BulkSize) => string;
  /** The size on show (on mount and on every change), for a screen that lists what that size does. */
  onSize?: (size: BulkSize) => void;
}) {
  const [size, setSizeState] = useState<BulkSize>(() => { const m = MEMORY.get(room); return m && sizes.includes(m) ? m : initial; });
  const setSize = (s: BulkSize) => { MEMORY.set(room, s); setSizeState(s); };
  useEffect(() => { onSize?.(size); }, [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = quote(size);
  const blocked = busy || !!q.reason;
  return <div className="bk-bulk" data-bulk={room} data-size={size}>
    <div className="bk-sizes" role="radiogroup" aria-label={label}>
      {sizes.map(s => <button key={s} type="button" role="radio" aria-checked={size === s} className={`g6-chip ${size === s ? 'on' : ''}`} data-bulk-size={s} onClick={() => setSize(s)}>{BULK_LABEL[s]}</button>)}
    </div>
    <p className="bk-line" aria-live="polite">{q.line}</p>
    <button type="button" className="g6-btn primary bk-commit" data-bulk-commit disabled={blocked} aria-label={commitLabel?.(size)} onClick={() => onCommit(size)}>
      <span>{q.commit}</span>{q.reason ? <small>{q.reason}</small> : q.sub ? <small>{q.sub}</small> : null}
    </button>
  </div>;
}
