/**
 * E9 currency merge (docs/78 §1.5; LANGUAGE §2b, Tommy approved 2026-12-26). Five currencies: Gold, Souls, Red Tape,
 * Partners and Gems. Bones fold into gold and gem dust into gems. Everything here is pure and sits behind
 * `FEATURES.currencyMerge` (engine/features.ts); with the switch off every function returns what the shipped game did.
 *
 * **The rate.** One bone is one gold. The Forge already priced the two side by side at about 1:1. An upgrade cost half
 * the v0.5 gold price (3 × 1.07^(L−1) × rarity) plus 3 × 1.06^(L−1) × rarity bones (forge.ts), and docs/36 E4 priced
 * a merger fee at "1 bone per gold". Folding at 1:1 means:
 * - every bundle a player could pay before, they can still pay (gold + bones ≥ g + b whenever gold ≥ g and bones ≥ b);
 * - every bone they would have earned arrives as the same number of gold;
 * - so nobody loses value. What changes is that bones can now fund hires and the rest (reported to Q2 as the delta).
 *
 * **Gem dust.** Held dust becomes whole gems, rounded up (doc 73 §8: "gem dust converts to whole gems, rounded up").
 * With the switch on, supervisors mint no more dust (doc 73: "Remove: with 13 dungeons it mints ~39 gems a day").
 * Agreed with Store stream E5.
 *
 * **Red Tape** is the merged-set wallet field `CompanyState.redTape` (doc 72 §9); its rules live in redTape.ts.
 * **Partners** are the `shares` field (doc 70 §3.4 keeps the field; the conversion of their bonus is E1's).
 */
import type { CompanyState } from './company';
import { GEMS_PER_MANAGER_HOUR } from './data05';
import { FEATURES } from './features';

/** The merged wallet, in the order the wallet sheet lists it. */
export const CURRENCY_IDS = ['gold', 'souls', 'redTape', 'partners', 'gems'] as const;
export type CurrencyId = typeof CURRENCY_IDS[number];
/** Ids rooms may still meet in old outcome fields and save data; they are worded as their merged home. */
export const LEGACY_CURRENCY_IDS = ['bones', 'gemDust', 'shares'] as const;
export type LegacyCurrencyId = typeof LEGACY_CURRENCY_IDS[number];
export type AnyCurrencyId = CurrencyId | LegacyCurrencyId;

/** The conversion rules (one place to change them). */
export const CURRENCY_MERGE = {
  /** Gold for one bone (see the module note: the Forge's own pricing). */
  bonesToGold: 1,
  /** Gem dust rounds up to whole gems once, at the migration. */
  dustRoundsUp: true,
} as const;

/** Whether the merge is on (read at call time, so tests and the release flip can switch it). */
export const currencyMerged = (): boolean => FEATURES.currencyMerge === true;

/** Where a legacy id lives once merged. With the switch off, bones and gem dust keep their own identity. */
export function currencyHome(id: AnyCurrencyId): AnyCurrencyId {
  if (id === 'shares') return 'partners';
  if (!currencyMerged()) return id;
  if (id === 'bones') return 'gold';
  if (id === 'gemDust') return 'gems';
  return id;
}

