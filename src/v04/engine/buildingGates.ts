/**
 * v1.0 S3: building levels (docs/92) gating the Monster Mixer's recruit tiers and legendary-by-merging, without this
 * branch depending on H1's engine (claude/v1-h1 engine/buildings.ts, behind `buildingLevels`). I2 registers it once, the
 * same way K1's Expand section waits for registration:
 *
 *   registerBuildingGates({ on: buildingsOn, extra: buildingExtra });
 *
 * Until then, and whenever `on()` is false, nothing changes: today's gates stay open (`gateOpen` is true) and capabilities
 * that only building levels add stay closed (`gateAdded` is false). No imports beyond the type, so the roster can ask.
 */
import type { CompanyState } from './company';

export interface BuildingGates {
  /** `featureOn('buildingLevels')`. */
  on: () => boolean;
  /** H1's `buildingExtra(c, extra)`: is this extra open at the company's building levels? */
  extra: (c: CompanyState, extra: string) => boolean;
}
let gates: BuildingGates | null = null;
/** I2: wire H1's engine (null unregisters, for tests). */
export function registerBuildingGates(g: BuildingGates | null): void { gates = g; }

/** A gate on something the game has today (rare and epic recruits): open unless building levels are on and say no. */
export const gateOpen = (c: CompanyState, extra: string): boolean => !gates || !gates.on() || gates.extra(c, extra);
/** A capability building levels add (legendary by merging): open only with building levels on and the level reached. */
export const gateAdded = (c: CompanyState, extra: string): boolean => !!gates && gates.on() && gates.extra(c, extra);

/** The Mixer levels the lead set (docs/92): rare recruits at Lv 3, epic at Lv 4, legendary by merging at Lv 5. */
export const MIXER_GATES = { rare: 'rare_recruits', epic: 'epic_recruits', legendaryMerge: 'legendary_merging' } as const;
