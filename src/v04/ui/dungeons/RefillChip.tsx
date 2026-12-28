/**
 * S2 × S3 (the lead, behind `flatHires`): "Refill desks · Free" on the board-first Dungeons page is a chip in the tools row,
 * so it takes no board height (the I2 / lead rule for this page). S3's engine does the work (engine/refill.ts: idle crew,
 * then free commons); S3's full button stays on the room sheet and the clear's statement. Its own small chunk, loaded only
 * while the switch is on (DungeonChips). Renders nothing when the dungeon is full or fighting.
 */
import type { CompanyState } from '../../engine/company';
import { planRefill, refillDesks } from '../../engine/refill';
import type { Act } from '../act';
import { announce } from '../a11y/announce';
import { play } from '../sound';

export function RefillChip({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  if (company.raid?.dungeon === n && company.raid.stage === 'battle') return null;
  const plan = planRefill(company, n), total = plan.posted + plan.hires;
  if (!total) return null;
  const more = [plan.posted ? `${plan.posted} from the break room` : '', plan.hires ? `${plan.hires} free hire${plan.hires === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ');
  // Named by its visible words (WCAG 2.5.3, R-034); the split is read after them.
  return <button type="button" className="s2-dchip" data-dchip="refill" data-refill-desks={n}
    onClick={() => {
      play('tap');
      const run = refillDesks(company, n), filled = run.posted + run.hired.length;
      act(c => refillDesks(c, n).company, 'coin');
      announce(`Refilled ${filled} desk${filled === 1 ? '' : 's'}${run.hired.length ? `, ${run.hired.length} free hire${run.hired.length === 1 ? '' : 's'}` : ''}.`, { kind: 'toast' });
    }}><small>Refill desks</small><b>Free · {total} empty</b><span className="a11y-sr">: {more}</span><i className="v8-goal-dot" aria-hidden="true" /></button>;
}
