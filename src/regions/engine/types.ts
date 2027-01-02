/**
 * Regional competition and acquisitions (M7; PR #179 DA-051–054 direction, the lead's simpler shape, 2027-01-02): the
 * state and view contract, published ahead of the engine so S7's region UI can build against it. The rules and numbers
 * come from Q2's economy model (src/enterprise/sim); this layer adds the clock, the confirmation step, the away guard and
 * the save, as the M3 engine does.
 * - A region is a new district with its own businesses at a higher price tier, guarded by one rival firm (a role name).
 * - The rivals stand on one ladder, rated in Revenue per second. Passing a rival's rating with the run's supervised rate
 *   overtakes it, and that opens its region: the region's businesses become buyable.
 * - Acquiring an overtaken rival is a confirmed purchase in Revenue (quote → confirm; never while away), and adds the
 *   rival's businesses to the player's.
 * - Enterprise Revenue only: never adventure Gold (DA-013; the isolation scan covers src/regions).
 * - An investor restart (DA-059/060) keeps what the player won (overtakes, deeds, open regions) and resets what they
 *   bought (business levels and supervisors, everywhere); see docs/109.
 */
import type { Revenue } from '../../enterprise/sim/economy';

export type RegionId = string;
export type RivalId = string;

/** What the regions layer persists across investor restarts (DA-060: won, not bought). */
export interface RegionsState {
  /** Rivals overtaken on the ladder (each once, in order). */
  overtaken: RivalId[];
  /** Rivals acquired (their deeds). */
  acquired: RivalId[];
  /** An acquisition quote awaiting the player's confirmation (cleared by confirm, cancel, a restart or a change of terms). */
  quote: { rival: RivalId; price: Revenue; at: number } | null;
}

/** One rung of the ladder, as the UI shows it. Names are roles, never canon. */
export interface RivalView {
  id: RivalId;
  /** A role, e.g. "The Old Foundry". */
  name: string;
  region: RegionId;
  /** Revenue per second the player's run must pass to overtake. */
  rating: Revenue;
  status: 'ahead' | 'overtaken' | 'acquired';
  /** The acquisition price now (only once overtaken, not yet acquired). */
  price?: Revenue;
  /** Why it can't be acquired now, in plain words ("Overtake them first.", "Need 1.2B more Revenue."). */
  blocked?: string;
}

/** A region (district), as the UI shows it. */
export interface RegionView {
  id: RegionId;
  /** A role, e.g. "The Harbour". */
  name: string;
  open: boolean;
  /** The rival that guards it (overtake to open). */
  rival: RivalId;
  /** The region's business ids (the same ids the district view uses, so a region renders with the same cards). */
  businesses: string[];
  acquired: boolean;
}

/** The whole regions view: the ladder top to bottom, the regions in map order, your current rate against the next rung. */
export interface RegionsView {
  ladder: RivalView[];
  regions: RegionView[];
  /** The run's supervised Revenue per second, and the next rival above it (null at the top). */
  yourRate: Revenue;
  next: RivalId | null;
  quote: RegionsState['quote'];
}
