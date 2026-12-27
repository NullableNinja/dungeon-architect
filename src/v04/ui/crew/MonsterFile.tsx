// Package B prototype 03, the monster file: one sheet with four tabs (Overview, Gear, Career, Merge) instead of a long
// scroll. The header walks through the crew in the roster's order (arrows or a swipe), Post sits on the header, and each
// tab has one primary at the bottom. Every action is an existing engine call (equip, unequip, the Forge's levelItem
// through the bulk kit, staffAll / unstation, promoteAndPlace, the career actions); nothing here changes a rule.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { onTrial } from '../../engine/trialState'; // v1.0 S3
import { featureOn } from '../../engine/features';
import { useBack } from '../nav';
import type { CompanyState } from '../../engine/company';
import { equip, levelItemCost, renameFee, renameMonster, NAME_MAX, unequip, xpToNext } from '../../engine/actions';
import { applyForge, gearOptionsFor, planForge, type BulkSize, type GearOption } from '../../engine/bulk';
import { careerGrade, careerOf, monsterLevelCap } from '../../engine/careers';
import { CONTENT, gearDef, monsterText } from '../../engine/content';
import { themeText } from '../../engine/content05';
import { GEAR_MAX_LEVEL, MONSTERS } from '../../engine/data';
import { dungeonName } from '../../engine/data05';
import { deskCount, monsterPower, promoteAndPlace, staffAll } from '../../engine/staffing';
import { stationedIn, unstation } from '../../engine/dungeon';
import { itemStats } from '../../engine/forge';
import { abbreviate } from '../../engine/format';
import { GOLD_FIND } from '../../engine/raid';
import { monsterStats } from '../../engine/stats';
import { careerPathName, gradeTitle } from '../../engine/text07';
import { isUnlocked, opensAtLabel } from '../../engine/unlocks';
import { SLOTS, type ItemInstance, type MonsterInstance, type Slot, type SubId } from '../../engine/types';
import { GearIcon, UiIcon } from '../art';
import { MonsterSprite, v1ArtUrl } from '../art05';
import { v05File } from '../artFiles';
import { BulkControl, type BulkQuote } from '../bulk/BulkControl';
import { CareerPanel } from '../CareerPanel';
import { HelpButton } from '../help/Help';
import { PromotePanel } from '../RosterUi';
import { ROLE_NAMES, STAT_NAMES, STAT_SHORT, specialFlavorFor } from '../describe';
import { mergerMoment } from '../reward/moments';
import { withReward } from '../reward/store';
import { Preview } from '../Unlocks';
import type { Act } from '../act';
import { BUST, MonsterTile } from './MonsterTile';
import { CrewIcon } from './Popover';
import { monsterRarity } from '../../engine/recruit';
import { capNoteOf, mergeFor, nameOf, num, postingOf, RARITY_LABEL, rosterRows, type MergePlan, type Row } from './model';

