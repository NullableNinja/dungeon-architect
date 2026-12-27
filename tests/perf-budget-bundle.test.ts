// Q3 budget (doc 78 §1.4; baseline docs/qa/v1/perf-a11y-baseline.md §1): the size of the JavaScript and CSS the phone
// downloads before the first screen, and the chunks that must stay lazy. The test builds the game in memory (Vite with
// write: false, the real config's plugins minus the service worker, which only lists the files) and fails when the entry
// grows past its budget or a lazy chunk is pulled back into it.
// @ts-ignore -- Node built-ins; this project does not install @types/node
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { build, type Rollup } from 'vite';
// @ts-ignore -- a plain .mjs build plugin
import { artTablePlugin } from '../scripts/art-table.mjs';
import { FEATURE_DEFAULTS, type FeatureId } from '../src/v04/engine/features';
// @ts-ignore -- a plain .mjs build plugin
import { rawJsonMinPlugin } from '../scripts/raw-json-min.mjs';

/**
 * Budgets in gzip bytes (level 9). Baseline v0.31.0: entry JS 532,887, entry CSS 92,628, all JS 703,167, all CSS 110,402.
 * v0.32.0 (the first Redesign v2 rooms and the kit's v2-*.css) took the CSS to 100,799 entry / 118,875 all, so the CSS
 * budgets were set from v0.32.0 plus about 7%: the remaining rooms must replace their old rules, not add beside them.
 * Lead's ruling, 2026-12-26 (20261226-claude-v1-q3-006): the entry budgets are what matter for first load and stay put
 * (entry JS 575,000; `claude/v1-demo` 13a09a68 measures 567,929 after K1's lazy HQ desk). The all-JS and all-CSS totals
 * count every lazy chunk and grow with each feature by design: re-ruled from v1-demo (all JS 879,461, all CSS 141,913)
 * to all JS 950,000 and all CSS 156,000 (about 10% headroom).
 * Lead's ruling, 2026-12-27 (20261227-claude-v1-k1-055, docs/43 decisions log): the JS total is what a player can
 * download. `liveJs` counts every chunk the live build can load (the entry plus every lazy chunk except those made only
 * of code behind a switch that is off in the live build, `PREVIEW_ONLY` below) and keeps the 950,000 budget; `allJs`
 * counts everything, preview chunks included, under a second ceiling of 1,100,000, so preview code cannot grow unchecked.
 * Raise one only on purpose, in the same commit as the reason, and record it in docs/qa/v1/perf-a11y-baseline.md §9.
 */
export const BUNDLE_BUDGET = {
  entryJs: 575_000,
  entryCss: 108_000,
  liveJs: 950_000,
  allJs: 1_100_000,
  allCss: 156_000,
  /** no single lazy chunk may outgrow the Site Visit (62.5 KB gzip in v0.31.0) by much */
  lazyChunkJs: 80_000,
} as const;
/**
 * Where each switch's code lives. A lazy chunk whose every code module matches the paths of switches that are off in the
 * live build (FEATURE_DEFAULTS) is preview-only: the live game never loads it, so `liveJs` leaves it out. When a switch
 * goes live its chunks count again by themselves. A chunk that mixes in any other code always counts, and so does any
 * chunk a counted chunk imports statically (it downloads with it).
 */
