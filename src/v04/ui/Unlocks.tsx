// v0.8 tiered feature rollout (docs/35_FEATURE_ROLLOUT.md): the "New department opened" memo and the quiet
// "Opens after Dungeon N" chip. The schedule and every rule live in engine/unlocks.ts; this file only draws them.
import type { ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { featureUnlock, isUnlocked, mergeNudge, nextLocked, opensAtLabel, type FeatureId, type FeatureWhere } from '../engine/unlocks';
import { Drawer, Sheet, Stamp } from './paper';
import './unlocks.css';

/** One quiet line for the next department still closed among `ids`, or nothing when they are all open. */
export function LockedChip({ company, ids, className = '' }: { company: CompanyState; ids: readonly FeatureId[]; className?: string }) {
  const next = nextLocked(company, ids);
  if (!next) return null;
  return <p className={`v8u-chip ${className}`} data-locked={next}>
    <span className="v8u-chip-name">{featureUnlock(next).name}</span>
    <span className="v8u-chip-when">{opensAtLabel(next)}</span>
  </p>;
}

/** Show `children` once `id` is open; otherwise nothing (pair with one LockedChip per screen, not one per feature). */
export function Gate({ company, id, children }: { company: CompanyState; id: FeatureId; children: ReactNode }) {
  return isUnlocked(company, id) ? <>{children}</> : null;
}

/**
 * The "New department opened" memo: every department that opened since the last one, each with its one line on why it
 * matters now and a "Show me" that takes the player there. Closing it (or any "Show me") files them all as read.
 */
export function UnlockCard({ company, ids, onDone, onShow }: { company: CompanyState; ids: readonly FeatureId[]; onDone: () => void; onShow: (where: FeatureWhere, id: FeatureId) => void }) {
  const one = ids.length === 1;
  const title = one ? 'New department opened' : `${ids.length} new departments opened`;
  return <Drawer open={ids.length > 0} onClose={onDone} title={title}>
    <Sheet kind="memo" title={one ? featureUnlock(ids[0]!).name : 'Now open'} meta={[['From', 'Facilities'], ['Re', one ? 'Your new department' : 'Your new departments']]}
      stamp={<Stamp text="Approved" tone="approved" />} className="v8u-memo">
      <ul className="v8u-list">{ids.map(id => {
        const f = featureUnlock(id);
        const nudge = id === 'merging' ? mergeNudge(company) : null;
        return <li key={id} className="v8u-item" data-unlock={id}>
          <span className="v8u-copy">{!one && <b>{f.name}</b>}<span>{f.line}</span>{nudge && <small className="v8u-nudge">{nudge}</small>}</span>
          <button type="button" className="v8u-show" onClick={() => onShow(f.where, id)} aria-label={`Show me ${f.name}`}>Show me</button>
        </li>;
      })}</ul>
    </Sheet>
    <button type="button" className="v8u-done" onClick={onDone}>Got it</button>
  </Drawer>;
}
