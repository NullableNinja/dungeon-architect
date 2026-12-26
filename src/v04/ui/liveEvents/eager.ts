/**
 * Live events · the only part of the events code in the entry chunk (doc 78 bundle budget, Q3): V04App's tick stub,
 * the local clock, and E6's walkthrough check. The tick itself (engine/liveEvents/runtime.ts) and every events screen load
 * lazily, and only while the `liveEvents` switch is on.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { clockOf, type LocalClock } from '../../engine/liveEvents/calendar';
import { registerHiddenCheck } from '../../engine/liveEvents/plugins';

export { clockOf };
type Tick = (before: CompanyState, after: CompanyState, clock: LocalClock, nowMs: number) => CompanyState;
let tick: Tick | null = null;
let loading: Promise<unknown> | null = null;
/** Load the runtime (and warm the raid strip and the hub) once the switch is on. Safe to call repeatedly. */
export function loadLiveEvents(): Promise<unknown> {
  if (!loading) loading = Promise.all([
    import('../../engine/liveEvents/runtime').then(m => { tick = m.liveEventsTick; }),
    import('./RaidStrip'), import('./HostImpl'),
  ]).catch(() => { loading = null; });
  return loading;
}
/**
 * V04App runs this after every action. Until the runtime has loaded (a moment after start), the action's result passes
 * through unchanged; the raid cursor then counts the latest landing, so nothing is lost but a first-second sticker.
 */
export function liveEventsTick(before: CompanyState, after: CompanyState, clock: LocalClock, nowMs: number): CompanyState {
  if (!featureOn('liveEvents')) return after;
  if (!tick) { void loadLiveEvents(); return after; }
  return tick(before, after, clock, nowMs);
}
if (featureOn('liveEvents')) void loadLiveEvents();

// Q1-021: E6's walkthrough (engine/intro/progress.ts `introActive`) hides every event surface while it runs.
const intro = import.meta.glob<{ introActive?: (c: CompanyState) => boolean }>('../../engine/intro/progress.ts', { eager: true });
for (const m of Object.values(intro)) if (typeof m.introActive === 'function') registerHiddenCheck(c => m.introActive!(c));
