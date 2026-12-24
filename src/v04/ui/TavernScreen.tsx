import { useEffect, useRef, useState } from 'react';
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
import './draft-recruit-loop.css';

/** Playtest audit: how long a hired candidate's button rests, so a double-tap can't also hire their unseen replacement. */
export const HIRE_COOLDOWN_MS = 900;

export function TavernScreen({ company, act, onViewCrew }: { company: CompanyState; act: Act; onViewCrew?: () => void }) {
  const rarities = tavernRarities(company);
  const offers = tavernOffers(company);
  const [resting, setResting] = useState(false);
  const locked = useRef(false);
  const pending = useRef<Welcome | null>(null);
  useEffect(() => {
    if (!resting) return;
    const timer = window.setTimeout(() => {
      locked.current = false;
      pending.current = null;
      setResting(false);
    }, HIRE_COOLDOWN_MS);
    return () => window.clearTimeout(timer);
  }, [resting]);
  const tavern = CONTENT.floors.tavern;
  const line = tavern.barkeepLines[company.tavern.refresh % tavern.barkeepLines.length];
  const vouchers = exitVouchers(company); // v0.8 recruiting D2
  const [welcome, setWelcome] = useState<Welcome | null>(null); // v1 juice R-014: the "Welcome aboard" polaroid
  useEffect(() => {
    const recruited = pending.current;
    if (!recruited || !company.monsters.some(m => m.uid === recruited.uid)) return;
    pending.current = null;
    setWelcome(recruited);
  }, [company]);
  const take = (i: number, voucher: boolean) => {
    if (locked.current) return;
    locked.current = true;
    setResting(true);
    // The candidate's slot can be refreshed between activation and the saved action.
    act(c => {
      if (c.tavern !== company.tavern) return c;
      const next = hire(c, i, { voucher });
      pending.current = welcomeFor(c, next, voucher);
      return next;
    }, 'coin');
  };
  // v0.9.2 R-012 (DANA-08): "Free" only on as many cards as there are free hires left (the price follows head count);
  // the others show what they cost once those are used.
  const freeLeft = Math.max(0, TUNING.freeHires - company.monsters.length);
  const costs = company.tavern.candidates.map((type, i) => hireCostFor(company, type, rarities[i]));
  const freeCards = new Set(costs.map((cost, i) => (cost === 0 ? i : -1)).filter(i => i >= 0).slice(0, freeLeft));
  return <div className="v4-screen v4-tavern draft-hire">
    {vouchers === 0 && <SceneBanner id="bg_tavern" />}
    <div className="v4-tavern-board"><h2>{tavern.boardTitle}</h2>
      <small>{company.monsters.length} on staff · {freeLeft > 0 ? `${freeLeft} free ${freeLeft === 1 ? 'hire' : 'hires'} left` : 'New hires report to an open post'}</small>
      {/* v0.8 recruiting D2; v0.9.2 R-036 (JUN-14): the box waits for the first voucher */}{vouchers > 0 && <p className="v8-vouchers has" data-vouchers={vouchers}><b>Exit Interview vouchers: {vouchers}/{EXIT_INTERVIEW.cap}</b>
        <span>{freeLeft > 0 ? 'Save vouchers until your regular free hires are used.' : 'Each voucher covers the full price of one hire.'}</span></p>}</div>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const text = monsterText(type), spec = MONSTERS[type];
        const who = offers[i]!, rarity = rarities[i]!;
        const cost = costs[i]!;
        const later = cost === 0 && !freeCards.has(i) ? hireCostFor(company, type, rarity, company.monsters.length + freeLeft) : null; // v0.9.2 R-012
        const quirk = CONTENT.adventurers.personalities.find(p => p.id === who.personality);
        return <article key={`${i}:${who.name}:${who.look}`} data-candidate={type} data-rarity={rarity} className={`v4-candidate ${rarityFrameClass({ type, rarity })}`}>
          <span className="v5-portrait big"><MonsterSprite look={who.look} type={type} pose="action" /></span>
          <div className="v4-candidate-copy">
            <strong>{who.name} <small className="v5-type-tag">the {text.name}</small> <RarityBadge rarity={rarity} /></strong><small>{ROLE_NAMES[spec.role]} · {spec.attack === 'magic' ? 'magic' : 'physical'}{quirk ? ` · ${quirk.name}` : ''}</small>
          </div>
          <div className={`draft-hire-actions ${cost > 0 && vouchers > 0 ? 'has-voucher' : ''}`}>
            {vouchers > 0 && cost > 0 && <button type="button" className="v4-primary v8-voucher-hire" data-voucher-hire={i} disabled={resting} onClick={() => take(i, true)}>Hire free (voucher)</button>}
            <button type="button" className="v4-buy" disabled={company.gold < cost || resting} onClick={() => take(i, false)}>
              {later !== null ? <>Choose recruit<small className="v92-after-free"><UiIcon name="gold" /> {abbreviate(later)} after your free hire{freeLeft === 1 ? '' : 's'}</small></> : <>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}</>}
            </button>
          </div>
          <div className="v4-candidate-copy draft-hire-notes">
            <p><b>{text.specialName}:</b> {specialFlavorFor(company, type)}</p>
            {quirk && <small>{quirk.description}</small>}
            <q>{text.hireLines[(company.tavern.refresh + company.tavern.candidates.slice(0, i).filter(t => t === type).length) % Math.max(1, text.hireLines.length)]}</q>{/* Same-type candidates receive distinct lines. */}
          </div>
        </article>;
      })}
    </div>
    {welcome && <WelcomeAboard company={company} welcome={welcome} onDone={() => setWelcome(null)} onViewCrew={onViewCrew} />}
    {isUnlocked(company, 'contracts') ? <Preview company={company} id="contracts"><HiringContractCard company={company} act={act} /></Preview> : <LockedChip company={company} ids={['contracts']} />}{/* v0.8 rollout; v0.9.2 R-051 */}
    <StaffCameo roles={['hr recruiter', 'recruiter']} staffKey="recruiter" fallbackLine={line} className="compact" />
  </div>;
}
