/**
 * S6 (bundle budget, the lead and I1 2026-12-28: entry growth needs an equal trim): the "Everything, A to Z" sheet, a chunk
 * of its own (lazyScreens.EverythingIndexScreen). It opens on a tap from the Menu, so it stays out of the first load.
 * Styles: system/system.css (section 9, HQ and the index).
 */
import type { CompanyState } from '../../engine/company';
import { featureUnlock, isUnlocked, opensAtLabel, pendingAnnouncements, type FeatureId, type FeatureWhere } from '../../engine/unlocks';
import { everythingShown, type NavTarget } from '../rooms';

/**
 * Every screen and panel, A to Z, with its address; a department still closed says when it opens. K1 (the lead's ruling,
 * 2026-12-27): above it, "New", every department opened and not yet read (engine/unlockQueue.ts sends all but one memo's
 * worth here), each with a Show me link and File, readable any time (the Notice Board's Memos list the same).
 */
export function EverythingIndex({ company, onGo, onShow, onFile }: { company: CompanyState; onGo: (t: NavTarget) => void; onShow?: (where: FeatureWhere, id: FeatureId) => void; onFile?: (id: FeatureId) => void }) {
  const unread = onShow ? pendingAnnouncements(company) : [];
  return <div className="v10-index">
    {unread.length > 0 && <section className="v10-new" data-new={unread.length} aria-labelledby="v10-new-h">
      <h3 id="v10-new-h">New <span className="v10-new-n">{unread.length}</span></h3>
      <ul>{unread.map(id => { const f = featureUnlock(id); return <li key={id} className="v10-new-row" data-new-unlock={id}>
        <span><b>{f.name}</b><small>{f.line}</small></span>
        <button type="button" className="v10-new-show ds-press" onClick={() => onShow!(f.where, id)} aria-label={`Show me ${f.name}`}>Show me</button>
        {onFile && <button type="button" className="v10-new-file ds-press" onClick={() => onFile(id)} aria-label={`File the ${f.name} memo`}>File</button>}
      </li>; })}</ul>
    </section>}
    <p className="v4-muted small">Everything in the company and where to find it. Tap one to go there.</p>
    <ul>{everythingShown().map(e => {
      const open = !e.feature || isUnlocked(company, e.feature);
      return <li key={e.name}>{open
        ? <button type="button" className="v10-index-row ds-press" onClick={() => onGo(e.target)}><b>{e.name}</b><small>{e.where}</small><span aria-hidden="true">›</span></button>
        : <div className="v10-index-row locked" data-locked={e.feature}><b>{e.name}</b><small>{featureUnlock(e.feature!).name} · {opensAtLabel(e.feature!)}</small></div>}</li>;
    })}</ul>
  </div>;
}
