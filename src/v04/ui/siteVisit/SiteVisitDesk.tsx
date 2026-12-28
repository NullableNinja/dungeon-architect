// v1 Competitor Analysis (docs/54 §7.1): the department row on HQ › Company. The screen itself is a chunk of its own,
// loaded on first open (the Remodel editor's pattern, docs/46), so the Company tab stays as light as it was.
import { Suspense, lazy, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { deptAt } from '../../engine/siteVisitSave';
import { isUnlocked } from '../../engine/unlocks';
import { loadArtLibrary } from '../../engine/artLibrary';
import type { Act } from '../act';
import { LiaisonDesk } from './LiaisonDesk';

// A1 (bundle size): the portrait stages' metadata is in the art library's lazy part (engine/artLibrary.ts loadArtLibrary).
const Screen = lazy(() => Promise.all([import('./SiteVisitScreen'), loadArtLibrary()]).then(([m]) => ({ default: m.SiteVisitScreen })));

/** The row's one-line status: the visit in progress, else the vouchers and the best day. */
export function deskLine(c: CompanyState, now: number): string {
  const v = c.siteVisit;
  if (v) return v.stage === 'over' ? `${v.agent.name}'s Field Report is waiting to be filed` : `${v.agent.name} is on day ${v.day} of a Site Visit`;
  const d = deptAt(c, now);
  const held = d?.vouchers ?? 0;
  const best = Math.max(0, ...Object.values(d?.best ?? {}));
  return `Send a hero on a 30-day Site Visit · ${held} Travel Voucher${held === 1 ? '' : 's'}${best ? ` · best day ${best}` : ''}`;
}

export function SiteVisitDesk({ company, act, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!isUnlocked(company, 'site_visits')) return null;
  return <>
    <button type="button" className="v6-handbook-row sv-desk-row" data-spot="site-visits" data-visit={company.siteVisit ? company.siteVisit.stage : 'none'} onClick={() => setOpen(true)}>
      <span className="v6-label">Competitor Analysis</span>
      <b>{deskLine(company, Date.now())}</b>
    </button>
    {open && <Suspense fallback={null}><Screen company={company} act={act} onClose={() => { setOpen(false); onClosed?.(); }} /></Suspense>}
    {/* v2 P9 (docs/58 §9.3): the Liaison wall (Trophy Wall, Headhunting, Annual Review), looks only */}
    <LiaisonDesk company={company} />
  </>;
}
