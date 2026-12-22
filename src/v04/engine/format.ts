const NAMED = ['', 'K', 'M', 'B', 'T'];
/** 999 · 1.2K · 3.4M · 5.6B · 7.8T · 1.0aa · 2.5ab … (Disgaea-scale numbers). */
export function abbreviate(value: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '0';
  const sign = value < 0 ? '-' : '';
  let n = Math.abs(value);
  if (n < 1000) return sign + String(Math.floor(n));
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  if (scaled >= 999.95) { tier += 1; scaled /= 1000; }
  let suffix: string;
  if (tier < NAMED.length) suffix = NAMED[tier]!;
  else {
    const index = tier - NAMED.length;
    suffix = String.fromCharCode(97 + Math.floor(index / 26) % 26) + String.fromCharCode(97 + index % 26);
  }
  return `${sign}${scaled.toFixed(1)}${suffix}`;
}
