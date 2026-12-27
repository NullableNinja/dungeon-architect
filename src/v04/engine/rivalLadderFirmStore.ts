/**
 * The C2 catalog's holder (the lead, 2026-12-27: live players never fetch it). The catalog is its own chunk
 * (rivalLadderFirmsData.ts), loaded only by `loadLadderFirms`, which runs only while `featureOn('rivalLadder')` (main.tsx
 * at boot; the Site Visit chunk again on load). Until it arrives, rivalLadderFirms.ts falls back to the chapter rival.
 */
import { featureOn } from './features';

export interface LadderFirm {
  id: string; class: string; name: string; short: string; premises: string[]; signs: string[]; milestone: string;
  ceo: { name: string; title: string; intro: string; defeat: string; victory: string };
}
export interface LadderClass { id: string; name: string; tagline: string; promotion: string; art_theme: string }
let store: { firms: LadderFirm[]; classes: LadderClass[] } | null = null;
let loading: Promise<void> | null = null;
/** The catalog once loaded, else null. */
export const ladderCatalog = () => store;
/** Load the catalog (once); a no-op promise with the switch off, so the live build never requests the chunk. */
export function loadLadderFirms(): Promise<void> {
  if (store || !featureOn('rivalLadder')) return Promise.resolve();
  loading ??= import('./rivalLadderFirmsData').then(m => { store = { firms: m.FIRMS as LadderFirm[], classes: m.CLASSES as LadderClass[] }; });
  return loading;
}
