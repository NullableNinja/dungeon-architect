// v0.8 WP-03: the Interim Supervisor's office (Home → Supervisor chip). It earns 25% while you're away from the first win;
// once the dungeon is cleared, "Make it permanent" is free and turns it into a level-1 supervisor.
import type { CompanyState } from '../engine/company';
import { themeText } from '../engine/content05';
import { partiesToClear } from '../engine/data05';
import { claimIncome, hireManager, type DungeonState, type Income } from '../engine/dungeon';
import { addXp } from '../engine/actions';
import { abbreviate } from '../engine/format';
import { FIRST_SESSION } from '../engine/firstSession';
import { UiIcon } from './art';
import type { Act } from './act';
import { withReward } from './reward/store'; // v1.0 B8
import { permanentMoment } from './reward/moments';

export function InterimOffice({ company, act, d, income, now }: { company: CompanyState; act: Act; d: DungeonState; income: Income; now: number }) {
  const t = themeText(d.theme);
  return <div className="v8-interim">
    <p><b>{t.managerName}</b> · Interim Supervisor · {FIRST_SESSION.interimPct}% pay. “I’m only covering until you make this official.”</p>
    <p className="v4-muted">Earns {FIRST_SESSION.interimPct}% of a supervisor’s gold and souls every hour, even while you’re away (no gems or gear). Earnings bank for up to {company.rank >= 4 ? 12 : 8} hours.</p>
    <button type="button" className="v4-primary" disabled={income.gold <= 0 && income.souls <= 0 && d.lastClaim <= now} onClick={() => act(c => claimIncome(c, d.n, Date.now(), addXp), 'coin')}>
      Collect <UiIcon name="gold" />{abbreviate(income.gold)} <UiIcon name="soul" />{abbreviate(income.souls)}</button>
    {d.cleared
      ? <button type="button" className="v4-buy" onClick={() => act(withReward(c => hireManager(c, d.n, Date.now()), (b, a) => permanentMoment(b, a, d.n)))}>Make it permanent · Free</button>
      : <p className="v4-muted">Clear this dungeon ({d.raidsWon}/{partiesToClear(d.n)} raids) to make it permanent, free, with full pay and gems.</p>}
  </div>;
}
// v1.0 B8 (docs/68): "Make it permanent" plays its own moment (permanentMoment), not the generic level blip.
// end v0.8 WP-03
