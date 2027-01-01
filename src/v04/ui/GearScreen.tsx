import { startTransition, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BuildingExpand } from './kit/expand/BuildingExpand'; // K1: building levels' Expand section
import type { CompanyState } from '../engine/company';
import { itemValue, levelItem, levelItemCost, mergeCandidates, mergeItems, sellItem, toggleLock } from '../engine/actions';
import { CONTENT, gearDef, monsterText, rankTitle } from '../engine/content';
import { GEAR_MAX_LEVEL, RARITIES, UNLOCKS } from '../engine/data';
import { autoEquip } from '../engine/equip';
import { autoMerge, bulkCandidates, bulkSalvage, bulkSell, effectiveLevel, itemStats, reforgeCost, reforgeItem, rescaleAffix, salvageItem, salvageValue, type MergeRecord } from '../engine/forge';
import { CHESTS, chestPrice, openChest, type ChestDef, type ChestId } from '../engine/treasury';
import { applyForge, openChests, ownerPriority, planChests, planForge, type BulkSize } from '../engine/bulk'; // Package B bulk kit
import { BulkControl, type BulkQuote } from './bulk/BulkControl';
import { abbreviate } from '../engine/format';
import type { ItemInstance, MonsterInstance, Rarity, Slot, SubId } from '../engine/types';
import { GearIcon, UiIcon, chestArtUrl, gearIconUrl } from './art';
import { MonsterSprite, fitStripStyle, monsterStripUrl } from './art05';
import { Chip, ChipRow, DetailPanel, ItemTile, KitButton, LockChip, SoftWallLine, RarityWord, TileGrid, ToolRow, type StatDelta } from './kit'; // v1.0 K1 kit
import { Drawer } from './paper';
import { AuditView } from './AuditView';
import { HiringContractCard } from './RosterUi';
import { auditLabel } from '../engine/audit';
import { Takeover } from './shell/Popup'; // Package D prototype 07: the pop-up family
import { STAT_SHORT } from './describe';
import type { Act } from './act';
import { ShowMore, usePaged } from './ShowMore'; // v0.9.2 R-005
import { showReward } from './reward/store'; // v0.8 WP-06
import { chestMoment } from './reward/moments'; // v0.8 WP-06
import { bonesFolded, bonesHeldUi } from './CurrencySheet';
import { gearGradeCap, gearGradeOpen, gearLevelCapFor, itemFrozen, whyCapped } from '../engine/caps'; // v1 E8
import { softWall } from '../engine/progression'; // v1 E1b (doc 70 §3.6.2)
import { currencyLabel, formatNumber } from '../engine/currency'; // v1 E9: the words and numbers (LANGUAGE §3 N1–N2)
import { introAllows } from '../engine/intro/progress'; // v1 E6: the Dungeon 1 walkthrough hides Gear until its end
import { StoreEntryRow, StoreScreen } from './store/StoreScreen'; // v1 E5: the Store is a drill-in inside the Treasury (doc 73 §9) // v1.0 E9: bones fold into gold
import { featureOn } from '../engine/features';
import { forgeHeroGear, heroForgeCost, heroGear, heroItemPct, heroUpgradeCost, upgradeHeroGear, wornByHero } from '../engine/heroRoster'; // v1 E9: hero gear (rival ladder)
import { SLOTS } from '../engine/types';
import { useBack } from './nav';
import './gear.css';

/**
 * Gear tab (v0.6 design §13, §15, §17): inventory, the Forge (upgrade, reforge, salvage, merge, auto-merge; rank 3)
 * and the Treasury (chests bought with gold or gems). Replaces BlacksmithScreen.
 */
export type GearTab = 'inventory' | 'forge' | 'audits' | 'treasury'; // the Blacksmith page's sections (a link scrolls to one)
type SlotFilter = 'all' | Slot;
type SortKey = 'rarity' | 'level' | 'newest';

const POINT = new Set<SubId>(['crit', 'critdmg', 'dodge', 'goldfind']);
const fmt = (stat: SubId, v: number) => (POINT.has(stat) ? v.toFixed(1) : abbreviate(Math.round(v)));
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

/**
 * Currency words for this room, in one place. Tommy's merge map folds bones into gold (E9, the `currencyMerge`
 * switch): with it on the engine charges and pays gold where it used to say bones (levelItemCost's bones part is 0),
 * so the room says gold; with it off the engine still charges both, and the room names both honestly.
 * Swap to E9's currencyLabel / formatAmount when they reach the integration branch.
 */
// Honest either way: gold only once the engine itself prices upgrades without bones (E9 integrated and switched on).
const merged = bonesFolded;
/** What the room can spend where the engine says bones: gold plus any unmigrated bones when merged (E9 bonesHeld). */
const bonesHave = bonesHeldUi;
/** A price in words: one gold figure when merged, else bones and gold. */
const priceText = (bones: number, gold: number) => (merged() ? `${formatNumber(bones + gold)} ${MONEY.gold}` : `${formatNumber(bones)} ${MONEY.bones} · ${formatNumber(gold)} ${MONEY.gold}`);
const MONEY = { get bones() { return currencyLabel('bones', { lower: true }); }, gold: currencyLabel('gold', { lower: true }), gems: currencyLabel('gems', { lower: true }) } as const;

/* E8's caps (engine/caps.ts, behind featureOn('caps'); no caps while off). BlacksmithScreen reads gearLevelCapFor from here. */
export { gearLevelCapFor };
/* E1b's soft wall: softWall(c, 'gear', uid).line, '' unless econ v2 is on and the item is past its price wall or Ready. */
/**
 * Why this item can't level here, or null (E8, tested by E8 on 0.5h at D2): an item over the dungeon's grade is frozen
 * by grade ("Rare gear opens at Dungeon 5"), else at the level cap ("Gear levels past 30 open at Dungeon 3").
 * Lv 100, the hard ceiling, is not a dungeon cap and says so elsewhere.
 */
