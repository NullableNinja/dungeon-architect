const NAMED = ['', 'K', 'M', 'B', 'T'];
/**
 * E9 (lead, 2026-12-26): the names past T, for economy v2's ceiling (about 1e223 at D200). After Dc (1e33) come two
 * letters, aa (1e36), ab, … ; 1e225 is "cl". Two letters last to about 1e2066, past any double.
 */
const LONG_NAMED = ['Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
const suffixFor = (tier: number): string => {
  if (tier < NAMED.length) return NAMED[tier]!;
  if (tier < NAMED.length + LONG_NAMED.length) return LONG_NAMED[tier - NAMED.length]!;
  const index = tier - NAMED.length - LONG_NAMED.length;
  return String.fromCharCode(97 + Math.floor(index / 26) % 26) + String.fromCharCode(97 + index % 26);
};
/**
 * 999 · 1.2K · 3.4M · 5.6B · 7.8T (one decimal, unchanged below 1e15 so today's copy and tests stay put), then from
 * 1e15 three significant digits: 1.00Qa · 12.3Qi · 123Sx … 1.00Dc · 1.00aa (1e36) … 1.00cl (1e225). Never "e+".
 */
export function abbreviate(value: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '0';
  const sign = value < 0 ? '-' : '';
  const n = Math.abs(value);
  if (n < 1000) return sign + String(Math.floor(n));
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  // log10 can land a hair under a power of 1000 (e.g. 1e15 → 14.999…): bring the mantissa back into [1, 1000).
  if (scaled < 1) { tier -= 1; scaled *= 1000; }
  if (tier < NAMED.length) {
    if (scaled >= 999.95) { tier += 1; scaled /= 1000; }
    if (tier < NAMED.length) return `${sign}${scaled.toFixed(1)}${NAMED[tier]}`;
  }
  const digits = (x: number) => (x >= 100 ? 0 : x >= 10 ? 1 : 2);
  if (Number(scaled.toFixed(digits(scaled))) >= 1000) { tier += 1; scaled /= 1000; }
  return `${sign}${scaled.toFixed(digits(scaled))}${suffixFor(tier)}`;
}
/**
 * An amount in full ("1,234,567") while a double still holds it exactly, else abbreviated (20261224-claude-v10-int-001):
 * past 2^53 the trailing digits are rounding noise, and toLocaleString would print 22 digits or "1e+21".
 */
export function fullAmount(value: number): string {
  if (!Number.isFinite(value)) return abbreviate(value);
  return Math.abs(value) <= Number.MAX_SAFE_INTEGER ? Math.round(value).toLocaleString('en-US') : abbreviate(value);
}
