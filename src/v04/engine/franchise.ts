import { SHAPE_TEXT, isShapeId, topologyOf, trapRunsOn, type BoardLayout, type ShapeId } from './board';
import { addTrapCost, boardHit, raidPot, trapDamagePct } from './data05';
import { talentBonus } from './talents';
import { DIVISION_TILE_IDS, FRANCHISE_TILE_IDS, TILE_IDS, TRAP_IDS, type FranchiseTileId, type TileId, type TrapId } from './types';
import { FRANCHISE_TILE_TEXT } from './franchiseText';
import { fitTemps, layoutKey, layoutOf, type BoardTile, type DungeonState } from './dungeon'; // fitTemps: Rex fuzz F1 (call-time only; no init cycle)
/** v0.12: what the route of a floor plan depends on (its shape joined the slot count and corridor setting). */
export type Plan = Pick<DungeonState, 'tiles' | 'chords' | 'shape'>;
import type { CompanyState } from './company';
import type { RaidState } from './raid';
import type { Hero } from './heroes';
import { perkPermits } from './stars'; // Package A 05: review perks (seam)

export { FRANCHISE_TILE_TEXT };

/**
 * v0.8 Franchise Builder (design docs/superpowers/specs/2026-12-23-v08-franchise-builder-design.md).
 *
 * The player architects each dungeon's floor plan. The board SHAPE stays generated (the outer ring plus two shortcut
 * chords from board.ts); the player arranges TILES on its slots. Slot 0 is START and never moves; the boss rooms are
 * alarm-driven (they sit off the route), so they are fixed by construction.
 *
 * - The layout IS `DungeonState.tiles` (one tile per slot). `DungeonState.franchise` records the starting layout
 *   ("standard floor plan") the first time the player edits; a dungeon nobody edited has no record and plays exactly
 *   as before.
 * - Opening a dungeon (the franchise fee) grants the standard kit (the generated tiles) and a permit allowance. Extra
 *   components cost permits first, then gold. Permits are a per-dungeon design budget: fully refundable, never
 *   transferable, and the same for every player at a given dungeon (the fair budget PvP will need).
 * - Every edit is locked while that dungeon is being raided, and every edit is refused if it would add a layout problem.
 * - Adjacent tiles on the route form synergies (`synergiesOf`), which raid.ts applies through the small helpers below.
 * - Layouts export to a short, versioned, checksummed code for sharing (`exportLayout` / `importLayout`).
 *
 * Every function is pure and throws a readable Error.
 */

// ---------- tuning (every number in one place; see the design doc for the reasoning) ----------
export const FRANCHISE = {
  /** Permits granted with dungeon n: base + perDungeon × (n − 1), capped. */
  permitsBase: 5, permitsPerDungeon: 1, permitsMax: 16,
  /** Gold for each permit a component needs once the allowance is spent: base × growth^(n − 1) (tracks addTrapCost). */
  goldPerPermitBase: 40, goldPerPermitGrowth: 1.45,
  /** Removing a bought component returns all of its permits and this share of the gold paid. */
  goldRefundPct: 50,
  /** Fit-out: one level for `fitPermits` permits, at most `fitCap` levels per tile from permits (gold upgrades are separate). */
  fitPermits: 1, fitCap: 3,
  /** Franchise fee in gold when a new dungeon opens, as a percent of its first raid pot. 0 = the clear is the fee. */
  feePotPct: 0,
  /** Minimum tiles of a kind (never more than the standard floor plan had): rooms to fight in, a cash office, the fire code. */
  minimum: { minion_room: 3, vault: 1, campfire: 2, shrine: 2, card_shrine: 1 } as Partial<Record<TileId, number>>,
  /**
   * Maximum tiles of a kind (never fewer than the standard floor plan had). v0.9.2 R-024 (VERA-01/-07, Decision 1):
   * build sites and memos are capped too, because each is a free permanent level roll per raid. A floor plan saved
   * over a cap before v0.9.2 keeps working and keeps its tiles, but cannot add more (`growsPastMaximum`).
   */
  maximum: { vault: 4, break_room: 2, records: 2, furnace: 2, build: 3, memo: 2 } as Partial<Record<TileId, number>>,
  /** The slots right after START may not hold a campfire or a shrine (the generator's gentle-opening rule). */
  lobbySlots: 2,
  /** Supervisor gold: +pct per active synergy, capped. v0.10 R-025: per distinct synergy type (8 types, so the cap is a mix). */
  incomePctPerSynergy: 2, incomeMaxPct: 16,
  /** v0.10 R-025 fire code (MARCUS-15): at most this many traps in a row along any corridor. */
  trapsInRowMax: 2,
} as const;
export const SYNERGY_TUNING = {
  /**
   * Chain reaction: the strongest neighbouring trap also fires at this percent of its own damage. v0.10 R-025: 50 → 25,
   * one neighbour. v0.10.3 (docs/44 §5): back to 50, still one neighbour and the fire code: at 25 a free rearrangement
   * at Dungeon 5 gained nothing (0 points; 35 and 40 also under +3), at 50 it gains about +8 to +10.
   */
  chainPct: 50,
  /** Security detail: a lost raid's gold theft is multiplied by this. */
  theftMult: 0.5,
  /** Warm shift: standing staff heal this percent of max HP after a fight in the room. */
  warmHealPct: 25,
  /** Forge-heated: trap damage +pct. */
  forgePct: 30,
  /** Rested staff: monster stats +pct in the room. */
  restedPct: 10,
  /** Research library: extra cards at the card shrine. */
  libraryCards: 1,
  /** Foundry floor: extra build options at the build site. */
  foundryOptions: 1,
  /** Records Room landing: every party blessing drops by this. */
  recordsBuffDrain: 5,
  /** Furnace landing: percent of max HP (never below 1 HP), plus burn. */
  furnaceScorchPct: 4,
} as const;

const fail = (message: string): never => { throw new Error(message); };
const LOCK = 'The floor plan is locked during a raid. Finish the raid first.';