function capReason(c: CompanyState, item: ItemInstance): string | null {
  if (item.level >= GEAR_MAX_LEVEL || item.level < gearLevelCapFor(c, item)) return null;
  return (gearGradeOpen(c, item.rarity) ? whyCapped(c, 'gearLevel') : whyCapped(c, 'gearGrade', item.rarity)) ?? 'At this dungeon’s gear level cap';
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
    {!!bones && <span>{merged() ? <UiIcon name="gold" /> : <BoneGlyph />}{formatNumber(bones)} <small>{MONEY.bones}</small></span>}
    {gold !== undefined && <span><UiIcon name="gold" />{formatNumber(gold)} <small>{MONEY.gold}</small></span>}
    {gems !== undefined && <span><GemGlyph />{formatNumber(gems)} <small>{MONEY.gems}</small></span>}
  </span>;
}

// ---------- item drawer ----------
/**
 * The Blacksmith's one item sheet (the six-buildings plan: a detail opens as one sheet with every action inside, never a
 * sheet on a sheet). K1's DetailPanel (art, name, rarity · level · wearer, stats now → next, the affix, the Upgrade),
 * then every other action: Reforge, Audit, Merge, Lock, Salvage, Sell. The Audit runs inside this same sheet.
 */
function ItemSheet({ company, item, owner, act, onClose, onAudit }: { company: CompanyState; item: ItemInstance; owner?: MonsterInstance; act: Act; onClose: () => void; onAudit?: (uid: string) => void }) {
  const def = gearDef(item.defId);
  const open = smithOpen(company);
  const forge = isEarned(company, 'forge'); // v0.8 rollout: Forge actions appear with the Forge; v0.9.2 R-051 the real schedule
  const cost = upgradeCost(item);
  const maxed = item.level >= GEAR_MAX_LEVEL;
  const capWhy = capReason(company, item); // E8: the dungeon's grade or level cap (the engine refuses the tap otherwise)
  const frozen = itemFrozen(company, item);
  const upgradeBlock = !upgradeOpen(company) ? upgradeReason() : maxed ? `Capped: Lv ${GEAR_MAX_LEVEL} is the most gear can reach` : capWhy ? capWhy
    : bonesHave(company) < cost.bones ? `Need ${formatNumber(cost.bones - bonesHave(company))} more ${MONEY.bones}` : company.gold < cost.gold ? `Need ${formatNumber(cost.gold - company.gold)} more ${MONEY.gold}` : null;
  const nextOf = new Map(maxed ? [] : statRows(rescaleAffix({ ...item, level: item.level + 1 })));
  const stats: StatDelta[] = statRows(item).map(([stat, v]) => ({ label: STAT_SHORT[stat], from: `+${fmt(stat, v)}`, to: maxed ? undefined : `+${fmt(stat, nextOf.get(stat) ?? v)}`,
    color: item.affix?.stat === stat ? 'spd' : undefined }));
  const rerollCost = reforgeCost(item);
  const reforgeBlock = !open ? smithReason() : item.rarity === 'common' ? 'Commons hold no affix' : bonesHave(company) < rerollCost ? `Need ${formatNumber(rerollCost - bonesHave(company))} more ${MONEY.bones}` : null;
  const salvage = salvageValue(item);
  const salvageBlock = !open ? smithReason() : item.locked ? 'Unlock it first' : owner ? `Worn by ${monsterName(owner)}` : null;
  const sellBlock = item.locked ? 'Unlock it first' : owner ? `Worn by ${monsterName(owner)}` : null;
  const spares = mergeCandidates(company, item.uid);
  const nextRarity = RARITIES[RARITIES.indexOf(item.rarity) + 1];
  const mergeShown = spares.length >= 2 && !!nextRarity;
  const mergeBlock = !open ? smithReason() : nextRarity === 'absurd' && company.rank < UNLOCKS.absurdMerge ? `Absurd merges open at rank ${UNLOCKS.absurdMerge}`
    : nextRarity && !gearGradeOpen(company, nextRarity) ? whyCapped(company, 'gearGrade', nextRarity) ?? `${cap(nextRarity)} gear is over this dungeon's cap` : null; // E8
  const auditBlock = company.raid ? 'Not during a raid' : company.audit && company.audit.item !== item.uid ? 'Another audit is open' : null;
  return <div className="g6-item" data-item-sheet>
    <DetailPanel art={gearArt(item)} rarity={item.rarity} name={def.name} titleId="gx-item-title" stats={stats}
      meta={<><RarityWord rarity={item.rarity} /> · {cap(def.slot)} · <span className="v6-num">{`Lv ${item.level}`}</span> · {owner
        ? <><span className="g6-mini"><MonsterSprite look={owner.look} type={owner.type} /></span>Worn by {monsterName(owner)}</>
        : 'In storage'}{item.locked ? ' · Locked' : ''}{frozen ? <> · <b className="g6-pity" title="Over this dungeon's cap: kept, but it does not level until the cap rises">Frozen</b></> : null}</>}
      affix={item.affix ? <>Affix <b className="v6-num">+{fmt(item.affix.stat, item.affix.value)} {STAT_SHORT[item.affix.stat]}</b></> : undefined}
      action={forge ? <KitButton variant="primary" wide reason={upgradeBlock ?? undefined} onClick={() => act(c => levelItem(c, item.uid), 'level')}
        sub={maxed ? undefined : <Cost bones={cost.bones} gold={cost.gold} />}>Upgrade</KitButton> : undefined}>
      {def.description && <p className="g6-dim">{def.description}</p>}
      {forge && capWhy ? <LockChip what={capWhy} /> : forge && upgradeBlock && <p className="gx-why">{upgradeBlock}</p>}
      {forge && <SoftWallLine line={softWall(company, 'gear', item.uid).line} />}
    </DetailPanel>
    <div className="g6-actions">
      {forge && <KitButton reason={reforgeBlock ?? undefined} onClick={() => act(c => reforgeItem(c, item.uid), 'rankup')} sub={<Cost bones={rerollCost} />}>{item.affix ? `Reforge ${STAT_SHORT[item.affix.stat]}` : 'Add affix'}</KitButton>}
      {onAudit && isEarned(company, 'item_audits') && <KitButton reason={auditBlock ?? undefined} onClick={() => onAudit(item.uid)}
        sub={company.audit?.item === item.uid ? `Floor ${company.audit.floor} · continue` : `Mastery floor by floor${auditLabel(item) ? ` · ${auditLabel(item)}` : ''}${item.mastery ? ` · +${item.mastery}` : ''}`}>Internal audit</KitButton>}
      {forge && mergeShown && <KitButton reason={mergeBlock ?? undefined} onClick={() => act(c => mergeItems(c, item.uid), 'rankup')} sub={`3 copies → ${cap(nextRarity!)}`}>Merge</KitButton>}
      <KitButton onClick={() => act(c => toggleLock(c, item.uid), 'tap')}>{item.locked ? 'Unlock' : 'Lock'}</KitButton>
      {forge && <KitButton reason={salvageBlock ?? undefined} onClick={() => { onClose(); act(c => salvageItem(c, item.uid), 'coin'); }} sub={<Cost bones={salvage} />}>Salvage</KitButton>}
      <KitButton reason={sellBlock ?? undefined} onClick={() => { onClose(); act(c => sellItem(c, item.uid), 'coin'); }} sub={<Cost gold={itemValue(item)} />}>Sell</KitButton>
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
    else { act(c => bulkSalvage(c, tier).company, 'coin'); onNotice(`Salvaged ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(bones)} ${MONEY.bones}.`); }
  };
  return <section className="gx-clear" aria-label="Clear out spare gear">
    <header><span className="v6-label">Clear-out sale</span><small>Spare gear only: never worn or locked items. Lock anything you want to keep.</small></header>
    <ChipRow label="Rarity to clear">{CLEAR_TIERS.map(t => <Chip key={t.rarity} pressed={tier === t.rarity} onClick={() => { setTier(t.rarity); setConfirm(null); }}>{t.label}</Chip>)}</ChipRow>
    {confirm
      ? <div className="g6-clear-confirm"><p>{confirm === 'sell' ? `Sell ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(gold)} gold?` : `Salvage ${items.length} item${items.length === 1 ? '' : 's'} for ${abbreviate(bones)} ${MONEY.bones}?`} This can't be undone.</p>
          <KitButton onClick={() => run(confirm)}>Yes, {confirm} them</KitButton>
          <KitButton variant="outline" onClick={() => setConfirm(null)}>Cancel</KitButton></div>
      : <div className="g6-clear-actions">
          <KitButton reason={items.length ? undefined : 'Nothing spare at this rarity'} onClick={() => setConfirm('sell')} sub={<Cost gold={gold} />}>Sell {items.length}</KitButton>
          {isEarned(company, 'forge') && <KitButton reason={!smith ? `Salvage opens at rank ${UNLOCKS.blacksmith}` : items.length ? undefined : 'Nothing spare at this rarity'}
            onClick={() => setConfirm('salvage')} sub={smith ? <Cost bones={bones} /> : `Opens at rank ${UNLOCKS.blacksmith}`}>Salvage {items.length}</KitButton>}
        </div>}
  </section>;
}

