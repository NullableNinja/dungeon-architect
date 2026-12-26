/**
 * v1.0 S6 (lead and I1, 2026-12-26; Tommy's merge map, LANGUAGE §2b): Handbook words that changed, applied to every
 * Handbook text as it loads (the placeholders and the delivered handbook.json alike), so no screen says a retired word.
 * - Shares are "partners" (doc 70 §3.4's chip says "Partners 34 · +102%").
 * - Bones fold into gold, but only once E9's `currencyMerge` switch is on: until then bones are still in the game, and
 *   saying "gold" would be a lie. The switch is read when the Handbook loads (a page load, as the preview's ?features=).
 */
import { featureOn } from '../../engine/features';

const SHARES: readonly [RegExp, string][] = [
  [/\bEach share\b/g, 'Each partner'], [/\beach share\b/g, 'each partner'],
  [/\bShares\b/g, 'Partners'], [/\bshares\b/g, 'partners'], [/\bShare\b(?= [+:])/g, 'Partner'], [/\bshare\b(?= [+:])/g, 'partner'],
];
const BONES_TO_GOLD: readonly [RegExp, string][] = [
  [/\bbones and gold\b/g, 'gold'], [/\bgold and bones\b/g, 'gold'], [/\bgold, XP, bones and\b/g, 'gold, XP and'],
  [/\bsouls, bones and\b/g, 'souls, gold and'], [/\bBones are the everyday forge currency\b/g, 'Gold is the forge currency'],
  [/\bBones\b/g, 'Gold'], [/\bbones\b/g, 'gold'],
];

/** One Handbook string in today's words. `merged` defaults to the live switch. */
export function currentWords(text: string, merged = featureOn('currencyMerge')): string {
  let out = text;
  for (const [re, to] of SHARES) out = out.replace(re, to);
  if (merged) for (const [re, to] of BONES_TO_GOLD) out = out.replace(re, to);
  return out;
}
/** Every string field of a record, in today's words. */
export function currentRecord<T extends object>(r: T, merged?: boolean): T {
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'string' ? currentWords(v, merged) : v && typeof v === 'object' ? currentRecord(v as object, merged) : v])) as T;
}