// ---------- the franchise record ----------
/** Saved on a dungeon the first time its floor plan is edited. */
export interface FranchiseRecord {
  v: 1;
  /** The starting ("standard") floor plan as slot codes (see `tileCode`): what Reset restores. */
  standard: string;
  /**
   * v0.9 Remodel (R-2): the stockroom. Levels of rooms and traps taken off the plan (gold and build-site levels; fit-out
   * levels refund their permits instead), highest first. The next room or trap placed here comes out at that level, so
   * a remodel never destroys a level. Absent = empty.
   */
  stock?: Partial<Record<StockKind, number[]>>;
}
export type StockKind = 'minion_room' | 'trap';
const STOCK_KINDS: readonly StockKind[] = ['minion_room', 'trap'];
/** The stockroom keeps at most this many levels per kind (far above any plan's rooms or traps). */
const STOCK_MAX = 64;
/** The level a tile leaves in the stockroom when taken off the plan (1 = nothing worth keeping). */
export const stockLevelOf = (t: BoardTile): number => (t.kind === 'minion_room' || t.kind === 'trap' ? Math.max(1, t.level - (t.fit ?? 0)) : 1);
/** Put a removed tile's level in the stockroom. */
export function stockIn(rec: FranchiseRecord, tile: BoardTile): FranchiseRecord {
  const level = stockLevelOf(tile);
  if (level <= 1 || (tile.kind !== 'minion_room' && tile.kind !== 'trap')) return rec;
  const list = [...(rec.stock?.[tile.kind] ?? []), level].sort((a, b) => b - a).slice(0, STOCK_MAX);
  return { ...rec, stock: { ...rec.stock, [tile.kind]: list } };
}
/** Take the best stocked level for a new room or trap (1 if none). */
export function stockOut(rec: FranchiseRecord, kind: TileId): { rec: FranchiseRecord; level: number } {
  if (kind !== 'minion_room' && kind !== 'trap') return { rec, level: 1 };
  const list = rec.stock?.[kind] ?? [];
  if (!list.length) return { rec, level: 1 };
  const [level, ...rest] = list;
  const stock = { ...rec.stock, [kind]: rest };
  if (!rest.length) delete stock[kind];
  return { rec: Object.keys(stock).length ? { ...rec, stock } : (({ stock: _s, ...r }) => r)(rec), level: level! };
}
/** Levels waiting in the stockroom, by kind. */
export const stockOf = (d: DungeonState): Record<StockKind, number[]> => ({ minion_room: [...(d.franchise?.stock?.minion_room ?? [])], trap: [...(d.franchise?.stock?.trap ?? [])] });
export const isFranchiseTile = (kind: TileId): kind is FranchiseTileId => (FRANCHISE_TILE_IDS as readonly string[]).includes(kind);
const isDivisionKind = (kind: TileId) => (DIVISION_TILE_IDS as readonly string[]).includes(kind);
const ALL_KINDS: readonly TileId[] = [...TILE_IDS, ...DIVISION_TILE_IDS, ...FRANCHISE_TILE_IDS];

// ---------- slot codes (one character per slot; also the shareable layout format) ----------
const KIND_CODE: Record<Exclude<TileId, 'trap'>, string> = {
  start: 'S', minion_room: 'M', vault: 'V', campfire: 'F', shrine: 'H', build: 'B', card_shrine: 'C', memo: 'O', corridor: '.',
  sorting: 'P', dead_letter: 'D', walk_in: 'W', grill: 'G', break_room: 'K', records: 'R', furnace: 'U',
};
const CODE_KIND = new Map<string, Exclude<TileId, 'trap'>>(Object.entries(KIND_CODE).map(([k, v]) => [v, k as Exclude<TileId, 'trap'>]));
/** One slot as a character: a letter per kind, '1'–'6' for the six trap types. */
export const tileCode = (t: Pick<BoardTile, 'kind' | 'trap'>): string => (t.kind === 'trap' ? String(Math.max(0, TRAP_IDS.indexOf(t.trap ?? 'spikes')) + 1) : KIND_CODE[t.kind] ?? '.');
export function codeTile(ch: string): { kind: TileId; trap?: TrapId } | null {
  if (ch >= '1' && ch <= String(TRAP_IDS.length)) return { kind: 'trap', trap: TRAP_IDS[Number(ch) - 1]! };
  const kind = CODE_KIND.get(ch);
  return kind ? { kind } : null;
}
export const layoutString = (tiles: readonly Pick<BoardTile, 'kind' | 'trap'>[]) => tiles.map(tileCode).join('');
/** The starting floor plan of a dungeon (its record, or the current tiles if it was never edited). */
export const standardOf = (d: DungeonState): string => d.franchise?.standard ?? layoutString(d.tiles);
/** Whether the dungeon still uses its standard floor plan. */
export const isStandard = (d: DungeonState) => layoutString(d.tiles) === standardOf(d) && !d.tiles.some(t => t.paid || t.fit);

// ---------- the route graph ----------
interface Graph { layout: BoardLayout; preds: number[][]; adj: number[][] }
const graphs = new Map<string, Graph>();
/** Build (and cache) the adjacency of a floor plan. A custom layout can be passed for validation. */
function graphOf(d: Plan, custom?: BoardLayout): Graph {
  const key = layoutKey(d);
  const cached = custom ? undefined : graphs.get(key);
  if (cached) return cached;
  const layout = custom ?? layoutOf(d);
  const size = layout.pos.length;
  const preds: number[][] = Array.from({ length: size }, () => []);
  layout.links.forEach((next, i) => next.forEach(j => { if (j >= 0 && j < size && !preds[j]!.includes(i)) preds[j]!.push(i); }));
  const adj = Array.from({ length: size }, (_, i) => [...new Set([...(layout.links[i] ?? []).filter(j => j >= 0 && j < size), ...preds[i]!])].filter(j => j !== i).sort((a, b) => a - b));
  const graph = { layout, preds, adj };
  if (!custom) graphs.set(key, graph);
  return graph;
}
/** Slots next to slot i along any corridor (either direction). */
export const neighbours = (d: Plan, i: number): number[] => graphOf(d).adj[i] ?? [];
/** Slots the party can arrive at slot i from. */
export const before = (d: Plan, i: number): number[] => graphOf(d).preds[i] ?? [];
/** Slots the party can walk to from slot i. */
export const after = (d: Plan, i: number): number[] => graphOf(d).layout.links[i] ?? [];

// ---------- synergies ----------
export const SYNERGY_IDS = ['chain_reaction', 'security_detail', 'warm_shift', 'rigged_shrine', 'forge_heated', 'rested_staff', 'research_library', 'foundry_floor'] as const;
export type SynergyId = typeof SYNERGY_IDS[number];
export const SYNERGIES: Record<SynergyId, { name: string; rule: string; effect: string }> = {
  chain_reaction: { name: 'Chain Reaction', rule: 'Two traps side by side.', effect: `Landing on either trap also fires the other at ${SYNERGY_TUNING.chainPct}% damage (one neighbour fires, never a whole row).` },
  security_detail: { name: 'Security Detail', rule: 'A minion room right before a vault.', effect: `Heroes who win steal ${Math.round((1 - SYNERGY_TUNING.theftMult) * 100)}% less gold.` },
  warm_shift: { name: 'Warm Shift', rule: 'A campfire next to a minion room.', effect: `Staff in that room heal ${SYNERGY_TUNING.warmHealPct}% after each fight there.` },
  rigged_shrine: { name: 'Rigged Shrine', rule: 'A shrine with a trap right before and right after it.', effect: 'The shrine gives the party no blessing.' },
  forge_heated: { name: 'Forge-heated', rule: 'A Furnace next to a trap.', effect: `That trap deals ${SYNERGY_TUNING.forgePct}% more damage.` },
  rested_staff: { name: 'Rested Staff', rule: 'A Break Room next to a minion room.', effect: `Staff in that room fight with +${SYNERGY_TUNING.restedPct}% stats.` },
  research_library: { name: 'Research Library', rule: 'A Records Room next to a card shrine.', effect: `That card shrine offers ${SYNERGY_TUNING.libraryCards} more card.` },
  foundry_floor: { name: 'Foundry Floor', rule: 'A Furnace next to a build site.', effect: `That build site offers ${SYNERGY_TUNING.foundryOptions} more option.` },
};
export interface Synergy { id: SynergyId; name: string; effect: string; tiles: number[] }