/** Inventory cells drawn in the frame that opens Gear (two rows on a phone; the rest follow a frame later). */
const FIRST_CELLS = 12;
/** The stockroom holds 200 items (actions.ts sells the cheapest spare past it); old saves may hold more. */
export const STOCKROOM = 200;
type RarityFilter = 'any' | Rarity;
/** Redesign v2 (S4, Tommy's gear mock-up): the count line, Equip best, a ⋯ menu, slot chips and a Rarity dropdown over a gold-framed grid. */
interface GearFilter { slot: SlotFilter; rarity: RarityFilter; sort: SortKey }
const NO_FILTER: GearFilter = { slot: 'all', rarity: 'any', sort: 'rarity' };
/** The grid's order: filtered by slot and rarity, then sorted (rarity, level or newest; ties go to the newest). */
function filterItems(inventory: ItemInstance[], { slot, rarity, sort }: GearFilter): ItemInstance[] {
  const order = new Map(inventory.map((i, n) => [i.uid, n]));
  return inventory
    .filter(i => (slot === 'all' || gearDef(i.defId).slot === slot) && (rarity === 'any' || i.rarity === rarity))
    .sort((a, b) => {
      const r = RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity), l = b.level - a.level, n = order.get(b.uid)! - order.get(a.uid)!;
      return sort === 'rarity' ? r || l || n : sort === 'level' ? l || r || n : n;
    });
}
function Inventory({ company, items, filter, setFilter, worn, act, selected, onPick, onEquipBest, onMergeAll, onNotice, equipChanges }: {
  company: CompanyState; items: ItemInstance[]; filter: GearFilter; setFilter: (f: GearFilter) => void; worn: Map<string, MonsterInstance>; act: Act;
  selected: string | null; onPick: (uid: string) => void; onEquipBest: () => void; onMergeAll: () => void; onNotice: (m: string) => void; equipChanges: number;
}) {
  const { slot, rarity, sort } = filter;
  const setSlot = (v: SlotFilter) => setFilter({ ...filter, slot: v });
  const setRarity = (v: RarityFilter) => setFilter({ ...filter, rarity: v });
  const setSort = (v: SortKey) => setFilter({ ...filter, sort: v });
  const [limit, more] = usePaged(`${slot}:${rarity}:${sort}`); // v0.9.2 R-005: first 60 cells, then Show more
  // Perf (C10, change 20261225-claude-perf-001; the Crew pattern of docs/47 §8): the first open draws the cells a phone
  // shows, then the rest one frame later in a transition. In jsdom and server rendering (no ResizeObserver) all at once.
  const [warm, setWarm] = useState(() => !(typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (warm) return;
    const id = requestAnimationFrame(() => startTransition(() => setWarm(true)));
    return () => cancelAnimationFrame(id);
  }, [warm]);
  // The Blacksmith is one page: the Stockroom opens on three rows so the Forge and Treasury are close; "Show all" opens the rest.
  const [all, setAll] = useState(false);
  const drawn = !all ? FIRST_CELLS : warm ? limit : Math.min(limit, FIRST_CELLS);
  const total = company.inventory.length, full = total >= STOCKROOM, filtered = slot !== 'all' || rarity !== 'any';
  const present = RARITIES.filter(r => company.inventory.some(i => i.rarity === r));
  return <div className="g6-inventory">
    <ToolRow count={<span className="g6-count v6-num" data-full={full || undefined}>{filtered
      ? <>{items.length} of {total} items</>
      : <>{total} / {STOCKROOM} items{full ? <> · <b>Full</b></> : null}</>}</span>}>
      {/* Lead's rule (Q1 playtest): a diagnosed fix stands out. K1 (the lead, 2026-12-27): GO owns the only red, so the fix
          is the gold call (buy), not a second red beside GO. */}
      {total > 0 && <KitButton variant={equipChanges ? 'buy' : 'outline'} reason={company.raid ? 'Paused during a raid' : undefined} onClick={onEquipBest}
        aria-label={equipChanges ? `Equip best · ${equipChanges} better item${equipChanges === 1 ? '' : 's'} waiting` : 'Equip best gear'}>{equipChanges ? `Equip best · ${equipChanges}` : 'Equip best'}</KitButton>}
      <details className="gx-more">
        <summary aria-label="More gear actions"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /></summary>
        <div className="gx-more-pop">
          <ChipRow label="Sort">{SORTS.map(o => <Chip key={o.id} pressed={sort === o.id} onClick={() => setSort(o.id)}>{o.label}</Chip>)}</ChipRow>
          {isEarned(company, 'forge') && <KitButton wide reason={smithOpen(company) ? undefined : smithReason()} onClick={onMergeAll}
            sub={smithOpen(company) ? 'Three spare copies make one of the next rarity' : smithReason()}>Auto-merge</KitButton>}
          <ClearOut company={company} act={act} onNotice={onNotice} />
          <LockedChip company={company} ids={GEAR_FEATURES} />
        </div>
      </details>
    </ToolRow>
    {total > 0 && <ChipRow label="Slot">
      {SLOT_FILTERS.map(f => <Chip key={f.id} pressed={slot === f.id} onClick={() => setSlot(f.id)}>{f.label}</Chip>)}
      {/* The Rarity menu is the platform's own picker, dressed as the kit's menu chip (one tap, every phone's native list). */}
      <label className="k-chip is-menu gx-rarity" data-on={rarity !== 'any' || undefined}>
        <select value={rarity} onChange={e => setRarity(e.target.value as RarityFilter)} aria-label="Rarity">
          <option value="any">Rarity</option>
          {present.map(r => <option key={r} value={r}>{cap(r)}</option>)}
        </select>
        <svg className="k-caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </label>
    </ChipRow>}
    <div>{items.length ? <><TileGrid label="Items">{items.slice(0, drawn).map(i => {
      const m = worn.get(i.uid);
      return <GearTile key={i.uid} item={i} wearer={m} selected={selected === i.uid} onPick={onPick} />;
    })}</TileGrid>{all ? <ShowMore shown={Math.min(limit, items.length)} total={items.length} onMore={more} noun="items" />
      : items.length > FIRST_CELLS && <KitButton wide onClick={() => setAll(true)} data-show-all="">Show all {items.length} items</KitButton>}</>
      : total ? <p className="gx-note">Nothing matches. <button type="button" className="gx-link" onClick={() => setFilter({ ...filter, slot: 'all', rarity: 'any' })}>Show all</button></p>
      : <div className="gx-note gx-empty"><b>No gear yet</b><span>Heroes drop gear when your crew downs them{isUnlocked(company, 'treasury') ? ', and the Treasury sells chests' : ''}.</span></div>}</div>
  </div>;
}