export type Tab = 'overview' | 'gear' | 'career' | 'merge';
const TABS: readonly { id: Tab; label: string }[] = [{ id: 'overview', label: 'Overview' }, { id: 'gear', label: 'Gear' }, { id: 'career', label: 'Career' }, { id: 'merge', label: 'Merge' }];
const SLOT_NAME: Record<Slot, string> = { weapon: 'Weapon', armor: 'Armour', trinket: 'Trinket' };
const PERCENT = new Set(['crit', 'critdmg', 'dodge', 'goldfind']);
const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(Math.abs(v))}`;
const fmtStat = (key: string, v: number) => (PERCENT.has(key) ? `${Math.round(v * 10) / 10}%` : num(v));
// v0.8 WP-14: crit damage is a bonus on top of the base 150%, so the file shows the real total.
const fmtTotal = (key: string, v: number) => (key === 'critdmg' ? `${Math.round((150 + v) * 10) / 10}%` : fmtStat(key, v));
const itemLine = (item: Parameters<typeof itemStats>[0]) => (Object.entries(itemStats(item)) as [SubId, number][]).map(([k, v]) => `${STAT_SHORT[k]} +${fmtStat(k, v)}`).join(' · ');
const personalityName = (id?: string) => (id ? CONTENT.adventurers.personalities.find(p => p.id === id)?.name ?? '' : '');
const statArt = (id: string) => v05File('ui', `stat-${id}`);
const roleNote: Record<string, string> = {
  tank: 'Tank: heroes hit tanks first, so the Dungeon Heart wants your toughest.', support: 'Support: keeps the room standing between hits.',
  caster: 'Caster: hits with magic (MAG against the hero’s RES).', bruiser: 'Bruiser: hits one hero hard with weapons (ATK against DEF).',
};

export function MonsterFile({ company, act, uid, order, power, onGo, onNotice, rows: rowsIn, initialTab = 'gear' }: {
  company: CompanyState; act: Act; uid: string; order: readonly string[]; power?: ReadonlyMap<string, number>; onGo: (uid: string) => void; onNotice: (m: string) => void;
  rows?: readonly Row[];
  /** v1.0 S3: the Mixer's Careers section opens the file on Career (the approved default stays Gear) */ initialTab?: Tab;
}) {
  const m = company.monsters.find(x => x.uid === uid)!;
  const [tab, setTab] = useState<Tab>(initialTab);
  const [sheet, setSheet] = useState<'post' | 'merge' | null>(null);
  const [renameAsk, setRenameAsk] = useState(0); // v1.0 S3: the header's Rename opens the Overview's name form
  const rows = useMemo(() => rowsIn ?? rosterRows(company, power), [rowsIn, company, power]);
  const list = order.includes(uid) ? order : company.monsters.map(x => x.uid);
  const at = list.indexOf(uid);
  const go = (d: number) => { const next = list[(at + d + list.length) % list.length]; if (next && next !== uid) onGo(next); };
  const swipe = useRef<number | null>(null);
  const post = postingOf(company, uid);
  const pw = power?.get(uid) ?? monsterPower(company, m);
  const row = rows.find(r => r.uid === uid);
  const xp = row?.xp ?? 0;
  const rarity = row?.rarity ?? 'common';
  const path = careerOf(m);
  const cap = monsterLevelCap(company, m);
  const personality = personalityName(m.personality);
  const merge = useMemo(() => (tab === 'merge' && isUnlocked(company, 'merging') ? mergeFor(company, uid) : null), [tab, company, uid]);
  const pin = () => { const on = !m.keepLoadout; act(c => ({ ...c, monsters: c.monsters.map(x => (x.uid === uid ? { ...x, keepLoadout: on } : x)) }), 'tap'); onNotice(on ? `${nameOf(m)} pinned: auto-equip and auto-merge leave them alone.` : `${nameOf(m)} unpinned.`); };

  return <div className="fl" data-monster-file={uid}>
    <div className="fl-bar">
      <span className="fl-pager"><button type="button" className="fl-icon ds-press" aria-label="Previous monster" onClick={() => go(-1)}><CrewIcon name="back" /></button>
        <b className="fl-pos" aria-live="polite">{at + 1} / {list.length}</b>
        <button type="button" className="fl-icon ds-press" aria-label="Next monster" onClick={() => go(1)}><CrewIcon name="next" /></button></span>
      <button type="button" className="fl-icon fl-pin ds-press" aria-pressed={!!m.keepLoadout} data-file-pin onClick={pin}
        aria-label={`Pin ${nameOf(m)}: auto-equip and auto-merge leave pinned monsters alone`}><CrewIcon name="lock" /></button>
    </div>
    <header className="fl-head" onPointerDown={e => { swipe.current = e.clientX; }}
      onPointerUp={e => { const s = swipe.current; swipe.current = null; if (s !== null && Math.abs(e.clientX - s) > 50) go(e.clientX < s ? 1 : -1); }}>
      <span className="fl-polaroid" data-r={rarity}><PersonnelClip /><span className="fl-photo"><MonsterSprite look={m.look} type={m.type} style={BUST} /></span><span className="fl-lv">Lv {m.level}</span></span>
      <div className="fl-id">
        <h3 className="fl-name">{nameOf(m)}<button type="button" className="fl-icon fl-renamebtn ds-press" data-file-rename aria-label={`Rename ${nameOf(m)}`} onClick={() => { setSheet(null); setTab('overview'); setRenameAsk(n => n + 1); }}><CrewIcon name="pen" /></button></h3>
        <p className="fl-meta">{monsterText(m.type).name} · {ROLE_NAMES[MONSTERS[m.type].role]} · <span className="cr-rdot" data-r={rarity} aria-hidden="true" />{RARITY_LABEL[rarity]}{personality ? ` · ${personality}` : ''}{path ? ` · ${careerPathName(m.type, path.id)}` : ''}</p>
        <p className="fl-xp"><span>Lv {m.level}<span className="fl-cap"> / {cap}</span></span><span className="cr-meter" aria-hidden="true"><i style={{ ['--v' as string]: xp }} /></span><span>{row?.atCap ? 'max' : `${Math.round(xp * 100)}%`}</span></p>
        {onTrial(company, uid) && <p className="fl-capwhy" data-trial-line>On a trial shift: keep them at the Monster Mixer’s Recruit before merging or gearing them.</p>}
        {row?.capNote && <p className={`fl-capwhy${row.capNote.startsWith('Frozen') ? ' is-frozen' : ''}`} data-cap-line>{row.capNote}</p>}
        <p className="fl-postrow"><span className={`fl-where${post ? '' : ' is-idle'}`}>{post ? `D${post.n} · ${post.place}` : 'Break room · no desk'}</span>
          <button type="button" className="ds-btn ds-btn--secondary ds-press fl-post" data-file-post aria-expanded={sheet === 'post'} aria-controls="fl-step" aria-label={`Post ${nameOf(m)} to a desk`} onClick={() => setSheet('post')}>
            <img src={v05File('ui', 'emblem-relocate')} alt="" />Post</button></p>
      </div>
    </header>
    {sheet === 'post' && <PostStep company={company} act={act} m={m} onClose={() => setSheet(null)} onNotice={onNotice} />}
    {sheet === 'merge' && merge && 'plan' in merge && <section className="fl-step" id="fl-step" data-file-step="merge" aria-label={`Merge ${nameOf(merge.plan.keep)}?`}>
      <StepHead title={`Merge ${nameOf(merge.plan.keep)}?`} onBack={() => setSheet(null)} />
      <p className="fl-text">{merge.plan.donors.map(nameOf).join(' and ')} leave the payroll for +15% on {nameOf(merge.plan.keep)}{merge.plan.vouchers ? '. You get a free-hire voucher back' : ''}.</p>
      <button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" data-merge-confirm-file onClick={() => {
        const { keep, donors, includePinned } = merge.plan;
        act(withReward(c => promoteAndPlace(c, keep.uid, donors.map(d => d.uid), { includePinned }), (b, a) => mergerMoment(b, a, keep.uid)), 'rankup');
        setSheet(null); if (keep.uid !== uid) onGo(keep.uid);
      }}>Merge · {abbreviate(merge.plan.preview.fee)} gold</button>
      <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={() => setSheet(null)}>Keep all three</button>
    </section>}
    {!sheet && <>
    <div className="ds-seg fl-tabs" role="tablist" aria-label="File sections">
      {TABS.map(t => <button key={t.id} type="button" role="tab" id={`fl-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="fl-panel" data-file-tab={t.id} onClick={() => setTab(t.id)}>{t.label}</button>)}
    </div>
    <div className="fl-panel" role="tabpanel" id="fl-panel" aria-labelledby={`fl-tab-${tab}`}>
      {tab === 'overview' && <Overview company={company} act={act} m={m} onNotice={onNotice} renameAsk={renameAsk} />}
      {tab === 'gear' && <Gear company={company} act={act} m={m} power={pw} onNotice={onNotice} />}
      {tab === 'career' && (isUnlocked(company, 'careers')
        ? <><p className="fl-small">A career is a free path of titles, each with a bonus. <HelpButton topic="careers" /></p><Preview company={company} id="careers"><CareerPanel company={company} monster={m} act={act} /></Preview></>
        : <p className="fl-locked">Careers {opensAtLabel('careers').toLowerCase()}. A career is a free path of titles, each with a bonus.</p>)}
      {tab === 'merge' && (!isUnlocked(company, 'merging')
        ? <p className="fl-locked">Mergers {opensAtLabel('merging').toLowerCase()}: three of one type and rarity become one of the next rarity.</p>
        : <>{merge && 'plan' in merge ? <MergeLedger company={company} plan={merge.plan} rows={rows} />
          : <div className="cr-empty"><img src={v05File('company', 'objective_merge')} alt="" /><p>{merge && 'reason' in merge ? merge.reason : ''}</p></div>}
          <details className="fl-all" data-merge-manual><summary><CrewIcon name="down" />Keep {nameOf(m)}, choose who leaves</summary>
            <PromotePanel company={company} monster={m} act={act} /></details>
          <p className="fl-small">How Mergers work <HelpButton topic="ranked_monsters" /></p></>)}
    </div>
    {tab === 'overview' && <div className="fl-dock"><button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" data-file-primary="post" onClick={() => setSheet('post')}>
      <span className="cr-btn-stack"><span>Post to a desk</span><small>Now: {post ? `D${post.n} · ${post.place}` : 'the break room'}</small></span></button></div>}
    {tab === 'gear' && <ForgeDock company={company} act={act} m={m} onNotice={onNotice} />}
    {tab === 'merge' && merge && 'plan' in merge && <div className="fl-dock"><button type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" data-file-primary="merge"
      aria-disabled={company.gold < merge.plan.preview.fee || undefined} onClick={() => (company.gold < merge.plan.preview.fee ? onNotice(`The Merger paperwork costs ${abbreviate(merge.plan.preview.fee)} gold.`) : setSheet('merge'))}>
      <span className="cr-btn-stack"><span>Merge · {abbreviate(merge.plan.preview.fee)} gold</span><small>{company.gold < merge.plan.preview.fee ? `Need ${abbreviate(merge.plan.preview.fee - company.gold)} more gold` : `${merge.plan.donors.length} leave${merge.plan.vouchers ? ` · +${merge.plan.vouchers} voucher` : ''}`}</small></span></button></div>}

    </>}
  </div>;
}