/** Every active synergy on the floor plan, with the slots involved (for highlights) and its effect. */
export function synergiesOf(d: Plan): Synergy[] {
  const { adj, preds, layout } = graphOf(d);
  const kind = (i: number) => d.tiles[i]?.kind;
  const out: Synergy[] = [];
  const add = (id: SynergyId, tiles: number[]) => out.push({ id, name: SYNERGIES[id].name, effect: SYNERGIES[id].effect, tiles });
  const pairs = (a: TileId, b: TileId, id: SynergyId) => d.tiles.forEach((t, i) => {
    if (t.kind !== a) return;
    for (const j of adj[i] ?? []) if (kind(j) === b && (a !== b || i < j)) add(id, [i, j]);
  });
  pairs('trap', 'trap', 'chain_reaction');
  d.tiles.forEach((t, i) => { if (t.kind === 'vault') for (const p of preds[i] ?? []) if (kind(p) === 'minion_room') add('security_detail', [p, i]); });
  pairs('campfire', 'minion_room', 'warm_shift');
  d.tiles.forEach((t, i) => {
    if (t.kind !== 'shrine') return;
    const inTraps = (preds[i] ?? []).filter(p => kind(p) === 'trap'), outTraps = (layout.links[i] ?? []).filter(q => kind(q) === 'trap');
    if (inTraps.length && outTraps.length) add('rigged_shrine', [...inTraps, i, ...outTraps]);
  });
  pairs('furnace', 'trap', 'forge_heated');
  pairs('break_room', 'minion_room', 'rested_staff');
  pairs('records', 'card_shrine', 'research_library');
  pairs('furnace', 'build', 'foundry_floor');
  return out;
}
const touches = (d: DungeonState, slot: number, kind: TileId) => neighbours(d, slot).some(j => d.tiles[j]?.kind === kind);

// ---------- raid hooks (raid.ts and dungeon.ts call these; each is 1 / 0 / false on a plain board) ----------
/**
 * Damage multiplier for the trap at `slot`: Forge-heated (+30% if a Furnace is beside it) plus Chain Reaction (each
 * neighbouring trap fires at 50% of its own damage), expressed relative to this trap's base damage so raid.ts can
 * keep applying its talent, aura and career multipliers once.
 */
export function trapMultAt(d: DungeonState, slot: number): number {
  const tile = d.tiles[slot];
  if (!tile || tile.kind !== 'trap') return 1;
  const forge = (i: number) => (touches(d, i, 'furnace') ? 1 + SYNERGY_TUNING.forgePct / 100 : 1);
  const base = (t: BoardTile) => trapDamagePct(t.trap ?? 'spikes', t.level);
  const own = base(tile);
  // v0.10 R-025 (MARCUS-15): one neighbour only (the strongest), so a row of traps is no longer a multiplier.
  const chained = chainedTraps(d, slot).reduce((best, j) => Math.max(best, base(d.tiles[j]!) * forge(j)), 0);
  return forge(slot) + (own > 0 ? (SYNERGY_TUNING.chainPct / 100) * chained / own : 0);
}
/** The neighbouring traps that fire with the trap at `slot`. */
export const chainedTraps = (d: DungeonState, slot: number): number[] => (d.tiles[slot]?.kind === 'trap' ? neighbours(d, slot).filter(j => d.tiles[j]?.kind === 'trap') : []);
/** A minion room stands right before at least one vault. */
export const vaultGuarded = (d: DungeonState) => d.tiles.some((t, i) => t.kind === 'vault' && before(d, i).some(p => d.tiles[p]?.kind === 'minion_room'));
/** Multiplier on the gold heroes steal when they win (Security Detail; does not stack). */
export const theftMultOf = (d: DungeonState) => (vaultGuarded(d) ? SYNERGY_TUNING.theftMult : 1);
/** Monster stat multiplier in the minion room at `slot` (Rested Staff). */
export const roomStatMult = (d: DungeonState, slot: number) => (d.tiles[slot]?.kind === 'minion_room' && touches(d, slot, 'break_room') ? 1 + SYNERGY_TUNING.restedPct / 100 : 1);
/** Percent of max HP standing staff heal after a fight in the room at `slot` (Warm Shift). */
export const roomPostHealPct = (d: DungeonState, slot: number) => (d.tiles[slot]?.kind === 'minion_room' && touches(d, slot, 'campfire') ? SYNERGY_TUNING.warmHealPct : 0);
/** The shrine at `slot` is rigged: a trap right before it and a trap right after it. */
export const shrineRigged = (d: DungeonState, slot: number) => d.tiles[slot]?.kind === 'shrine'
  && before(d, slot).some(p => d.tiles[p]?.kind === 'trap') && after(d, slot).some(q => d.tiles[q]?.kind === 'trap');
/** Extra cards at the card shrine at `slot` (Research Library). */
export const shrineExtraCards = (d: DungeonState, slot: number) => (d.tiles[slot]?.kind === 'card_shrine' && touches(d, slot, 'records') ? SYNERGY_TUNING.libraryCards : 0);
/** Extra options at the build site at `slot` (Foundry Floor). */
export const buildExtraOptions = (d: DungeonState, slot: number) => (d.tiles[slot]?.kind === 'build' && touches(d, slot, 'furnace') ? SYNERGY_TUNING.foundryOptions : 0);
/** Supervisor gold multiplier: +2% per distinct active synergy (v0.10), capped at +16%. */
export const synergyIncomeMult = (d: DungeonState) => 1 + synergyIncomePct(d) / 100;
/** v0.10 R-025 (MARCUS-15): +2% per DISTINCT synergy type on the plan (max 8 types: +16%), so a mixed layout earns what a trap row does. */
export const synergyIncomePct = (d: Plan) => Math.min(FRANCHISE.incomeMaxPct, FRANCHISE.incomePctPerSynergy * new Set(synergiesOf(d).map(s => s.id)).size);

/** Land on a special room: the raid after its effect and the log line. */
export function franchiseLanding(r: RaidState, kind: FranchiseTileId): { raid: RaidState; text: string } {
  switch (kind) {
    case 'break_room':
      return { raid: r, text: 'Break Room. The party eats your staff’s labelled lunches and moves on.' };
    case 'records': {
      const drain = (v: number) => Math.max(0, v - SYNERGY_TUNING.recordsBuffDrain);
      return { raid: { ...r, buffs: { attack: drain(r.buffs.attack), defence: drain(r.buffs.defence), speed: drain(r.buffs.speed), luck: drain(r.buffs.luck) } },
        text: 'Records Room! The party’s file is pulled and every blessing they carry is reduced.' };
    }
    case 'furnace': {
      const heroes = r.heroes.map((h): Hero => {
        if (h.hp <= 0) return h;
        const hp = Math.max(1, boardHit(h.hp, h.maxHp, Math.max(1, Math.round(h.maxHp * SYNERGY_TUNING.furnaceScorchPct / 100)), r.dungeon)); // v0.10 R-006 (never below 1 HP, as before)
        return { ...h, hp, pending: h.pending.includes('burn') ? h.pending : [...h.pending, 'burn'] };
      });
      return { raid: { ...r, heroes }, text: 'Furnace! The party is scorched and keeps burning into the next fight.' };
    }
  }
}