/**
 * One Inventory tile: K1's ItemTile (art, "Lv 21", the affix diamond, the rarity letter, the wearer's face), named
 * "Lv 21 M, <name>, <Rarity>…" so its name starts with its visible text (WCAG 2.5.3). The lock rides in as an overlay.
 */
export function GearTile({ item: i, wearer: m, selected, onPick }: { item: ItemInstance; wearer?: MonsterInstance; selected: boolean; onPick: (uid: string) => void }) {
  const strip = m?.look ? monsterStripUrl(m.look) : undefined;
  return <ItemTile art={gearArt(i)} level={i.level} rarity={i.rarity} name={`${gearDef(i.defId).name}${i.locked ? ', locked' : ''}`} selected={selected} onClick={() => onPick(i.uid)}
    wearer={m ? (strip ? <span className="k-strip" style={{ backgroundImage: `url("${strip}")`, ...fitStripStyle('monsters', m.look, 'idle') }} /> : <MonsterSprite look={m.look} type={m.type} />) : undefined} /* A1: a true-scale look fills the badge */
    wearerName={m ? monsterName(m) : undefined}>
    {i.locked && <span className="gx-lock-badge" aria-hidden="true"><LockGlyph /></span>}
  </ItemTile>;
}

/** The kit draws art from a URL; GearIcon (its own frame) only where an item has no icon file. */
const gearArt = (i: ItemInstance) => gearIconUrl(i.defId) ?? <GearIcon defId={i.defId} rarity={i.rarity} />;
// ---------- forge ----------
function Forge({ company, worn, act, onPick, onNotice = () => {} }: { company: CompanyState; worn: Map<string, MonsterInstance>; act: Act; onPick: (uid: string) => void; onNotice?: (m: string) => void }) {
  if (!upgradeOpen(company)) return <section className="gx-locked" aria-label="Forge locked">
    <LockGlyph />
    <h3>The Forge is closed</h3>
    <p>{smithReason()}. Unlocks upgrading with {MONEY.bones}, reforging affixes, salvaging gear for {MONEY.bones}, merging three of a kind and Auto-merge.</p>
    <p className="g6-dim">You can still equip, lock and sell gear, and open chests in the Treasury.</p>
  </section>;
  const priority = ownerPriority(company);
  const rows = company.inventory.filter(i => worn.has(i.uid))
    .sort((a, b) => priority.indexOf(worn.get(a.uid)!.uid) - priority.indexOf(worn.get(b.uid)!.uid) || gearDef(a.defId).slot.localeCompare(gearDef(b.defId).slot));
  // Package B (docs/proposals/pkg-B §8): one bulk control. Max is "Optimise and upgrade": better spares go on first,
  // then bones go round the worn gear, front-line staff first, one level a pass. The per-item rows stay, folded.
  const quote = (size: BulkSize): BulkQuote => {
    const p = planForge(company, size, { optimise: size === 'max' });
    const cost = <>{priceText(p.bones, p.gold)}</>;
    if (!rows.length) return { line: 'Nobody is wearing anything yet.', commit: 'Upgrade', reason: 'Try Auto-equip best gear first' };
    if (!p.upgradable) return { line: 'Every worn item is at level 100.', commit: 'Upgrade', reason: 'Nothing left to upgrade' };
    if (size === 'all') {
      const short = p.shortBones ? `Need ${abbreviate(p.shortBones)} more ${MONEY.bones} · try Max` : p.shortGold ? `Need ${abbreviate(p.shortGold)} more gold · try Max` : null;
      return { line: <><b>All: +1 on all {p.items} worn items</b> · {cost}</>, commit: `Upgrade all ${p.items}`, sub: cost, reason: short };
    }
    if (!p.levels) {
      // Tommy: never a price above the wallet as the offer; say what one level needs instead.
      const one = cheapest(rows), needBones = Math.max(0, one.bones - bonesHave(company)), needGold = Math.max(0, one.gold - company.gold);
      const need = merged() ? `${formatNumber(needBones + needGold)} more ${MONEY.gold}` : [needBones ? `${formatNumber(needBones)} more ${MONEY.bones}` : '', needGold ? `${formatNumber(needGold)} more ${MONEY.gold}` : ''].filter(Boolean).join(' and ');
      return { line: <>One level becomes affordable at {priceText(one.bones, one.gold)}: {need} to go.</>, commit: size === 'max' ? 'Optimise and upgrade' : 'Upgrade', reason: `${need} for one level · raids and salvage pay it` };
    }
    const swaps = p.swaps ? ` · ${p.swaps} better spare${p.swaps === 1 ? '' : 's'} put on first` : '';
    return { line: <><b>{size === 'max' ? 'Max: ' : ''}+{p.levels} level{p.levels === 1 ? '' : 's'}</b> on {p.items} item{p.items === 1 ? '' : 's'} · {cost}{swaps}</>,
      commit: size === 'max' ? `Optimise and upgrade · +${p.levels}` : `Upgrade +${p.levels}`, sub: <>{cost} · front-line staff first</> };
  };
  return <section className="g6-forge" aria-label="Forge">
    <h3 className="gx-h">Upgrade worn gear <small>front-line staff first</small></h3>
    <p className="bk-note" data-forge-explain>The Forge raises the level of gear your monsters wear: each level adds a few percent to the item&apos;s stats. {merged() ? 'It costs gold.' : 'It costs bones (from salvaging spare gear and from raids) and a little gold.'}</p>
    {!smithOpen(company) && <p className="g6-dim" data-forge-partial>Upgrades are open: spend your {MONEY.bones} here. Reforging, salvaging and merging open at {rankTitle(UNLOCKS.blacksmith)} (rank {UNLOCKS.blacksmith}).</p>}
    {!rows.length && <p className="gx-note">Nobody is wearing anything. Try Auto-equip best gear.</p>}
    {rows.length > 0 && <BulkControl room="forge" sizes={['1', '10', 'max', 'all']} initial="max" label="How much to upgrade" quote={quote}
      onCommit={size => {
        const p = planForge(company, size, { optimise: size === 'max' });
        act(c => applyForge(c, size, { optimise: size === 'max' }), 'level');
        if (p.levels) onNotice(`Forge: +${p.levels} level${p.levels === 1 ? '' : 's'} on ${p.items} item${p.items === 1 ? '' : 's'} for ${priceText(p.bones, p.gold)}${p.swaps ? `, ${p.swaps} better spare${p.swaps === 1 ? '' : 's'} put on first` : ''}.`);
      }} />}
    {rows.length > 0 && <details className="bk-fold" data-forge-one>
      <summary>Upgrade one item instead · {rows.length} worn</summary>
      <ul className="g6-forge-list">{rows.map(i => {
        const m = worn.get(i.uid)!, cost = upgradeCost(i), maxed = i.level >= GEAR_MAX_LEVEL;
        const capWhy = capReason(company, i); // E8
        const wall = softWall(company, 'gear', i.uid).line; // E1b
        const can = !maxed && !capWhy && bonesHave(company) >= cost.bones && company.gold >= cost.gold;
        return <li key={i.uid} className="g6-forge-row" style={rarityStyle(i.rarity)}>
          <button type="button" className="g6-forge-item" onClick={() => onPick(i.uid)} aria-label={`${gearDef(i.defId).name} details`}>
            <GearIcon defId={i.defId} rarity={i.rarity} />
            <span className="g6-forge-copy"><b>{gearDef(i.defId).name}</b><small><span className="g6-mini"><MonsterSprite look={m.look} type={m.type} /></span>{monsterName(m)} · Lv {i.level}</small>
              {wall && <small className="k-softwall" data-soft-wall>{wall}</small>}{/* inside the row's button: phrasing content, so not SoftWallLine's <p> */}</span>
          </button>
          <button type="button" className="g6-btn compact" disabled={!can} onClick={() => act(c => levelItem(c, i.uid), 'level')} aria-label={`Upgrade ${gearDef(i.defId).name}`}>
            {maxed ? <span>Max</span> : capWhy ? <><span>Capped</span><small>{capWhy}</small></> : <><span>Upgrade</span><Cost bones={cost.bones} gold={cost.gold} /></>}
          </button>
        </li>;
      })}</ul>
    </details>}
  </section>;
}
const cheapest = (items: ItemInstance[]) => items.filter(i => i.level < GEAR_MAX_LEVEL).map(upgradeCost).sort((a, b) => a.bones - b.bones)[0] ?? { bones: 0, gold: 0 };