// ---------------------------------------------------------------- Overview: four key stats large, the rest one tap away
function Overview({ company, act, m, onNotice, renameAsk = 0 }: { company: CompanyState; act: Act; m: MonsterInstance; onNotice: (s: string) => void; renameAsk?: number }) {
  const s = monsterStats(company, m), spec = MONSTERS[m.type];
  const [renaming, setRenaming] = useState<string | null>(() => (renameAsk ? nameOf(m) : null));
  useEffect(() => { if (renameAsk) setRenaming(nameOf(m)); }, [renameAsk]); // eslint-disable-line react-hooks/exhaustive-deps
  const fee = renameFee(company);
  const magic = spec.attack === 'magic';
  const stat = (id: string, label: string, v: string) => <span className="fl-stat" key={label}>{statArt(id) ? <img src={statArt(id)} alt="" /> : <span />}<span><small>{label}</small><b>{v}</b></span></span>;
  const rest = (['atk', 'mag', 'res', 'crit', 'critdmg', 'dodge', 'goldfind'] as const).filter(k => k !== (magic ? 'mag' : 'atk'));
  return <>
    <div className="fl-key">{stat('hp', 'HP', num(s.hp))}{stat(magic ? 'magic' : 'attack', magic ? 'Magic' : 'Attack', num(magic ? s.mag : s.atk))}{stat('defence', 'Defence', num(s.def))}{stat('speed', 'Speed', num(s.spd))}</div>
    <details className="fl-all"><summary><CrewIcon name="down" />All ten stats</summary>
      <dl className="fl-stats">{rest.map(k => <div key={k}><dt>{STAT_NAMES[k]}</dt><dd>{fmtTotal(k, s[k])}</dd></div>)}</dl>
      <p className="fl-small">Includes gear, training and rank bonuses.</p></details>
    <p className="fl-note">{roleNote[spec.role]}{spec.taunt ? ' Draws enemy attacks.' : ''}</p>
    <dl className="fl-ledger fl-record" aria-label="Service record">
      <div><dt>Grade</dt><dd>{gradeTitle(careerGrade(m.level).index)}</dd></div>
      <div><dt>Level</dt><dd>{m.level} of {monsterLevelCap(company, m)}{m.level < monsterLevelCap(company, m) ? ` · ${num(m.xp)} / ${num(xpToNext(m.level))} XP` : capNoteOf(company, m, monsterRarity(m), true) ? ` · ${capNoteOf(company, m, monsterRarity(m), true)}` : ''}</dd></div>
      {(m.renewals ?? 0) > 0 && <div><dt>Career renewals</dt><dd>{m.renewals} · +{(m.renewals ?? 0) * 10}% stats</dd></div>}
      <div><dt>Career</dt><dd>{careerOf(m) ? careerPathName(m.type, careerOf(m)!.id) : 'none yet'}</dd></div>
      <div><dt>Gear worn</dt><dd>{SLOTS.filter(k => m.gear[k]).length} of {SLOTS.length}</dd></div>
      <div><dt>Loadout</dt><dd>{m.keepLoadout ? 'pinned' : 'auto-equip may change it'}</dd></div>
    </dl>
    <p className="fl-text">{monsterText(m.type).description}</p>
    {spec.special === 'hoard' && <p className="fl-small" data-hoard><b>{monsterText(m.type).specialName}:</b> {specialFlavorFor(company, m.type)}</p>}
    {s.goldfind > 0 && <p className="fl-small" data-goldfind-cap>Gold find: a raid counts your company bonus plus the two best gold-finders posted in that dungeon, capped at about +{GOLD_FIND.cap}%.</p>}
    {renaming === null
      ? <button type="button" className="ds-btn ds-btn--ghost ds-press fl-rename" onClick={() => setRenaming(nameOf(m))}>Rename {nameOf(m)}</button>
      : <form className="fl-renameform" onSubmit={e => { e.preventDefault(); act(c => renameMonster(c, m.uid, renaming), 'tap'); onNotice(`Name-change form filed: ${fee} gold.`); setRenaming(null); }}>
          <input aria-label="New name" value={renaming} maxLength={NAME_MAX} autoFocus onChange={e => setRenaming(e.target.value)} />
          <button type="submit" className="ds-btn ds-btn--secondary ds-press" disabled={!renaming.trim() || renaming.trim() === nameOf(m) || company.gold < fee}>File · <UiIcon name="gold" />{abbreviate(fee)}</button>
          <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={() => setRenaming(null)}>Cancel</button>
        </form>}
  </>;
}

