import type { CompanyState } from '../engine/company';
import { hire } from '../engine/actions';
import { CONTENT, monsterText } from '../engine/content';
import { CREW_SLOTS, MONSTERS } from '../engine/data';
import { hireCost } from '../engine/economy';
import { abbreviate } from '../engine/format';
import { SceneBanner, Sprite, UiIcon } from './art';
import { ROLE_NAMES } from './describe';
import type { Act } from './FloorScreen';

export function TavernScreen({ company, act }: { company: CompanyState; act: Act }) {
  const cost = hireCost(company.monsters.length);
  const tavern = CONTENT.floors.tavern;
  const line = tavern.barkeepLines[company.tavern.refresh % tavern.barkeepLines.length];
  return <div className="v4-screen v4-tavern">
    <SceneBanner id="bg_tavern" />
    <div className="v4-tavern-board"><h2>{tavern.boardTitle}</h2><p>“{line}”</p>
      <small>{company.monsters.length} on staff · {CREW_SLOTS(company.rank)} crew slots · new faces after every shift</small></div>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const text = monsterText(type), spec = MONSTERS[type];
        return <article key={`${type}-${i}`} data-candidate={type} className="v4-candidate">
          <Sprite kind="monster" id={type} />
          <div className="v4-candidate-copy">
            <strong>{text.name}</strong><small>{ROLE_NAMES[spec.role]} · {spec.attack === 'magic' ? 'magic' : 'physical'}</small>
            <p><b>{text.specialName}:</b> {text.specialFlavor}</p>
            <q>{text.hireLines[0]}</q>
          </div>
          <button type="button" className="v4-buy" disabled={company.gold < cost} onClick={() => act(c => hire(c, i), 'coin')}>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}</button>
        </article>;
      })}
    </div>
  </div>;
}