// ---------- treasury ----------
function Treasury({ company, onOpen }: { company: CompanyState; onOpen: (id: ChestId, n: number) => void }) {
  const gradeCap = gearGradeCap(company), gradeWhy = whyCapped(company, 'gearGrade'); // E8: say it before the player opens a chest
  return <section className="g6-treasury" aria-label="Treasury">
    <h3 className="gx-h">Chests <small>gear, paid in gold or gems</small></h3>
    <div className="g6-chests">{CHESTS.map(chest => {
      const price = chestPrice(company, chest.id);
      const have = chest.currency === 'gold' ? company.gold : company.gems;
      const left = pityLeft(company, chest);
      // Package B (docs/proposals/pkg-B §8): the Supply Crate opens ×1, ×10 or Max, each crate exactly as one opening.
      const bulk = chest.currency === 'gold';
      const quote = (size: BulkSize): BulkQuote => {
        const p = planChests(company, chest.id, size);
        const items = p.n * chest.items;
        if (!p.n) return { line: <>Each {chest.name} costs {formatNumber(price)} {currencyLabel(chest.currency, { lower: true })}.</>, commit: `Open ${chest.name}`, reason: `Need ${formatNumber(price - have)} more ${currencyLabel(chest.currency, { lower: true })}` };
        return { line: <><b>{size === 'max' ? 'Max: ' : ''}{p.n} crate{p.n === 1 ? '' : 's'}</b> · {items} items · {abbreviate(p.cost)} gold</>,
          commit: <>{p.n > 1 ? `Open ${p.n} ${chest.name}s` : `Open ${chest.name}`} · <Cost gold={p.cost} /></>, /* the visible text is the button's name (axe label-in-name) */ reason: p.short ? `Need ${abbreviate(p.short)} more gold${size === '10' ? ' · try Max' : ''}` : null };
      };
      return <article key={chest.id} className="g6-chest-card" data-chest={chest.id}>
        <ChestArt id={chest.id} />
        <div className="g6-chest-copy">
          <span className="g6-rarity">{CHEST_TAG[chest.id]}</span>
          <h4>{chest.name}</h4>
          <p className="v6-num">{chest.items} items · {guaranteeText(chest)}</p>
          {gradeCap && <p className="g6-pity">Pays up to {cap(gradeCap)} gear here.</p>}{/* the chip below says when it rises (E8 copy note) */}{/* E8: grantItem clamps new items to the dungeon's grade */}
          {gradeWhy && <LockChip what={gradeWhy} />}
          {left !== null && <p className="g6-pity v6-num">Guaranteed Legendary within {left} chest{left === 1 ? '' : 's'}</p>}
        </div>
        {bulk ? <div className="g6-chest-bulk"><BulkControl room={`chest-${chest.id}`} sizes={['1', '10', 'max']} initial="max" label={`How many ${chest.name}s`} quote={quote}
            onCommit={size => onOpen(chest.id, planChests(company, chest.id, size).n)} /></div>
          : <button type="button" className="g6-btn" disabled={have < price} onClick={() => onOpen(chest.id, 1)}>
          <span>{`Open ${chest.name}`}</span><Cost gems={price} />
          {have < price && <small>Need {abbreviate(price - have)} more {chest.currency}</small>}
        </button>}
      </article>;
    })}</div>
  </section>;
}

