/** E3c · seasons (doc 72 §8–§9, doc 73 §11). Public surface for E3, E3b, I2 and the UI. */
import { registerClaimHook, registerSubSlice, registerTickHook } from '../plugins';
import { seasonOnTrackStep, seasonTick } from './pass';
import { repairSeason } from './state';

export * from './calendar';
export * from './content';
export * from './state';
export * from './album';
export * from './rewards';
export * from './pass';

/** E3's plug-in points (engine/liveEvents/plugins.ts): the saved sub-slice, Merit per claimed track step, the season clock. */
export const seasonClaimHook = (c: Parameters<typeof seasonOnTrackStep>[0], day: number, steps: number, nowMs: number) => seasonOnTrackStep(c, day, steps, nowMs);
export const seasonTickHook = (c: Parameters<typeof seasonTick>[0], day: number, _clock: unknown, nowMs: number) => seasonTick(c, day, nowMs);
export function registerSeason(): void {
  registerSubSlice('season', repairSeason);
  registerClaimHook(seasonClaimHook);
  registerTickHook(seasonTickHook);
}
registerSeason();
