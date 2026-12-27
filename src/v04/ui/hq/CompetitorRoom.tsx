/**
 * Competitor Analysis, its own room (Tommy, 2026-12-26: "Why can't I do competitor analysis?"). It was a row inside HQ ›
 * Company and a mini tile filed under "Rivals". Now it's a room like Branch Offices: the shell's title bar and Back, the visit's
 * status, and one red primary: "Start a Site Visit", "Continue · Day N" or "File the report". Each one opens the Site
 * Visit screen (docs/54, docs/58): a chunk of its own, loaded on the tap, which picks up the visit where it stands.
 */
import { Suspense, lazy, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { DialogScope } from '../focus';
import { KitButton, LockChip } from '../kit';
import { LiaisonDesk } from '../siteVisit/Liaison';
import { competitorStatus, VISIT_DAYS } from './competitor';
import './boardroom.css';

const Screen = lazy(() => import('../siteVisit/SiteVisitScreen').then(m => ({ default: m.SiteVisitScreen })));

export function CompetitorRoom({ company, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  return <div className="v4-screen bo-room ca-room" data-room="competitor"><CompetitorSection company={company} act={act} now={now} /></div>;
}

/**
 * The Competitor Analysis block on its own, for the Tavern page and the room alike (the six buildings; the rival ladder
 * redesign replaces this block's insides without touching its hosts).
 */
export function CompetitorSection({ company: c, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const [open, setOpen] = useState(false);
  const s = competitorStatus(c, now());
  return <div className="ca-section" data-visit={s.stage}>
    <section className="br-next bo-sum" aria-label="Site Visit status">
      <small className="bo-kicker">Site Visits</small>
      <b className="ca-title" data-ca-title>{s.title}</b>
      {s.stage === 'visit' && <i className="bo-bar ca-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (s.day / VISIT_DAYS) * 100)}%` }} /></i>}
      {s.stage === 'locked' ? <span className="ca-line"><LockChip what={s.line} /></span> : <small>{s.line}</small>}
      {s.stage !== 'locked' && <KitButton variant="primary" wide className="bo-primary" data-ca-primary reason={s.block ?? undefined} sub={s.block ?? s.sub} onClick={() => setOpen(true)}>{s.primary}</KitButton>}
    </section>
    {s.stage !== 'locked' && <LiaisonDesk company={c} />}{/* docs/58 §9.3: the Liaison wall, looks only */}
    {open && <DialogScope><Suspense fallback={null}><Screen company={c} act={act} onClose={() => setOpen(false)} /></Suspense></DialogScope>}
  </div>;
}
