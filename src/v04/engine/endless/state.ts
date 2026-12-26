/**
 * E2 · the Endless Dungeon's save slice (`company.endless`, doc 78 §3.2) and its gate (doc 71 §2.1).
 *
 * An absent slice means "never started". The slice is created the first time the player opens the Endless Dungeon
 * (`openEndless`), never by a load. The floor plan is a full `DungeonState` (tiles, rooms, boss rooms, franchise
 * record) kept here, NOT in `company.dungeons`, so no main-game screen, income or raid ever sees it. Its `n` is the
 * tier it was last synced to (`endlessDungeon` re-syncs it on every read).
 *
 * Overtime on this board is E2b's (`engine/endless/run*`), stored in `farm`; it finds the board and crew through
 * `runSource.ts`.
 */
import type { CompanyState } from '../company';
import type { DungeonState } from '../dungeon';
import { bestCleared } from '../milestones';
import { activeDivision } from '../divisions';
import { deepestCleared } from '../projects';
import { featureOn } from '../features';
import { themeFor } from '../data05';
import type { BoardId, LayoutId } from './catalogue';
import type { EndlessFarm } from './runState';

export const ENDLESS = {
  /** Opens at the Dungeon 3 clear (doc 71 decision 3). */
  opensAt: 3,
  /** Moving a monster out takes this long (doc 71 decision 2: 8 h). */
  noticeMs: 8 * 3_600_000,
  /** No notice at all for the first day after the Endless Dungeon opens, so it can be set up freely. */
  freeSetupMs: 24 * 3_600_000,
  /** Extra permits: +1 per `permitEvery` best floors, at most `permitMax` (doc 71 §2.5). */
  permitEvery: 25, permitMax: 4,
} as const;

export interface EndlessState {
  v: 1;
  /** When the Endless Dungeon was opened (ms): the free set-up day runs from here. */
  openedAt: number;
  board: BoardId; layout: LayoutId;
  /** The floor plan and its posts. Monsters posted here work only here (`lock.ts`). */
  dungeon: DungeonState;
  /** Monsters on notice: uid → when the notice ends (ms). They stay posted here until it ends. */
  notice: Record<string, number>;
  /**
   * The break room: monsters held here with no desk (their room was removed or the board changed). They still work only
   * here: post them to a desk or give notice. Absent = none.
   */
  spare?: string[];
  /** Boards earned and kept (a Buyout never takes a board away). */
  earned: BoardId[];
  /** E2b's Overtime: tickets, the run in progress, the best floor, pay (`runState.ts`). Absent = never clocked in. */
  farm?: EndlessFarm;
  /** Preview build only (doc 78 §6): opened before the Dungeon 3 clear so Tommy can try it on any company. */
  early?: true;
}
declare module '../company' {
  interface CompanyState {
    /** E2: the Endless Dungeon (doc 71 phase 1). Absent = never started. */
    endless?: EndlessState;
  }
}

/**
 * The tier: the deepest cleared Headquarters dungeon k (doc 71 §2.1). It sets the parties, the pay, the desks, the
 * permits and the largest board size. Only clearing a real dungeon raises it; nothing in the Endless Dungeon does.
 */
export const tierOf = (c: CompanyState): number => deepestCleared(c);
/** The deepest HQ dungeon ever cleared (survives a Buyout): what earns the biome boards. */
export const everCleared = (c: CompanyState): number => Math.max(bestCleared(c), deepestCleared(c));
export const endlessOpen = (c: CompanyState): boolean => featureOn('endless') && activeDivision(c) === 'hq' && (tierOf(c) >= ENDLESS.opensAt || c.endless?.early === true);
export const endlessLockLine = `The Endless Dungeon opens at the Dungeon ${ENDLESS.opensAt} clear.`;
/** The stored floor plan, synced to the tier now (its `n` drives permits, desks, alarms and pay). */
export function endlessDungeon(c: CompanyState): DungeonState | null {
  const e = c.endless;
  if (!e) return null;
  const k = Math.max(1, tierOf(c));
  return e.dungeon.n === k ? e.dungeon : { ...e.dungeon, n: k };
}
/** The kit's theme for the stored `DungeonState.theme` (division kits have none: the original office's). */
export const themeOfKit = (kit: string) => ((kit === 'postal' || kit === 'kitchen') ? themeFor(1) : kit) as DungeonState['theme'];
/** The deepest Overtime floor held (E2b's `farm.best`): earns the milestone boards and the permits. */
export const bestFloorOf = (c: Pick<CompanyState, 'endless'>): number => c.endless?.farm?.best ?? 0;
/** An Overtime run is on (the builder and the desks lock, doc 71 §3.4). */
export const runOn = (c: Pick<CompanyState, 'endless'>): boolean => !!c.endless?.farm?.run && !c.endless.farm.run.done;
/** Extra Remodel permits: +1 per 25 best floors, at most +4 (doc 71 §2.5; the Nemesis's first beat is that same +1). */
export const bonusPermits = (best: number) => Math.min(ENDLESS.permitMax, Math.floor(Math.max(0, best) / ENDLESS.permitEvery));
