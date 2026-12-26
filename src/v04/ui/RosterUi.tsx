import { useState, useRef } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { CONTRACT, MYTHIC_CONTRACT } from '../engine/data07';
import { contractBalance, contractTerms } from '../engine/store/gemRules'; // E5: souls with the Store on (gems never buy power)
import { abbreviate } from '../engine/format';
import {
  LEGENDARY_IDS, contractArtBlock, contractGuaranteesNew, contractPity, hireContract, mythicContract, mythicGuaranteesNew, mythicPity, promoteDonors,
  promoteMonster, promotePreview, promotionTarget,
} from '../engine/roster';
import { monsterRarity } from '../engine/recruit';
import { crewGradeOpen, whyCapped } from './crew/caps'; // E8's caps
import { contractBalance, contractTerms } from '../engine/store/gemRules'; // E5: the Store's contract terms
import { promoteAndPlace } from '../engine/staffing';
import { monsterStats } from '../engine/stats';
import type { MonsterInstance, MonsterRarity } from '../engine/types';
import { MonsterSprite } from './art05';
import type { Act } from './act';
import { withReward } from './reward/store'; // v0.8 WP-06
import { contractMoment, mergerMoment } from './reward/moments'; // v0.8 WP-06
import './v07.css';
import './kit'; // K1's kit CSS (the contract's secondary button)

export const RARITY_NAMES: Record<MonsterRarity, string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
/** Class names for a rarity frame on any monster card (CSS only; colours match gear rarities). */
export const rarityFrameClass = (m: Pick<MonsterInstance, 'type' | 'rarity'>) => `v7-rarity-frame rarity-${monsterRarity(m)}`;

export function RarityBadge({ rarity }: { rarity: MonsterRarity }) {
  return <span className={`v7-rarity-badge rarity-${rarity}`} data-rarity={rarity}>{RARITY_NAMES[rarity]}</span>;
}

/**
 * Treasury / tavern card: Hiring Contract (legendary) and Mythic Contract, with their pity counters. E5 (DEMO-2, the
 * lead's ruling): the price and currency come from `contractTerms`, so with the Store on contracts are paid in souls
 * (the Mythic from D11) and no gem price shows on a power item; with the switch off, the shipped 150 / 600 gems.
 */
export function HiringContractCard({ company, act }: { company: CompanyState; act: Act }) {
  const lastSign = useRef(0); // UI review: a double-tap must not sign twice
  const owned = new Set(company.monsters.map(m => m.type));
  const artBlock = contractArtBlock(); // v0.8 WP-07: only types with finished art can be pulled
  const row = (kind: 'legendary' | 'mythic') => {
    const terms = kind === 'mythic' ? MYTHIC_CONTRACT : CONTRACT; // pity counts (the Store does not change them)
    const deal = contractTerms(company, kind); // E5: gems today; souls, and Mythic from D11, with the store switch on
    const balance = contractBalance(company, deal);
    const pity = kind === 'mythic' ? mythicPity(company) : contractPity(company);
    const sure = kind === 'mythic' ? mythicGuaranteesNew(company) : contractGuaranteesNew(company);
    const shut = !deal.open ? deal.closed ?? 'Not offered yet.' : crewGradeOpen(company, kind) ? null : whyCapped(company, 'crewGrade', kind) ?? `${kind === 'mythic' ? 'Mythic' : 'Legendary'} crew are not open in this dungeon yet.`; // E5, then E8
    return <div className={`v7-contract rarity-${kind}`} data-contract={kind}>
      <span className="v7-contract-copy">
        <b>{kind === 'mythic' ? 'Mythic Contract' : 'Hiring Contract'}</b>
        <small>{kind === 'mythic' ? 'A mythic recruit of a legendary type.' : 'A guaranteed legendary recruit.'} Joins at your top five’s average level.{' '}
          {sure ? 'This one guarantees a type you do not have yet.' : `A new type is guaranteed within ${terms.pity - pity} contract${terms.pity - pity === 1 ? '' : 's'}.`}</small>
        {shut && <small className="v7-contract-shut" data-cap-line>{shut}</small>}
      </span>
      {/* v1.0 S3: secondary (K1's kit) wherever it sits: the Tavern's hires and the Treasury's Open are each room's one primary */}
      <button type="button" className="k-btn k-btn--secondary ds-press v7-contract-sign" disabled={!!artBlock || !!shut || balance < deal.price} aria-disabled={!!artBlock || !!shut || balance < deal.price || undefined} onClick={() => { if (Date.now() - lastSign.current < 900) return; lastSign.current = Date.now(); act(withReward(c => (kind === 'mythic' ? mythicContract(c) : hireContract(c)), contractMoment), 'rankup'); }}>{/* v0.8 WP-06 */}Sign · {abbreviate(deal.price)} {deal.currency}</button>
    </div>;
  };
  return <section className="v7-contracts" data-hiring-contracts>
    <h3 className="v4-section-title">Executive search <small>{LEGENDARY_IDS.filter(id => owned.has(id)).length} of {LEGENDARY_IDS.length} legendary types on staff · {abbreviate(contractBalance(company, contractTerms(company, 'legendary')))} {contractTerms(company, 'legendary').currency}</small></h3>
    {artBlock && <p className="v4-muted" data-contract-block>{artBlock}</p>}
    {row('legendary')}
    {row('mythic')}
  </section>;
}