// ---------- the allowance ----------
export const permitAllowance = (n: number) => Math.min(FRANCHISE.permitsMax, FRANCHISE.permitsBase + FRANCHISE.permitsPerDungeon * Math.max(0, n - 1));
export const goldPerPermit = (n: number) => Math.round(FRANCHISE.goldPerPermitBase * FRANCHISE.goldPerPermitGrowth ** Math.max(0, n - 1));
/** Permits committed to this floor plan: bought components plus fit-out levels. */
export const permitsSpent = (d: DungeonState) => d.tiles.reduce((t, tile) => t + (tile.paid?.permits ?? 0) + (tile.fit ?? 0) * FRANCHISE.fitPermits, 0);
/** Package A 05: a dungeon's permits, with its review perks (+1 permit here). */
export const dungeonPermits = (d: DungeonState) => permitAllowance(d.n) + perkPermits(d);
export const permitsLeft = (d: DungeonState) => Math.max(0, dungeonPermits(d) - permitsSpent(d));
/** The franchise fee in gold for opening dungeon n (0 while `feePotPct` is 0: clearing the previous dungeon is the fee). */
export const franchiseFee = (n: number) => Math.round(raidPot(n, 1, false) * FRANCHISE.feePotPct / 100);

// ---------- components ----------
export type ComponentId = `trap:${TrapId}` | 'minion_room' | 'vault' | 'card_shrine' | 'build' | 'memo' | FranchiseTileId;
export interface Component { id: ComponentId; kind: TileId; trap?: TrapId; permits: number }
export const COMPONENTS: readonly Component[] = [
  ...TRAP_IDS.map(trap => ({ id: `trap:${trap}` as ComponentId, kind: 'trap' as const, trap, permits: 2 })),
  { id: 'minion_room', kind: 'minion_room', permits: 3 },
  { id: 'vault', kind: 'vault', permits: 2 },
  { id: 'card_shrine', kind: 'card_shrine', permits: 3 },
  { id: 'build', kind: 'build', permits: 2 },
  { id: 'memo', kind: 'memo', permits: 1 },
  { id: 'break_room', kind: 'break_room', permits: 3 },
  { id: 'records', kind: 'records', permits: 3 },
  { id: 'furnace', kind: 'furnace', permits: 3 },
];
export const componentOf = (id: string): Component => COMPONENTS.find(x => x.id === id) ?? fail('Unknown dungeon component.');
const componentFor = (kind: TileId, trap?: TrapId) => COMPONENTS.find(x => x.kind === kind && (kind !== 'trap' || x.trap === trap));
/**
 * What a component would cost now: permits from the allowance first, the rest in gold. v0.9.2 R-040 (VERA-02, Decision
 * 1): the gold part of a trap follows the Manage drawer's escalating price (`addTrapCost` ×1.25 per trap on the board,
 * after the Strategy Board discount), never less than the flat permit price, so the tray no longer undercuts the
 * drawer 13–19×. Permits stay the free design budget. Pass the company for its build discount.
 */
export function componentPrice(d: DungeonState, id: ComponentId, permitsAvailable = permitsLeft(d), c?: Pick<CompanyState, 'talents'>): { permits: number; gold: number } {
  const component = componentOf(id);
  const need = component.permits;
  const permits = Math.min(need, Math.max(0, permitsAvailable));
  const flat = (need - permits) * goldPerPermit(d.n);
  if (component.kind !== 'trap' || permits >= need) return { permits, gold: flat };
  const drawer = Math.round(addTrapCost(d.n, d.tiles.filter(t => t.kind === 'trap').length) * (c ? talentBonus(c).buildCostMult : 1));
  return { permits, gold: Math.max(flat, Math.round(drawer * (need - permits) / need)) };
}
/** What removing the tile at `slot` gives back: all its permits, half the gold paid. Standard tiles give nothing back. */
export function refundOf(tile: BoardTile | undefined): { permits: number; gold: number } {
  if (!tile) return { permits: 0, gold: 0 };
  return { permits: (tile.paid?.permits ?? 0) + (tile.fit ?? 0) * FRANCHISE.fitPermits, gold: Math.floor((tile.paid?.gold ?? 0) * FRANCHISE.goldRefundPct / 100) };
}
export const fitOutAllowed = (t: BoardTile | undefined) => !!t && (t.kind === 'minion_room' || t.kind === 'trap') && (t.fit ?? 0) < FRANCHISE.fitCap;

// ---------- validation ----------
export type ProblemCode = 'size' | 'start' | 'tile' | 'route' | 'minimum' | 'maximum' | 'lobby' | 'division' | 'firecode';
export interface LayoutProblem { code: ProblemCode; message: string; slots: number[] }
const kindName = (kind: TileId) => (isFranchiseTile(kind) ? FRANCHISE_TILE_TEXT[kind].name
  : ({ start: 'START', minion_room: 'minion room', trap: 'trap', vault: 'vault', campfire: 'campfire', shrine: 'shrine', build: 'build site', card_shrine: 'card shrine', memo: 'memo',
    corridor: 'corridor', sorting: 'Sorting Office', dead_letter: 'Dead Letter Office', walk_in: 'Walk-in Freezer', grill: 'Grill Station' } as Record<string, string>)[kind] ?? kind);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const countKinds = (tiles: readonly { kind: TileId }[]) => tiles.reduce((m, t) => m.set(t.kind, (m.get(t.kind) ?? 0) + 1), new Map<TileId, number>());

/**
 * Everything wrong with a floor plan; empty means raids can run on it. Checks: the slot count matches the starting
 * plan; START at slot 0 only; known tiles; every slot reachable from START and able to walk back to it (so the party can
 * always lap the ticket booth and the boss alarms keep counting); minimum and maximum counts; campfires and shrines kept
 * out of the two slots after START; division tiles only as many as the board was built with. Pass `layout` to check a
 * custom route graph (a future free-form corridor editor).
 */
