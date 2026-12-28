import { useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { exitVouchers, hire, hireUnplaced, tavernOffers, tavernRarities } from '../engine/actions';
import { EXIT_INTERVIEW } from '../engine/data07'; // v0.8 recruiting D2
import { CONTENT, monsterText } from '../engine/content';
import { MONSTERS } from '../engine/data';
import { frontierDesks, frontierDungeon, hireCostFor } from '../engine/roster';
import { ECON } from '../engine/econFlag'; // Package B Lite + R6
import { applyHires, planHires, type BulkSize } from '../engine/bulk';
import { BulkControl, type BulkQuote } from './bulk/BulkControl';
import { Takeover } from './shell/Popup'; // Package D prototype 07: the pop-up family
import type { MonsterInstance } from '../engine/types';
import { monsterRarity } from '../engine/recruit';
import { TUNING } from '../engine/data'; // v0.9.2 R-012
import { introActive, introAllows } from '../engine/intro/progress'; // E6: the Dungeon 1 walkthrough
import { whyCapped } from './crew/caps'; // E8's names (stubs until engine/caps.ts lands)
import { RarityBadge, rarityFrameClass } from './RosterUi';
import { abbreviate } from '../engine/format';
import { UiIcon } from './art';
import { MonsterSprite } from './art05';

import { ROLE_NAMES, specialFlavorFor } from './describe';
import type { Act } from './act';
import { featureOn } from '../engine/features';
import { deskWaiting } from '../engine/staffing'; // S3 flatHires
import { hireTier, RECRUIT_TIERS, tierQuote, type TierQuote } from '../engine/recruitTiers'; // v1.0 S3: Recruit tiers (switch)
import { pipsPick } from './crew/pipsPick'; // redesign C Step 1: Pip's pick, circled by hand
import { keepTrial, sendHome, startTrial, trialsOf, trialsThisRefresh, TRIAL_MAX } from '../engine/trials';
import { TRIAL_RULES } from '../engine/recruitTiers'; // v1.0 S3: free trial shifts
import { postOf } from '../engine/dungeon';
import { WelcomeAboard, welcomeFor, type Welcome } from './juice/WelcomeAboard'; // v1 juice R-014

/** Playtest audit: how long a hired candidate's button rests, so a double-tap can't also hire their unseen replacement. */
export const HIRE_COOLDOWN_MS = 900;
/** QA 61 #3: who is in a Tavern seat (type, rarity and identity), so a hire's "Hired ✓" never transfers to the replacement. */
export const candidateKey = (type: string | undefined, rarity: string | undefined, who: { name: string; look?: unknown; personality?: string } | undefined) =>
  `${type ?? ''}|${rarity ?? ''}|${who?.name ?? ''}|${who?.personality ?? ''}|${JSON.stringify(who?.look ?? null)}`;

/**
 * Package B (docs/proposals/pkg-B §5), only with back-office hiring (Lite + R6): the rate card says why the price is
 * what it is, in one plain line.
 */
export function RateCard({ company }: { company: CompanyState }) {
  const fd = frontierDesks(company), n = frontierDungeon(company)?.n ?? 1, owned = company.monsters.length;
  const price = hireCostFor(company, 'goblin_grunt', 'common'); // what a common costs right now (the engine's own price)
  const flat = hireCostFor(company, 'goblin_grunt', 'common', Math.max(owned, fd) + 1); // the back-office price, once past the frontier
  const back = owned >= fd;
  const tier = whyCapped(company, 'tavernTier');
  return <section className="bk-rate tv-rate" data-rate-card>
    <p className="bk-rate-head"><b><UiIcon name="gold" />{abbreviate(price)}</b> <span>{back ? 'a hire, flat: the back-office rate' : 'the next frontier hire'}</span></p>
    {/* v1.0 S3 (Lane 2 L5): the price is a price; the reason is one tap away */}
    <details className="tv-why"><summary>Why this price?</summary>
    <p className="bk-note" data-rate-line>{back
      ? `You have ${owned} monsters and Dungeon ${n}, your frontier, has ${fd} desks, so every hire past them is back-office: the price stops climbing with head count (rarer recruits cost ×2, ×4 and up).`
      : `Your first ${fd} monsters crew the frontier (Dungeon ${n}): each of those hires costs 7% more than the last. Past ${fd}, every hire is back-office at a flat ${abbreviate(flat)} gold.`}</p>
    </details>
    {tier && <p className="bk-note" data-cap-line>{tier}</p>}{/* E8: "Rare hires join the Tavern at Dungeon 5" */}
  </section>;
}
/** Package B: one reveal for a ×N hire, every new face at once. */
function HireReveal({ company, hired, onClose }: { company: CompanyState; hired: MonsterInstance[]; onClose: () => void }) {
  // Package D prototype 07: a takeover of the one queue, answering the player's tap.
  const title = useRef<HTMLHeadingElement>(null);
  const counts = new Map<string, number>();
  for (const m of hired) counts.set(monsterRarity(m), (counts.get(monsterRarity(m)) ?? 0) + 1);
  const mix = [...counts].map(([r, k]) => `${k} ${r}`).join(' · ');
  const fresh = hired.filter(m => !company.monsters.some(x => x.type === m.type && !hired.includes(x))).length;
  return <Takeover id="reveal:tavern" open origin="player" onBack={onClose} initial={title} label={`${hired.length} new hires`} className="bk-reveal" data-hire-reveal>
    <h2 ref={title} tabIndex={-1} className="ds-takeover-title v10-dialog-title">Welcome aboard: {hired.length} new hires</h2>
    <p className="bk-reveal-sum">{mix}{fresh ? ` · ${fresh} of a new type` : ''} · posted at the best open desks</p>
    <ul className="bk-reveal-grid hires">{hired.map((m, i) => <li key={m.uid} className={rarityFrameClass(m)} data-rarity={monsterRarity(m)} style={{ animationDelay: `${Math.min(i, 30) * 40}ms`, ['--rc' as string]: `var(--r-${monsterRarity(m)})` }}>
      <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} /></span><b>{m.name ?? monsterText(m.type).name}</b><small>{monsterText(m.type).name}</small><RarityBadge rarity={monsterRarity(m)} />
    </li>)}</ul>
    <div className="ds-takeover-cta"><button type="button" className="ds-btn ds-btn--primary ds-press" onClick={onClose}>Done</button></div>
  </Takeover>;
}
/** Package B: ×1 / ×10 / Max hiring with its total (only with back-office hiring: "×10 hire must not ship before R1"). */
function BulkHire({ company, act, onBatch, plain = false }: { company: CompanyState; act: Act; onBatch: (hired: MonsterInstance[], vouchers: number) => void; /** v1.0 S3: Recruit tiers live, common and uncommon only */ plain?: boolean }) {
  const plans = useMemo(() => new Map<BulkSize, ReturnType<typeof planHires>>(), [company, plain]);
  const plan = (size: BulkSize) => { let p = plans.get(size); if (!p) { p = planHires(company, size, { plain }); plans.set(size, p); } return p; };
  const noPlain = plain && !tavernRarities(company).some(r => r === 'common' || r === 'uncommon');
  const quote = (size: BulkSize): BulkQuote => {
    const p = plan(size);
    const after = Math.max(0, p.openDesks - p.idle - p.n);
    const free = p.vouchers ? ` · ${p.vouchers} free with a voucher` : '';
    if (size === 'max' && p.target === 0) return { line: p.openDesks ? `${p.openDesks} open desk${p.openDesks === 1 ? '' : 's'}, and ${p.idle} idle monster${p.idle === 1 ? '' : 's'} can fill ${p.openDesks === 1 ? 'it' : 'them'}.` : 'Every desk is filled.', commit: 'Hire', reason: p.openDesks ? 'Post your idle monsters first (Crew, Staff every desk)' : 'Every desk is filled' };
    if (featureOn('flatHires') && p.target === 0 && size !== 'max') return { line: 'Every desk has someone. Upgrade a room or merge to make room.', commit: 'Hire', reason: 'No open desk' };
    if (!p.n && noPlain) return { line: 'No common or uncommon recruits on the board until the next raid.', commit: 'Hire', reason: 'None on the board' };
    if (!p.n) return { line: 'Not enough gold for one hire.', commit: 'Hire', reason: 'Not enough gold' };
    const line = size === 'max'
      ? <><b>Max: {p.n} hire{p.n === 1 ? '' : 's'}</b> · {p.n >= p.target ? 'fills every open desk' : `${p.n} of ${p.target} open desks (all your gold allows)`} · {p.gold ? `${abbreviate(p.gold)} gold` : 'free'}{free}</>
      : <><b>{p.n} hire{p.n === 1 ? '' : 's'}</b> · {p.gold ? `${abbreviate(p.gold)} gold` : 'free'}{free} · {after} desk{after === 1 ? '' : 's'} still open after</>;
    return { line, commit: p.gold ? <>Hire {p.n} · <UiIcon name="gold" />{abbreviate(p.gold)}</> : <>Hire {p.n} · Free</>, reason: p.short ? `Need ${abbreviate(p.short)} more gold${size === '10' ? ' · try Max' : ''}` : null, sub: 'cheapest seat first · one reveal' };
  };
  return <section className="bk-hire" aria-label="Hire in bulk" data-intro="mixer-hire" data-bulk-plain={plain || undefined}>
    {plain && <p className="mx-bulk-note">Plain hires, common and uncommon. Rarer recruits are one at a time above.</p>}
    <BulkControl room="tavern" sizes={['1', '10', 'max']} label="How many to hire" quote={quote} onCommit={size => {
      const run = applyHires(company, size, { plain });
      if (!run.hired.length) return;
      act(c => applyHires(c, size, { plain }).company, 'coin');
      onBatch(run.hired, run.vouchers);
    }} />
  </section>;
}

