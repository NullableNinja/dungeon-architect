/**
 * Regional competition and acquisitions (M7; DA-051–054, docs/109): the layer S7's region UI reads, over Q2's region
 * model (src/enterprise/sim/economy.ts: the catalog, overtakes, acquisitions, both DA-054 effects and the pacing guards,
 * L-14) and the M3 wall-clock engine (which opens overtaken regions at every settle).
 * - Every call takes the game time (ms) and settles first, so the view, the quote and the confirm all see the same state.
 * - An acquisition is the quote and then the player's confirm: `acquire` re-checks everything at that settlement, and
 *   returns the same state and Q2's reason when it can't happen. Nothing acquires while away (settling never does).
 * - Enterprise Revenue only.
 */
import { ENTERPRISE, acquireQuote, acquireRival, businessName, rivalMeasure, type AcquireChoice, type RegionDef } from '../../enterprise/sim/economy';
import { settle } from '../../enterprise/engine/enterprise';
import type { Act, Enterprise } from '../../enterprise/engine/types';
import type { District, Quote, RegionView, Rival } from '../ui/types';
import { HOME, REGION_ROLES } from './content';

export type { District, Quote, RegionView, Rival } from '../ui/types';

const roles = (r: RegionDef) => REGION_ROLES[r.id] ?? { district: r.id, rival: r.rival.id, art: HOME.art };
const regionById = (id: string) => ENTERPRISE.regions.find(r => r.id === id);

/** The region map and ladder at `now` (S7's RegionView): your supervised rate (what rivals are measured against). */
export function regionView(s0: Enterprise, now: number): RegionView {
  const e = settle(s0, now).state.econ, open = e.regions?.open ?? [], acquired = e.regions?.acquired ?? [];
  const rivals: Rival[] = ENTERPRISE.regions.map(r => ({ id: r.rival.id, name: roles(r).rival, rate: r.rival.rate, ...(roles(r).seal ? { seal: roles(r).seal } : {}) }));
  const districts: District[] = [{ id: HOME.id, name: HOME.name, status: 'yours', value: 0, art: HOME.art }, ...ENTERPRISE.regions.map((r): District => {
    const base = { id: r.id, name: roles(r).district, rival: r.rival.id, value: r.acquirePrice, art: roles(r).art };
    if (acquired.includes(r.id)) return { ...base, status: 'owned', ...(e.regions?.kept?.[r.id] ? { kept: e.regions.kept[r.id] } : {}) };
    return open.includes(r.id) ? { ...base, status: 'open' } : { ...base, status: 'rival', overtakeAt: r.rival.rate };
  })];
  return { you: { name: HOME.company, rate: rivalMeasure(e), cash: e.cash }, rivals, districts };
}

/** The payback in words (Q3's pass, the lead): minutes under 2 h, hours under 48 h, then days, beyond a year "more
 *  than a year"; null when it never pays back. */
export function paybackText(min: number): string | null {
  if (!Number.isFinite(min)) return null;
  if (min < 120) return `Pays back in about ${Math.max(1, Math.round(min))} min.`;
  if (min < 48 * 60) return `Pays back in about ${Math.round(min / 60)} h.`;
  const days = Math.round(min / (24 * 60));
  return days <= 365 ? `Pays back in about ${days} days.` : 'Pays back in more than a year.';
}

/** The acquisition sheet's quote at `now`, or null when the district can't be bought (yours, locked, owned or unknown). */
export function quoteFor(s0: Enterprise, districtId: string, now: number): Quote | null {
  const e = settle(s0, now).state.econ, r = regionById(districtId), q = r && acquireQuote(e, r.id);
  if (!r || !q) return null;
  // No supervised rate, or no gain: no payback line (it would divide by next to nothing).
  const payback = (gain: number, min: number) => (rivalMeasure(e) > 0 && gain > 0 ? [paybackText(min)].filter((x): x is string => !!x) : []);
  const staff = r.rivalBusinesses.map(b => businessName(b.id));
  const runs = r.absorbRuns <= 1 ? 'this run' : r.absorbRuns === 2 ? 'this run and the next' : `this run and the next ${r.absorbRuns - 1}`;
  return {
    district: r.id, rival: r.rival.id, cost: q.price,
    gains: ['The rival firm\u2019s deed, kept through investor restarts.', 'Their staff, either way.'],
    choices: [
      { id: 'absorb', label: 'Absorb it', effects: [`A bigger boost now: +${q.absorb.pct}% to all Revenue ${runs}.`, ...(staff.length ? [`${staff.join(', ')} joins your street.`] : []), ...payback(q.absorb.gain, q.absorb.paybackMin)] },
      { id: 'brand', label: 'Keep the brand', effects: [`A lasting share: +${q.brand.pct}% to all Revenue, for good.`, 'Survives investor restarts.', ...payback(q.brand.gain, q.brand.paybackMin)] },
    ],
  };
}

/** The player's confirm: settle to `now`, re-check the quote, then buy with the chosen DA-054 outcome. */
export function acquire(s0: Enterprise, districtId: string, choice: AcquireChoice, now: number): Act {
  if (!regionById(districtId)) return { ok: false, state: s0, reason: 'Nothing to acquire here.' };
  const t = settle(s0, now).state, r = acquireRival(t.econ, districtId, choice);
  return r.ok ? { ok: true, state: { ...t, econ: r.state, seq: t.seq + 1 } } : { ok: false, state: s0, reason: r.reason };
}