export function validateLayout(d: Plan & { franchise?: FranchiseRecord }, layout?: BoardLayout): LayoutProblem[] {
  const out: LayoutProblem[] = [];
  const standard = [...(d.franchise?.standard ?? layoutString(d.tiles))].map(ch => codeTile(ch) ?? { kind: 'corridor' as const });
  if (standard.length !== d.tiles.length) out.push({ code: 'size', message: `This floor plan has ${d.tiles.length} slots; the dungeon was built with ${standard.length}.`, slots: [] });
  if (d.tiles[0]?.kind !== 'start') out.push({ code: 'start', message: 'START must stay at the entrance (slot 0).', slots: [0] });
  const extraStarts = d.tiles.map((t, i) => (i > 0 && t.kind === 'start' ? i : -1)).filter(i => i >= 0);
  if (extraStarts.length) out.push({ code: 'start', message: 'A floor plan has exactly one START.', slots: extraStarts });
  const bad = d.tiles.map((t, i) => (!ALL_KINDS.includes(t.kind) || (t.kind === 'trap' && !TRAP_IDS.includes(t.trap ?? 'spikes')) ? i : -1)).filter(i => i >= 0);
  if (bad.length) out.push({ code: 'tile', message: `Unknown tile at slot ${bad.join(', ')}.`, slots: bad });
  // Route: forward from START and backward to START over the corridor links.
  const g = graphOf(d, layout);
  const size = g.layout.pos.length;
  if (size !== d.tiles.length) out.push({ code: 'route', message: `The corridors have ${size} slots but the floor plan has ${d.tiles.length}.`, slots: [] });
  const sweep = (step: (i: number) => number[]) => { const seen = new Set([0]); const queue = [0]; while (queue.length) for (const j of step(queue.shift()!)) if (j >= 0 && j < size && !seen.has(j)) { seen.add(j); queue.push(j); } return seen; };
  const forward = sweep(i => g.layout.links[i] ?? []), backward = sweep(i => g.preds[i] ?? []);
  const cutOff = Array.from({ length: size }, (_, i) => i).filter(i => !forward.has(i));
  const stranded = Array.from({ length: size }, (_, i) => i).filter(i => forward.has(i) && !backward.has(i));
  if (cutOff.length) out.push({ code: 'route', message: `The party can never reach slot ${cutOff.join(', ')} from START.`, slots: cutOff });
  if (stranded.length) out.push({ code: 'route', message: `The party would be stranded at slot ${stranded.join(', ')}: no corridor leads back to START, so the raid could never reach the boss alarms.`, slots: stranded });
  // Counts, relative to the starting plan (a minimum never exceeds what the plan was built with).
  const have = countKinds(d.tiles), had = countKinds(standard);
  for (const [kind, min] of Object.entries(FRANCHISE.minimum) as [TileId, number][]) {
    const need = Math.min(min, had.get(kind) ?? 0);
    if ((have.get(kind) ?? 0) < need) out.push({ code: 'minimum', message: `Keep at least ${plural(need, kindName(kind))}${kind === 'campfire' || kind === 'shrine' ? ' (fire code)' : ''}.`, slots: [] });
  }
  for (const [kind, max] of Object.entries(FRANCHISE.maximum) as [TileId, number][]) {
    const allowed = Math.max(max, had.get(kind) ?? 0);
    if ((have.get(kind) ?? 0) > allowed) out.push({ code: 'maximum', message: `At most ${plural(allowed, kindName(kind))} per dungeon.`, slots: d.tiles.map((t, i) => (t.kind === kind ? i : -1)).filter(i => i >= 0) });
  }
  const lobby = d.tiles.map((t, i) => (i >= 1 && i <= FRANCHISE.lobbySlots && (t.kind === 'campfire' || t.kind === 'shrine') ? i : -1)).filter(i => i >= 0);
  if (lobby.length) out.push({ code: 'lobby', message: `No campfire or shrine in the ${FRANCHISE.lobbySlots} slots after START: the party has not been hurt yet.`, slots: lobby });
  const rows = trapRows(d, layout);
  if (rows.length) out.push({ code: 'firecode', message: FIRE_CODE_TEXT, slots: [...new Set(rows.flat())].sort((a, b) => a - b) });
  for (const kind of DIVISION_TILE_IDS) {
    if ((have.get(kind) ?? 0) > (had.get(kind) ?? 0)) out.push({ code: 'division', message: `${kindName(kind)} tiles only come with their division's boards.`, slots: d.tiles.map((t, i) => (t.kind === kind ? i : -1)).filter(i => i >= 0) });
  }
  return out;
}

/** v0.10 R-025: the fire code as the editor and the corridor drawer show it. */
export const FIRE_CODE_TEXT = `Fire code: at most ${FRANCHISE.trapsInRowMax} traps in a row.`;
/**
 * v0.10 R-025 fire code: every run of `trapsInRowMax + 1` traps one after another along the corridors (any route,
 * forks included), as slot lists. Empty = the plan passes.
 */
export function trapRows(d: Plan, layout?: BoardLayout): number[][] {
  const g = graphOf(d, layout);
  return trapRunsOn(g.layout, d.tiles.map(t => t?.kind === 'trap'), FRANCHISE.trapsInRowMax);
}
/**
 * v0.10 R-025: an edit that adds trap rows over the fire code. A plan saved before v0.10 may already break it: it keeps
 * its tiles and keeps working, but no edit may add another row (removing or rearranging toward the code is fine).
 */
export function fireCodeGrows(before: Plan, after: Plan): LayoutProblem | null {
  const was = trapRows(before).length, now = trapRows(after);
  return now.length > was ? { code: 'firecode', message: FIRE_CODE_TEXT, slots: [...new Set(now.flat())].sort((a, b) => a - b) } : null;
}
/** v0.10 R-025: would a trap on `slot` (an empty corridor) add a row over the fire code? */
export const trapBreaksFireCode = (d: Plan, slot: number): boolean =>
  !!fireCodeGrows(d, { tiles: d.tiles.map((t, i) => (i === slot ? { kind: 'trap', trap: 'spikes', level: 1 } : t)), chords: d.chords, shape: d.shape });
/** v0.9.2 R-024: the cap message when one more `kind` would go past its maximum on this plan, else null (for the tray). */
export function capReached(d: Pick<DungeonState, 'tiles'> & { franchise?: FranchiseRecord }, kind: TileId): string | null {
  const max = FRANCHISE.maximum[kind];
  if (max === undefined) return null;
  const standard = [...(d.franchise?.standard ?? layoutString(d.tiles))].map(ch => codeTile(ch)?.kind ?? 'corridor').filter(k => k === kind).length;
  const allowed = Math.max(max, standard);
  return d.tiles.filter(t => t.kind === kind).length >= allowed ? `At most ${plural(allowed, kindName(kind))} per dungeon.` : null;
}

// ---------- editing ----------
const activeDungeon = (c: CompanyState, n: number): DungeonState => c.dungeons.find(d => d.n === n) ?? fail(`Dungeon ${n} is not open yet.`);
/** Record the starting layout the first time a dungeon is edited. */
export const ensureFranchise = (d: DungeonState): DungeonState => (d.franchise ? d : { ...d, franchise: { v: 1, standard: layoutString(d.tiles) } });
/** Rebuild the minion-room stations after tiles moved: `src[j]` is the old slot of the tile now at slot j (−1 = new). */
function moveRooms(d: DungeonState, tiles: BoardTile[], src: number[]): Record<string, string[]> {
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, j) => { if (t.kind === 'minion_room') rooms[String(j)] = src[j]! >= 0 && d.tiles[src[j]!]?.kind === 'minion_room' ? [...(d.rooms[String(src[j])] ?? [])] : []; });
  return rooms;
}
/**
 * v0.9 Remodel: the dungeon after its tiles moved. Staff and Temp Agency temps follow their room (temps are keyed by
 * post, `room:<slot>`); a removed room's staff go to the break room (posted nowhere), its temps go home. Boss posts
 * never move.
 */
