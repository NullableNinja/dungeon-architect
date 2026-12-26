/**
 * v1.0 feature switches (doc 78 §3.3). The lead owns this file: a new feature lands behind its switch, off until the lead
 * turns it on. Tests turn one on with `setFeature`; a dev build can preview with `?features=liveEvents` in the URL.
 */
export type FeatureSwitch = 'liveEvents';
export const FEATURE_DEFAULTS: Readonly<Record<FeatureSwitch, boolean>> = { liveEvents: false };

const overrides: Partial<Record<FeatureSwitch, boolean>> = {};
function fromQuery(): Partial<Record<FeatureSwitch, boolean>> {
  try {
    const q = new URLSearchParams((globalThis as { location?: { search?: string } }).location?.search ?? '').get('features');
    return Object.fromEntries((q ?? '').split(',').filter((id): id is FeatureSwitch => id in FEATURE_DEFAULTS).map(id => [id, true]));
  } catch { return {}; }
}
const query = fromQuery();
export const featureOn = (id: FeatureSwitch): boolean => overrides[id] ?? query[id] ?? FEATURE_DEFAULTS[id];
/** Tests: force a switch on or off; null restores the default. */
export function setFeature(id: FeatureSwitch, on: boolean | null): void { if (on === null) delete overrides[id]; else overrides[id] = on; }
