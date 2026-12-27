// The first paycheck (Package D §6, prototype 04 variant D, M tier): the first time a new company's supervisor has
// takings waiting, a pop-up says so and Collect pays them with the collect choreography. Shown once per company (the
// `first-paycheck` seen flag); safe for old saves: it needs an Interim Supervisor that has clocked in (only a company
// made since v0.8 gets one) and no Collect ever (`stats.collects` 0), so a company that has been paid never sees it.
// Presentation only: Collect is the engine's own `claimIncome` for that branch; closing files it and leaves the
// takings in the in-tray. It waits its turn in the overlay queue and uses the shell's sheet.
// The sheet itself is FirstPaycheckBody.tsx, loaded only when a paycheck is due (the entry budget).
import { lazy, Suspense } from 'react';
import type { CompanyState } from '../../engine/company';
import { pendingIncome, type DungeonState } from '../../engine/dungeon';
import { isInterim, interimWaiting } from '../../engine/firstSession';
import type { Act } from '../act';
import { hasSeen } from '../help/seen';
import { useOverlay } from '../shell/overlay';

const Body = lazy(() => import('./FirstPaycheckBody').then(m => ({ default: m.FirstPaycheckBody })));

export const FIRST_PAYCHECK = 'first-paycheck';

/** The branch whose takings are the first paycheck, or null when none is due. */
export function firstPaycheckDue(c: CompanyState, now: number): { d: DungeonState; gold: number; souls: number } | null {
  if (hasSeen(c, FIRST_PAYCHECK) || (c.stats?.collects ?? 0) > 0 || c.raid) return null;
  for (const d of c.dungeons) {
    if (!isInterim(d) || interimWaiting(d)) continue;
    const pay = pendingIncome(c, d, now);
    if (pay.gold >= 1) return { d, gold: pay.gold, souls: pay.souls };
  }
  return null;
}

export function FirstPaycheck({ company, act, now, calm }: { company: CompanyState; act: Act; now: number; /** nothing else is asking for the screen */ calm: boolean }) {
  const due = firstPaycheckDue(company, Math.max(now, Date.now())); // the clock ticks a minute; an action re-renders sooner
  const shown = useOverlay(FIRST_PAYCHECK, 'popup', !!due && calm, { origin: 'game' });
  if (!due) return null;
  return <Suspense fallback={null}><Body due={due} act={act} shown={shown} /></Suspense>;
}
