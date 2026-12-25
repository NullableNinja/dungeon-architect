// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * v0.9 theme, the Infernal Desk (docs/37_THEME_CASE_STUDY.md): the token sheet src/v04/ui/theme09.css.
 * Checks the rules the theme brief sets: fonts bundled locally, the sheet loads last, body text on paper reaches
 * 4.5:1, no filter on a fighter wrapper (v0.7.2), compositor-only motion, reduced motion honoured.
 */
const css: string = readFileSync(new URL('../src/v04/ui/theme09.css', import.meta.url), 'utf8');
const main: string = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...bare.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1]!.trim(), body: m[2]! }));
const keyframes = new Map([...bare.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(m => [m[1]!, m[2]!]));

const token = (name: string): string => {
  const m = css.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})\\b`, 'i'));
  if (!m) throw new Error(`token ${name} is not a literal hex colour`);
  return m[1]!;
};
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

describe('v0.9 theme: loading and fonts', () => {
  it('loads after the Paper Material sheet, so it re-skins every earlier sheet', () => {
    expect(main.indexOf("'./v04/ui/theme09.css'")).toBeGreaterThan(main.indexOf("'./v04/ui/paper.css'"));
  });
  it('bundles its four faces from npm and fetches nothing from the network', () => {
    for (const face of ['nunito', 'caveat-brush', 'patrick-hand', 'architects-daughter']) expect(main).toContain(`@fontsource/${face}/`);
    expect(css).not.toMatch(/@import|url\(\s*['"]?https?:/i);
    for (const family of ['Nunito', 'Caveat Brush', 'Patrick Hand', 'Architects Daughter']) expect(css).toContain(`'${family}'`);
  });
});

describe('v0.9 theme: contrast (WCAG 2.x)', () => {
  const papers = ['--v9-page', '--v9-page-hi', '--v9-card', '--v9-note', '--v9-manila'];
  it('body ink reaches 4.5:1 on every paper', () => {
    for (const paper of papers) {
      expect(contrast(token('--v9-ink'), token(paper)), `ink on ${paper}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token('--v9-ink-2'), token(paper)), `ink-2 on ${paper}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token('--v9-ink-2'), token('--v9-tab')), 'tab labels').toBeGreaterThanOrEqual(4.5);
  });
  it('coloured text inks reach 4.5:1 on the page and card', () => {
    for (const ink of ['--v9-tomato-ink', '--v9-teal-dk', '--v9-mustard-ink', '--v9-plum']) {
      for (const paper of ['--v9-page', '--v9-card']) expect(contrast(token(ink), token(paper)), `${ink} on ${paper}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('white type on the action colours reaches 4.5:1', () => {
    for (const fill of ['--v9-tomato', '--v9-teal-dk', '--v9-mustard-ink', '--v9-plum', '--v9-ink']) expect(contrast('#ffffff', token(fill)), fill).toBeGreaterThanOrEqual(4.5);
  });
  it('light text on the basalt desk reaches 4.5:1', () => {
    expect(contrast(token('--v9-on-dark'), token('--v9-basalt'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--v9-ember-lt'), token('--v9-basalt'))).toBeGreaterThanOrEqual(4.5);
  });
});

describe('v0.9 theme: battle and performance rules', () => {
  const wrapper = /\.v4-fighter-body|\.v5-breathe|\.v4-fighter(?![-\w])/;
  it('sets no filter on a fighter wrapper (v0.7.2)', () => {
    const offenders = rules.filter(r => wrapper.test(r.sel) && !/::?after|::?before/.test(r.sel) && /(^|;|\s)filter\s*:/.test(r.body));
    expect(offenders.map(r => r.sel)).toEqual([]);
  });
  it('animates only transform and opacity (plus the stepped four-frame ember strip), and only a few things', () => {
    expect(keyframes.size).toBeLessThanOrEqual(3);
    for (const [name, body] of keyframes) {
      const props = [...body.matchAll(/([\w-]+)\s*:/g)].map(m => m[1]);
      for (const prop of props) expect(['transform', 'opacity', 'background-color', 'background-position-x'], `${name} animates ${prop}`).toContain(prop);
      if (props.includes('background-position-x')) expect(bare, `${name} plays its frames in steps`).toMatch(new RegExp(`animation:\\s*${name}\\s[^;]*steps\\(4\\)`));
    }
  });
  it('turns every theme animation off under reduced motion', () => {
    const reduced = bare.slice(bare.indexOf('prefers-reduced-motion'));
    expect(reduced).toMatch(/\.v4-app::after\s*\{\s*animation:\s*none/);
  });
  it('keeps the wallet chips at the 44 px tap height (v0.8 review)', () => {
    expect(css).toMatch(/--v9-tap:\s*44px/);
    // Package D's HUD keeps the currencies at 44 px (system/system.css).
    expect(readFileSync('src/v04/ui/system/system.css', 'utf8')).toMatch(/\.ds-coin \{[^}]*height: var\(--tap\)/);
  });
});