const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
/**
 * Personnel-file block: merge two same-type, same-rarity coworkers into this one for the next rarity (up to epic).
 * Pinned coworkers are listed separately and only merged when explicitly picked.
 */
export function PromotePanel({ company, monster, act, initialPick }: { company: CompanyState; monster: MonsterInstance; act: Act; initialPick?: string[] }) {
  const rarity = monsterRarity(monster);
  const up = promotionTarget(rarity); // the ladder's next step (none past Epic)
  const target = promotionTarget(rarity, company); // E8: null while this dungeon's crew grade is capped
  const donors = promoteDonors(company, monster.uid);
  const pinned = promoteDonors(company, monster.uid, { includePinned: true }).filter(m => m.keepLoadout);
  const [pick, setPick] = useState<string[]>(initialPick ?? donors.slice(0, 2).map(m => m.uid));
  const live = pick.filter(uid => company.monsters.some(m => m.uid === uid));
  if (up && !target) return <section className="v7-promote" data-promote="none"><small className="v4-muted" data-cap-line>{whyCapped(company, 'crewGrade', up) ?? `${RARITY_NAMES[up]} crew are not open in this dungeon yet.`}</small></section>;
  if (!target) return <section className="v7-promote" data-promote="none"><small className="v4-muted">{RARITY_NAMES[rarity]}: a Merger reaches Epic at most. Legendary and Mythic come from contracts.</small></section>;
  const includePinned = live.some(uid => pinned.some(m => m.uid === uid));
  let preview: ReturnType<typeof promotePreview> | null = null;
  let problem = '';
  try { preview = promotePreview(company, monster.uid, live, { includePinned }); } catch (e) { problem = (e as Error).message; }
  const toggle = (uid: string) => setPick(live.includes(uid) ? live.filter(x => x !== uid) : [...live, uid].slice(-2));
  const row = (m: MonsterInstance) => <button type="button" key={m.uid} className={`v7-donor ${live.includes(m.uid) ? 'on' : ''} ${rarityFrameClass(m)}`} data-donor={m.uid} aria-pressed={live.includes(m.uid)} onClick={() => toggle(m.uid)}>
    <span className="v5-portrait tiny"><MonsterSprite look={m.look} type={m.type} /></span>
    <span><b>{nameOf(m)}</b><small>Lv {m.level}{m.career ? ' · has a career' : ''}{m.renewals ? ` · ${m.renewals} renewal${m.renewals === 1 ? '' : 's'}` : ''}{Object.keys(m.gear).length ? ' · gear goes to stockroom' : ''}</small></span>
  </button>;
  const before = monsterStats(company, monster);
  const after = preview ? monsterStats(company, preview.result) : null;
  return <section className="v7-promote" data-promote={target}>
    <h4>Merger to <RarityBadge rarity={target} /></h4>{/* v0.8 WP-14: rarity merge is a Merger */}
    <p className="v4-muted">Merge two other {RARITY_NAMES[rarity]} {monsterText(monster.type).name}s into {nameOf(monster)}. {nameOf(monster)} keeps name, look, personality, career, renewals and gear; the two others leave the company.</p>
    {donors.length + pinned.length < 2 && <p className="v4-muted" data-promote-short>Needs two more {RARITY_NAMES[rarity]} {monsterText(monster.type).name}s ({donors.length + pinned.length} available).</p>}
    <div className="v7-donors">{donors.map(row)}</div>
    {pinned.length > 0 && <><h5 className="v5-pick-head">Pinned <small>only merged if you pick them</small></h5><div className="v7-donors">{pinned.map(row)}</div></>}
    {preview && after && <div className="v7-promote-preview" data-promote-preview>
      <span><RarityBadge rarity={preview.from} /> Lv {monster.level} → <RarityBadge rarity={preview.to} /> Lv {preview.level}</span>
      <small>HP {abbreviate(before.hp)} → {abbreviate(after.hp)} · ATK {abbreviate(before.atk)} → {abbreviate(after.atk)} · MAG {abbreviate(before.mag)} → {abbreviate(after.mag)} · DEF {abbreviate(before.def)} → {abbreviate(after.def)}</small>
    </div>}
    {problem && live.length === 2 && <p className="v4-muted">{problem}</p>}
    <button type="button" className="v4-primary" disabled={!preview || company.gold < preview.fee} onClick={() => { act(withReward(c => promoteAndPlace(c, monster.uid, live, { includePinned }), (b, a) => mergerMoment(b, a, monster.uid)), 'rankup'); setPick([]); }}>{/* v0.8 WP-06 */}
      {preview ? `Merge · ${abbreviate(preview.fee)} gold` : donors.length + pinned.length < 2 ? 'Merger needs 2 more' : 'Pick 2 to merge'}
    </button>
  </section>;
}
