// Kit number display (doc 70 §3.6.1, LANGUAGE §3): K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc, then aa, ab … from 1e36, with
// the suffix drawn heavier than the digits. Display only. engine/format.ts `abbreviate` still prints the old names until its
// owner switches NAMED; rooms that want the doc 70 names on screen today use <Num> / kitNum.
const NAMES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'] as const;

/** Split a number into its digits and suffix: 1_234_567 → ['1.23', 'M']; under 10,000 → ['9,999', '']. */
export function kitNumParts(value: number): [digits: string, suffix: string] {
  if (!Number.isFinite(value)) return [value > 0 ? '∞' : '0', ''];
  const sign = value < 0 ? '−' : '';
  const a = Math.abs(value);
  if (a < 10_000) return [sign + Math.floor(a).toLocaleString('en-US'), ''];
  let tier = Math.floor(Math.log10(a) / 3);
  let v = a / 10 ** (tier * 3);
  if (v >= 999.5) { tier += 1; v /= 1000; }
  const digits = v >= 100 ? String(Math.floor(v)) : (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.?0+$/, '');
  let suffix: string;
  if (tier < NAMES.length) suffix = NAMES[tier]!;
  else { const k = tier - NAMES.length; suffix = k < 676 ? String.fromCharCode(97 + Math.floor(k / 26)) + String.fromCharCode(97 + (k % 26)) : `e${tier * 3}`; }
  return [sign + digits, suffix];
}
/** The plain string: 1.5Qa, 2.3aa, 9,999. */
export const kitNum = (value: number) => kitNumParts(value).join('');
/** A multiplier as doc 70 writes it: ×100, ×1,000, ×1.42. */
export const kitMult = (m: number) => `×${m >= 10_000 ? kitNum(m) : m.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

/** A number with its suffix drawn heavier (N10): 4.2<b>M</b>. */
export function Num({ value, className }: { value: number; className?: string }) {
  const [d, s] = kitNumParts(value);
  return <span className={`k-n${className ? ` ${className}` : ''}`}>{d}{s && <b className="k-sfx">{s}</b>}</span>;
}
