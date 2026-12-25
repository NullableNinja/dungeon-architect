import { startTransition, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { itemValue, levelItem, levelItemCost, mergeCandidates, mergeItems, sellItem, toggleLock } from '../engine/actions';
import { gearDef, monsterText, rankTitle } from '../engine/content';
import { GEAR_MAX_LEVEL, RARITIES, UNLOCKS } from '../engine/data';
import { autoEquip } from '../engine/equip';
import { autoMerge, bulkCandidates, bulkSalvage, bulkSell, itemStats, reforgeCost, reforgeItem, rescaleAffix, salvageItem, salvageValue, type MergeRecord } from '../engine/forge';
import { CHESTS, chestPrice, openChest, type ChestDef, type ChestId } from '../engine/treasury';
import { applyForge, openChests, ownerPriority, planChests, planForge, type BulkSize } from '../engine/bulk'; // Package B bulk kit
import { BulkControl, type BulkQuote } from './bulk/BulkControl';
import { abbreviate } from '../engine/format';
import type { ItemInstance, MonsterInstance, Rarity, Slot, SubId } from '../engine/types';
import { GearIcon, UiIcon, chestArtUrl } from './art';
import { MonsterSprite } from './art05';
import { Drawer } from './paper';
import { AuditView } from './AuditView';
import { HiringContractCard } from './RosterUi';
import { auditLabel } from '../engine/audit';
import { useBack } from './nav';
import { useDialogFocus } from './focus'; // v1.0 W5 R-033
import { useOverlay } from './shell/overlay'; // v0.14 shell: the one overlay queue
import { STAT_SHORT } from './describe';
import type { Act } from './act';
import { ShowMore, usePaged } from './ShowMore'; // v0.9.2 R-005
import { showReward } from './reward/store'; // v0.8 WP-06
import { chestMoment } from './reward/moments'; // v0.8 WP-06
import './gear.css';

/**
 * Gear tab (v0.6 design §13, §15, §17): inventory, the Forge (upgrade, reforge, salvage, merge, auto-merge; rank 3)
 * and the Treasury (chests bought with gold or gems). Replaces BlacksmithScreen.
 */
export type GearTab = 'inventory' | 'forge' | 'treasury';
type SlotFilter = 'all' | Slot;
type SortKey = 'rarity' | 'level' | 'newest';

const POINT = new Set<SubId>(['crit', 'critdmg', 'dodge', 'goldfind']);
const fmt = (stat: SubId, v: number) => (POINT.has(stat) ? v.toFixed(1) : abbreviate(Math.round(v)));
const TOP_TIER = new Set<Rarity>(['legendary', 'mythic', 'absurd']);
const CHEST_TAG: Record<ChestId, string> = { supply: 'Requisition form 1-A', rare: 'Requisition form 3-R', legendary: 'Executive form 9-L' };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const guaranteeText = (chest: ChestDef) => (chest.guarantee ? `At least 1 ${cap(chest.guarantee)} or better.` : 'No guarantee. It’s a crate.');
/** Chests left until the pity guarantee (a legendary-or-better item at the latest on the `pity`-th chest). */
const pityLeft = (c: CompanyState, chest: ChestDef) => (chest.pity ? Math.max(1, chest.pity - (c.chestPity ?? 0)) : null);
const SLOT_FILTERS: { id: SlotFilter; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'weapon', label: 'Weapon' }, { id: 'armor', label: 'Armor' }, { id: 'trinket', label: 'Trinket' }];
const SORTS: { id: SortKey; label: string }[] = [{ id: 'rarity', label: 'Rarity' }, { id: 'level', label: 'Level' }, { id: 'newest', label: 'Newest' }];

const monsterName = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
import { isEarned, isUnlocked, type FeatureId } from '../engine/unlocks'; // v0.8 rollout; v0.9.2 R-051 isEarned
import { LockedChip, Preview } from './Unlocks';
const GEAR_FEATURES: readonly FeatureId[] = ['treasury', 'forge', 'item_audits'];
const smithOpen = (c: CompanyState) => c.rank >= UNLOCKS.blacksmith;
const smithReason = () => `Opens at ${rankTitle(UNLOCKS.blacksmith)} (rank ${UNLOCKS.blacksmith})`;
// v0.8 WP-14: bones get a rank-1 sink. Forge Upgrade opens at UNLOCKS.forgeUpgrade; the rest of the Forge at rank 3.
const upgradeOpen = (c: CompanyState) => c.rank >= UNLOCKS.forgeUpgrade;
const upgradeReason = () => `Opens at ${rankTitle(UNLOCKS.forgeUpgrade)} (rank ${UNLOCKS.forgeUpgrade})`;
const rarityStyle = (r: Rarity) => ({ '--rc': `var(--r-${r})` }) as CSSProperties;
/** v1.0 polish (JUN-25, R-056): one letter per rarity beside the ring colour (the cell's name already says it in words). */
export const RARITY_LETTER: Record<Rarity, string> = { common: 'C', uncommon: 'U', rare: 'R', epic: 'E', legendary: 'L', mythic: 'M', absurd: 'A' };