/** Package B: a ×N opening shows every item at once in a grid, with a one-line summary. */
export function RevealGrid({ name, count, items, onEquip, onClose }: { name: string; count: number; items: ItemInstance[]; onEquip: () => void; onClose: () => void }) {
  // Package D prototype 07: a takeover of the one queue, answering the player's tap.
  const title = useRef<HTMLHeadingElement>(null);
  const rare = items.filter(i => RARITIES.indexOf(i.rarity) >= RARITIES.indexOf('rare')).length;
  const order = [...items].sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity));
  return <Takeover id="reveal:treasury" open origin="player" onBack={onClose} initial={title} label={`${count} ${name}s opened`} className="bk-reveal" data-reveal-grid>
    <h2 ref={title} tabIndex={-1} className="ds-takeover-title v10-dialog-title">{count} {name}s</h2>
    <p className="bk-reveal-sum">{items.length} items · {rare} rare or better · all in the stockroom</p>
    <ul className="bk-reveal-grid">{order.map((i, n) => <li key={i.uid} data-rarity={i.rarity} style={{ ...rarityStyle(i.rarity), animationDelay: `${Math.min(n, 30) * 40}ms` }}>
      <GearIcon defId={i.defId} rarity={i.rarity} /><small>{i.rarity}</small><b>{gearDef(i.defId).name}</b>
    </li>)}</ul>
    <div className="ds-takeover-cta bk-reveal-actions">
      <button type="button" className="ds-btn ds-btn--primary ds-press" onClick={() => { onEquip(); onClose(); }}>Equip best</button>
      <button type="button" className="ds-btn ds-btn--secondary ds-press" onClick={onClose}>Done</button>
    </div>
  </Takeover>;
}

// ---------- hero gear (E9's engine/heroRoster.ts, behind the rival ladder) ----------
/** A hero's name from the Field Agent roster (the card id if the roster has lost it). */
const heroName = (c: CompanyState, card: string) => c.siteVisits?.roster?.find(a => a.card === card)?.name ?? card;
const pct = (n: number) => `+${n.toFixed(n < 10 ? 1 : 0)}%`;
const goldShort = (c: CompanyState, cost: number) => (c.gold < cost ? `Need ${formatNumber(cost - c.gold)} more ${MONEY.gold}` : null);
/** The next design for a slot: the hero's pieces walk the slot's designs in order, so a second weapon is a new one. */
function heroDef(c: CompanyState, slot: Slot) {
  const defs = CONTENT.gear.filter(g => g.slot === slot);
  return defs[heroGear(c).filter(i => gearDef(i.defId).slot === slot).length % defs.length]!;
}
/**
 * Hero gear: the Field Agents' own items, apart from the Stockroom (never equipped on monsters, salvaged, merged or
 * stolen). Each row upgrades with gold; the forge makes a new piece. Equipping is on the hero's sheet in the Tavern.
 * No deep-red here: the page's one primary stays with the Stockroom or the Forge.
 */
