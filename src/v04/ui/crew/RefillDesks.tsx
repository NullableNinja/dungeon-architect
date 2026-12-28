/**
 * S3 (the lead, 2026-12-28; behind `flatHires`): "Refill desks · Free" for one dungeon. It fills every empty desk with
 * the dungeon's idle crew, then free commons (engine/refill.ts). Shown on the room sheet; S2 places it on the dungeon page
 * and after a clear. Renders nothing with the switch off or the dungeon full.
 */
import { featureOn } from '../../engine/features';
import type { CompanyState } from '../../engine/company';
import { planRefill, refillDesks } from '../../engine/refill';
import type { Act } from '../act';

export function RefillDesksButton({ company, act, n, onDone }: { company: CompanyState; act: Act; n: number; onDone?: (line: string) => void }) {
  if (!featureOn('flatHires')) return null;
  const fighting = company.raid?.dungeon === n && company.raid.stage === 'battle';
  const plan = planRefill(company, n);
  const total = plan.posted + plan.hires;
  if (!total || fighting) return null;
  const sub = [plan.posted ? `${plan.posted} from the break room` : '', plan.hires ? `${plan.hires} free hire${plan.hires === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ');
  return <button type="button" className="v4-secondary" data-refill-desks={n} onClick={() => {
    const run = refillDesks(company, n);
    act(c => refillDesks(c, n).company, 'coin');
    onDone?.(`Refilled ${run.posted + run.hired.length} desk${run.posted + run.hired.length === 1 ? '' : 's'}${run.hired.length ? `, ${run.hired.length} free hire${run.hired.length === 1 ? '' : 's'}` : ''}.`);
  }}>Refill desks · Free<small>{total} empty desk{total === 1 ? '' : 's'} in this dungeon · {sub}</small></button>;
}