export const PREVIEW_ONLY: Partial<Record<FeatureId, readonly RegExp[]>> = {
  bestiary: [/src\/v04\/(ui|engine)\/bestiary\//],
  liveEvents: [/src\/v04\/(ui|engine)\/liveEvents\//],
  endless: [/src\/v04\/(ui|engine)\/endless\//],
  names2: [/src\/v04\/engine\/names2\.ts$/, /src\/v04\/content\/names2\//, /src\/v04\/content\/looks\/presentation\.json/],
  intro: [/src\/v04\/ui\/intro\//],
  leapfrog: [/src\/v04\/engine\/leapfrog\w*\.ts$/, /src\/v04\/ui\/system\/(SideGauge\.tsx|leapfrog\.css)$/],
  trueScale: [/src\/v04\/(engine\/trueScale\.ts|ui\/trueScaleSprite\.tsx|engine\/lookMetrics\.json|content\/looks\/sizes\.json)$/],
  rivalLadder: [/src\/v04\/engine\/rivalLadderFarm\.ts$/, /src\/v04\/engine\/rivalLadderFirmsData\.ts$/, /src\/v04\/content\/rivalLadder\/(firms|classes)\.json$/],
};
/** Modules that must stay out of the entry chunk (each is a dynamic import today). */
export const MUST_STAY_LAZY = [
  'src/v04/ui/music/director.ts', // doc 77: the synths load after the first tap with Music on
  'src/v04/ui/CrewScreen.tsx', 'src/v04/ui/GearScreen.tsx', 'src/v04/ui/CompanyScreen.tsx', 'src/v04/ui/TavernScreen.tsx',
  'src/v04/ui/siteVisit/SiteVisitScreen.tsx', 'src/v04/ui/help/HandbookDrawer.tsx', 'src/v04/ui/FranchiseEditor.tsx',
] as const;

declare const process: { env: Record<string, string | undefined>; cwd(): string };
const gz = (code: string | Uint8Array) => gzipSync(code, { level: 9 }).length;

describe('budget: bundle size and lazy chunks', () => {
  it('the entry JS and CSS fit their gzip budgets; the music, the rooms and the Site Visit stay lazy', async () => {
    // Vitest runs with NODE_ENV=test, which would bundle React's development build; measure what ships.
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const out = await build({
      configFile: false, root: process.cwd(), base: './', logLevel: 'silent', mode: 'production',
      plugins: [artTablePlugin(), rawJsonMinPlugin()],
      define: { __BUILD_SHA__: JSON.stringify('budget'), __BUILD_DATE__: JSON.stringify('2026-01-01') },
      build: { write: false, assetsInlineLimit: 0, reportCompressedSize: false },
    }).finally(() => { process.env.NODE_ENV = env; }) as Rollup.RollupOutput | Rollup.RollupOutput[];
    const files = (Array.isArray(out) ? out : [out]).flatMap(o => o.output);
    const chunks = files.filter((f): f is Rollup.OutputChunk => f.type === 'chunk');
    const css = files.filter((f): f is Rollup.OutputAsset => f.type === 'asset' && f.fileName.endsWith('.css'));
    const entry = chunks.find(c => c.isEntry)!;
    expect(entry, 'the entry chunk').toBeTruthy();
    const entryCss = [...(entry.viteMetadata?.importedCss ?? [])];
    const offPaths = (Object.entries(PREVIEW_ONLY) as [FeatureId, readonly RegExp[]][]).filter(([id]) => !FEATURE_DEFAULTS[id]).flatMap(([, re]) => re);
    const previewOnly = (c: Rollup.OutputChunk) => !c.isEntry && Object.entries(c.modules).filter(([, m]) => m.renderedLength > 0)
      .every(([id]) => offPaths.some(re => re.test(id.replace(/\\/g, '/'))));
    // A preview-only chunk that a counted chunk imports statically downloads with it, so it counts too (to a fixed point).
    const live = new Set(chunks.filter(c => !previewOnly(c)).map(c => c.fileName));
    for (let grew = true; grew;) {
      grew = false;
      for (const c of chunks) if (live.has(c.fileName)) for (const i of c.imports) if (!live.has(i)) { live.add(i); grew = true; }
    }
    const preview = chunks.filter(c => !live.has(c.fileName));
    const size = {
      entryJs: gz(entry.code),
      entryCss: css.filter(a => entryCss.includes(a.fileName)).reduce((s, a) => s + gz(a.source), 0),
      liveJs: chunks.filter(c => live.has(c.fileName)).reduce((s, c) => s + gz(c.code), 0),
      allJs: chunks.reduce((s, c) => s + gz(c.code), 0),
      allCss: css.reduce((s, a) => s + gz(a.source), 0),
      lazyChunkJs: Math.max(0, ...chunks.filter(c => !c.isEntry).map(c => gz(c.code))),
    };
    console.info(`[perf-budget] bundle gzip: ${Object.entries(size).map(([k, v]) => `${k} ${v} / ${BUNDLE_BUDGET[k as keyof typeof BUNDLE_BUDGET]}`).join(' · ')} · ${chunks.length} JS chunks, ${preview.length} preview-only (${preview.map(c => c.name).join(', ')})`);
    expect(preview.length, 'preview-only chunks found (PREVIEW_ONLY paths still match the build)').toBeGreaterThan(0);
    for (const k of Object.keys(BUNDLE_BUDGET) as (keyof typeof BUNDLE_BUDGET)[]) expect(size[k], `${k} gzip bytes`).toBeLessThanOrEqual(BUNDLE_BUDGET[k]);
    const inEntry = Object.keys(entry.modules).map(id => id.replace(/\\/g, '/'));
    for (const lazy of MUST_STAY_LAZY) {
      expect(inEntry.some(id => id.endsWith(lazy)), `${lazy} is bundled into the entry chunk`).toBe(false);
      expect(chunks.some(c => !c.isEntry && Object.keys(c.modules).some(id => id.replace(/\\/g, '/').endsWith(lazy))), `${lazy} is in a lazy chunk`).toBe(true);
    }
  }, 180_000);
});
