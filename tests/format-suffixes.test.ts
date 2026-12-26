import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { abbreviate } from '../src/v04/engine/format';

/** abbreviate as shipped through v0.31 (copied verbatim), to prove nothing under 1e15 moved. */
function shipped(value: number): string {
  const NAMED = ['', 'K', 'M', 'B', 'T'];
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '0';
  const sign = value < 0 ? '-' : '';
  const n = Math.abs(value);
  if (n < 1000) return sign + String(Math.floor(n));
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / 10 ** (tier * 3);
  if (scaled >= 999.95) { tier += 1; scaled /= 1000; }
  let suffix: string;
  if (tier < NAMED.length) suffix = NAMED[tier]!;
  else { const index = tier - NAMED.length; suffix = String.fromCharCode(97 + Math.floor(index / 26) % 26) + String.fromCharCode(97 + index % 26); }
  return `${sign}${scaled.toFixed(1)}${suffix}`;
}

const SUFFIXES = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'aa', 'ab', 'ac'];

describe('E9 abbreviate: suffixes to economy v2\'s ceiling', () => {
  it('is unchanged from the shipped output for every value under 1e15', () => {
    const rng = createRng('e9-abbr', 'p');
    const values = Array.from({ length: 20_000 }, () => 10 ** (rng.nextFloat() * 15)).filter(v => v < 1e15);
    for (const edge of [0, 1, 999, 1000, 999_949, 999_950, 1e6, 1e9, 1e12, 999.94e12, 999.949e12]) values.push(edge, -edge);
    for (const v of values) expect(abbreviate(v), String(v)).toBe(shipped(v));
  });
  it('names every boundary from K to ac, with 3 significant digits from Qa', () => {
    SUFFIXES.forEach((suffix, i) => {
      const at = 10 ** (3 * (i + 1));
      expect(abbreviate(at), suffix).toBe(i < 4 ? `1.0${suffix}` : `1.00${suffix}`);
      if (i >= 4) {
        expect(abbreviate(1.234 * at)).toBe(`1.23${suffix}`);
        expect(abbreviate(12.34 * at)).toBe(`12.3${suffix}`);
        expect(abbreviate(123.4 * at)).toBe(`123${suffix}`);
        expect(abbreviate(999.4 * at)).toBe(`999${suffix}`);
        expect(abbreviate(999.6 * at)).toBe(`1.00${SUFFIXES[i + 1] ?? 'ad'}`);
      }
    });
    expect(abbreviate(999.96e12)).toBe('1.00Qa');
  });
  it('reaches 1e223 and 1e225 in two letters, never "e+"', () => {
    expect(abbreviate(1e223)).toBe('10.0ck');
    expect(abbreviate(1e225)).toBe('1.00cl');
    for (let e = 15; e <= 308; e++) {
      const s = abbreviate(1.5 * 10 ** e > Number.MAX_VALUE ? Number.MAX_VALUE : 1.5 * 10 ** e);
      expect(s, String(e)).toMatch(/^\d{1,3}(\.\d{1,2})?(Qa|Qi|Sx|Sp|Oc|No|Dc|[a-z]{2})$/);
      expect(s).not.toMatch(/e\+|NaN|Infinity/);
    }
    expect(abbreviate(-1.5e16)).toBe('-15.0Qa');
  });
});
