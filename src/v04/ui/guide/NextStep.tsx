// v1.0 W4 (R-049, JUN-10 §3.3): the "What should I do next?" helper. A self-contained button plus a paper to-do list;
// the goals strip mounts it under Now / Today / Long, and the Now cell shows its first row. Each row's Go either does
// the thing (Collect, a paid fix), opens its screen, or runs a Spotlight on the control (see tours.ts).
import { useMemo, useState } from 'react';
import type { NextStep } from '../../engine/nextStep';
import { Drawer, Sheet } from '../paper';
import './guide.css';

/**
 * "Open the to-do list" plus the list itself. `first` is the top row (the strip already has it for Now); `load` ranks
 * the full list only when the list is opened, so Home pays for one row per render, not three. `onRun` performs a row.
 */
export function NextStepButton({ first, load, onRun, title = 'To do' }: { first: NextStep | undefined; load: () => NextStep[]; onRun: (step: NextStep) => void; title?: string }) {
  const [open, setOpen] = useState(false);
  const steps = useMemo(() => (open ? load() : []), [open, load]);
  if (!first) return null;
  return <>
    <button type="button" className="vg-next-open" data-next-steps aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <span><span className="vg-next-badge" aria-hidden="true">To do</span>What should I do next?</span>
      <small>{first.free ? 'Free' : first.cost} ›</small>
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="What should I do next?">
      <NextStepList steps={steps} title={title} onRun={s => { setOpen(false); onRun(s); }} />
    </Drawer>
  </>;
}

/** The ranked rows as a memo: action and cost, one line of why, and Go. */
export function NextStepList({ steps, onRun, title = 'To do' }: { steps: readonly NextStep[]; onRun: (step: NextStep) => void; title?: string }) {
  return <Sheet kind="memo" title={title} meta={[['From', 'Middle management'], ['Re', 'Your next move']]} className="vg-next">
    <ol className="vg-next-list" aria-label="Next steps, most useful first">
      {steps.map(s => <li key={s.id} className="vg-next-row" data-step={s.id} data-free={s.free ? 'true' : undefined}>
        <span className="vg-next-copy"><b>{s.text}</b><span className="vg-next-cost">{s.cost}</span><small>{s.why}</small></span>
        <button type="button" className="vg-next-go" aria-label={`${s.text}: ${s.free ? 'go' : `do it for ${s.cost}`}`} onClick={() => onRun(s)}>{s.free ? 'Go' : 'Do it'}</button>
      </li>)}
    </ol>
    <p className="vg-next-foot">Everything else is optional. Raiding always works.</p>
  </Sheet>;
}
