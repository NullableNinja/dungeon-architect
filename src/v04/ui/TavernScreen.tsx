import { useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { hire, tavernOffers } from '../engine/actions';
import { CONTENT, monsterText } from '../engine/content';
import { MONSTERS } from '../engine/data';
import { hireCost } from '../engine/economy';
import { abbreviate } from '../engine/format';
import { SceneBanner, UiIcon } from './art';
import { MonsterSprite } from './art05';
import { StaffCameo } from './StaffCameo';

import { ROLE_NAMES } from './describe';
import type { Act } from './act';

/** Playtest audit: how long a hired candidate's button rests, so a double-tap can't also hire their unseen replacement. */
export const HIRE_COOLDOWN_MS = 900;

export function TavernScreen({ company, act }: { company: CompanyState; act: Act }) {
  const cost = hireCost(company.monsters.length);
  const [hired, setHired] = useState<number | null>(null);
  useEffect(() => { if (hired === null) return; const t = window.setTimeout(() => setHired(null), HIRE_COOLDOWN_MS); return () => window.clearTimeout(t); }, [hired]);
  const tavern = CONTENT.floors.tavern;
  const line = tavern.barkeepLines[company.tavern.refresh % tavern.barkeepLines.length];
  return <div className="v4-screen v4-tavern">
    <SceneBanner id="bg_tavern" />
    <StaffCameo roles={['hr recruiter', 'recruiter']} staffKey="recruiter" fallbackLine="Every hire reports to the first open post. I do the paperwork." className="compact" />
    <div className="v4-tavern-board"><h2>{tavern.boardTitle}</h2><p>“{line}”</p>
      <small>{company.monsters.length} on staff · new hires report to the first open post · new faces after every raid</small></div>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const text = monsterText(type), spec = MONSTERS[type];
        const who = tavernOffers(company)[i]!;
        const quirk = CONTENT.adventurers.personalities.find(p => p.id === who.personality);
        return <article key={`${type}-${i}`} data-candidate={type} className="v4-candidate">
          <span className="v5-portrait big"><MonsterSprite look={who.look} type={type} pose="action" /></span>
          <div className="v4-candidate-copy">
            <strong>{who.name} <small className="v5-type-tag">the {text.name}</small></strong><small>{ROLE_NAMES[spec.role]} · {spec.attack === 'magic' ? 'magic' : 'physical'}{quirk ? ` · ${quirk.name}: ${quirk.description}` : ''}</small>
            <p><b>{text.specialName}:</b> {text.specialFlavor}</p>
            <q>{text.hireLines[0]}</q>
          </div>
          <button type="button" className="v4-buy" disabled={company.gold < cost || hired === i} onClick={() => { if (hired === i) return; setHired(i); act(c => hire(c, i), 'coin'); }}>{hired === i ? 'Hired ✓' : <>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}</>}</button>
        </article>;
      })}
    </div>
  </div>;
}
