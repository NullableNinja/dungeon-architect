// v1.0 E6 (docs/74 §6): how Dungeon 1 plays while the walkthrough runs. Pure functions, each gated by `introStaged`:
// for any other company, dungeon, replay or division they return "no change" (null / false / the input), so the raid
// engine's behaviour is exactly as before. The raid engine calls them at the points listed in WIRING below; the
// integrator (I2) adds those one-line calls as separate commits in `raid.ts` / `dungeon.ts` (lead files).
//
// Draft numbers (doc 74 §6, "to agree with the economy designer"): the takings, the 50-gold consolation and the clear
// bonus are D1's magnitude (hundreds to thousands); E1b's curve may replace them in this one table.
import type { CompanyState } from '../company';
import type { BoardLayout } from '../board';
import { isBranchStart } from '../board';
import type { TileId } from '../types';
import { introActive } from './progress';
import type { SoftRaid } from '../firstSession';

export const INTRO_D1 = {
  /** Every Dungeon 1 raid has one boss alarm, at turn 12, to one boss room (the Dungeon Heart). */
  alarmTurn: 12,
  /** Forks resolve by themselves (the party picks the outer corridor) before this raid number; the first fork card is raid 4. */
  forkCardFromRaid: 4,
  /** The first card shrine counts from this raid (b6); before it, card shrines are plain corridors. */
  cardShrineFromRaid: 3,
  /** Tiles that are plain corridors for the whole of Dungeon 1 (they arrive in Dungeon 2 with their own moments, §5). */
  corridorKinds: ['memo', 'build', 'campfire', 'shrine', 'vault'] as readonly TileId[],
  /** A D1 loss steals nothing and pays this consolation. */
  lossGold: 50,
  /** What a won raid pays, by raid number (raid 2 is designed as the safe loss; a win there pays its row). */
  // Q1-019 / lead: raid 1 must not pay less than the game's own first win (278 in Q1's run A), so the table starts at 280.
  takings: { 1: 280, 2: 300, 3: 350, 4: 450, 5: 600 } as Record<number, number>,
  /** Paid on top of the raid's takings when the raid clears Dungeon 1. */
  clearBonus: 1000,
} as const;

/**
 * The staging applies: the walkthrough is running, the raid is in Dungeon 1 of the Headquarters track, and it is not a
 * replay (a cleared dungeon). `replay` defaults to the raid in progress.
 */
export function introStaged(c: CompanyState, n: number, replay = c.raid?.replay ?? false): boolean {
  if (!introActive(c) || n !== 1 || replay) return false;
  if (c.division && c.division !== 'hq') return false;
  const d1 = c.dungeons.find(d => d.n === 1);
  return !!d1 && !d1.cleared;
}

/** The alarm turns for a staged raid (all three at 12: with `introRaidStart`'s gatesDone 2 only the final rings), or null. */
export const introGates = (c: CompanyState, n: number, replay?: boolean): [number, number, number] | null =>
  (introStaged(c, n, replay) ? [INTRO_D1.alarmTurn, INTRO_D1.alarmTurn, INTRO_D1.alarmTurn] : null);

/** Fields a staged raid starts with: the mini and mid boss rooms count as already passed (one boss room in D1). */
export const introRaidStart = (c: CompanyState, n: number, replay: boolean): { gatesDone: number } | Record<string, never> =>
  (introStaged(c, n, replay) ? { gatesDone: 2 } : {});

/**
 * At a fork in a staged raid before raid 4, the corridor the party takes by itself (the outer one: not a shortcut into
 * a branch), or null when the player chooses (the fork card shows).
 */
export function introForkChoice(c: CompanyState, raidNo: number, options: readonly number[], layout: BoardLayout): number | null {
  if (!c.raid || !introStaged(c, c.raid.dungeon) || raidNo >= INTRO_D1.forkCardFromRaid || !options.length) return null;
  return options.find(o => !isBranchStart(layout, o)) ?? options[0]!;
}

/** What a landing tile counts as in a staged raid: the D2 tiles (and the card shrine before raid 3) are plain corridors. */
export function introTileKind(c: CompanyState, n: number, raidNo: number, kind: TileId): TileId {
  if (!introStaged(c, n)) return kind;
  if (INTRO_D1.corridorKinds.includes(kind)) return 'corridor';
  if (kind === 'card_shrine' && raidNo < INTRO_D1.cardShrineFromRaid) return 'corridor';
  return kind;
}

