import { useState } from 'react';
import { takeTempAgencyRequest } from './town/requests';
import type { CompanyState } from '../engine/company';
import { dismissTemps, dungeonOf, emptyDesks, hireTemps, tempCount } from '../engine/dungeon';
import { tempSalary, TEMPS } from '../engine/data05';
import { abbreviate } from '../engine/format';
import { UiIcon } from './art';
import { Term } from './help/Help'; // v1.0 W4 R-046
import { Drawer } from './paper';
import type { Act } from './act';
import { idleMonsters } from '../engine/staffing';
import { idleLine } from './staffingLines'; // v1.0 S3 bundle split: the leaf, not the whole StaffingPlan module
import { Preview } from './Unlocks';

/**
 * Temp Agency (docs/26_ECONOMY_AUDIT.md; opt-in, boss rooms first): fill empty desks with temps who fight at 70% and
 * draw a salary from each raid's winnings. A real hire takes a temp's desk automatically. A one-line chip on Home.
 */
export function TempAgency({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  const [open, setOpen] = useState(() => takeTempAgencyRequest()); // S7's Town: the Temp Agency place opens this sheet (one-shot)
  const d = dungeonOf(company, n);
  const empty = emptyDesks(d, company), temps = tempCount(d, company);
  const idle = idleMonsters(company).length;
  if (!empty && !temps) return null;
  const raiding = company.raid?.dungeon === n;
  const pay = tempSalary(n);
  const run = (f: (c: CompanyState) => CompanyState) => { act(f, 'tap'); setOpen(false); };
  return <Preview company={company} id="temp_agency">{/* v0.9.2 R-051: a locked preview under Show all features */}
    <button type="button" className="v61-temps-chip" onClick={() => setOpen(true)}>
      <span className="v6-label">Temp Agency</span>
      <b>{idle && empty ? idleLine(idle) : temps ? `${temps} temp${temps === 1 ? '' : 's'} on duty` : `${empty} empty desk${empty === 1 ? '' : 's'}`}</b>
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="Temp Agency">
      <p className="v4-muted"><Term word="Temp">Temps</Term> fill empty desks so a dungeon can run short-staffed. They fight at {Math.round(TEMPS.strength * 100)}% of a real hire, never level up or wear gear, and each draws <UiIcon name="gold" />{abbreviate(pay)} from every raid's winnings. Post a real monster and the temp at that desk goes home on their own.</p>
      {idle > 0 && <p className="v61-note" data-temps-idle>{idleLine(idle)}. Real monsters fight at full strength and cost no salary: post them with the Staffing plan on Home before calling temps.</p>}
      <p className="v4-muted small">Tip: temps in boss rooms matter most. Filling every minion room adds fights more than wins.</p>
      {raiding && <p className="v61-note">This dungeon is being raided. Staffing changes wait until the raid ends.</p>}
      <div className="v61-temps-actions">
        {empty > 0 && <button type="button" className="v4-primary" disabled={raiding} onClick={() => run(c => hireTemps(c, n, true))}>Temps for boss rooms</button>}
        {empty > 0 && <button type="button" className="v4-secondary" disabled={raiding} onClick={() => run(c => hireTemps(c, n))}>Fill every desk ({empty})</button>}
        {temps > 0 && <button type="button" className="v4-secondary" disabled={raiding} onClick={() => run(c => dismissTemps(c, n))}>Send temps home</button>}
      </div>
    </Drawer>
  </Preview>;
}