function HeroGear({ company, act, onPick }: { company: CompanyState; act: Act; onPick: (uid: string) => void }) {
  const [slot, setSlot] = useState<Slot>('weapon');
  const [rarity, setRarity] = useState<Rarity>('common');
  const items = heroGear(company);
  const forgeCost = heroForgeCost(company, rarity);
  const def = heroDef(company, slot);
  return <>
    {items.length
      ? <ul className="g6-forge-list" aria-label="Hero gear">{items.map(i => {
        const who = wornByHero(company, i.uid), cost = heroUpgradeCost(company, i), maxed = i.level >= GEAR_MAX_LEVEL;
        const name = gearDef(i.defId).name;
        return <li key={i.uid} className="g6-forge-row" style={rarityStyle(i.rarity)} data-hero-item={i.uid}>
          <button type="button" className="g6-forge-item" onClick={() => onPick(i.uid)} aria-label={`${name} details`}>
            <GearIcon defId={i.defId} rarity={i.rarity} />
            <span className="g6-forge-copy"><b>{name}</b><small>{who ? `Worn by ${heroName(company, who)}` : 'Not worn'} · Lv {i.level} · {pct(heroItemPct(i))} power</small></span>
          </button>
          <button type="button" className="g6-btn compact" disabled={maxed || company.gold < cost} onClick={() => act(c => upgradeHeroGear(c, i.uid), 'level')} aria-label={`Upgrade ${name}`}>
            {maxed ? <span>Max</span> : <><span>Upgrade</span><Cost gold={cost} /></>}
          </button>
        </li>;
      })}</ul>
      : <p className="g6-dim">No hero gear yet. Forge a piece, then put it on a hero from their sheet in the Tavern.</p>}
    {/* One row, as the Stockroom's: slot chips, then the rarity in the platform's own picker (seven chips do not fit a phone). */}
    <ChipRow label="Hero gear to forge">{SLOTS.map(s => <Chip key={s} pressed={slot === s} onClick={() => setSlot(s)}>{cap(s)}</Chip>)}
      <label className="k-chip is-menu gx-rarity" data-on>
        <select value={rarity} onChange={e => setRarity(e.target.value as Rarity)} aria-label="Rarity to forge">
          {RARITIES.map(r => <option key={r} value={r}>{cap(r)}</option>)}
        </select>
        <svg className="k-caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </label>
    </ChipRow>
    <KitButton wide reason={company.raid ? 'Not during a raid' : goldShort(company, forgeCost) ?? undefined} sub={<Cost gold={forgeCost} />}
      onClick={() => act(c => forgeHeroGear(c, def.id, rarity), 'rankup')} data-hero-forge>{`Forge ${cap(rarity)} ${def.name}`}</KitButton>
  </>;
}
/** The one sheet in hero mode: Upgrade (gold) only; no salvage, merge, lock or audit (hero gear has none). */
function HeroItemSheet({ company, item, act }: { company: CompanyState; item: ItemInstance; act: Act }) {
  const def = gearDef(item.defId), who = wornByHero(company, item.uid), maxed = item.level >= GEAR_MAX_LEVEL, cost = heroUpgradeCost(company, item);
  const block = maxed ? `Capped: Lv ${GEAR_MAX_LEVEL} is the most gear can reach` : company.raid ? 'Not during a raid' : goldShort(company, cost);
  const stats: StatDelta[] = [{ label: 'Hero power', from: pct(heroItemPct(item)), to: maxed ? undefined : pct(heroItemPct({ ...item, level: item.level + 1 })) }];
  return <div className="g6-item" data-item-sheet data-hero-sheet>
    <DetailPanel art={gearArt(item)} rarity={item.rarity} name={def.name} titleId="gx-item-title" stats={stats}
      meta={<><RarityWord rarity={item.rarity} /> · {cap(def.slot)} · <span className="v6-num">{`Lv ${item.level}`}</span> · {who ? `Worn by ${heroName(company, who)}` : 'Not worn'}</>}
      action={<KitButton variant="primary" wide reason={block ?? undefined} onClick={() => act(c => upgradeHeroGear(c, item.uid), 'level')}
        sub={maxed ? undefined : <Cost gold={cost} />}>Upgrade</KitButton>}>
      <p className="g6-dim">Hero gear is for your Field Agents on the rival ladder. Put it on a hero from their sheet in the Tavern.</p>
    </DetailPanel>
  </div>;
}

