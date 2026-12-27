/**
 * Live events · the one lazy chunk for the parts that load together whenever the switch is on: the tick (engine runtime),
 * the raid strip, the host and Today's Job. `eager.ts` warms it; the three lazy components read their part from it.
 * One chunk, not four, because they always arrive together (K1 bundle pass, 2026-12-27: fewer, larger chunks gzip smaller).
 */
export { liveEventsTick } from '../../engine/liveEvents/runtime';
export { default as RaidStrip } from './RaidStrip';
export { default as HostImpl } from './HostImpl';
export { default as TodaysJobImpl } from './TodaysJobImpl';
