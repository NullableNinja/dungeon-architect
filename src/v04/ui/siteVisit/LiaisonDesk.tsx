// Competitor Analysis v2, P9 (docs/58 §9.3): the HQ › Company wall, split from Liaison.tsx so Home's eager Market
// Intelligence chip does not carry it into the entry (its hosts, the Tavern and the Site Visit desk, are lazy).
import { Suspense, lazy } from 'react';
import type { CompanyState } from '../../engine/company';
import { hasNode } from '../../engine/siteVisitMeta';

const Wall = lazy(() => import('./LiaisonWall').then(m => ({ default: m.LiaisonWall })));
/** The HQ › Company wall: shown once any of Trophy Wall, Headhunting or Annual Review is filed. */
export function LiaisonDesk({ company }: { company: CompanyState }) {
  const d = company.siteVisits;
  if (!hasNode(d, 'li_2') && !hasNode(d, 'li_5') && !hasNode(d, 'li_6')) return null;
  return <Suspense fallback={null}><Wall company={company} /></Suspense>;
}
