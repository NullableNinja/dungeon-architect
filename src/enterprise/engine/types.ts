/** Dungeon Enterprise state (M3). Pure data; every action takes an explicit game time (ms) and settles first. */
export interface BusinessState {
  level: number;
  /** Time into the current cycle (ms). */
  progressMs: number;
  /** A cycle is under way (a tap started it, or a supervisor keeps it going). */
  running: boolean;
  supervisor: boolean;
}

export interface EnterpriseState {
  v: 1;
  /** Enterprise Revenue: its own balance, never adventure Gold (DA-013, DA-058). */
  revenue: number;
  /** Earned since the last investor restart, and ever (investor offers read the all-time figure). */
  earnedRun: number;
  earnedTotal: number;
  /** Investors held (each raises profits; DA-059). */
  investors: number;
  restarts: number;
  businesses: Record<string, BusinessState>;
  /** The game time everything is settled to (ms). Never moves back. */
  lastSettled: number;
  seq: number;
}

/** What a settlement did (the away summary reads it). */
export interface Settlement { state: EnterpriseState; earned: number; seconds: number; capped: boolean }