// ---------------------------------------------------------------- Gear: the paper doll and the stockroom
function Gear({ company, act, m, power, onNotice }: { company: CompanyState; act: Act; m: MonsterInstance; power: number; onNotice: (s: string) => void }) {
  const [slot, setSlot] = useState<Slot | null>(null);
  const s = monsterStats(company, m);
  const opts = useMemo(() => gearOptionsFor(company, m.uid, slot ?? undefined), [company, m.uid, slot]);
  const list = slot ? opts.slice(0, 25) : opts.filter(o => !o.holder && o.delta > 0).slice(0, 5);
  const byUid = useMemo(() => new Map(company.inventory.map(i => [i.uid, i])), [company.inventory]);
  const worn = (k: Slot) => { const u = m.gear[k]; return u ? byUid.get(u) : undefined; };
  const canLevel = (it: ItemInstance) => { const k = levelItemCost(it); return it.level < GEAR_MAX_LEVEL && (company.bones ?? 0) >= k.bones && company.gold >= k.gold; };
  const holderName = (u: string) => { const h = company.monsters.find(x => x.uid === u); return h ? nameOf(h) : 'someone'; };
  const put = (o: GearOption) => {
    act(c => equip(c, m.uid, o.item.uid), 'tap');
    onNotice(o.holder ? `${gearDef(o.item.defId).name} moved from ${holderName(o.holder)} to ${nameOf(m)}.` : `${nameOf(m)} now wears ${gearDef(o.item.defId).name} (power ${signed(o.delta)}).`);
  };
  const cur = slot ? worn(slot) : undefined;
  return <>
    <div className="fl-doll">
      <div className="fl-col">{SLOTS.map(k => { const it = worn(k); return <button key={k} type="button" className="fl-slot ds-press" data-slot={k} data-r={it?.rarity} aria-pressed={slot === k} onClick={() => setSlot(slot === k ? null : k)}>
        <span className="ds-sr">{SLOT_NAME[k]}: {it ? `${gearDef(it.defId).name}, ${it.rarity}, ` : 'empty. '}</span>
        {it ? <><GearIcon defId={it.defId} rarity={it.rarity} /><span className="fl-slot-lv">Lv {it.level}</span>{canLevel(it) && <><span className="fl-up" aria-hidden="true">+1</span><span className="ds-sr">, the Forge can level it now</span></>}</> : <span className="fl-slot-empty">{SLOT_NAME[k]}</span>}
        <span className="ds-sr">{slot === k ? '. Showing the stockroom for this slot' : '. Choose'}</span></button>; })}</div>
      <div className="fl-fig"><span className="fl-figure"><MonsterSprite look={m.look} type={m.type} /></span>
        <span className="fl-plaque"><img src={statArt('might')} alt="" /><span><small>Power</small><b>{num(power)}</b></span></span>
        <span className="fl-totals"><span><img src={statArt('hp')} alt="" /><span className="ds-sr">HP </span>{num(s.hp)}</span>
          <span><img src={statArt(MONSTERS[m.type].attack === 'magic' ? 'magic' : 'attack')} alt="" /><span className="ds-sr">{MONSTERS[m.type].attack === 'magic' ? 'Magic ' : 'Attack '}</span>{num(Math.max(s.atk, s.mag))}</span>
          <span><img src={statArt('defence')} alt="" /><span className="ds-sr">Defence </span>{num(s.def)}</span></span></div>
    </div>
    {cur && <p className="fl-cur"><b>{gearDef(cur.defId).name}</b> · Lv {cur.level} · {itemLine(cur)}
      <button type="button" className="ds-btn ds-btn--ghost ds-press" data-unequip onClick={() => { act(c => unequip(c, m.uid, slot!), 'tap'); onNotice(`${gearDef(cur.defId).name} back to the stockroom.`); }}>Take off</button></p>}
    <div className="fl-invhead"><span className="ds-cap-label">{slot ? `Stockroom · ${SLOT_NAME[slot]}` : 'Stockroom · best upgrades'}</span>
      <span className="fl-small">{slot ? `${opts.filter(o => !o.holder).length} spare${opts.some(o => o.holder) ? `, ${opts.filter(o => o.holder).length} worn by others` : ''}` : 'Tap a slot for all'}</span></div>
    {list.length
      ? <div className="fl-inv" role="list" aria-label="Stockroom">{list.map(o => <span role="listitem" key={o.item.uid}><button type="button" className={`fl-item ds-press${o.delta > 0 ? ' is-up' : o.delta < 0 ? ' is-down' : ''}${o.holder ? ' is-worn' : ''}`} data-item={o.item.uid} data-r={o.item.rarity} onClick={() => put(o)}>
          <span className="ds-sr">{gearDef(o.item.defId).name}, {o.item.rarity}, {SLOT_NAME[o.slot]}, Lv </span><GearIcon defId={o.item.defId} rarity={o.item.rarity} /><span className="fl-item-lv">{o.item.level}</span>
          <span className="ds-sr">, power </span><span className="fl-d">{signed(o.delta)}</span><span className="ds-sr">{o.holder ? `, worn by ${holderName(o.holder)}` : ''}. Equip</span>
          {o.holder && <span className="fl-wornby" aria-hidden="true" />}</button></span>)}</div>
      : <p className="fl-small">{slot ? `No spare ${SLOT_NAME[slot].toLowerCase()} in the stockroom.` : 'No spare item beats what is worn. Tap a slot to see them all.'}</p>}
  </>;
}

