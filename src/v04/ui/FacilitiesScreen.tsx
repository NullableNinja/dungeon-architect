import { useEffect, useState } from 'react';
import { addXp } from '../engine/actions';
import { awaySummary } from '../engine/away';
import type { CompanyState } from '../engine/company';
import { activeDivision } from '../engine/divisions';
import { claimIncome, pendingIncome } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import type { Act } from './act';
import { UiIcon } from './art';
import { BranchOffices } from './empire/BranchOffices';
import './hq/facilities.css';

function collectCleared(company: CompanyState, now: number): CompanyState {
  let next = company;
  for (const dungeon of company.dungeons) {
    if (dungeon.cleared && pendingIncome(next, dungeon, now).hours > 0) {
      next = claimIncome(next, dungeon.n, now, addXp);
    }
  }
  return next;
}

interface FacilitiesProps { company: CompanyState; act: Act; now: number }

function FacilityTakings({ company, act, now }: FacilitiesProps) {
  const [stamp, setStamp] = useState(now);
  useEffect(() => {
    const refresh = () => setStamp(Date.now());
    refresh();
    const interval = window.setInterval(refresh, 1000);
    return () => window.clearInterval(interval);
  }, []);
  const dungeons = company.dungeons.filter(d => d.cleared);
  const summary = awaySummary({ ...company, dungeons }, stamp);
  const division = activeDivision(company);
  const hasTakings = summary.gold + summary.souls + summary.gems + summary.items > 0;
  return <div className="em-facilities-takings">
    <div className="em-facilities-balance">
      <small>Ready to collect</small>
      <div className="em-facilities-coins">
        <b><UiIcon name="gold" /> {abbreviate(summary.gold)} gold</b>
        {summary.souls > 0 && <span><UiIcon name="soul" /> {abbreviate(summary.souls)} souls</span>}
        {summary.gems > 0 && <span>{abbreviate(summary.gems)} gems</span>}
        {summary.items > 0 && <span>{abbreviate(summary.items)} gear</span>}
      </div>
    </div>
    <button type="button" className="em-primary" disabled={!hasTakings} onClick={() => act(c =>
      activeDivision(c) === division ? collectCleared(c, Date.now()) : c, 'coin')}>Collect takings</button>
  </div>;
}

export function FacilitiesScreen({ company, act, now }: FacilitiesProps) {
  return <div className="v4-screen em-facilities" data-facilities>
    {company.dungeons.some(d => d.cleared) && <FacilityTakings company={company} act={act} now={now} />}
    <BranchOffices company={company} act={act} clearedOnly />
  </div>;
}