/** Upgrade price (design §17.3): bones plus half the v0.5 gold price. */
export const upgradeCost = (item: ItemInstance): { bones: number; gold: number } => levelItemCost(item);
function wearers(c: CompanyState): Map<string, MonsterInstance> {
  const out = new Map<string, MonsterInstance>();
  for (const m of c.monsters) for (const uid of Object.values(m.gear)) if (uid) out.set(uid, m);
  return out;
}
function statRows(item: ItemInstance): [SubId, number][] {
  return Object.entries(itemStats(item)).filter((e): e is [SubId, number] => typeof e[1] === 'number');
}
function mergeSummary(merges: MergeRecord[]): string {
  const counts = new Map<string, number>();
  for (const m of merges) { const k = `${gearDef(m.defId).name} ${m.from}→${m.to}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
  return [...counts].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k)).join(', ');
}

// ---------- small art ----------
function BoneGlyph() { return <i className="g6-glyph g6-bone" aria-hidden="true" />; }
function GemGlyph() { return <i className="g6-glyph g6-gem" aria-hidden="true" />; }
function LockGlyph() { return <i className="g6-glyph g6-lock" aria-hidden="true" />; }
/** Papercraft chest: the ui-kit closed/open pair (art wire; swaps to open as the lid would pop), else CSS shapes. */
export function ChestArt({ id, opening = false }: { id: ChestId; opening?: boolean }) {
  const closed = chestArtUrl(id, false), open = chestArtUrl(id, true);
  if (closed && open) return <span className={`g6-chest v8-chest-art ${opening ? 'opening' : ''}`} data-chest={id} aria-hidden="true">
    <img className="v8-chest-closed" src={closed} alt="" draggable={false} /><img className="v8-chest-open" src={open} alt="" draggable={false} />
  </span>;
  return <span className={`g6-chest ${opening ? 'opening' : ''}`} data-chest={id} aria-hidden="true">
    <span className="g6-chest-lid"><i /></span>
    <span className="g6-chest-body"><i className="g6-chest-band l" /><i className="g6-chest-band r" /><i className="g6-chest-plate" /></span>
  </span>;
}
function Cost({ bones, gold, gems }: { bones?: number; gold?: number; gems?: number }) {
  return <span className="g6-cost">
    {bones !== undefined && <span><BoneGlyph />{abbreviate(bones)}</span>}
    {gold !== undefined && <span><UiIcon name="gold" />{abbreviate(gold)}</span>}
    {gems !== undefined && <span><GemGlyph />{abbreviate(gems)}</span>}
  </span>;
}

// ---------- item drawer ----------
function ItemDrawer({ company, item, owner, act, onClose, onAudit }: { company: CompanyState; item: ItemInstance; owner?: MonsterInstance; act: Act; onClose: () => void; onAudit?: (uid: string) => void }) {
  const def = gearDef(item.defId);
  const open = smithOpen(company);
  const forge = isEarned(company, 'forge'); // v0.8 rollout: Forge actions appear with the Forge; v0.9.2 R-051 the real schedule
  const cost = upgradeCost(item);
  const maxed = item.level >= GEAR_MAX_LEVEL;
  const upgradeBlock = !upgradeOpen(company) ? upgradeReason() : maxed ? 'Already at max level' : company.bones < cost.bones ? `Need ${abbreviate(cost.bones - company.bones)} more bones` : company.gold < cost.gold ? `Need ${abbreviate(cost.gold - company.gold)} more gold` : null;
  const now = statRows(item);
  const next = maxed ? [] : statRows(rescaleAffix({ ...item, level: item.level + 1 }));
  const nextOf = new Map(next);
  const rerollCost = reforgeCost(item);
  const reforgeBlock = !open ? smithReason() : item.rarity === 'common' ? 'Commons hold no affix' : company.bones < rerollCost ? `Need ${abbreviate(rerollCost - company.bones)} more bones` : null;
  const salvage = salvageValue(item);
  const salvageBlock = !open ? smithReason() : item.locked ? 'Unlock it first' : owner ? `Worn by ${monsterName(owner)}` : null;
  const sellBlock = item.locked ? 'Unlock it first' : owner ? `Worn by ${monsterName(owner)}` : null;
  const spares = mergeCandidates(company, item.uid);
  const nextRarity = RARITIES[RARITIES.indexOf(item.rarity) + 1];
  const mergeShown = spares.length >= 2 && !!nextRarity;
  const mergeBlock = !open ? smithReason() : nextRarity === 'absurd' && company.rank < UNLOCKS.absurdMerge ? `Absurd merges open at rank ${UNLOCKS.absurdMerge}` : null;
  return <div className="g6-item" data-rarity={item.rarity} style={rarityStyle(item.rarity)}>
    <header className="g6-item-head">
      <GearIcon defId={item.defId} rarity={item.rarity} className="big" />
      <div>
        <span className="g6-rarity">{item.rarity} · {def.slot}</span>
        <h3 className="g6-item-name">{def.name}</h3>
        <span className="g6-item-level v6-num">Lv {item.level}/{GEAR_MAX_LEVEL}{item.locked ? ' · Locked' : ''}</span>
      </div>
    </header>
    {def.description && <p className="g6-dim">{def.description}</p>}
    <table className="g6-stats">
      <thead><tr><th scope="col">Stat</th><th scope="col">Now</th>{!maxed && <th scope="col">Lv {item.level + 1}</th>}</tr></thead>
      <tbody>{now.map(([stat, v]) => <tr key={stat} className={item.affix?.stat === stat ? 'affix' : ''}>
        <th scope="row">{STAT_SHORT[stat]}</th><td className="v6-num">+{fmt(stat, v)}</td>
        {!maxed && <td className="v6-num g6-next">+{fmt(stat, nextOf.get(stat) ?? v)}</td>}
      </tr>)}</tbody>
    </table>
    {item.affix
      ? <p className="g6-affix">Affix <b>+{fmt(item.affix.stat, item.affix.value)} {STAT_SHORT[item.affix.stat]}</b></p>
      : <p className="g6-dim">No affix. Uncommon and better drops may roll one.</p>}
    <div className="g6-wearer-line">{owner
      ? <><span className="g6-mini"><MonsterSprite look={owner.look} type={owner.type} /></span>Worn by <b>{monsterName(owner)}</b></>
      : 'In storage, not worn.'}</div>
    <div className="g6-actions">
      {forge && <button type="button" className="g6-btn primary" disabled={!!upgradeBlock} onClick={() => act(c => levelItem(c, item.uid), 'level')}>
        <span>Upgrade</span><Cost bones={cost.bones} gold={cost.gold} />{upgradeBlock && <small>{upgradeBlock}</small>}
      </button>}
      {forge && <button type="button" className="g6-btn" disabled={!!reforgeBlock} onClick={() => act(c => reforgeItem(c, item.uid), 'rankup')}>
        <span>{item.affix ? `Reforge ${STAT_SHORT[item.affix.stat]}` : 'Add affix'}</span><Cost bones={rerollCost} />{reforgeBlock && <small>{reforgeBlock}</small>}
      </button>}
      {onAudit && isEarned(company, 'item_audits') && <button type="button" className="g6-btn" disabled={!!company.raid || !!company.audit} onClick={() => onAudit(item.uid)}>
        <span>Internal audit</span><small>{company.raid ? 'Not during a raid' : company.audit ? 'Another audit is open' : `Fight floors inside it for mastery${auditLabel(item) ? ` · ${auditLabel(item)}` : ''}${item.mastery ? ` · +${item.mastery} mastery` : ''}`}</small>
      </button>}
      {forge && mergeShown && <button type="button" className="g6-btn" disabled={!!mergeBlock} onClick={() => act(c => mergeItems(c, item.uid), 'rankup')}>
        <span>Merge 3 → {nextRarity}</span>{mergeBlock && <small>{mergeBlock}</small>}
      </button>}
      <button type="button" className="g6-btn" onClick={() => act(c => toggleLock(c, item.uid), 'tap')}><span>{item.locked ? 'Unlock' : 'Lock'}</span></button>
      {forge && <button type="button" className="g6-btn danger" disabled={!!salvageBlock} onClick={() => { onClose(); act(c => salvageItem(c, item.uid), 'coin'); }}>
        <span>Salvage</span><Cost bones={salvage} />{salvageBlock && <small>{salvageBlock}</small>}
      </button>}
      <button type="button" className="g6-btn danger" disabled={!!sellBlock} onClick={() => { onClose(); act(c => sellItem(c, item.uid), 'coin'); }}>
        <span>Sell</span><Cost gold={itemValue(item)} />{sellBlock && <small>{sellBlock}</small>}
      </button>
    </div>
  </div>;
}

// ---------- inventory ----------
const CLEAR_TIERS: { rarity: Rarity; label: string }[] = [{ rarity: 'common', label: 'Common' }, { rarity: 'uncommon', label: 'Uncommon & below' }, { rarity: 'rare', label: 'Rare & below' }, { rarity: 'epic', label: 'Epic & below' }];
/** v0.6.1: mass sell / salvage everything spare (unworn, unlocked) at or below a rarity. */
function ClearOut({ company, act, onNotice }: { company: CompanyState; act: Act; onNotice: (m: string) => void }) {
  const [tier, setTier] = useState<Rarity>('common');
  const [confirm, setConfirm] = useState<'sell' | 'salvage' | null>(null);
  const items = bulkCandidates(company, tier);
  const gold = items.reduce((t, i) => t + itemValue(i), 0), bones = items.reduce((t, i) => t + salvageValue(i), 0);
  const smith = company.rank >= UNLOCKS.blacksmith;
  const run = (mode: 'sell' | 'salvage') => {
    setConfirm(null);
    if (mode === 'sell') { act(c => bulkSell(c, tier).company, 'coin'); onNotice(`Liquidated ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(gold)} gold.`); }
    else { act(c => bulkSalvage(c, tier).company, 'coin'); onNotice(`Salvaged ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(bones)} bones.`); }
  };
  return <section className="g6-clear" aria-label="Clear out spare gear">
    <header><span className="v6-label">Clear-out sale</span><small>Spare gear only: never worn or locked items. Lock anything you want to keep.</small></header>
    <div className="g6-clear-tiers" role="radiogroup" aria-label="Rarity to clear">{CLEAR_TIERS.map(t =>
      <button type="button" key={t.rarity} role="radio" aria-checked={tier === t.rarity} className={`g6-chip rarity-${t.rarity} ${tier === t.rarity ? 'on' : ''}`} onClick={() => { setTier(t.rarity); setConfirm(null); }}>{t.label}</button>)}</div>
    {confirm
      ? <div className="g6-clear-confirm"><p>{confirm === 'sell' ? `Sell ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(gold)} gold?` : `Salvage ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(bones)} bones?`} This can't be undone.</p>
          <button type="button" className="g6-btn danger" onClick={() => run(confirm)}>Yes, {confirm} them</button>
          <button type="button" className="g6-btn" onClick={() => setConfirm(null)}>Cancel</button></div>
      : <div className="g6-clear-actions">
          <button type="button" className="g6-btn primary" disabled={!items.length} onClick={() => setConfirm('sell')}>Sell {items.length} · <UiIcon name="gold" />{abbreviate(gold)}</button>
          {isEarned(company, 'forge') && <button type="button" className="g6-btn" disabled={!items.length || !smith} onClick={() => setConfirm('salvage')}>{smith ? <>Salvage {items.length} · <i className="g6-glyph g6-bone" aria-hidden="true" />{abbreviate(bones)}</> : `Salvage opens at rank ${UNLOCKS.blacksmith}`}</button>}
        </div>}
  </section>;
}

/** Inventory cells drawn in the frame that opens Gear (two rows on a phone; the rest follow a frame later). */
const FIRST_CELLS = 12;
function Inventory({ company, worn, onPick }: { company: CompanyState; worn: Map<string, MonsterInstance>; onPick: (uid: string) => void }) {
  const [slot, setSlot] = useState<SlotFilter>('all');
  const [sort, setSort] = useState<SortKey>('rarity');
  const order = new Map(company.inventory.map((i, n) => [i.uid, n]));
  const items = company.inventory
    .filter(i => slot === 'all' || gearDef(i.defId).slot === slot)
    .sort((a, b) => {
      const r = RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity), l = b.level - a.level, n = order.get(b.uid)! - order.get(a.uid)!;
      return sort === 'rarity' ? r || l || n : sort === 'level' ? l || r || n : n;
    });
  const [limit, more] = usePaged(`${slot}:${sort}`); // v0.9.2 R-005: first 60 cells, then Show more
  // Perf (C10, change 20261225-claude-perf-001; the Crew pattern of docs/47 §8): the first open draws the cells a phone
  // shows (they sit under the Clear-out sale), then the rest one frame later in a transition, so the tap that opens
  // Gear lays out a fifth of the grid. In jsdom and server rendering (no ResizeObserver) all at once.
  const [warm, setWarm] = useState(() => !(typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (warm) return;
    const id = requestAnimationFrame(() => startTransition(() => setWarm(true)));
    return () => cancelAnimationFrame(id);
  }, [warm]);
  const drawn = warm ? limit : Math.min(limit, FIRST_CELLS);
  return <section className="g6-inventory" aria-label="Inventory">
    <div className="g6-filters">
      <div className="g6-chips" role="group" aria-label="Slot">{SLOT_FILTERS.map(f => <button key={f.id} type="button" className="g6-chip" aria-pressed={slot === f.id} onClick={() => setSlot(f.id)}>{f.label}</button>)}</div>
      <div className="g6-chips" role="group" aria-label="Sort">{SORTS.map(s => <button key={s.id} type="button" className="g6-chip sort" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}</div>
    </div>
    <p className="g6-dim g6-count v6-num">{items.length} of {company.inventory.length} item{company.inventory.length === 1 ? '' : 's'}</p>
    {items.length ? <><div className="g6-grid" role="group" aria-label="Items">{items.slice(0, drawn).map(i => {
      const m = worn.get(i.uid);
      return <button key={i.uid} type="button" className="g6-cell" data-rarity={i.rarity} style={rarityStyle(i.rarity)} onClick={() => onPick(i.uid)}
        aria-label={`${gearDef(i.defId).name}, ${i.rarity}, level ${i.level}${m ? `, worn by ${monsterName(m)}` : ''}${i.locked ? ', locked' : ''}`}>
        <GearIcon defId={i.defId} rarity={i.rarity} />
        <small className="g6-cell-lv v6-num">{i.level}</small>
        <small className="g6-rarity-tag" data-rarity-tag={RARITY_LETTER[i.rarity]} aria-hidden="true" />{/* v1.0 polish (JUN-25): rarity is not colour-only; the letter is drawn by CSS (attr), so the cell's visible text stays its level, which its name contains (WCAG 2.5.3) */}
        {m && <span className="g6-badge worn" title={`Worn by ${monsterName(m)}`}><MonsterSprite look={m.look} type={m.type} /></span>}
        {i.locked && <span className="g6-badge locked" title="Locked"><LockGlyph /></span>}
        {i.affix && <span className="g6-badge affix" aria-hidden="true" />}
      </button>;
    })}</div><ShowMore shown={Math.min(limit, items.length)} total={items.length} onMore={more} noun="items" /></> : <p className="g6-empty">{company.inventory.length ? 'Nothing in this slot.' : `Storage is empty. Heroes drop gear when your crew downs them${isUnlocked(company, 'treasury') ? ', and the Treasury sells chests' : ''}.`}</p>}
  </section>;
}

// ---------- forge ----------
function Forge({ company, worn, act, onPick, onNotice = () => {} }: { company: CompanyState; worn: Map<string, MonsterInstance>; act: Act; onPick: (uid: string) => void; onNotice?: (m: string) => void }) {
  if (!upgradeOpen(company)) return <section className="g6-locked" aria-label="Forge locked">
    <LockGlyph />
    <h3>The Forge is closed</h3>
    <p>{smithReason()}. Unlocks upgrading with bones, reforging affixes, salvaging gear for bones, merging three of a kind and Auto-merge.</p>
    <p className="g6-dim">You can still equip, lock and sell gear, and open chests in the Treasury.</p>
  </section>;
  const priority = ownerPriority(company);
  const rows = company.inventory.filter(i => worn.has(i.uid))
    .sort((a, b) => priority.indexOf(worn.get(a.uid)!.uid) - priority.indexOf(worn.get(b.uid)!.uid) || gearDef(a.defId).slot.localeCompare(gearDef(b.defId).slot));
  // Package B (docs/proposals/pkg-B §8): one bulk control. Max is "Optimise and upgrade": better spares go on first,
  // then bones go round the worn gear, front-line staff first, one level a pass. The per-item rows stay, folded.
  const quote = (size: BulkSize): BulkQuote => {
    const p = planForge(company, size, { optimise: size === 'max' });
    const cost = <>{abbreviate(p.bones)} bones · {abbreviate(p.gold)} gold</>;
    if (!rows.length) return { line: 'Nobody is wearing anything yet.', commit: 'Upgrade', reason: 'Try Auto-equip best gear first' };
    if (!p.upgradable) return { line: 'Every worn item is at level 100.', commit: 'Upgrade', reason: 'Nothing left to upgrade' };
    if (size === 'all') {
      const short = p.shortBones ? `Need ${abbreviate(p.shortBones)} more bones · try Max` : p.shortGold ? `Need ${abbreviate(p.shortGold)} more gold · try Max` : null;
      return { line: <><b>All: +1 on all {p.items} worn items</b> · {cost}</>, commit: `Upgrade all ${p.items}`, sub: cost, reason: short };
    }
    if (!p.levels) return { line: <>Not enough for one level: the cheapest costs {abbreviate(cheapest(rows).bones)} bones.</>, commit: size === 'max' ? 'Optimise and upgrade' : 'Upgrade', reason: 'Out of bones: salvage spare gear or raid' };
    const swaps = p.swaps ? ` · ${p.swaps} better spare${p.swaps === 1 ? '' : 's'} put on first` : '';
    return { line: <><b>{size === 'max' ? 'Max: ' : ''}+{p.levels} level{p.levels === 1 ? '' : 's'}</b> on {p.items} item{p.items === 1 ? '' : 's'} · {cost}{swaps}</>,
      commit: size === 'max' ? `Optimise and upgrade · +${p.levels}` : `Upgrade +${p.levels}`, sub: <>{cost} · front-line staff first</> };
  };
  return <section className="g6-forge" aria-label="Forge">
    <h3 className="g6-h">Upgrade worn gear <small>front-line staff first</small></h3>
    <p className="bk-note" data-forge-explain>The Forge raises the level of gear your monsters wear: each level adds a few percent to the item&apos;s stats. It costs bones (from salvaging spare gear and from raids) and a little gold.</p>
    {!smithOpen(company) && <p className="g6-dim" data-forge-partial>Upgrades are open: spend your bones here. Reforging, salvaging and merging open at {rankTitle(UNLOCKS.blacksmith)} (rank {UNLOCKS.blacksmith}).</p>}
    {!rows.length && <p className="g6-empty">Nobody is wearing anything. Try Auto-equip best gear.</p>}
    {rows.length > 0 && <BulkControl room="forge" sizes={['1', '10', 'max', 'all']} initial="max" label="How much to upgrade" quote={quote}
      onCommit={size => {
        const p = planForge(company, size, { optimise: size === 'max' });
        act(c => applyForge(c, size, { optimise: size === 'max' }), 'level');
        if (p.levels) onNotice(`Forge: +${p.levels} level${p.levels === 1 ? '' : 's'} on ${p.items} item${p.items === 1 ? '' : 's'} for ${abbreviate(p.bones)} bones${p.swaps ? `, ${p.swaps} better spare${p.swaps === 1 ? '' : 's'} put on first` : ''}.`);
      }} />}
    {rows.length > 0 && <details className="bk-fold" data-forge-one>
      <summary>Upgrade one item instead · {rows.length} worn</summary>
      <ul className="g6-forge-list">{rows.map(i => {
        const m = worn.get(i.uid)!, cost = upgradeCost(i), maxed = i.level >= GEAR_MAX_LEVEL;
        const can = !maxed && company.bones >= cost.bones && company.gold >= cost.gold;
        return <li key={i.uid} className="g6-forge-row" style={rarityStyle(i.rarity)}>
          <button type="button" className="g6-forge-item" onClick={() => onPick(i.uid)} aria-label={`${gearDef(i.defId).name} details`}>
            <GearIcon defId={i.defId} rarity={i.rarity} />
            <span className="g6-forge-copy"><b>{gearDef(i.defId).name}</b><small><span className="g6-mini"><MonsterSprite look={m.look} type={m.type} /></span>{monsterName(m)} · Lv {i.level}</small></span>
          </button>
          <button type="button" className="g6-btn primary compact" disabled={!can} onClick={() => act(c => levelItem(c, i.uid), 'level')} aria-label={`Upgrade ${gearDef(i.defId).name}`}>
            {maxed ? <span>Max</span> : <><span>Upgrade</span><Cost bones={cost.bones} gold={cost.gold} /></>}
          </button>
        </li>;
      })}</ul>
    </details>}
  </section>;
}
const cheapest = (items: ItemInstance[]) => items.filter(i => i.level < GEAR_MAX_LEVEL).map(upgradeCost).sort((a, b) => a.bones - b.bones)[0] ?? { bones: 0, gold: 0 };

// ---------- treasury ----------
function Treasury({ company, onOpen }: { company: CompanyState; onOpen: (id: ChestId, n: number) => void }) {
  return <section className="g6-treasury" aria-label="Treasury">
    <h3 className="g6-h">Treasury <small>chests of gear, paid in gold or gems</small></h3>
    <div className="g6-chests">{CHESTS.map(chest => {
      const price = chestPrice(company, chest.id);
      const have = chest.currency === 'gold' ? company.gold : company.gems;
      const left = pityLeft(company, chest);
      // Package B (docs/proposals/pkg-B §8): the Supply Crate opens ×1, ×10 or Max, each crate exactly as one opening.
      const bulk = chest.currency === 'gold';
      const quote = (size: BulkSize): BulkQuote => {
        const p = planChests(company, chest.id, size);
        const items = p.n * chest.items;
        if (!p.n) return { line: <>Each crate costs {abbreviate(price)} gold.</>, commit: 'Open', reason: `Need ${abbreviate(price - have)} more gold` };
        return { line: <><b>{size === 'max' ? 'Max: ' : ''}{p.n} crate{p.n === 1 ? '' : 's'}</b> · {items} items · {abbreviate(p.cost)} gold</>,
          commit: <>Open{p.n > 1 ? ` ×${p.n}` : ''} · <Cost gold={p.cost} /></>, reason: p.short ? `Need ${abbreviate(p.short)} more gold${size === '10' ? ' · try Max' : ''}` : null };
      };
      return <article key={chest.id} className="g6-chest-card" data-chest={chest.id}>
        <ChestArt id={chest.id} />
        <div className="g6-chest-copy">
          <span className="g6-rarity">{CHEST_TAG[chest.id]}</span>
          <h4>{chest.name}</h4>
          <p className="v6-num">{chest.items} items · {guaranteeText(chest)}</p>
          {left !== null && <p className="g6-pity v6-num">Guaranteed Legendary within {left} chest{left === 1 ? '' : 's'}</p>}
        </div>
        {bulk ? <div className="g6-chest-bulk"><BulkControl room={`chest-${chest.id}`} sizes={['1', '10', 'max']} label={`How many ${chest.name}s`} quote={quote}
            commitLabel={size => { const p = planChests(company, chest.id, size); return p.n === 1 ? `Open ${chest.name} for ${price} ${chest.currency}` : `Open ${p.n} ${chest.name}s for ${p.cost} ${chest.currency}`; }}
            onCommit={size => onOpen(chest.id, planChests(company, chest.id, size).n)} /></div>
          : <button type="button" className="g6-btn primary" disabled={have < price} onClick={() => onOpen(chest.id, 1)} aria-label={`Open ${chest.name} for ${price} ${chest.currency}`}>
          <span>Open</span><Cost gems={price} />
          {have < price && <small>Need {abbreviate(price - have)} more {chest.currency}</small>}
        </button>}
      </article>;
    })}</div>
  </section>;
}

/** Package B: a ×N opening shows every item at once in a grid, with a one-line summary. */
function RevealGrid({ name, count, items, onEquip, onClose }: { name: string; count: number; items: ItemInstance[]; onEquip: () => void; onClose: () => void }) {
  // v0.14 shell: the reveal takes its turn in the one overlay queue (a takeover, answering the player's tap).
  const shown = useOverlay('reveal:treasury', 'takeover', true, { origin: 'player' });
  useBack(shown, onClose);
  const box = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null);
  useDialogFocus(shown, box, title);
  if (!shown) return null;
  const rare = items.filter(i => RARITIES.indexOf(i.rarity) >= RARITIES.indexOf('rare')).length;
  const order = [...items].sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity));
  return <div className="bk-reveal" role="dialog" aria-modal="true" aria-label={`${count} ${name}s opened`} ref={box} data-reveal-grid>
    <h2 ref={title} tabIndex={-1}>{count} {name}s</h2>
    <p className="bk-reveal-sum">{items.length} items · {rare} rare or better · all in the stockroom</p>
    <ul className="bk-reveal-grid">{order.map((i, n) => <li key={i.uid} data-rarity={i.rarity} style={{ ...rarityStyle(i.rarity), animationDelay: `${Math.min(n, 30) * 40}ms` }}>
      <GearIcon defId={i.defId} rarity={i.rarity} /><small>{i.rarity}</small><b>{gearDef(i.defId).name}</b>
    </li>)}</ul>
    <div className="bk-reveal-actions">
      <button type="button" className="g6-btn primary" onClick={() => { onEquip(); onClose(); }}><span>Equip best</span></button>
      <button type="button" className="g6-btn" onClick={onClose}><span>Done</span></button>
    </div>
  </div>;
}

/** Full-screen chest opening: the chest shakes, the lid pops, then each item flies out ~180 ms apart. */
export function ChestReveal({ chest, items, onEquip, onClose }: { chest: ChestId; items: ItemInstance[]; onEquip: () => void; onClose: () => void }) {
  useBack(true, onClose);
  const box = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null); // v1.0 W5 R-033: take, trap, return focus
  useDialogFocus(true, box, title);
  const name = CHESTS.find(c => c.id === chest)?.name ?? 'Chest';
  return <div className="g6-reveal" role="dialog" aria-modal="true" aria-label={`${name} opened`} ref={box}>
    <div className="g6-reveal-stage">
      <h2 className="g6-reveal-title" ref={title} tabIndex={-1}>{name}</h2>
      <ChestArt id={chest} opening />
      <ul className="g6-reveal-items">{items.map((i, n) => <li key={i.uid} className={`g6-reveal-item ${TOP_TIER.has(i.rarity) ? 'burst' : ''}`} data-rarity={i.rarity}
        style={{ ...rarityStyle(i.rarity), animationDelay: `${900 + n * 180}ms` }}>
        <GearIcon defId={i.defId} rarity={i.rarity} className="big" />
        <span className="g6-rarity">{i.rarity}</span>
        <b>{gearDef(i.defId).name}</b>
        {i.affix && <small>+{fmt(i.affix.stat, i.affix.value)} {STAT_SHORT[i.affix.stat]}</small>}
      </li>)}</ul>
      <div className="g6-reveal-actions" style={{ animationDelay: `${900 + items.length * 180}ms` }}>
        <button type="button" className="g6-btn primary" onClick={onEquip}><span>Equip best</span></button>
        <button type="button" className="g6-btn" onClick={onClose}><span>Done</span></button>
      </div>
    </div>
  </div>;
}

// ---------- screen ----------
export function GearScreen({ company, act, onNotice = () => {}, initialTab = 'inventory', initialItem = null }: {
  company: CompanyState; act: Act; onNotice?: (message: string) => void; initialTab?: GearTab; initialItem?: string | null;
}) {
  const [tab, setTab] = useState<GearTab>(initialTab);
  const [selected, setSelected] = useState<string | null>(initialItem);
  const [auditing, setAuditing] = useState<string | null>(null);
  const [reveal, setReveal] = useState<{ chest: ChestId; items: ItemInstance[] } | null>(null);
  const pending = useRef<{ chest: ChestId; opened: number; before: Set<string>; n: number } | null>(null);
  const [grid, setGrid] = useState<{ chest: ChestId; count: number; items: ItemInstance[] } | null>(null); // Package B ×N reveal
  // Playtest audit: a double-tap still bought two chests (the first purchase settled between the taps), so the
  // Treasury stays busy until the reveal is closed; a purchase that never lands releases it after a moment.
  const busy = useRef(false);
  const closeReveal = () => { busy.current = false; setReveal(null); setGrid(null); };
  const worn = useMemo(() => wearers(company), [company]);
  const item = company.inventory.find(i => i.uid === selected) ?? null;

  // Chest results: diff the inventory once the engine has counted the opening (act applies changes asynchronously).
  useEffect(() => {
    const p = pending.current;
    if (!p || (company.chestsOpened ?? 0) <= p.opened) return;
    pending.current = null;
    const count = (CHESTS.find(c => c.id === p.chest)?.items ?? 0) * p.n;
    const fresh = company.inventory.filter(i => !p.before.has(i.uid));
    const items = fresh.length ? fresh : company.inventory.slice(-count);
    if (p.n > 1) setGrid({ chest: p.chest, count: (company.chestsOpened ?? 0) - p.opened, items }); else setReveal({ chest: p.chest, items });
  }, [company]);
  // v0.8 WP-06: the chest plays in the shared reward reveal (cards flip one at a time, rarest last).
  useEffect(() => {
    if (!reveal) return;
    showReward(chestMoment(CHESTS.find(c => c.id === reveal.chest)?.name ?? 'Chest', reveal.items, {
      art: <ChestArt id={reveal.chest} opening />, actions: [{ label: 'Equip best', primary: true, run: () => equipBest() }], onClose: closeReveal,
    }));
  }, [reveal]); // eslint-disable-line react-hooks/exhaustive-deps

  const equipBest = () => {
    let changes = 0;
    try { changes = autoEquip(company).changes.length; } catch (e) { onNotice((e as Error).message); return; }
    if (!changes) { onNotice('Everyone already wears their best gear.'); return; }
    act(c => autoEquip(c).company, 'tap');
    onNotice(`Auto-equip: ${changes} change${changes === 1 ? '' : 's'}.`);
  };
  const mergeAll = () => {
    let merges: MergeRecord[] = [];
    try { merges = autoMerge(company).merges; } catch (e) { onNotice((e as Error).message); return; }
    if (!merges.length) { onNotice('Nothing to merge: no unlocked, unworn sets of three.'); return; }
    act(c => autoMerge(c).company, 'rankup');
    onNotice(`${merges.length} merge${merges.length === 1 ? '' : 's'}: ${mergeSummary(merges)}.`);
  };
  const open = (id: ChestId, n = 1) => {
    if (pending.current || busy.current || reveal || grid || n < 1) return; // review M6: a double-tap must not buy two chests
    busy.current = true;
    const mark = { chest: id, opened: company.chestsOpened ?? 0, before: new Set(company.inventory.map(i => i.uid)), n };
    pending.current = mark;
    act(c => (n === 1 ? openChest(c, id).company : openChests(c, id, n).company), 'coin');
    window.setTimeout(() => { if (pending.current === mark) { pending.current = null; busy.current = false; } }, 1500);
  };
  // v0.8 rollout (docs/35): the Forge and Treasury sections appear when they open; one quiet chip names the next.
  const tabs: { id: GearTab; label: string }[] = [{ id: 'inventory', label: 'Inventory' }, { id: 'forge', label: 'Forge' }, { id: 'treasury', label: 'Treasury' }]
    .filter(t => t.id === 'inventory' || isUnlocked(company, t.id as FeatureId)) as { id: GearTab; label: string }[];
  const shown: GearTab = tabs.some(t => t.id === tab) ? tab : 'inventory';

  return <div className="v4-screen g6-screen">
    <header className="g6-head">
      <div className="g6-balance" aria-label="Forge and Treasury balances">
        <span className="g6-res bones" aria-label={`Bones ${company.bones}`}><BoneGlyph /><b className="v6-num">{abbreviate(company.bones)}</b><small>Bones</small></span>
        <span className="g6-res gems" aria-label={`Gems ${company.gems}`}><GemGlyph /><b className="v6-num">{abbreviate(company.gems)}</b><small>Gems</small></span>
      </div>
      <div className="g6-head-actions">
        <button type="button" className="g6-btn primary" disabled={!!company.raid} onClick={equipBest}>
          <span>Auto-equip best gear</span>{company.raid && <small>Paused during a raid</small>}
        </button>
        {isEarned(company, 'forge') && <button type="button" className="g6-btn" disabled={!smithOpen(company)} onClick={mergeAll}>
          <span>Auto-merge</span>{!smithOpen(company) && <small>{smithReason()}</small>}
        </button>}
      </div>
    </header>
    <nav className="g6-tabs" role="tablist" aria-label="Gear sections">{tabs.map(t => <button key={t.id} type="button" role="tab" aria-selected={shown === t.id} className="g6-tab" onClick={() => setTab(t.id)}>
      {t.label}{t.id === 'forge' && !smithOpen(company) && <span className="v92-tab-lock" title={`${smithReason()}: merging, reforging and salvage`}><LockGlyph /></span>}{/* v0.9.2 R-016: the lock means the rank 3 extras */}
    </button>)}</nav>
    <LockedChip company={company} ids={GEAR_FEATURES} />
    {company.audit && !auditing && <button type="button" className="v6-handbook-row" onClick={() => setAuditing(company.audit!.item)}><span className="v6-label">Audit in progress</span><b>Floor {company.audit.floor} · tap to continue</b></button>}
    {shown === 'inventory' && <ClearOut company={company} act={act} onNotice={onNotice} />}
    {shown === 'inventory' && <Inventory company={company} worn={worn} onPick={setSelected} />}
    {shown === 'forge' && <Preview company={company} id="forge"><Forge company={company} worn={worn} act={act} onPick={setSelected} onNotice={onNotice} /></Preview>}
    {shown === 'treasury' && isUnlocked(company, 'contracts') && <Preview company={company} id="contracts"><HiringContractCard company={company} act={act} /></Preview>}
    {shown === 'treasury' && <Preview company={company} id="treasury"><Treasury company={company} onOpen={open} /></Preview>}{/* v0.9.2 R-051: view-only under Show all */}
    <Drawer open={!!item} onClose={() => setSelected(null)} title={item ? 'Item file' : ''}>
      {item && <ItemDrawer company={company} item={item} owner={worn.get(item.uid)} act={act} onClose={() => setSelected(null)} onAudit={uid => { setSelected(null); setAuditing(uid); }} />}
    </Drawer>
    <Drawer open={!!auditing} onClose={() => setAuditing(null)} title="Internal audit" wide>
      {auditing && <AuditView company={company} act={act} itemUid={company.audit?.item ?? auditing ?? undefined} onClose={() => setAuditing(null)} />}
    </Drawer>
    {/* v0.8 WP-06: ChestReveal replaced by the shared RewardReveal (see the effect above). */}
    {grid && <RevealGrid name={CHESTS.find(c => c.id === grid.chest)?.name ?? 'Chest'} count={grid.count} items={grid.items} onEquip={equipBest} onClose={closeReveal} />}
  </div>;
}
