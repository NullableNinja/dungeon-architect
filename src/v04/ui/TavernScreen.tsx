import { useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { exitVouchers, hire, tavernOffers, tavernRarities } from '../engine/actions';
import { EXIT_INTERVIEW } from '../engine/data07'; // v0.8 recruiting D2
import { CONTENT, monsterText } from '../engine/content';
import { MONSTERS } from '../engine/data';
import { hireCostFor } from '../engine/roster';
import { TUNING } from '../engine/data'; // v0.9.2 R-012
import { HiringContractCard, RarityBadge, rarityFrameClass } from './RosterUi';
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { LockedChip, Preview } from './Unlocks';
import { abbreviate } from '../engine/format';
import { SceneBanner, UiIcon } from './art';
import { MonsterSprite } from './art05';
import { StaffCameo } from './StaffCameo';

import { ROLE_NAMES, specialFlavorFor } from './describe';
import type { Act } from './act';
import { WelcomeAboard, welcomeFor, type Welcome } from './juice/WelcomeAboard'; // v1 juice R-014

/** Playtest audit: how long a hired candidate's button rests, so a double-tap can't also hire their unseen replacement. */
export const HIRE_COOLDOWN_MS = 900;

export function TavernScreen({ company, act }: { company: CompanyState; act: Act }) {
  const rarities = tavernRarities(company);
  const [hired, setHired] = useState<number | null>(null);
  useEffect(() => { if (hired === null) return; const t = window.setTimeout(() => setHired(null), HIRE_COOLDOWN_MS); return () => window.clearTimeout(t); }, [hired]);
  const tavern = CONTENT.floors.tavern;
  const line = tavern.barkeepLines[company.tavern.refresh % tavern.barkeepLines.length];
  const vouchers = exitVouchers(company); // v0.8 recruiting D2
  const [welcome, setWelcome] = useState<Welcome | null>(null); // v1 juice R-014: the "Welcome aboard" polaroid
  const take = (i: number, voucher: boolean) => {
    if (hired === i) return; setHired(i);
    act(c => { const next = hire(c, i, { voucher }); const w = welcomeFor(c, next, voucher); if (w) window.setTimeout(() => setWelcome(w), 0); return next; }, 'coin');
  };
  // v0.9.2 R-012 (DANA-08): "Free" only on as many cards as there are free hires left (the price follows head count);
  // the others show what they cost once those are used.
  const freeLeft = Math.max(0, TUNING.freeHires - company.monsters.length);
  const costs = company.tavern.candidates.map((type, i) => hireCostFor(company, type, rarities[i]));
  const freeCards = new Set(costs.map((cost, i) => (cost === 0 ? i : -1)).filter(i => i >= 0).slice(0, freeLeft));
  return <div className="v4-screen v4-tavern">
    <SceneBanner id="bg_tavern" />
    <StaffCameo roles={['hr recruiter', 'recruiter']} staffKey="recruiter" fallbackLine="Every hire reports to the first open post. I do the paperwork." className="compact" />
    <div className="v4-tavern-board"><h2>{tavern.boardTitle}</h2><p>“{line}”</p>
      <small>{company.monsters.length} on staff · new hires report to the first open post · new faces after every real raid (a Leave before any fight doesn’t count)</small>
      {/* v0.8 recruiting D2; v0.9.2 R-036 (JUN-14): the box waits for the first voucher */}{vouchers > 0 && <p className="v8-vouchers has" data-vouchers={vouchers}><b>Exit Interview vouchers: {vouchers}/{EXIT_INTERVIEW.cap}</b>
        <span>Each one makes a hire free. The recruit still counts toward head count.</span></p>}</div>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const text = monsterText(type), spec = MONSTERS[type];
        const who = tavernOffers(company)[i]!, rarity = rarities[i]!;
        const cost = hireCostFor(company, type, rarity);
        const later = cost === 0 && !freeCards.has(i) ? hireCostFor(company, type, rarity, company.monsters.length + freeLeft) : null; // v0.9.2 R-012
        const quirk = CONTENT.adventurers.personalities.find(p => p.id === who.personality);
        return <article key={`${type}-${i}`} data-candidate={type} data-rarity={rarity} className={`v4-candidate ${rarityFrameClass({ type, rarity })}`}>
          <span className="v5-portrait big"><MonsterSprite look={who.look} type={type} pose="action" /></span>
          <div className="v4-candidate-copy">
            <strong>{who.name} <small className="v5-type-tag">the {text.name}</small> <RarityBadge rarity={rarity} /></strong><small>{ROLE_NAMES[spec.role]} · {spec.attack === 'magic' ? 'magic' : 'physical'}{quirk ? ` · ${quirk.name}: ${quirk.description}` : ''}</small>
            <p><b>{text.specialName}:</b> {specialFlavorFor(company, type)}</p>
            <q>{text.hireLines[(company.tavern.refresh + company.tavern.candidates.slice(0, i).filter(t => t === type).length) % Math.max(1, text.hireLines.length)]}</q>{/* v1.0 UX pass 2 (#13): same-type candidates never share a line on one screen */}
          </div>
          <button type="button" className="v4-buy" disabled={company.gold < cost || hired === i} onClick={() => take(i, false)}>{hired === i ? 'Hired ✓' : later !== null ? <>Hire · <UiIcon name="gold" /> {abbreviate(later)}<small className="v92-after-free">after your free hire{freeLeft === 1 ? '' : 's'}</small></> : <>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}</>}</button>
          {vouchers > 0 && hired !== i && <button type="button" className="v4-secondary v8-voucher-hire" data-voucher-hire={i} disabled={cost === 0} onClick={() => take(i, true)}>{cost === 0 ? 'Already free (keep the voucher)' : 'Hire free (voucher)'}</button>}{/* v0.8 recruiting D2 */}
        </article>;
      })}
    </div>
    {welcome && <WelcomeAboard company={company} welcome={welcome} onDone={() => setWelcome(null)} />}
    {isUnlocked(company, 'contracts') ? <Preview company={company} id="contracts"><HiringContractCard company={company} act={act} /></Preview> : <LockedChip company={company} ids={['contracts']} />}{/* v0.8 rollout; v0.9.2 R-051 */}
  </div>;
}