/**
 * v1.0 S3: the monster hiring board (the candidates, Exit Interview vouchers, the ×1 / ×10 / Max order, the rate card,
 * the welcome and reveal), shared by the Tavern and the Monster Mixer's Recruit section (the six-buildings plan moves
 * monster hiring to the Mixer). `heading` names the section in the room that holds it.
 */
const TIER_NAME: Record<string, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', absurd: 'Absurd' };
/** v1.0 S3: what each tier costs and how it arrives, one line each (the table is engine/recruitTiers.ts). */
function TierStrip() {
  return <ul className="mx-tiers" data-recruit-tiers aria-label="Recruit tiers">
    {RECRUIT_TIERS.map(t => <li key={t.id} data-tier={t.id} className={t.gold ? '' : 'is-locked'}><b>{TIER_NAME[t.id]}</b>
      <span>{t.way === 'trial' ? (featureOn('flatHires') ? 'Free, one per open desk · Lv 1' : 'One free trial shift a raid, then the usual hire price to keep · Lv 1') : t.way === 'buy' ? `Hire${t.souls ? ' · gold and souls' : ''}${typeof t.level === 'number' && t.level > 0 ? ` · +${t.level} levels` : ''}` : t.line}</span></li>)}
  </ul>;
}
const tierLabel = (q: TierQuote) => (q.tier === 'common' && !featureOn('flatHires') ? `Lv 1 · keep for ${q.gold ? `${abbreviate(q.gold)} gold` : 'free'}` : `Arrives at Lv ${q.level}`); // the rarity badge names the tier