/** The Gear tab's primary: the bulk kit on this monster's gear (Max optimises first, then bones into levels). */
function ForgeDock({ company, act, m, onNotice }: { company: CompanyState; act: Act; m: MonsterInstance; onNotice: (s: string) => void }) {
  const before = monsterPower(company, m);
  const quote = (size: BulkSize): BulkQuote => {
    const p = planForge(company, size, { optimise: size === 'max', owner: m.uid });
    const cost = <>{abbreviate(p.bones)} bones · {abbreviate(p.gold)} gold</>;
    const swaps = p.swaps ? `${p.swaps} swap${p.swaps === 1 ? '' : 's'}, ` : '';
    if (!p.upgradable && !p.swaps) return { line: Object.keys(m.gear).length ? 'Every worn item is at level 100.' : 'Nothing worn yet: tap a slot to choose gear.', commit: 'Optimise and upgrade', reason: 'Nothing to improve' };
    if (!p.levels && !p.swaps) return { line: 'Not enough bones for one level. Salvage spare gear or raid.', commit: size === 'max' ? 'Optimise and upgrade' : 'Upgrade', reason: 'Out of bones' };
    const next = applyForge(company, size, { optimise: size === 'max', owner: m.uid });
    const after = monsterPower(next, mOf(next, m.uid) ?? m);
    return { line: <><b>{swaps}+{p.levels} level{p.levels === 1 ? '' : 's'}</b> · {cost} · power +{num(Math.max(0, after - before))}</>,
      commit: size === 'max' ? 'Optimise and upgrade' : `Upgrade +${p.levels}`, sub: <>{swaps}+{p.levels} levels · {abbreviate(p.bones)} bones · power +{num(Math.max(0, after - before))}</> };
  };
  return <div className="fl-dock fl-forge"><BulkControl room="file-forge" sizes={['1', '10', 'max']} initial="max" label="How much to upgrade" quote={quote}
    onCommit={size => {
      const p = planForge(company, size, { optimise: size === 'max', owner: m.uid });
      act(c => applyForge(c, size, { optimise: size === 'max', owner: m.uid }), 'level');
      onNotice(`${nameOf(m)}: ${p.swaps ? `${p.swaps} better item${p.swaps === 1 ? '' : 's'} put on, ` : ''}+${p.levels} level${p.levels === 1 ? '' : 's'} for ${abbreviate(p.bones)} bones.`);
    }} /></div>;
}
const mOf = (c: CompanyState, uid: string) => c.monsters.find(x => x.uid === uid);

