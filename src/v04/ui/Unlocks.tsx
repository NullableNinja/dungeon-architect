// v0.8 tiered feature rollout (docs/35_FEATURE_ROLLOUT.md): the "New department opened" memo and the quiet
// "Opens after Dungeon N" chip. The schedule and every rule live in engine/unlocks.ts; this file only draws them.
import type { ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { featureUnlock, isUnlocked, mergeNudge, nextLocked, opensAtLabel, previewOnly, unlockLine, type FeatureId, type FeatureWhere } from '../engine/unlocks';
import { Sheet, Stamp } from './paper';
import { Popup } from './shell/Popup'; // Package D prototype 07
import './unlocks.css';
import { useCues } from './juice/sfx'; // v1 juice R-008
import { RemodelEmblem } from './art05'; // doc 48 B4
import { HelpButton } from './help/Help'; // v1.0 S6 (Q1-012)
import { pageOfFeature } from './help/seen';

/** One quiet line for the next department still closed among `ids` (with a "?" to its Handbook page), or nothing when they are all open. */
export function LockedChip({ company, ids, className = '' }: { company: CompanyState; ids: readonly FeatureId[]; className?: string }) {
  const next = nextLocked(company, ids);
  if (!next) return null;
  const page = pageOfFeature(next);
  const nameId = `v8u-chip-${next}`;
  // v1.0 S6 (Q1-012): a number with no why ("Opens after Dungeon 4") gets a "?" to the department's Handbook page.
  return <p className={`v8u-chip ${className}`} data-locked={next}>
    <span className="v8u-chip-name" id={nameId}>{featureUnlock(next).name}</span>
    <span className="v8u-chip-when">{opensAtLabel(next)}</span>
    {page && <HelpButton topic={page} company={company} className="v8u-chip-why" label="What is this department?" describedBy={nameId} />}
  </p>;
}

/**
 * Show `children` once `id` is open; otherwise nothing (pair with one LockedChip per screen, not one per feature).
 * v0.9.2 R-051 (VERA-03): a department open only through "Show all features" is a locked preview (see `Preview`).
 */
export function Gate({ company, id, children }: { company: CompanyState; id: FeatureId; children: ReactNode }) {
  return isUnlocked(company, id) ? <Preview company={company} id={id}>{children}</Preview> : null;
}
/**
 * v0.9.2 R-051: "Show all features" is view-only. While `id` is visible only because of the toggle, `children` render
 * inert (no taps, no focus) under a note saying when the department really opens; once earned they render as they are.
 */
export function Preview({ company, id, children }: { company: CompanyState; id: FeatureId; children: ReactNode }) {
  if (!previewOnly(company, id)) return <>{children}</>;
  return <div className="v92-preview" data-preview={id} inert aria-disabled="true">
    <p className="v92-preview-note"><b>Preview</b> {featureUnlock(id).name} · {opensAtLabel(id)}</p>
    {children}
  </div>;
}

/**
 * The "New department opened" memo: the departments V04App hands it (K1, engine/unlockQueue.ts: one, two only from one
 * building), each with its one line on why it matters now and a "Show me" link that takes the player there. Closing it
 * in any way, Show me included, files every item it carried. One red at most (the lead's ruling, 2026-12-27): the memo
 * has none (Got it secondary, Show me a link) and GO behind it is inert; Got it is always there, so it never dead-ends.
 */
/** v1 juice R-008 (PRIYA-13): the unlock memo's Approved stamp lands with a stamp sound. */
function UnlockStampCue({ ids }: { ids: readonly FeatureId[] }) {
  useCues(ids.length ? ids.join(',') : null, [[0, 'paper_rustle'], [180, 'stamp']]);
  return null;
}
export function UnlockCard({ company, ids, onDone, onShow }: { company: CompanyState; ids: readonly FeatureId[]; onDone: () => void; onShow: (where: FeatureWhere, id: FeatureId) => void }) {
  const one = ids.length === 1;
  const title = one ? 'New department opened' : `${ids.length} new departments opened`;
  // Package D prototype 07: a popup on the 'memo' turn V04App holds (one memo, one dismissal; Back closes it too).
  return <Popup id="unlock-memo" open={ids.length > 0} onBack={onDone} title={title} className="v8u-card"
    actions={<button type="button" className="ds-btn ds-btn--secondary ds-press v8u-done" onClick={onDone}>Got it</button>}>
    <Sheet kind="memo" title={one ? featureUnlock(ids[0]!).name : 'Now open'} meta={[['From', 'Facilities'], ['Re', one ? 'Your new department' : 'Your new departments']]}
      stamp={<span className="v8-stamp-slam"><Stamp text="Approved" tone="approved" /></span> /* v1 juice R-008 (PRIYA-13): the stamp slams */} className="v8u-memo">
      <UnlockStampCue ids={ids} />
      <ul className="v8u-list">{ids.map(id => {
        const f = featureUnlock(id);
        const nudge = id === 'merging' ? mergeNudge(company) : null;
        return <li key={id} className="v8u-item" data-unlock={id}>
          <span className="v8u-copy">{!one && <b>{id === 'remodel' && <RemodelEmblem />}{f.name}</b>}<span>{one && id === 'remodel' && <RemodelEmblem />}{unlockLine(id)}</span>{nudge && <small className="v8u-nudge">{nudge}</small>}</span>
          <button type="button" className="v8u-show" onClick={() => onShow(f.where, id)} aria-label={`Show me ${f.name}`}>Show me</button>
        </li>;
      })}</ul>
    </Sheet>
  </Popup>;
}