/** v1.0 S3: the recruits on a free trial shift: keep for the fee fixed at the start, or send home. */
function OnTrial({ company, act }: { company: CompanyState; act: Act }) {
  const trials = trialsOf(company);
  if (!trials.length) return null;
  return <div className="mx-ontrial" data-on-trial><h4 className="tv-head">On trial <small>{trials.length} of {TRIAL_MAX} · one raid each</small></h4>
    {trials.map(t => {
      const m = company.monsters.find(x => x.uid === t.uid)!;
      const post = postOf(company, t.uid);
      return <div key={t.uid} className="mx-trial" data-trial={t.uid}>
        <span className="v5-portrait"><MonsterSprite look={m.look} type={m.type} /></span>
        <span className="mx-trial-copy"><b>{m.name ?? monsterText(m.type).name}</b><small>{t.ended ? 'Trial over · in the break room' : post ? `On shift · Dungeon ${post.n}` : 'Waiting for a desk'}</small></span>
        <button type="button" className="v4-buy" data-trial-keep={t.uid} disabled={company.gold < t.fee} onClick={() => act(c => keepTrial(c, t.uid), 'coin')}>Keep · {t.fee === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(t.fee)}</>}</button>
        <button type="button" className="v4-secondary" data-trial-home={t.uid} onClick={() => act(c => sendHome(c, t.uid), 'tap')}>Send home</button>
      </div>;
    })}
  </div>;
}