/** A staged loss: nothing stolen and a flat consolation (null = the normal loss rules). */
export const introLoss = (c: CompanyState, n: number): { steal: false; gold: number } | null =>
  (introStaged(c, n) ? { steal: false, gold: INTRO_D1.lossGold } : null);

/** A staged win's takings, the clear bonus included when the raid clears D1 (null = the normal pay). */
export function introWinGold(c: CompanyState, n: number, raidNo: number, clearsNow: boolean): number | null {
  if (!introStaged(c, n)) return null;
  const rows = INTRO_D1.takings;
  const base = rows[raidNo] ?? rows[Math.max(...Object.keys(rows).map(Number))]!;
  return base + (clearsNow ? INTRO_D1.clearBonus : 0);
}

/**
 * The Acting (Interim) Supervisor clocks in at the clear, not at the first win (doc 74 §6). True = skip the first-win
 * hire this time (`afterFirstSessionRaid`); it runs on the raid that clears D1 instead.
 */
export const introDefersSupervisor = (c: CompanyState, n: number, clearsNow: boolean): boolean => introStaged(c, n) && !clearsNow;

/**
 * Doc 74 §6's Dungeon 1 party table, as hero HP and attack (and magic) percentages by raid number, applied the way
 * `firstCompanySoft` softens a party. Raid 1 keeps the shipped teaching win (40 / 50); raid 2 reads as winnable (lead,
 * DEMO-2: "Likely win" on the forecast, no designed loss); raids 3–5 are Fair; raid 5 brings the champion at HP ×0.7 (doc 74's "arrives Winded" is folded into its
 * attack). Every loss already taken at the same raid softens the retry by `mercyPct` points more (floor `mercyFloor`),
 * so a run of losses ends quickly. Draft numbers for E1b, tuned by simulation (see the E6 work log).
 */
export const INTRO_PARTY = {
  table: { 1: { hpPct: 40, atkPct: 50 }, 2: { hpPct: 40, atkPct: 45 }, 3: { hpPct: 30, atkPct: 35 }, 4: { hpPct: 35, atkPct: 40 }, 5: { hpPct: 35, atkPct: 35 } } as Record<number, { hpPct: number; atkPct: number }>,
  mercyPct: 40,
  mercyFloor: 30,
} as const;

/** The softening a staged Dungeon 1 raid gets (null = none: the caller falls back to `firstCompanySoft`). */
export function introSoft(c: CompanyState, n: number, raidNo: number, replay: boolean): SoftRaid | null {
  if (!introStaged(c, n, replay)) return null;
  const rows = INTRO_PARTY.table;
  const row = rows[raidNo] ?? rows[Math.max(...Object.keys(rows).map(Number))]!;
  const lost = Math.max(0, Math.trunc(c.dungeons.find(d => d.n === n)?.slotLosses ?? 0));
  const ease = (pct: number) => Math.max(INTRO_PARTY.mercyFloor, pct - lost * INTRO_PARTY.mercyPct);
  return { dungeon: n, raid: raidNo, hpPct: ease(row.hpPct), atkPct: ease(row.atkPct) };
}

/**
 * Where the raid engine calls these (one line each; the integrator wires them). Kept as data so a test can check the
 * list against the functions above.
 */
export const WIRING = [
  'raid.ts startRaid: spread `...introRaidStart(c, n, replay)` into the new RaidState',
  'raid.ts startRaid: `const soft = introSoft(c, n, raidNo, replay) ?? firstCompanySoft(…)` (the D1 party table)',
  'raid.ts gateAt / rollDie: use `introGates(c, d.n) ?? gatesFor(d)` for the alarm turns',
  'raid.ts move: when `result.stop` and `introForkChoice(company, r.raidNo, result.stop.options, layout)` is a number, call `move(company, r, die, result.stop.steps … )` down that option instead of stopping at the fork',
  'raid.ts land: read the tile kind through `introTileKind(c, r0.dungeon, r0.raidNo, tile.kind)`',
  'raid.ts finishRaid (loss): with `introLoss(c, n)`, pay its gold instead of the consolation and skip `escapeTheft`',
  'raid.ts finishRaid (win): with `introWinGold(c, n, r.raidNo, clearsNow)` not null, pay it instead of the computed gold',
  'raid.ts finishRaid: `if (d.firstSession && !introDefersSupervisor(c, n, clearsNow)) next = afterFirstSessionRaid(next, n, won)`',
] as const;