// ---------- screen ----------
export function GearScreen({ company, act, onNotice = () => {}, initialTab = 'inventory', initialItem = null }: {
  company: CompanyState; act: Act; onNotice?: (message: string) => void; initialTab?: GearTab; initialItem?: string | null;
}) {
  const [storeOpen, setStoreOpen] = useState(false); // E5: the Store drill-in inside the Treasury
  // K1 Phase 3.1 (one back): the Store drill-in is on the back stack, so the GO bar's ‹ Back (and the phone's) closes it;
  // its own "‹ Treasury" is the kit TitleBar, which K1 hides under the GO bar.
  useBack(storeOpen, () => setStoreOpen(false));
  // The one sheet: an item's file, or its audit running inside the same sheet (never a sheet on a sheet).
  const [sheet, setSheet] = useState<{ uid: string; mode: 'item' | 'audit' | 'hero' } | null>(initialItem ? { uid: initialItem, mode: 'item' } : null);
  const [reveal, setReveal] = useState<{ chest: ChestId; items: ItemInstance[] } | null>(null);
  const pending = useRef<{ chest: ChestId; opened: number; before: Set<string>; n: number } | null>(null);
  const [grid, setGrid] = useState<{ chest: ChestId; count: number; items: ItemInstance[] } | null>(null); // Package B ×N reveal
  // Playtest audit: a double-tap still bought two chests (the first purchase settled between the taps), so the
  // Treasury stays busy until the reveal is closed; a purchase that never lands releases it after a moment.
  const busy = useRef(false);
  const closeReveal = () => { busy.current = false; setReveal(null); setGrid(null); };
  const worn = useMemo(() => wearers(company), [company]);
  // The diagnosed fix: better spares are waiting (advice.ts uses the same read). Never during a raid.
  const equipChanges = useMemo(() => { if (company.raid) return 0; try { return autoEquip(company).changes.length; } catch { return 0; } }, [company]);
  const item = sheet ? (sheet.mode === 'hero' ? heroGear(company) : company.inventory).find(i => i.uid === sheet.uid) ?? null : null;
  const [filter, setFilter] = useState<GearFilter>(NO_FILTER);
  const items = useMemo(() => filterItems(company.inventory, filter), [company.inventory, filter]);
  // A link to a section ("Show me" the Forge, the Treasury) scrolls the one page to it. S5's NavTarget `section`
  // (V04App) scrolls to `data-section` instead: stockroom, forge, hero-gear, audits, treasury.
  useEffect(() => {
    if (initialTab === 'inventory') return;
    const id = requestAnimationFrame(() => document.getElementById(`bs-${initialTab}`)?.scrollIntoView?.({ block: 'start', behavior: 'auto' }));
    return () => cancelAnimationFrame(id);
  }, [initialTab]);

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
  const pick = (uid: string) => setSheet({ uid, mode: 'item' });
  // The strongest item is the one worth auditing first (mastery lifts stats past level 100).
  const auditPick = useMemo(() => [...company.inventory].sort((x, y) => effectiveLevel(y) - effectiveLevel(x))[0] ?? null, [company.inventory]);
  // The page's one stand-out call (gold since K1's one-red pass; GO owns the only red): Equip best when better spares
  // wait (the diagnosed fix), else the Forge's upgrade.
  const red: 'stockroom' | 'forge' = equipChanges > 0 ? 'stockroom' : 'forge';
  // E6: the Dungeon 1 walkthrough is the only voice until its end; Gear waits (introAllows is true for every other company).
  if (!introAllows(company, 'gear_screen')) return <div className="v4-screen g6-screen gx" data-intro-hidden>
    <div className="gx-note gx-empty"><b>Gear opens after the walkthrough</b><span>Finish Dungeon 1 first. Heroes drop gear when your crew downs them.</span></div>
  </div>;
  // E5: the Store is a drill-in inside the Treasury; while it is open it is the page, and "‹ Treasury" goes back.
  if (storeOpen) return <div className="v4-screen g6-screen gx" data-page="store"><StoreScreen company={company} onBack={() => setStoreOpen(false)} /></div>;
  // The six-buildings plan (Tommy, 2026-12-27): the Blacksmith is everything gear on one scrolling page, in sections.
  return <div className="v4-screen g6-screen gx" data-page="blacksmith">
    <BuildingExpand company={company} act={act} building="blacksmith" name="Blacksmith" />{/* K1, building levels (docs/92): renders nothing until the engine is registered (buildingLevels) */}
    <section id="bs-inventory" data-section="stockroom" aria-labelledby="bs-h-stockroom" data-red={red === 'stockroom' || undefined}>
      <h2 className="gx-h" id="bs-h-stockroom">Stockroom</h2>
      <Inventory company={company} items={items} filter={filter} setFilter={setFilter} equipChanges={equipChanges} worn={worn} act={act} selected={null} onPick={pick} onEquipBest={equipBest} onMergeAll={mergeAll} onNotice={onNotice} />
    </section>
    {isUnlocked(company, 'forge') && <section id="bs-forge" data-section="forge" aria-labelledby="bs-h-forge" data-red={red === 'forge' || undefined}>
      <h2 className="gx-h" id="bs-h-forge">Forge {!smithOpen(company) && <small>{smithReason()}: merging, reforging and salvage</small>}</h2>
      <Preview company={company} id="forge"><Forge company={company} worn={worn} act={act} onPick={pick} onNotice={onNotice} /></Preview>
    </section>}
    {featureOn('rivalLadder') && <section id="bs-heroes" data-section="hero-gear" aria-labelledby="bs-h-heroes">
      <h2 className="gx-h" id="bs-h-heroes">Hero gear <small>for your Field Agents, paid in {MONEY.gold}</small></h2>
      <HeroGear company={company} act={act} onPick={uid => setSheet({ uid, mode: 'hero' })} />
    </section>}
    {isUnlocked(company, 'item_audits') && <section id="bs-audits" data-section="audits" aria-labelledby="bs-h-audits">
      <h2 className="gx-h" id="bs-h-audits">Audits <small>mastery past level 100</small></h2>
      {company.audit
        ? <KitButton wide onClick={() => setSheet({ uid: company.audit!.item, mode: 'audit' })} sub={`Floor ${company.audit.floor} · tap to continue`}>Audit in progress</KitButton>
        : auditPick && <KitButton wide reason={company.raid ? 'Not during a raid' : undefined} onClick={() => setSheet({ uid: auditPick.uid, mode: 'audit' })}
          sub={`${gearDef(auditPick.defId).name} · Lv ${effectiveLevel(auditPick)}`}>Audit your best item</KitButton>}
    </section>}
    {isUnlocked(company, 'treasury') && <section id="bs-treasury" data-section="treasury" aria-labelledby="bs-h-treasury">
      <h2 className="gx-h" id="bs-h-treasury">Treasury</h2>
      <StoreEntryRow company={company} onOpen={() => setStoreOpen(true)} />{/* renders nothing while the store switch is off */}
      {isUnlocked(company, 'contracts') && <Preview company={company} id="contracts"><HiringContractCard company={company} act={act} /></Preview>}
      <Preview company={company} id="treasury"><Treasury company={company} onOpen={open} /></Preview>
    </section>}
    <LockedChip company={company} ids={GEAR_FEATURES} />
    <Drawer open={!!sheet && !!item} onClose={() => setSheet(null)} title={sheet?.mode === 'audit' ? 'Internal audit' : sheet?.mode === 'hero' && item ? 'Hero gear' : item ? 'Item file' : ''} wide={sheet?.mode === 'audit'}>
      {sheet?.mode === 'item' && item && <ItemSheet company={company} item={item} owner={worn.get(item.uid)} act={act} onClose={() => setSheet(null)} onAudit={uid => setSheet({ uid, mode: 'audit' })} />}
      {sheet?.mode === 'hero' && item && <HeroItemSheet company={company} item={item} act={act} />}
      {sheet?.mode === 'audit' && item && <AuditView company={company} act={act} itemUid={company.audit?.item ?? item.uid} onClose={() => setSheet(null)} />}
    </Drawer>
    {/* v0.8 WP-06: ChestReveal replaced by the shared RewardReveal (see the effect above). */}
    {grid && <RevealGrid name={CHESTS.find(c => c.id === grid.chest)?.name ?? 'Chest'} count={grid.count} items={grid.items} onEquip={equipBest} onClose={closeReveal} />}
  </div>;
}