const LABELS: Record<AnyCurrencyId, { one: string; many: string }> = {
  gold: { one: 'gold', many: 'gold' },
  souls: { one: 'soul', many: 'souls' },
  redTape: { one: 'Red Tape', many: 'Red Tape' },
  partners: { one: 'partner', many: 'partners' },
  gems: { one: 'gem', many: 'gems' },
  // Shown only with the switch off (the shipped game); with it on these ids are worded as gold and gems.
  bones: { one: 'bone', many: 'bones' },
  gemDust: { one: 'gem dust', many: 'gem dust' },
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

const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
/**
 * LANGUAGE §3 N1–N2: under 10,000 in full with comma groups ("7,834"); from 10K, 3 significant figures and a suffix
 * ("10.4K", "702K", "1.25M"), then K M B T Qa Qi Sx Sp Oc No Dc and aa, ab, … past e33.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : value < 0 ? '−∞' : '0';
  const sign = value < 0 ? '−' : '';
  const n = Math.abs(value);
  if (n < 10_000) return sign + Math.floor(n + 1e-9).toLocaleString('en-US');
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  // 3 significant figures, truncated (an amount never reads more than it is); 999.9K is shown as 999K.
  const digits = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
  let shown = Math.floor(scaled * 10 ** digits + 1e-9) / 10 ** digits;
  if (shown >= 1000) { tier += 1; scaled /= 1000; shown = Math.floor(scaled * 100) / 100; }
  const suffix = tier < SUFFIXES.length ? SUFFIXES[tier]!
    : String.fromCharCode(97 + Math.floor((tier - SUFFIXES.length) / 26) % 26) + String.fromCharCode(97 + (tier - SUFFIXES.length) % 26);
  const d = shown >= 100 ? 0 : shown >= 10 ? 1 : 2;
  return `${sign}${shown.toFixed(d)}${suffix}`;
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
/** Gem dust a managed dungeon accrues per paid hour: 0 with the merge on (doc 73 §8), else `GEMS_PER_MANAGER_HOUR`. */
export const gemDustPerHour = (): number => (currencyMerged() ? 0 : GEMS_PER_MANAGER_HOUR);

// ---------- the wallet ----------

/** The five-currency wallet as the wallet sheet shows it (merged view: unmigrated bones count as gold). */
export function walletOf(c: CompanyState): Record<CurrencyId, number> {
  const merged = currencyMerged();
  return {
    gold: c.gold + (merged ? bonesAsGold(c.bones ?? 0) : 0),
    souls: c.souls,
    redTape: Math.max(0, Math.floor(c.redTape ?? 0)),
    partners: Math.max(0, Math.floor(c.shares ?? 0)),
    gems: (c.gems ?? 0) + (merged && (c.gemDust ?? 0) > 1e-9 ? Math.ceil(c.gemDust ?? 0) : 0),
  };
}

// ---------- the save migration ----------

/** What a migration moved, for the one-time "Where did it go?" note. All zero when there was nothing to move. */
export interface CurrencyMigration { bonesToGold: number; bonesFolded: number; dustToGems: number }
/** What `migrateCurrencies` would move for this company (pure; independent of the switch). */
export function currencyMigrationNote(c: Pick<CompanyState, 'bones' | 'gemDust'>): CurrencyMigration {
  const bones = Number.isFinite(c.bones) ? Math.max(0, c.bones ?? 0) : 0;
  const dust = Number.isFinite(c.gemDust) ? Math.max(0, c.gemDust ?? 0) : 0;
  return { bonesFolded: bones, bonesToGold: bonesAsGold(bones), dustToGems: dust > 1e-9 ? (CURRENCY_MERGE.dustRoundsUp ? Math.ceil(dust - 1e-9) : Math.floor(dust)) : 0 };
}

/**
 * The fair save migration, pure and idempotent (a migrated company migrates to itself):
 * - gold += bones × 1, bones = 0;
 * - gems += ⌈gem dust⌉, gem dust = 0;
 * - in-flight bones (an Overtime bank still to clock out, an Item Audit's tally) are converted where they will be
 *   paid: the Overtime bank's bones become gold on clock-out via `earnBones`, so they stay as they are here.
 * Every other field is returned untouched. It does not read the switch: the lead calls it when the switch is on.
 */
export function migrateCurrencies(c: CompanyState): CompanyState {
  const note = currencyMigrationNote(c);
  if (!note.bonesFolded && !note.dustToGems && !(c.gemDust ?? 0)) return c;
  return { ...c, gold: c.gold + note.bonesToGold, bones: 0, gems: (c.gems ?? 0) + note.dustToGems, gemDust: 0 };
}
/** The load hook: migrate when the switch is on, else return the save as it is (identical while off). */
export const applyCurrencyMerge = (c: CompanyState): CompanyState => (currencyMerged() ? migrateCurrencies(c) : c);
