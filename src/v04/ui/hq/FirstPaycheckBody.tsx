// The first paycheck's sheet (Package D §6), split from FirstPaycheck.tsx so it loads only when one is due: the shell
// keeps the due check and the overlay turn in the entry; this chunk holds the drawer, the choreography and its sheet.
import { useEffect, useRef } from 'react';
import { addXp } from '../../engine/actions';
import { themeText } from '../../engine/content05';
import { claimIncome, type DungeonState } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import type { Act } from '../act';
import { companyArtUrl } from '../art05';
import { markSeen } from '../help/seen';
import { Drawer, OverlayTurn } from '../paper';
import { play } from '../sound';
import { collect } from '../system/collect';
import { haptic } from '../system/feel';
import { ladderRoot } from '../system/ladder';
import './paycheck.css';

import { FIRST_PAYCHECK } from './FirstPaycheck';

export function FirstPaycheckBody({ due, act, shown }: { due: { d: DungeonState; gold: number; souls: number }; act: Act; shown: boolean }) {
  const amount = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (shown) { play('claim'); haptic('medium', amount.current); } }, [shown]);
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
