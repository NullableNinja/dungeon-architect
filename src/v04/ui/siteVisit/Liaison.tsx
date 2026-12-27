// Competitor Analysis v2, phase P9 (docs/58 §9.3): the Liaison branch's hooks in the main game, each small and never
// gold. Market Intelligence: Home's chips show the party after next (information only). The HQ › Company wall (Trophy
// Wall, Headhunting, Annual Review: LiaisonDesk.tsx) loads with the Site Visit's own chunk, so the Company tab stays as light as it was.
import { useMemo } from 'react';
import type { CompanyState } from '../../engine/company';
import { generateRaidParty } from '../../engine/heroes';
import { isNemesisSlot, nemesisIdentity } from '../../engine/nemesis';
import { activeDivision } from '../../engine/divisions';
import { classText } from '../../engine/content';
import { marketIntelOn } from '../../engine/siteVisitMeta';

/**
 * Market Intelligence (li_3): the raid after the next one, as a Home chip (its party's name and classes). The chip is
 * information only; the raid itself is untouched. Nothing shows without the node, on a cleared dungeon, or on the last raid.
 */
export function MarketIntelChip({ company, n, raidNo, total, cleared }: { company: CompanyState; n: number; raidNo: number; total: number; cleared: boolean }) {
  const on = marketIntelOn(company) && !cleared && raidNo < total;
  const after = useMemo(() => {
    if (!on) return null;
    const r = raidNo + 1;
    if (isNemesisSlot(n, r, total, false, activeDivision(company) === 'hq')) return { name: nemesisIdentity(company.seed).name, classes: '' };
    const p = generateRaidParty(`${company.seed}:d${n}`, n, r, total);
    return { name: p.info.name, classes: p.heroes.map(h => classText(h.classId).name).join(', ') };
  }, [on, company.seed, n, raidNo, total, company.division]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!after) return null;
  return <div className="v6-chip" data-market-intel aria-label={`Market Intelligence: after that, ${after.name}${after.classes ? `: ${after.classes}` : ''}`}>
    <span className="v6-label">After that &middot; Market Intelligence</span>{after.name}{after.classes ? <small style={{ display: 'block', fontSize: '0.75rem' }}>{after.classes}</small> : null}</div>;
}