// ---------------------------------------------------------------- Post: a sheet of desks
function StepHead({ title, onBack }: { title: string; onBack: () => void }) {
  // K1 Phase 3.1 (one back pattern): the step is on the back stack, so Back (the GO bar's, the phone's, Escape) closes it
  // first; under the GO bar its own button hides and focus starts on the step's heading instead.
  useBack(true, onBack);
  const go = featureOn('goBar');
  const back = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { (go ? head.current : back.current)?.focus(); }, [go]);
  return <div className="fl-stephead">{!go && <button ref={back} type="button" className="fl-icon ds-press" data-file-back aria-label="Back to the file" onClick={onBack}><CrewIcon name="back" /></button>}<h4 ref={head} tabIndex={-1}>{title}</h4></div>;
}

/** v1.0 S3: posting happens inside the monster sheet (no sheet on a sheet) */
function PostStep({ company, act, m, onClose, onNotice }: { company: CompanyState; act: Act; m: MonsterInstance; onClose: () => void; onNotice: (s: string) => void }) {
  const post = postingOf(company, m.uid);
  const fighting = (n: number) => company.raid?.dungeon === n && company.raid.stage === 'battle';
  const stuck = post && fighting(post.n);
  const owned = new Set(company.monsters.map(x => x.uid));
  const run = (fn: (c: CompanyState) => CompanyState, line: string) => { act(fn, 'tap'); onNotice(line); onClose(); };
  const rows: ReactNode[] = [...company.dungeons].reverse().map(d => {
    const real = stationedIn(d).filter(u => owned.has(u)), total = deskCount(d, company), mine = post?.n === d.n;
    const full = !mine && real.length >= total;
    const weakest = full ? [...real].sort((a, b) => monsterPower(company, mOf(company, a)!) - monsterPower(company, mOf(company, b)!))[0] : undefined;
    const name = dungeonName(d.n, themeText(d.theme).name);
    const why = fighting(d.n) || stuck ? 'Fight on' : null;
    const chip = mine ? 'Here' : why ?? (full ? 'Swap' : 'Post');
    return <button key={d.n} type="button" className="cr-dest ds-press" data-post-to={d.n} aria-disabled={mine || why ? true : undefined}
      onClick={() => {
        if (mine) { onClose(); return; }
        if (why) { onNotice('Nobody joins or leaves a dungeon mid-fight.'); return; }
        if (full && weakest) run(c => staffAll(unstation(unstation(c, weakest), m.uid), { uids: [m.uid], only: d.n }).company, `${nameOf(m)} posted to ${name}; ${nameOf(mOf(company, weakest)!)} went to the break room.`);
        else run(c => staffAll(unstation(c, m.uid), { uids: [m.uid], only: d.n }).company, `${nameOf(m)} posted to ${name}.`);
      }}>
      <span><b>D{d.n} {name}</b><small>{real.length} of {total} desks{full && weakest ? ` · swaps with ${nameOf(mOf(company, weakest)!)}, the weakest` : ''}</small></span>
      <span className={`cr-fit${mine ? ' is-here' : ''}`}>{chip}</span>
    </button>;
  });
  return <section className="fl-step" id="fl-step" data-file-step="post" aria-label={`Post ${nameOf(m)}`}>
    <StepHead title={`Post ${nameOf(m)}`} onBack={onClose} />
    <p className="cr-caption">{nameOf(m)} takes the most important open desk there: the Dungeon Heart first, then the boss rooms, then the minion rooms.</p>
    {rows}
    <button type="button" className="cr-dest ds-press" data-post-to="0" aria-disabled={!post || stuck ? true : undefined}
      onClick={() => (!post ? onClose() : stuck ? onNotice('Nobody joins or leaves a dungeon mid-fight.') : run(c => unstation(c, m.uid), `${nameOf(m)} is in the break room.`))}>
      <span><b>Break room</b><small>Off duty, keeps gear. Doesn’t fight or earn.</small></span><span className={`cr-fit${post ? '' : ' is-here'}`}>{post ? 'Send' : 'Here'}</span></button>
  </section>;
}

