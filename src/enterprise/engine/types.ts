/**
 * Dungeon Enterprise engine state (M3): Q2's economy state (src/enterprise/sim/economy.ts, the rules and numbers) plus
 * the wall-clock layer the game needs: the time everything is settled to and a transition counter. Pure data.
 */
import type { EnterpriseState as Economy } from '../sim/economy';

export type { Economy };
export interface Enterprise {
  v: 1;
  /** The economy: Revenue, this run's and all-time earnings, investors, restarts and the businesses (Q2's shape). */
  econ: Economy;
  /** The game time (ms) everything is settled to. Never moves back. */
  lastSettled: number;
  /** Bumps on every transition that changes state. */
  seq: number;
}

/** What a settlement did (the Welcome-back sheet reads it). */
export interface Settlement { state: Enterprise; earned: number; seconds: number; capped: boolean }

/** An action's outcome: the new state, or the same state and the reason it can't happen (Q2's reasons). */
export type Act = { ok: true; state: Enterprise } | { ok: false; state: Enterprise; reason: string };
