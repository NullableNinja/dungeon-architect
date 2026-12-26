/**
 * E9 currency merge (docs/78 §1.5; LANGUAGE §2b, Tommy approved 2026-12-26). Five currencies: Gold, Souls, Red Tape,
 * Partners and Gems. Bones fold into gold (gem dust is E5's). Everything here is pure and sits behind
 * `FEATURES.currencyMerge` (engine/features.ts); with the switch off every function returns what the shipped game did.
 *
 * **The rate.** One bone is one gold. The Forge already priced the two side by side at about 1:1. An upgrade cost half
 * the v0.5 gold price (3 × 1.07^(L−1) × rarity) plus 3 × 1.06^(L−1) × rarity bones (forge.ts), and docs/36 E4 priced
 * a merger fee at "1 bone per gold". Folding at 1:1 means:
 * - every bundle a player could pay before, they can still pay (gold + bones ≥ g + b whenever gold ≥ g and bones ≥ b);
 * - every bone they would have earned arrives as the same number of gold;
 * - so nobody loses value. What changes is that bones can now fund hires and the rest (reported to Q2 as the delta).
 *
 * **Gem dust is not E9's** (lead, 2026-12-26): Store stream E5 removes it behind `store` (engine/store/gemRules.ts
 * for the rate, `migrateStore` for the round-up). This module neither zeroes the rate nor converts dust.
 *
 * **Red Tape** is the merged-set wallet field `CompanyState.redTape` (doc 72 §9); its rules live in redTape.ts.
 * **Partners** are the `shares` field (doc 70 §3.4 keeps the field; the conversion of their bonus is E1's).
 */
import type { CompanyState } from './company';
import { featureOn } from './features';
import { abbreviate } from './format';

/** The merged wallet, in the order the wallet sheet lists it. */
export const CURRENCY_IDS = ['gold', 'souls', 'redTape', 'partners', 'gems'] as const;
export type CurrencyId = typeof CURRENCY_IDS[number];
/** Ids rooms may still meet in old outcome fields and save data; they are worded as their merged home. */
export const LEGACY_CURRENCY_IDS = ['bones', 'shares'] as const;
export type LegacyCurrencyId = typeof LEGACY_CURRENCY_IDS[number];
export type AnyCurrencyId = CurrencyId | LegacyCurrencyId;

/** The conversion rules (one place to change them). */
export const CURRENCY_MERGE = {
  /** Gold for one bone (see the module note: the Forge's own pricing). */
  bonesToGold: 1,
} as const;

/** Whether the merge is on (read at call time, so tests and the release flip can switch it). */
export const currencyMerged = (): boolean => featureOn('currencyMerge');

/** Where a legacy id lives once merged. With the switch off, bones keep their own identity. */
export function currencyHome(id: AnyCurrencyId): AnyCurrencyId {
  if (id === 'shares') return 'partners';
  if (id === 'bones' && currencyMerged()) return 'gold';
  return id;
}

