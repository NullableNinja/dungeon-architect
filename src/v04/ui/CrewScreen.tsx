import { GOLD_FIND } from '../engine/raid'; // v0.10 R-010
import { startTransition, useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { equip, hirePrice, renameFee, renameMonster, NAME_MAX, unequip, xpToNext } from '../engine/actions';
import { dungeonOf, postOf, unstation } from '../engine/dungeon';
import { dungeonName } from '../engine/data05';
import { themeText } from '../engine/content05';
import { gearDef, monsterText } from '../engine/content';
import { MONSTERS, MONSTER_LEVEL_CAP, RARITY_MULT } from '../engine/data';
import { abbreviate } from '../engine/format';
import { monsterStats } from '../engine/stats';
import { itemStats } from '../engine/forge';
import { SLOTS, type ItemInstance, type MonsterInstance, type SubId } from '../engine/types';
import { GearIcon, UiIcon } from './art';
import { MonsterSprite } from './art05';
import { CONTENT } from '../engine/content';
import { ROLE_NAMES, STAT_NAMES, STAT_SHORT, specialFlavorFor } from './describe';
import { monsterPower } from './ManageDrawer';
import { Drawer } from './paper';
import { HelpButton } from './help/Help';
import type { Act } from './act';
import { ShowMore, usePaged } from './ShowMore'; // v0.9.2 R-005
import { autoEquip, gearBadge } from '../engine/equip';
import { CareerPanel, GradeBadge } from './CareerPanel';
import { isUnlocked } from '../engine/unlocks'; // v0.8 rollout
import { LockedChip, Preview } from './Unlocks';
import { PromotePanel, RarityBadge, rarityFrameClass } from './RosterUi';
import { monsterRarity } from '../engine/recruit';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { AutoMergeButton, StaffingPlan } from './StaffingPlan';

const PERCENT = new Set(['crit', 'critdmg', 'dodge', 'goldfind']);
const fmtStat = (key: string, v: number) => (PERCENT.has(key) ? `${Math.round(v * 10) / 10}%` : abbreviate(Math.round(v)));
// v0.8 WP-14: a monster's crit damage is a bonus on top of the base 150%, so its file shows the real total ("CRIT DMG 151%", not "C.DMG 1%").
const fmtTotal = (key: string, v: number) => (key === 'critdmg' ? `${Math.round((150 + v) * 10) / 10}%` : fmtStat(key, v));
/** Gear stat line including the affix (review M8). */
export const itemLine = (item: ItemInstance) => (Object.entries(itemStats(item)) as [SubId, number][]).map(([k, v]) => `${STAT_SHORT[k]} +${fmtStat(k, v)}`).join(' · ');

const monsterName = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
function where(company: CompanyState, uid: string): string {
  const at = postOf(company, uid);
  if (!at) return 'Break room';
  const d = dungeonOf(company, at.n);
  const place = at.post.kind === 'boss' ? { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' }[at.post.gate] : roomName(d, at.post.tile); // v0.8 WP-10
  return `${dungeonName(d.n, themeText(d.theme).name)} · ${place}`;
}
const personalityName = (id?: string) => CONTENT.adventurers.personalities.find(p => p.id === id)?.name ?? '';

type Filter = 'all' | 'duty' | 'break' | `d${number}`;
type Sort = 'power' | 'level' | 'name';

function MonsterRow({ company, monster, power, onOpen }: { company: CompanyState; monster: MonsterInstance; power: number; onOpen: () => void }) {
  const spec = MONSTERS[monster.type];
  const atCap = monster.level >= MONSTER_LEVEL_CAP(company.rank, monster.renewals);
  const posted = postOf(company, monster.uid);
  return <button type="button" className={`v4-monster-card v61-row ${posted ? '' : 'idle'} ${rarityFrameClass(monster)}`} onClick={onOpen}>
    <span className="v5-portrait"><MonsterSprite look={monster.look} type={monster.type} /></span>
    <span className="v4-monster-copy">
      <strong>{monsterName(monster)} <small className="v5-type-tag">{monsterText(monster.type).name}</small> <RarityBadge rarity={monsterRarity(monster)} /> <GradeBadge level={monster.level} compact /></strong>
      <small>{ROLE_NAMES[spec.role]} · Lv {monster.level}{atCap ? ' (max)' : ''} · <span className={posted ? 'v61-duty' : 'v61-break'}>{where(company, monster.uid)}</span></small>
      <span className="v4-meter thin"><i style={{ width: `${atCap ? 100 : (monster.xp / xpToNext(monster.level)) * 100}%` }} /></span>
    </span>
    <span className="v61-pwr"><small>PWR</small><b>{abbreviate(power)}</b></span>
  </button>;
}

/** The personnel file: identity, rename, full stats, posting, gear. */
function PersonnelFile({ company, act, monster, onNotice }: { company: CompanyState; act: Act; monster: MonsterInstance; onNotice: (m: string) => void }) {
  const [picking, setPicking] = useState<(typeof SLOTS)[number] | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const posted = postOf(company, monster.uid);
  const stats = monsterStats(company, monster), spec = MONSTERS[monster.type];
  const fee = renameFee(company);
  const score = (uid: string) => { const i = company.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  const statKeys = ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'crit', 'critdmg', 'dodge', 'goldfind'] as const;
  return <div className="v61-file">
    <div className="v61-file-head">
      <span className="v5-portrait big"><MonsterSprite look={monster.look} type={monster.type} /></span>
      <div>
        <span className="v6-label">{monsterText(monster.type).name} · {ROLE_NAMES[spec.role]}{monster.personality ? ` · ${personalityName(monster.personality)}` : ''}</span>
        {renaming === null
          ? <h3 className="v61-name">{monsterName(monster)} <button type="button" className="v61-link" onClick={() => setRenaming(monsterName(monster))}>Rename</button></h3>
          : <form className="v61-rename" onSubmit={e => { e.preventDefault(); try { act(c => renameMonster(c, monster.uid, renaming), 'tap'); onNotice(`Name-change form filed: ${fee} gold.`); setRenaming(null); } catch (err) { onNotice((err as Error).message); } }}>
              <input aria-label="New name" value={renaming} maxLength={NAME_MAX} autoFocus onChange={e => setRenaming(e.target.value)} />
              <button type="submit" className="v4-primary" disabled={!renaming.trim() || renaming.trim() === monsterName(monster) || company.gold < fee}>File · <UiIcon name="gold" />{abbreviate(fee)}</button>
              <button type="button" className="v4-secondary" onClick={() => setRenaming(null)}>Cancel</button>
            </form>}
        <p className="v4-muted">Lv {monster.level} / {MONSTER_LEVEL_CAP(company.rank, monster.renewals)} · {abbreviate(monster.xp)} / {abbreviate(xpToNext(monster.level))} XP</p>
      </div>
    </div>
    <p className="v4-muted">{monsterText(monster.type).description}</p>
    {spec.special === 'hoard' && <p className="v4-muted small" data-hoard><b>{monsterText(monster.type).specialName}:</b> {specialFlavorFor(company, monster.type)}</p>}{/* v0.9: Hoard's cap scales */}

    <h4 className="v6-label">Performance review</h4>
    <dl className="v61-stats">{statKeys.map(k => <div key={k}><dt title={STAT_NAMES[k]}>{STAT_SHORT[k]}</dt><dd>{fmtTotal(k, stats[k])}</dd></div>)}</dl>
    <p className="v4-muted small">Attacks with {spec.attack === 'magic' ? 'magic (MAG vs RES)' : 'weapons (ATK vs DEF)'}{spec.taunt ? ' · draws enemy attacks' : ''}. Includes gear, training and rank bonuses.</p>
    {stats.goldfind > 0 && <p className="v4-muted small" data-goldfind-cap>Gold find: a raid counts your company bonus plus the two best gold-finders posted in that dungeon, capped at about +{GOLD_FIND.cap}%.</p>}{/* v0.10 R-010 */}

    {/* v0.8 rollout (docs/35): Careers and Mergers appear when they open; one quiet chip names the next. */}
    {(isUnlocked(company, 'careers') || isUnlocked(company, 'merging')) && <p className="v4-muted small">{isUnlocked(company, 'careers') && isUnlocked(company, 'merging') ? 'Careers, titles and Mergers' : isUnlocked(company, 'careers') ? 'Careers and titles' : 'Mergers'}{isUnlocked(company, 'careers') && <> <HelpButton topic="careers" /></>}{isUnlocked(company, 'merging') && <> <HelpButton topic="ranked_monsters" /></>}</p>}
    {isUnlocked(company, 'careers') && <Preview company={company} id="careers"><CareerPanel company={company} monster={monster} act={act} /></Preview>}
    {isUnlocked(company, 'merging') && <Preview company={company} id="merging"><PromotePanel company={company} monster={monster} act={act} /></Preview>}{/* v0.9.2 R-051 */}
    <LockedChip company={company} ids={['merging', 'careers']} />
    <h4 className="v6-label">Posting</h4>
    <p className={posted ? 'v61-duty' : 'v61-break'}>{where(company, monster.uid)}</p>
    {!posted && <p className="v4-muted small">In the break room: hired but not posted anywhere, so not fighting and not earning. Tap a room on Home to post them.</p>}
    <div className="v4-detail-actions">
      <button type="button" className="v4-secondary" disabled={!posted || (company.raid?.dungeon === posted.n && company.raid.stage === 'battle')} onClick={() => act(c => unstation(c, monster.uid), 'tap')}>Send to break room</button>
      <label className="v4-toggle"><input type="checkbox" checked={!!monster.keepLoadout} onChange={e => { const on = e.target.checked; act(c => ({ ...c, monsters: c.monsters.map(m => (m.uid === monster.uid ? { ...m, keepLoadout: on } : m)) })); }} /> Keep my loadout (auto-equip skips them)</label>
    </div>

    <h4 className="v6-label">Equipment</h4>
    <div className="v4-gear-slots">{SLOTS.map(slot => {
      const uid = monster.gear[slot]; const item = uid && company.inventory.find(i => i.uid === uid);
      return <button type="button" key={slot} className={`v4-gear-slot ${picking === slot ? 'selected' : ''}`} onClick={() => setPicking(picking === slot ? null : slot)}>
        {item ? <GearIcon defId={item.defId} rarity={item.rarity} /> : <i className="v4-empty-slot" />}
        <span><small>{slot}</small><b>{item ? gearDef(item.defId).name : 'Empty'}</b>{item && <small>Lv {item.level} · {itemLine(item)}</small>}</span>
      </button>;
    })}</div>
    {picking && <div className="v4-gear-picker" role="group" aria-label="Choose an item">
      {monster.gear[picking] && <button type="button" className="v4-secondary" onClick={() => { act(c => unequip(c, monster.uid, picking), 'tap'); setPicking(null); }}>Unequip</button>}
      {(() => {
        const holderOf = (uid: string) => company.monsters.find(m => Object.values(m.gear).includes(uid));
        const options = company.inventory.filter(i => gearDef(i.defId).slot === picking && i.uid !== monster.gear[picking]).sort((a, b) => score(b.uid) - score(a.uid));
        const free = options.filter(i => !holderOf(i.uid)).slice(0, 30);
        const worn = options.filter(i => holderOf(i.uid)).slice(0, 30);
        const row = (i: ItemInstance) => {
          const holder = holderOf(i.uid);
          return <button type="button" key={i.uid} className={`v4-pick-item rarity-${i.rarity} ${holder ? 'v5-worn' : ''}`}
            onClick={() => { act(c => equip(c, monster.uid, i.uid), 'tap'); if (holder) onNotice(`${gearDef(i.defId).name} moved from ${monsterName(holder)} to ${monsterName(monster)}.`); setPicking(null); }}>
            <GearIcon defId={i.defId} rarity={i.rarity} />
            <span><b>{gearDef(i.defId).name}</b><small>{i.rarity} · Lv {i.level} · {itemLine(i)}</small></span>
            {holder && <span className="v5-worn-by"><span className="v5-portrait tiny"><MonsterSprite look={holder.look} type={holder.type} /></span><small>Take from {monsterName(holder)}</small></span>}
          </button>;
        };
        return <>
          <h4 className="v5-pick-head">Available <small>{free.length}</small></h4>
          {free.length ? free.map(row) : <p className="v4-muted">No spare {picking}s: everything is being worn.</p>}
          {worn.length > 0 && <><h4 className="v5-pick-head">Worn by other monsters <small>equipping takes it off them</small></h4>{worn.map(row)}</>}
        </>;
      })()}
    </div>}
  </div>;
}

export function CrewScreen({ company, act, onNotice = () => {}, onOpenHire, onOpenGear }: {
  company: CompanyState;
  act: Act;
  onNotice?: (message: string) => void;
  onOpenHire?: () => void;
  onOpenGear?: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('power');
  const monster = company.monsters.find(m => m.uid === open);
  const postN = (m: MonsterInstance) => postOf(company, m.uid)?.n ?? 0;
  const onDuty = company.monsters.filter(m => postN(m) > 0).length;
  const counts = new Map<number, number>();
  for (const m of company.monsters) { const n = postN(m); if (n) counts.set(n, (counts.get(n) ?? 0) + 1); }
  const shown = company.monsters.filter(m => filter === 'all' || (filter === 'duty' ? postN(m) > 0 : filter === 'break' ? postN(m) === 0 : postN(m) === Number(filter.slice(1))));
  const power = useMemo(() => new Map(company.monsters.map(m => [m.uid, monsterPower(company, m)])), [company]); // v0.9.2 R-005: once per company
  shown.sort((a, b) => (sort === 'power' ? power.get(b.uid)! - power.get(a.uid)! : sort === 'level' ? b.level - a.level : monsterName(a).localeCompare(monsterName(b))));
  const [limit, more] = usePaged(`${filter}:${sort}`); // v0.9.2 R-005: first 60 rows, then Show more
  // v1.0 W8 (docs/47 §7): the first open draws the rows a phone shows (8), then the rest one frame later in a
  // transition, so the tap that opens Crew paints sooner. In jsdom and server rendering (no ResizeObserver) all at once.
  const [warm, setWarm] = useState(() => !(typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (warm) return;
    const id = requestAnimationFrame(() => startTransition(() => setWarm(true)));
    return () => cancelAnimationFrame(id);
  }, [warm]);
  const chips: { id: Filter; label: string }[] = [
    { id: 'all', label: `All ${company.monsters.length}` }, { id: 'duty', label: `On duty ${onDuty}` }, { id: 'break', label: `Break room ${company.monsters.length - onDuty}` },
    ...[...counts.keys()].sort((a, b) => a - b).map(n => ({ id: `d${n}` as Filter, label: `D${n} · ${counts.get(n)}` })),
  ];
  const vouchers = company.exitVouchers ?? 0;
  const freeHire = company.tavern.candidates.length > 0 && hirePrice(company) === 0;
  const hireNote = freeHire ? 'Free hire' : vouchers ? `${vouchers} voucher${vouchers === 1 ? '' : 's'}` : 'Recruit monsters';
  return <div className="v4-screen v4-crew">
    {(onOpenHire || onOpenGear) && <div className="draft-crew-links" role="group" aria-label="Crew departments">
      {onOpenHire && <button type="button" className="draft-crew-link" data-crew-link="hire" onClick={onOpenHire}>
        <UiIcon name="tavern" /><span><b>Hire</b><small data-free={freeHire || vouchers > 0 ? true : undefined}>{hireNote}</small></span>
      </button>}
      {onOpenGear && <button type="button" className="draft-crew-link" data-crew-link="gear" onClick={onOpenGear}>
        <UiIcon name="blacksmith" /><span><b>Gear</b><small>{gearBadge(company) ? 'Something to equip' : 'Inventory and Forge'}</small></span>
      </button>}
    </div>}
    <div className="v6-crew-tools">
      <button type="button" className="v4-primary" disabled={!!company.raid} onClick={() => { let n = 0; try { n = autoEquip(company).changes.length; } catch { /* paused */ } act(c => autoEquip(c).company, 'level'); onNotice(n ? `Auto-equip: ${n} upgrade${n === 1 ? '' : 's'} issued.` : 'Everyone already has their best gear.'); }}>{company.raid ? 'Auto-equip paused during a raid' : 'Auto-equip best gear'}</button>
      <div className="v72-crew-row"><AutoMergeButton company={company} act={act} onNotice={onNotice} /><StaffingPlan company={company} act={act} variant="button" /></div>
      <label className="v4-toggle"><input type="checkbox" checked={company.prefs.autoEquip} onChange={e => { const on = e.target.checked; act(c => ({ ...c, prefs: { ...c.prefs, autoEquip: on } })); }} /> Auto-equip after each raid</label>
    </div>
    <h2 className="v4-section-title">Personnel <HelpButton topic="crew" /></h2>
    <div className="v61-filters" role="radiogroup" aria-label="Show">{chips.map(ch =>
      <button type="button" key={ch.id} role="radio" aria-checked={filter === ch.id} className={`g6-chip ${filter === ch.id ? 'on' : ''}`} onClick={() => setFilter(ch.id)}>{ch.label}</button>)}</div>
    <div className="v61-sort"><span className="v6-label">Sort</span>{(['power', 'level', 'name'] as Sort[]).map(s =>
      <button type="button" key={s} aria-pressed={sort === s} className={`g6-chip ${sort === s ? 'on' : ''}`} onClick={() => setSort(s)}>{s === 'power' ? 'Power' : s === 'level' ? 'Level' : 'Name'}</button>)}</div>
    {filter === 'break' && <p className="v61-note">The <b>break room</b> is where hired monsters wait when they aren't posted to a dungeon. They don't fight, earn or gain supervisor XP there. Tap a room on Home to post them.</p>}
    <div className="v4-monster-list">{shown.slice(0, warm ? limit : Math.min(limit, 8)).map(m => <MonsterRow key={m.uid} company={company} monster={m} power={power.get(m.uid) ?? 0} onOpen={() => setOpen(m.uid)} />)}</div>
    <ShowMore shown={Math.min(limit, shown.length)} total={shown.length} onMore={more} noun="monsters" />
    {!shown.length && <p className="v4-muted">Nobody here.</p>}
    <Drawer open={!!monster} onClose={() => setOpen(null)} title="Personnel file" wide>
      {monster && <PersonnelFile key={monster.uid} company={company} act={act} monster={monster} onNotice={onNotice} />}
    </Drawer>
  </div>;
}
