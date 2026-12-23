import { useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { hire, tavernOffers, tavernRarities } from '../engine/actions';
import { CONTENT, monsterText } from '../engine/content';
import { MONSTERS } from '../engine/data';
import { hireCostFor } from '../engine/roster';
import { HiringContractCard, RarityBadge, rarityFrameClass } from './RosterUi';
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { LockedChip } from './Unlocks';
import { abbreviate } from '../engine/format';
import { SceneBanner, UiIcon } from './art';
import { MonsterSprite } from './art05';
import { StaffCameo } from './StaffCameo';

import { ROLE_NAMES, specialFlavorFor } from './describe';
import type { Act } from './act';

/** Playtest audit: how long a hired candidate's button rests, so a double-tap can't also hire their unseen replacement. */
export const HIRE_COOLDOWN_MS = 900;

export function TavernScreen({ company, act }: { company: CompanyState; act: Act }) {
  const rarities = tavernRarities(company);
  const [hired, setHired] = useState<number | null>(null);
  useEffect(() => { if (hired === null) return; const t = window.setTimeout(() => setHired(null), HIRE_COOLDOWN_MS); return () => window.clearTimeout(t); }, [hired]);
  const tavern = CONTENT.floors.tavern;
  const line = tavern.barkeepLines[company.tavern.refresh % tavern.barkeepLines.length];
  return <div className="v4-screen v4-tavern">
    <SceneBanner id="bg_tavern" />
    <StaffCameo roles={['hr recruiter', 'recruiter']} staffKey="recruiter" fallbackLine="Every hire reports to the first open post. I do the paperwork." className="compact" />
    <div className="v4-tavern-board"><h2>{tavern.boardTitle}</h2><p>“{line}”</p>
      <small>{company.monsters.length} on staff · new hires report to the first open post · new faces after every real raid (a Leave before any fight doesn’t count)</small></div>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const text = monsterText(type), spec = MONSTERS[type];
        const who = tavernOffers(company)[i]!, rarity = rarities[i]!;
        const cost = hireCostFor(company, type, rarity);
        const quirk = CONTENT.adventurers.personalities.find(p => p.id === who.personality);
        return <article key={`${type}-${i}`} data-candidate={type} data-rarity={rarity} className={`v4-candidate ${rarityFrameClass({ type, rarity })}`}>
          <span className="v5-portrait big"><MonsterSprite look={who.look} type={type} pose="action" /></span>
          <div className="v4-candidate-copy">
            <strong>{who.name} <small className="v5-type-tag">the {text.name}</small> <RarityBadge rarity={rarity} /></strong><small>{ROLE_NAMES[spec.role]} · {spec.attack === 'magic' ? 'magic' : 'physical'}{quirk ? ` · ${quirk.name}: ${quirk.description}` : ''}</small>
            <p><b>{text.specialName}:</b> {specialFlavorFor(company, type)}</p>
            <q>{text.hireLines[0]}</q>
          </div>
          <button type="button" className="v4-buy" disabled={company.gold < cost || hired === i} onClick={() => { if (hired === i) return; setHired(i); act(c => hire(c, i), 'coin'); }}>{hired === i ? 'Hired ✓' : <>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}</>}</button>
        </article>;
      })}
    </div>
    {isUnlocked(company, 'contracts') ? <HiringContractCard company={company} act={act} /> : <LockedChip company={company} ids={['contracts']} />}{/* v0.8 rollout */}
  </div>;
}