const LABELS: Record<AnyCurrencyId, { one: string; many: string }> = {
  gold: { one: 'gold', many: 'gold' },
  souls: { one: 'soul', many: 'souls' },
  redTape: { one: 'Red Tape', many: 'Red Tape' },
  partners: { one: 'partner', many: 'partners' },
  gems: { one: 'gem', many: 'gems' },
  // Shown only with the switch off (the shipped game); with it on bones are worded as gold.
  bones: { one: 'bone', many: 'bones' },
  shares: { one: 'partner', many: 'partners' },
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The word for a currency: "Gold", "Souls", "Red Tape", "Partners", "Gems" (title case, for a title or a wallet row).
 * Pass `n` for the singular ("1 soul"), and `{ lower: true }` for running text. Legacy ids are worded as their merged
 * home while the switch is on, so with the merge on no screen says "bones".
 */
export function currencyLabel(id: AnyCurrencyId, opts: { n?: number; lower?: boolean } = {}): string {
  const home = currencyHome(id);
  const entry = LABELS[home] ?? LABELS.gold;
  const word = opts.n !== undefined && Math.abs(opts.n) === 1 ? entry.one : entry.many;
  return opts.lower ? word : word.split(' ').map(cap).join(' ').replace('Red tape', 'Red Tape');
}

/**
 * LANGUAGE §3 N1–N2, built on `abbreviate` (format.ts, the lead's 2026-12-26 table): under 10,000 in full with comma
 * groups ("7,834"); from 10K the game's abbreviation ("10.4K", "3.4M", and from 1e15 three significant digits:
 * "1.23Qa" … "1.00aa" … "10.0ck" at 1e223). Negative amounts use the minus sign "−". Never "e+".
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : value < 0 ? '−∞' : '0';
  const sign = value < 0 ? '−' : '';
  const n = Math.abs(value);
  return sign + (n < 10_000 ? Math.floor(n + 1e-9).toLocaleString('en-US') : abbreviate(n));
}

/**
 * An amount with its unit, in running-text case: "7,834 gold", "1.25M gold", "1 soul", "3 Red Tape". `delta` adds the
 * sign (LANGUAGE §3 N3: "+628K gold", "−1.2K gold"). A legacy id is worded as its merged home and, for bones, shown at
 * its gold value (1:1), so a results row that still reads `outcome.bones` says "+384 gold" with the merge on.
 */
export function formatAmount(id: AnyCurrencyId, n: number, opts: { delta?: boolean } = {}): string {
  const home = currencyHome(id);
  const value = id === 'bones' && home === 'gold' ? bonesAsGold(n) : n;
  const sign = opts.delta ? (value > 0 ? '+' : value < 0 ? '' : '') : '';
  return `${sign}${formatNumber(value)} ${currencyLabel(id, { n: value, lower: true })}`;
}

/** Gold worth `bones` bones (1:1, rounded to whole gold). */
export const bonesAsGold = (bones: number): number => (Number.isFinite(bones) ? Math.round(Math.max(0, bones) * CURRENCY_MERGE.bonesToGold) : 0);

// ---------- engine earns and spends ----------

/** Earn `n` bones: with the merge on they arrive as gold (1:1), else as bones (the shipped rule). */
export function earnBones(c: CompanyState, n: number): CompanyState {
  if (!(n > 0)) return c;
  return currencyMerged() ? { ...c, gold: c.gold + bonesAsGold(n) } : { ...c, bones: (c.bones ?? 0) + n };
}
/** What the bones purse holds: with the merge on, the gold (bones are spent from gold). */
export const bonesHeld = (c: CompanyState): number => (currencyMerged() ? c.gold + (c.bones ?? 0) : c.bones ?? 0);
/**
 * Pay `n` bones. With the merge on it is paid in gold (any bones left in an unmigrated state are spent first, so
 * nothing is stranded). The caller checks `bonesHeld` first; the purse never goes below zero.
 */
export function payBones(c: CompanyState, n: number): CompanyState {
  if (!(n > 0)) return c;
  if (!currencyMerged()) return { ...c, bones: Math.max(0, (c.bones ?? 0) - n) };
  const fromBones = Math.min(c.bones ?? 0, n);
  const gold = bonesAsGold(n - fromBones);
  return { ...c, bones: (c.bones ?? 0) - fromBones, gold: Math.max(0, c.gold - gold) };
}
/**
 * A two-part gold + bones price, as the merge charges it: all gold (gold + bones at 1:1). With the switch off it is
 * returned as given.
 */
export function mergedPrice(p: { gold: number; bones: number }): { gold: number; bones: number } {
  return currencyMerged() ? { gold: p.gold + bonesAsGold(p.bones), bones: 0 } : p;
}

// ---------- the wallet ----------

/** The five-currency wallet as the wallet sheet shows it (merged view: unmigrated bones count as gold). */
export function walletOf(c: CompanyState): Record<CurrencyId, number> {
  const merged = currencyMerged();
  return {
    gold: c.gold + (merged ? bonesAsGold(c.bones ?? 0) : 0),
    souls: c.souls,
    redTape: Math.max(0, Math.floor(c.redTape ?? 0)),
    partners: Math.max(0, Math.floor(c.shares ?? 0)),
    gems: c.gems ?? 0,
  };
}

// ---------- the save migration ----------

/** What a migration moved, for the one-time "Where did it go?" note (gem dust is E5's: `c.store?.migration`). */
export interface CurrencyMigration { bonesToGold: number; bonesFolded: number }
/** What `migrateCurrencies` would move for this company (pure; independent of the switch). */
export function currencyMigrationNote(c: Pick<CompanyState, 'bones'>): CurrencyMigration {
  const bones = Number.isFinite(c.bones) ? Math.max(0, c.bones ?? 0) : 0;
  return { bonesFolded: bones, bonesToGold: bonesAsGold(bones) };
}

/**
 * The fair save migration, pure and idempotent (a migrated company migrates to itself): gold += bones × 1, bones = 0.
 * In-flight bones (an Overtime bank still to clock out) are converted where they are paid, by `earnBones`. Every other
 * field is returned untouched; gem dust is left to E5. It does not read the switch: the load hook calls it when on.
 */
export function migrateCurrencies(c: CompanyState): CompanyState {
  const note = currencyMigrationNote(c);
  if (!note.bonesFolded) return c;
  return { ...c, gold: c.gold + note.bonesToGold, bones: 0 };
}
/** The load hook: migrate when the switch is on, else return the save as it is (identical while off). */
export const applyCurrencyMerge = (c: CompanyState): CompanyState => (currencyMerged() ? migrateCurrencies(c) : c);