export function relocate(d: DungeonState, tiles: BoardTile[], src: number[]): DungeonState {
  const rooms = moveRooms(d, tiles, src);
  if (!d.temps) return { ...d, tiles, rooms };
  const temps: Record<string, number> = {};
  for (const [key, count] of Object.entries(d.temps)) if (!key.startsWith('room:')) temps[key] = count;
  tiles.forEach((t, j) => { const from = src[j]!; const count = from >= 0 && t.kind === 'minion_room' ? d.temps![`room:${from}`] : undefined; if (count) temps[`room:${j}`] = count; });
  return { ...d, tiles, rooms, temps };
}
const problemKey = (p: LayoutProblem) => `${p.code}:${p.message}`;
/**
 * v0.9.2 R-024: a capped kind whose count grows while it is over its maximum. An older plan already over a cap has that
 * problem before and after an edit, so the "no new problems" rule alone would let it keep adding; this refuses that.
 */
export function growsPastMaximum(before: Plan & { franchise?: FranchiseRecord }, after: Plan & { franchise?: FranchiseRecord }): LayoutProblem | null {
  const was = countKinds(before.tiles), now = countKinds(after.tiles);
  return validateLayout(after).find(p => p.code === 'maximum' && p.slots.length > 0 && (now.get(after.tiles[p.slots[0]!]!.kind) ?? 0) > (was.get(after.tiles[p.slots[0]!]!.kind) ?? 0)) ?? null;
}
/** Apply an edit to dungeon n: raid lock, record the start plan, refuse new problems, adjust gold. */
function edit(c: CompanyState, n: number, change: (d: DungeonState) => { d: DungeonState; gold?: number }): CompanyState {
  if (c.raid && c.raid.dungeon === n) fail(LOCK);
  const before = ensureFranchise(activeDungeon(c, n));
  const known = new Set(validateLayout(before).map(problemKey));
  const { d, gold = 0 } = change(before);
  const fresh = validateLayout(d).filter(p => !known.has(problemKey(p)));
  if (fresh.length) fail(fresh[0]!.message);
  const grown = growsPastMaximum(before, d) ?? fireCodeGrows(before, d); // v0.10 R-025
  if (grown) fail(grown.message);
  if (c.gold + gold < 0) fail(`Not enough gold (${-gold} needed).`);
  return { ...c, gold: c.gold + gold, dungeons: c.dungeons.map(x => (x.n === n ? fitTemps(d, c) : x)) }; // Rex fuzz F1
}
const slotOf = (d: DungeonState, i: number, what = 'slot') => {
  if (!Number.isInteger(i) || i < 0 || i >= d.tiles.length) fail(`There is no ${what} ${i} on this floor plan.`);
  if (i === 0) fail('START stays at the entrance.');
  return d.tiles[i]!;
};

/** Exchange the tiles at two slots (levels, purchases and stationed staff move with them). Free between raids. */
export function swapTiles(c: CompanyState, n: number, a: number, b: number): CompanyState {
  return edit(c, n, d => {
    slotOf(d, a); slotOf(d, b);
    if (a === b) return { d };
    const src = d.tiles.map((_, i) => (i === a ? b : i === b ? a : i));
    const tiles = src.map(i => d.tiles[i]!);
    return { d: relocate(d, tiles, src) };
  });
}
/** Move the tile at `from` onto the empty corridor `to` (the corridor takes its old slot). */
export function placeTile(c: CompanyState, n: number, from: number, to: number): CompanyState {
  const d = activeDungeon(c, n);
  if (slotOf(d, to).kind !== 'corridor') fail('Pick an empty corridor to move it to, or swap the two tiles.');
  if (slotOf(d, from).kind === 'corridor') fail('That slot is already an empty corridor.');
  return swapTiles(c, n, from, to);
}
/** Buy a component onto an empty corridor: permits from the allowance first, the rest in gold. */
export function buyComponent(c: CompanyState, n: number, id: ComponentId, slot: number): CompanyState {
  const component = componentOf(id);
  return edit(c, n, d => {
    if (slotOf(d, slot).kind !== 'corridor') fail('Components go on an empty corridor. Remove or move the tile there first.');
    const price = componentPrice(d, id, permitsLeft(d), c);
    if (price.gold > c.gold) fail(`Not enough gold (${price.gold} needed; your permits are spent).`);
    const out = stockOut(d.franchise!, component.kind); // v0.9 Remodel: a stocked level comes back first
    const tile: BoardTile = { kind: component.kind, level: out.level, ...(component.trap ? { trap: component.trap } : {}), paid: price };
    const tiles = d.tiles.map((t, i) => (i === slot ? tile : t));
    return { d: { ...relocate(d, tiles, tiles.map((_, i) => (i === slot ? -1 : i))), franchise: out.rec }, gold: -price.gold };
  });
}
/**
 * Clear a slot to an empty corridor. A bought component returns all its permits (and fit-out permits) and half the gold
 * paid; a standard tile goes back to the supplier for nothing (Reset to standard brings it back). Staff in a removed
 * minion room go to the break room (posted nowhere, never fired). v0.9 Remodel: its gold and build-site levels go to the
 * stockroom (fit-out levels refund their permits), so the next room or trap placed here gets them back.
 */
export function removeTile(c: CompanyState, n: number, slot: number): CompanyState {
  return edit(c, n, d => {
    const tile = slotOf(d, slot);
    if (tile.kind === 'corridor') fail('That slot is already an empty corridor.');
    const tiles = d.tiles.map((t, i) => (i === slot ? { kind: 'corridor' as const, level: 1 } : t));
    return { d: { ...relocate(d, tiles, tiles.map((_, i) => (i === slot ? -1 : i))), franchise: stockIn(d.franchise!, tile) }, gold: refundOf(tile).gold };
  });
}
/**
 * v1.0 lead decision 3 (Remodel): change a trap's kind in place. The tile keeps what it cost (its permits and gold paid,
 * so a standard trap stays free), its fit-out and its level; only the trap type changes. The usual checks apply.
 */
export function retrapTile(c: CompanyState, n: number, slot: number, trap: TrapId): CompanyState {
  return edit(c, n, d => {
    const tile = slotOf(d, slot);
    if (tile.kind !== 'trap') fail('Only a trap can change its kind.');
    if (!TRAP_IDS.includes(trap)) fail('Unknown trap.');
    if ((tile.trap ?? 'spikes') === trap) fail('Already here.');
    return { d: { ...d, tiles: d.tiles.map((t, i) => (i === slot ? { ...t, trap } : t)) } };
  });
}
/** Raise a room or trap one level with permits (at most `fitCap` levels per tile this way; gold upgrades are separate). */
export function fitOut(c: CompanyState, n: number, slot: number): CompanyState {
  return edit(c, n, d => {
    const tile = slotOf(d, slot);
    if (tile.kind !== 'minion_room' && tile.kind !== 'trap') fail('Only minion rooms and traps can be fitted out.');
    if (!fitOutAllowed(tile)) fail(`Permits can fit out ${FRANCHISE.fitCap} levels per tile. Use gold upgrades for more.`);
    if (permitsLeft(d) < FRANCHISE.fitPermits) fail('No permits left for fit-out.');
    return { d: { ...d, tiles: d.tiles.map((t, i) => (i === slot ? { ...t, level: t.level + 1, fit: (t.fit ?? 0) + 1 } : t)) } };
  });
}

