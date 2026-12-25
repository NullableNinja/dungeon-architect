// The first paycheck (Package D §6, prototype 04 variant D, M tier): the first time a new company's supervisor has
// takings waiting, a pop-up says so and Collect pays them with the collect choreography. Shown once per company (the
// `first-paycheck` seen flag); safe for old saves: it needs an Interim Supervisor that has clocked in (only a company
// made since v0.8 gets one) and no Collect ever (`stats.collects` 0), so a company that has been paid never sees it.
// Presentation only: Collect is the engine's own `claimIncome` for that branch; closing files it and leaves the
// takings in the in-tray. It waits its turn in the overlay queue and uses the shell's sheet.
import { useEffect, useRef } from 'react';
import { addXp } from '../../engine/actions';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { claimIncome, pendingIncome, type DungeonState } from '../../engine/dungeon';
import { isInterim, interimWaiting } from '../../engine/firstSession';
import { abbreviate } from '../../engine/format';
import type { Act } from '../act';
import { companyArtUrl } from '../art05';
import { hasSeen, markSeen } from '../help/seen';
import { Drawer, OverlayTurn } from '../paper';
import { useOverlay } from '../shell/overlay';
import { play } from '../sound';
import { collect } from '../system/collect';
import { haptic } from '../system/feel';
import { ladderRoot } from '../system/ladder';
import './paycheck.css';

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
  const amount = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (shown) { play('claim'); haptic('medium', amount.current); } }, [shown]);
  if (!due) return null;
  const n = due.d.n, who = themeText(due.d.theme).managerName;
  const file = () => act(c => markSeen(c, FIRST_PAYCHECK));
  const pay = () => collect({ from: amount.current, gold: due.gold, souls: due.souls, chits: 5, press: 'medium' },
    () => act(c => markSeen(claimIncome(c, n, Date.now(), addXp), FIRST_PAYCHECK)));
  const art = companyArtUrl('objective_collect');
  return <OverlayTurn.Provider value={FIRST_PAYCHECK}>
    <Drawer open={shown} onClose={file} title="First paycheck">
      <div {...ladderRoot('M')} data-first-paycheck>
        {art && <img className="pc-art" src={art} alt="" aria-hidden="true" draggable={false} />}
        <p ref={amount} className="pc-amount">+{abbreviate(due.gold)} <small>gold</small></p>
        <p className="pc-line">{who} ran the branch while you raided. Payroll noticed.</p>
        <button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press pc-go" onClick={pay}>Collect</button>
      </div>
    </Drawer>
  </OverlayTurn.Provider>;
}