// ---------------------------------------------------------------- Merge: the honest preview (Package B §7)
export function MergeLedger({ plan, rows }: { company?: CompanyState; plan: MergePlan; rows: readonly Row[] }) {
  const tile = (u: string) => { const r = rows.find(x => x.uid === u); return r ? <MonsterTile row={r} as="div" /> : null; };
  return <div className="fl-merge" data-merge-plan={plan.keep.uid}>
    <div className="fl-trio">{tile(plan.keep.uid)}{plan.donors.map(d => <span key={d.uid} className="fl-donor"><span className="fl-plus" aria-hidden="true">+</span>{tile(d.uid)}</span>)}</div>
    <dl className="fl-ledger">
      <div className="is-gain"><dt>{nameOf(plan.keep)} stays, becomes {RARITY_LABEL[plan.preview.to]}</dt><dd>Lv {plan.preview.level} · power {num(plan.keepBefore)} → {num(plan.keepAfter)}</dd></div>
      <div className="is-loss"><dt>Leave the payroll</dt><dd>{plan.donors.map(nameOf).join(', ')} · {num(plan.donorPower)} power</dd></div>
      <div className={plan.emptied ? 'is-loss' : ''}><dt>Desks left empty</dt><dd>{plan.emptied ? plan.emptied : 'none'}</dd></div>
      <div><dt>Their gear</dt><dd>{plan.gearBack ? `${plan.gearBack} item${plan.gearBack === 1 ? '' : 's'} to the stockroom` : 'none worn'}</dd></div>
      {plan.vouchers > 0 && <div className="is-gain"><dt>Free-hire voucher</dt><dd>+{plan.vouchers} · refills one desk</dd></div>}
      <div><dt>Crew power, these three</dt><dd>{num(plan.threeBefore)} → {num(plan.keepAfter)}</dd></div>
      <div><dt>Paperwork</dt><dd><UiIcon name="gold" />{abbreviate(plan.preview.fee)}</dd></div>
    </dl>
    <p className="fl-small">The strongest stays (as auto-merge keeps) and takes the highest level of the three. A Merger pays when you have more monsters than desks.</p>
  </div>;
}

/** Doc 48 A8: the silver paper clip that pins a personnel file's polaroid (decorative). */
function PersonnelClip() {
  const url = v1ArtUrl('clip_silver');
  return url ? <img src={url} alt="" aria-hidden="true" draggable={false} width={30} height={30} data-personnel-clip
    style={{ position: 'absolute', zIndex: 1, top: -12, left: -6, width: 30, height: 30, pointerEvents: 'none' }} /> : null;
}