/**
 * Lay `pool` (tiles with their old slots) out on a template. Exact matches first (kind and trap type), then any tile of
 * the same kind; template slots still empty are `missing`; pool tiles that found no slot are `leftover`.
 */
export function arrange(pool: { tile: BoardTile; from: number }[], template: { kind: TileId; trap?: TrapId }[]) {
  const tiles: (BoardTile | null)[] = template.map(() => null);
  const src: number[] = template.map(() => -1);
  const left = [...pool].sort((a, b) => a.from - b.from);
  const take = (j: number, match: (t: BoardTile) => boolean) => {
    const k = left.findIndex(p => match(p.tile));
    if (k < 0) return;
    tiles[j] = left[k]!.tile; src[j] = left[k]!.from; left.splice(k, 1);
  };
  // A tile that can stay where it is, does.
  template.forEach((want, j) => { if (j > 0 && want.kind !== 'corridor') { const k = left.findIndex(p => p.from === j && p.tile.kind === want.kind && (want.kind !== 'trap' || p.tile.trap === want.trap)); if (k >= 0) { tiles[j] = left[k]!.tile; src[j] = j; left.splice(k, 1); } } });
  template.forEach((want, j) => { if (j > 0 && want.kind !== 'corridor' && !tiles[j]) take(j, t => t.kind === want.kind && (want.kind !== 'trap' || t.trap === want.trap)); });
  template.forEach((want, j) => { if (j > 0 && want.kind !== 'corridor' && !tiles[j]) take(j, t => t.kind === want.kind); });
  const missing = template.map((want, j) => (j > 0 && want.kind !== 'corridor' && !tiles[j] ? j : -1)).filter(j => j >= 0);
  return { tiles, src, missing, leftover: left };
}
export const decodeSlots = (slots: string) => [...slots].map(ch => codeTile(ch) ?? fail('That layout has an unknown tile.'));

/**
 * Reset to the standard floor plan: bought components are sold back (permits and half their gold), every standard tile
 * returns to its starting slot with its levels, removed standard tiles come back at level 1, and traps built since
 * (build sites, gold) take the plan's empty corridors, staying put where they can.
 */
export function resetLayout(c: CompanyState, n: number): CompanyState {
  if (c.raid && c.raid.dungeon === n) fail(LOCK);
  const d = ensureFranchise(activeDungeon(c, n));
  const template = decodeSlots(d.franchise!.standard);
  if (template.length !== d.tiles.length) fail('This dungeon’s starting floor plan no longer fits it.');
  const refund = d.tiles.reduce((g, t) => g + refundOf(t).gold, 0);
  // v0.9 Remodel: sold components leave their levels in the stockroom; standard tiles coming back take them out.
  let rec = d.tiles.filter(t => t.paid).reduce(stockIn, d.franchise!);
  const pool = d.tiles.map((tile, from) => ({ tile, from })).filter(p => p.from > 0 && !p.tile.paid && p.tile.kind !== 'corridor');
  const laid = arrange(pool, template);
  for (const j of laid.missing) { const out = stockOut(rec, template[j]!.kind); rec = out.rec; laid.tiles[j] = { kind: template[j]!.kind, level: out.level, ...(template[j]!.trap ? { trap: template[j]!.trap } : {}) }; }
  const free = template.map((t, j) => (j > 0 && !laid.tiles[j] ? j : -1)).filter(j => j >= 0);
  for (const extra of laid.leftover) {
    const at = free.includes(extra.from) ? extra.from : free[0];
    if (at === undefined) continue; // no corridor left for it (cannot happen with build-site traps, which replace corridors)
    free.splice(free.indexOf(at), 1); laid.tiles[at] = extra.tile; laid.src[at] = extra.from;
  }
  const tiles = laid.tiles.map((t, j) => (j === 0 ? d.tiles[0]! : t ?? { kind: 'corridor' as const, level: 1 }));
  laid.src[0] = 0;
  for (const p of d.tiles.map((tile, from) => ({ tile, from })).filter(p => p.from > 0 && !p.tile.paid && p.tile.kind !== 'corridor' && !laid.src.includes(p.from))) rec = stockIn(rec, p.tile);
  return { ...c, gold: c.gold + refund, dungeons: c.dungeons.map(x => (x.n === n ? fitTemps({ ...relocate(d, tiles, laid.src), franchise: rec }, c) : x)) }; // Rex fuzz F1
}

// ---------- sharing: layout codes ----------
export const LAYOUT_CODE_VERSION = 1;
const CODE_PREFIX = 'DA8';
/** v0.12: `shape` is the route's topology (absent = the ring, which the loop shares: every code from before v0.12). */
export interface Blueprint { v: number; size: number; chords: number; slots: string; n?: number; shape?: ShapeId }
/** FNV-1a 32-bit, as 8 hex digits. */
function checksum(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
const toBase64Url = (text: string) => btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text: string) => { const b = text.replace(/-/g, '+').replace(/_/g, '/'); return atob(b + '='.repeat((4 - (b.length % 4)) % 4)); };