export function HiringBoard({ company, act, heading = 'Tonight’s candidates', onMergers }: { company: CompanyState; act: Act; heading?: string; /** v1.0 S3: a legendary's "merge up" */ onMergers?: () => void }) {
  const tiers = featureOn('recruitTiers');
  const rarities = tavernRarities(company);
  // QA 61 #3: the rest is keyed by the recruit (slot + identity), not by the card's index: the hired recruit's card says
  // "Hired ✓"; the replacement who takes the seat shows its own action, resting (disabled) only through the double-tap window.
  const [hired, setHired] = useState<{ slot: number; who: string } | null>(null);
  useEffect(() => { if (hired === null) return; const t = window.setTimeout(() => setHired(null), HIRE_COOLDOWN_MS); return () => window.clearTimeout(t); }, [hired]);
  const offers = tavernOffers(company);
  const whoAt = (i: number) => candidateKey(company.tavern.candidates[i], rarities[i], offers[i]);
  const vouchers = exitVouchers(company); // v0.8 recruiting D2
  const [welcome, setWelcome] = useState<Welcome | null>(null); // v1 juice R-014: the "Welcome aboard" polaroid
  const [batch, setBatch] = useState<MonsterInstance[] | null>(null); // Package B: one reveal per ×N hire
  // v0.36.1: no trials during the Dungeon 1 walkthrough. Its b4 beat wants a hire posted in Dungeon 1, and a trial leaves
  // its desk after one raid (and can't be posted again unkept), which would send the walkthrough back to b4 for good. A
  // common is a plain hire then (free in the opening free hires).
  const trialsOk = tiers && !introActive(company) && !featureOn('flatHires'); // flatHires: commons are free hires, so no trial
  const trialsFull = tiers && trialsOf(company).length >= TRIAL_MAX;
  const firstOpen = company.tavern.candidates.findIndex((_, i) => !tiers || tierQuote(company, i).forSale);
  const trialsPaced = tiers && trialsThisRefresh(company) >= TRIAL_RULES.perRefresh; // one new trial per raid
  const tryOut = (i: number) => { if (hired?.slot === i) return; setHired({ slot: i, who: whoAt(i) }); act(c => startTrial(c, i, { place: !introActive(c) }), 'coin'); };
  const take = (i: number, voucher: boolean) => {
    if (hired?.slot === i) return; setHired({ slot: i, who: whoAt(i) });
    // E6: while the Dungeon 1 walkthrough runs, the hire waits in the break room so its "Tap the empty room to post X" beat can play
    act(c => { const next = tiers && !voucher ? hireTier(c, i, { place: !introActive(c) }) : introActive(c) ? hireUnplaced(c, i, { voucher }) : hire(c, i, { voucher }); const w = welcomeFor(c, next, voucher); if (w) window.setTimeout(() => setWelcome(w), 0); return next; }, 'coin');
  };
  // QA 61 #2 (supersedes the v0.9.2 R-012 label): a card that is free right now says "Hire · Free", since tapping it
  // spends a free hire. When the free hires would run out before the board does, it also says what hiring costs next.
  const freeLeft = Math.max(0, TUNING.freeHires - company.monsters.length);
  const costs = company.tavern.candidates.map((type, i) => hireCostFor(company, type, rarities[i]));
  const freeCount = costs.filter(cost => cost === 0).length;
  const flat = featureOn('flatHires'); // S3: flat prices, commons free, desks the only limit
  const noDesk = flat && !deskWaiting(company);
  // Redesign C (docs/98 rule 1, one red): no filled hire button here; Pip circles one card by hand instead.
  const redesign = featureOn('redesignC');
  const pick = useMemo(() => (redesign ? pipsPick(company) : null), [redesign, company]);
  const buy = redesign ? 'v4-secondary' : 'v4-buy';
  const nextFrom = !flat && freeLeft > 0 && freeCount > freeLeft ? hireCostFor(company, 'goblin_grunt', 'common', company.monsters.length + freeLeft) : null; // the common rate: rarer recruits cost more
  return <>
    <h3 className="tv-head">{heading} <small>new faces after every raid</small></h3>
    <div className="v4-candidates">
      {company.tavern.candidates.map((type, i) => {
        const coach = i === firstOpen ? 'mixer-recruit' : undefined; // E6's coach target: the first card you can hire
        const text = monsterText(type), spec = MONSTERS[type];
        const who = offers[i]!, rarity = rarities[i]!;
        const q = tiers ? tierQuote(company, i) : null;
        const cost = q ? q.gold : hireCostFor(company, type, rarity);
        const resting = hired?.slot === i, done = resting && hired.who === whoAt(i); // QA 61 #3
        const quirk = CONTENT.adventurers.personalities.find(p => p.id === who.personality);
        const picked = pick?.index === i;
        return <article key={`${type}-${i}`} data-candidate={type} data-rarity={rarity} data-intro={coach} data-pips-pick={picked || undefined} className={`v4-candidate tv-card ${rarityFrameClass({ type, rarity })}${picked ? ' mx-pick' : ''}`}>
          {picked && <span className="mx-pick-hand" aria-hidden="true">Pip’s pick ↓</span>}
          <span className="v5-portrait big"><MonsterSprite look={who.look} type={type} pose="action" /></span>
          <div className="v4-candidate-copy">
            <strong className="tv-name">{who.name}</strong><small className="tv-type">{text.name}</small><small className="tv-role">{ROLE_NAMES[spec.role]}<span className="ds-sr"> · {spec.attack === 'magic' ? 'magic' : 'physical'}{quirk ? ` · ${quirk.name}: ${quirk.description}` : ''}</span></small><RarityBadge rarity={rarity} />
            {picked && <small className="mx-pick-fit" data-pick-fit><span className="ds-sr">Pip’s pick: </span>{pick!.fit}</small>}
            <p className="ds-sr"><b>{text.specialName}:</b> {specialFlavorFor(company, type)}</p>
            <q>{text.hireLines[(company.tavern.refresh + company.tavern.candidates.slice(0, i).filter(t => t === type).length) % Math.max(1, text.hireLines.length)]}</q>{/* v1.0 UX pass 2 (#13): same-type candidates never share a line on one screen */}
          </div>
          {q && <small className="mx-tier" data-tier-of={q.tier}>{tierLabel(q)}{q.souls ? ` · ${abbreviate(q.souls)} souls` : ''}</small>}
          {q && !q.forSale ? <span className="mx-tier-locked" data-tier-locked={q.tier}><small>{q.locked ?? RECRUIT_TIERS.find(t => t.id === q.tier)?.line}</small>
            {q.tier === 'legendary' && onMergers && <button type="button" className="v4-secondary" data-tier-mergers onClick={onMergers}>Open Mergers</button>}</span>
          : q?.tier === 'common' && trialsOk ? <button type="button" className={buy} data-trial-start={i} disabled={trialsFull || trialsPaced || resting} onClick={() => tryOut(i)}>{done ? 'On trial ✓' : trialsFull ? `${TRIAL_MAX} on trial` : trialsPaced ? 'Next trial after a raid' : 'Try free · one raid'}</button>
          : <button type="button" className={buy} disabled={company.gold < cost || (q ? company.souls < q.souls : false) || resting || (noDesk && cost === 0)} onClick={() => take(i, false)}>{done ? 'Hired ✓' : <>Hire · {cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}{noDesk && cost === 0 && <small className="v92-after-free" data-no-desk>No open desk</small>}{cost === 0 && nextFrom !== null && <small className="v92-after-free">{freeLeft === 1 ? 'Your last free hire' : `${freeLeft} free hires left`} · next from <UiIcon name="gold" /> {abbreviate(nextFrom)}</small>}</>}</button>}
          {vouchers > 0 && !done && !(q && !q.forSale) && <button type="button" className="v4-secondary v8-voucher-hire" data-voucher-hire={i} disabled={cost === 0 || resting} onClick={() => take(i, true)}>{cost === 0 ? 'Already free (keep the voucher)' : 'Hire free (voucher)'}</button>}{/* v0.8 recruiting D2 */}
        </article>;
      })}
    </div>
    {/* v0.8 recruiting D2; v0.9.2 R-036 (JUN-14): the box waits for the first voucher */}{vouchers > 0 && <p className="v8-vouchers has" data-vouchers={vouchers}><b>Exit Interview vouchers: {vouchers}/{EXIT_INTERVIEW.cap}</b>
        <span>Each one makes a hire free. The recruit still counts toward head count.</span></p>}
    {tiers && <OnTrial company={company} act={act} />}
    {tiers && <TierStrip />}
    {ECON.liteR6 && introAllows(company, 'tavern_bulk') && <BulkHire company={company} act={act} plain={tiers} onBatch={(h, vouchers) => { if (h.length > 1) { setBatch(h); return; } const w = welcomeFor(company, { ...company, monsters: [...company.monsters, ...h] }, vouchers > 0); if (w) setWelcome(w); }} />}
    {ECON.liteR6 && !tiers && !flat && <RateCard company={company} />}{/* the flat back-office rate is not the tier price */}
    {welcome && <WelcomeAboard company={company} welcome={welcome} onDone={() => setWelcome(null)} />}
    {batch && <HireReveal company={company} hired={batch} onClose={() => setBatch(null)} />}
  </>;
}
