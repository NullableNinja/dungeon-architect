// Package D §2.2 (docs/proposals/pkg-D/PROPOSAL.md): the two ratchets that keep the component system from becoming a
// 22nd layer. (1) The system's own sheets (src/v04/ui/system, shell, town) use tokens only: no raw colour, no literal
// duration or curve, no font size that is not a step of the type scale. (2) Every older sheet may only shrink: its
// selector count may not grow past tests/fixtures/css-baseline.json, and no new old-style sheet may appear. A
// migration lowers the baseline (UPDATE_CSS_BASELINE=1 npx vitest run tests/v1-system-lint.test.ts).
// @ts-ignore -- Node built-ins for reading the stylesheets; the browser project has no Node types.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
declare const process: { env: Record<string, string | undefined> };
import { describe, expect, it } from 'vitest';

const UI = 'src/v04/ui';
// Package D feel: the HQ desk and the die. v1.0 (doc 78): every new v1.0 folder is listed here up front, so streams never
// edit this line (it conflicted on every merge); a new sheet in these folders must use tokens only.
const SYSTEM_DIRS = [
  `${UI}/system`, `${UI}/shell`, `${UI}/town`, `${UI}/hq`, `${UI}/dice`,
  `${UI}/kit`, `${UI}/store`, `${UI}/endless`, `${UI}/bestiary`, `${UI}/liveEvents`, `${UI}/intro`, `${UI}/preview`, `${UI}/raid`, // S2: the raid HUD
];
const BASELINE = 'tests/fixtures/css-baseline.json';
function sheets(dir = UI): string[] {
  return (readdirSync(dir) as string[]).flatMap((f: string) => { const p = `${dir}/${f}`; return statSync(p).isDirectory() ? sheets(p) : p.endsWith('.css') ? [p] : []; });
}
/** v1.0 S6: new token-only sheets outside those folders (each is linted as a system sheet). */
const SYSTEM_FILES = [`${UI}/help/hub.css`, `${UI}/notices/notices.css`];
const isSystem = (p: string) => SYSTEM_FILES.includes(p) || SYSTEM_DIRS.some(d => p.startsWith(`${d}/`));
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Selectors in a sheet: every comma-separated selector of every rule (keyframe steps and @-rules excluded). */
export function selectorCount(css: string): number {
  let n = 0;
  const text = strip(css).replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  for (const m of text.matchAll(/([^{};]+)\{/g)) {
    const sel = m[1]!.trim();
    if (!sel || sel.startsWith('@')) continue;
    n += sel.split(',').filter(s => s.trim()).length;
  }
  return n;
}

/** The lint body of a system sheet: everything after its token and motion-mode sections (marked "3." or the whole file). */
function lintBody(css: string): string {
  const at = css.search(/^ {3}3\. /m);
  return strip(at >= 0 ? css.slice(css.indexOf('*/', at) + 2) : css);
}

describe('the component system uses tokens only (system, shell and town sheets)', () => {
  const files = sheets().filter(isSystem);
  it('the system sheet exists and is loaded', () => {
    expect(files).toContain(`${UI}/system/system.css`);
    expect(readFileSync('src/main.tsx', 'utf8')).toContain("import './v04/ui/system/system.css';");
  });
  for (const file of files) {
    it(`${file}: no raw colour, duration, curve or off-scale font size outside its token block`, () => {
      const body = lintBody(readFileSync(file, 'utf8'));
      const bad: string[] = [];
      for (const m of body.matchAll(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g)) bad.push(`colour ${m[0]}`);
      for (const m of body.matchAll(/(?<![\w-])\d*\.?\d+m?s\b/g)) bad.push(`duration ${m[0]}`);
      for (const m of body.matchAll(/cubic-bezier\(/g)) bad.push(`curve ${m[0]}`);
      for (const m of body.matchAll(/font-size:\s*([^;}]+)/g)) if (!/^var\(--t-[\w-]+\)$/.test(m[1]!.trim())) bad.push(`font-size ${m[1]}`);
      for (const m of body.matchAll(/\bfont:\s*([^;}]+)/g)) if (!/var\(--t-[\w-]+\)/.test(m[1]!) && !/^inherit$/.test(m[1]!.trim())) bad.push(`font ${m[1]}`);
      expect(bad).toEqual([]);
    });
  }
});

describe('older stylesheets only shrink (shrink-only baseline)', () => {
  const old = sheets().filter(p => !isSystem(p)).sort();
  const counts = Object.fromEntries(old.map(p => [p, selectorCount(readFileSync(p, 'utf8'))]));
  if (process.env.UPDATE_CSS_BASELINE) writeFileSync(BASELINE, `${JSON.stringify(counts, null, 2)}\n`);
  const baseline = JSON.parse(readFileSync(BASELINE, 'utf8')) as Record<string, number>;
  it('no new old-style sheet appears (new styles go in system/, shell/ or town/)', () => {
    expect(old.filter(p => !(p in baseline))).toEqual([]);
  });
  it('no older sheet gains a selector', () => {
    const grew = old.filter(p => counts[p]! > baseline[p]!).map(p => `${p}: ${baseline[p]} -> ${counts[p]}`);
    expect(grew).toEqual([]);
  });
  it('the baseline is kept current: a sheet that shrank lowers it, a deleted sheet leaves it', () => {
    const stale = Object.keys(baseline).filter(p => !(p in counts) || counts[p]! < baseline[p]!).map(p => `${p}: ${baseline[p]} -> ${counts[p] ?? 'deleted'}`);
    expect(stale, 'run UPDATE_CSS_BASELINE=1 to lower the baseline').toEqual([]);
  });
  it('counts selectors, not declarations', () => {
    expect(selectorCount('.a, .b { color: red; } @media (x) { .c { top: 0; } } @keyframes k { from { top: 0; } to { top: 1px; } }')).toBe(3);
  });
});