/** A short shareable code for the dungeon's floor plan: `DA8-<base64url JSON>-<checksum>`. Levels and staff are not included. */
export function exportLayout(d: DungeonState): string {
  const topo = topologyOf(d.shape);
  const json = JSON.stringify({ v: LAYOUT_CODE_VERSION, n: d.n, size: d.tiles.length, chords: d.chords ?? 0, slots: layoutString(d.tiles), ...(topo !== 'ring' ? { shape: topo } : {}) });
  return `${CODE_PREFIX}-${toBase64Url(json)}-${checksum(json)}`;
}
/** Read a layout code. Throws a readable Error for anything that is not an intact code from this game. */
export function importLayout(code: string): Blueprint {
  const parts = String(code ?? '').trim().split('-');
  if (parts.length !== 3 || parts[0] !== CODE_PREFIX || !parts[1] || !/^[0-9a-f]{8}$/.test(parts[2]!)) fail('That is not a Dungeon Architect layout code.');
  let json: string;
  try { json = fromBase64Url(parts[1]!); } catch { return fail('That layout code is damaged.'); }
  if (checksum(json) !== parts[2]) fail('That layout code is damaged (checksum mismatch). Copy it again.');
  let raw: Partial<Blueprint>;
  try { raw = JSON.parse(json) as Partial<Blueprint>; } catch { return fail('That layout code is damaged.'); }
  if (typeof raw.v !== 'number' || raw.v > LAYOUT_CODE_VERSION) fail('That layout code comes from a newer version of the game.');
  if (!Number.isInteger(raw.size) || !Number.isInteger(raw.chords) || typeof raw.slots !== 'string' || raw.slots.length !== raw.size || raw.size! < 2) fail('That layout code is incomplete.');
  if ([...raw.slots!].some(ch => !codeTile(ch))) fail('That layout has an unknown tile.');
  if (raw.shape !== undefined && !isShapeId(raw.shape)) fail('That layout code comes from a newer version of the game.');
  return { v: raw.v!, size: raw.size!, chords: raw.chords!, slots: raw.slots!, ...(Number.isInteger(raw.n) ? { n: raw.n } : {}), ...(raw.shape !== undefined && topologyOf(raw.shape) !== 'ring' ? { shape: topologyOf(raw.shape) } : {}) };
}
/** What applying a layout to dungeon n would do: components to buy, slots whose tiles leave, the price and refunds. */
export interface LayoutPlan { buy: ComponentId[]; remove: number[]; permits: number; gold: number; refundGold: number; tiles: BoardTile[]; src: number[]; record: FranchiseRecord }
export function planLayout(c: CompanyState, n: number, bp: Blueprint): LayoutPlan {
  const d = ensureFranchise(activeDungeon(c, n));
  if (bp.size !== d.tiles.length || bp.chords !== (d.chords ?? 0)) fail(`That layout is for a ${bp.size}-slot floor plan; this dungeon has ${d.tiles.length}.`);
  if (topologyOf(bp.shape) !== topologyOf(d.shape)) fail(`That layout is for a ${SHAPE_TEXT[topologyOf(bp.shape)].name.toLowerCase()} floor plan; this dungeon is a ${SHAPE_TEXT[d.shape ?? 'ring'].name.toLowerCase()}.`);
  const template = decodeSlots(bp.slots);
  if (template[0]!.kind !== 'start') fail('START must stay at the entrance (slot 0).');
  const pool = d.tiles.map((tile, from) => ({ tile, from })).filter(p => p.from > 0 && p.tile.kind !== 'corridor');
  const laid = arrange(pool, template);
  const kept = laid.tiles.filter((t): t is BoardTile => !!t);
  let permits = Math.max(0, dungeonPermits(d) - kept.reduce((s, t) => s + (t.paid?.permits ?? 0) + (t.fit ?? 0) * FRANCHISE.fitPermits, 0));
  let gold = 0, used = 0;
  const buy: ComponentId[] = [];
  // v0.9 Remodel: tiles the code leaves out stock their levels; bought rooms and traps take stocked levels first.
  let rec = laid.leftover.reduce((r, p) => stockIn(r, p.tile), d.franchise!);
  for (const j of laid.missing) {
    const want = template[j]!;
    const component = componentFor(want.kind, want.trap) ?? fail(`This layout needs a ${kindName(want.kind)}, which can’t be bought for this dungeon.`);
    const price = componentPrice(d, component!.id, permits);
    permits -= price.permits; used += price.permits; gold += price.gold;
    buy.push(component!.id);
    const out = stockOut(rec, component!.kind); rec = out.rec;
    laid.tiles[j] = { kind: component!.kind, level: out.level, ...(component!.trap ? { trap: component!.trap } : {}), paid: price };
  }
  const refundGold = laid.leftover.reduce((g, p) => g + refundOf(p.tile).gold, 0);
  laid.src[0] = 0;
  const tiles = laid.tiles.map((t, j) => (j === 0 ? d.tiles[0]! : t ?? { kind: 'corridor' as const, level: 1 }));
  return { buy, remove: laid.leftover.map(p => p.from).sort((a, b) => a - b), permits: used, gold, refundGold, tiles, src: laid.src, record: rec };
}
/** Rebuild dungeon n's floor plan from a layout code: keep your matching tiles (with levels), buy what is missing, sell the rest. */
export function applyLayout(c: CompanyState, n: number, code: string | Blueprint): CompanyState {
  const bp = typeof code === 'string' ? importLayout(code) : code;
  const plan = planLayout(c, n, bp);
  if (plan.gold > c.gold + plan.refundGold) fail(`Not enough gold (${plan.gold} needed).`);
  return edit(c, n, d => ({ d: { ...relocate(d, plan.tiles, plan.src), franchise: plan.record }, gold: plan.refundGold - plan.gold }));
}

// ---------- save repair ----------
const wholeNumber = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
/**
 * Make a dungeon's franchise data safe (save version stays 2): a malformed record is dropped (the current tiles become
 * the starting plan on the next edit); purchase records and fit-out counts must be whole and sane; unknown tile kinds
 * become corridors and unknown trap types become spikes. Never throws.
 */
export function repairFranchise(d: DungeonState): DungeonState {
  const tiles = (Array.isArray(d.tiles) ? d.tiles : []).map((t0): BoardTile => {
    const t = t0 && typeof t0 === 'object' ? t0 : { kind: 'corridor' as const, level: 1 };
    const { paid, fit, ...rest } = t;
    const kind = ALL_KINDS.includes(rest.kind) ? rest.kind : 'corridor';
    const level = Number.isFinite(rest.level) && rest.level >= 1 ? Math.floor(rest.level) : 1;
    const base: BoardTile = { ...rest, kind, level, ...(kind === 'trap' ? { trap: TRAP_IDS.includes(rest.trap as TrapId) ? rest.trap : 'spikes' } : {}) };
    if (kind !== 'trap') delete base.trap;
    const okPaid = paid && typeof paid === 'object' && wholeNumber(paid.permits) && wholeNumber(paid.gold);
    const okFit = wholeNumber(fit) && fit! > 0 && (kind === 'minion_room' || kind === 'trap') ? Math.min(fit!, FRANCHISE.fitCap, level - 1) : 0;
    return { ...base, ...(okPaid && kind !== 'start' && kind !== 'corridor' ? { paid: { permits: paid!.permits, gold: paid!.gold } } : {}), ...(okFit > 0 ? { fit: okFit } : {}) };
  });
  const { franchise, ...rest } = d;
  const okRecord = franchise && typeof franchise === 'object' && franchise.v === 1 && typeof franchise.standard === 'string'
    && franchise.standard.length === tiles.length && franchise.standard[0] === 'S' && [...franchise.standard].every(ch => codeTile(ch));
  // v0.9 Remodel: stockroom levels are whole numbers of at least 2, highest first; anything else is dropped.
  const rawStock = okRecord && franchise!.stock && typeof franchise!.stock === 'object' ? franchise!.stock as Record<string, unknown> : {};
  const stock: Partial<Record<StockKind, number[]>> = {};
  for (const kind of STOCK_KINDS) {
    const list = Array.isArray(rawStock[kind]) ? (rawStock[kind] as unknown[]).filter((v): v is number => wholeNumber(v) && (v as number) >= 2).sort((a, b) => b - a).slice(0, STOCK_MAX) : [];
    if (list.length) stock[kind] = list;
  }
  return { ...rest, tiles, ...(okRecord ? { franchise: { v: 1, standard: franchise!.standard, ...(Object.keys(stock).length ? { stock } : {}) } } : {}) };
}
