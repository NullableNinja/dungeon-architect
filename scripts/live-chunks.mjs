// K1 (lead, 2026-12-27): which built chunks the LIVE game can load. One rule, shared by the bundle budget
// (tests/perf-budget-bundle.test.ts, `liveJs`) and the service worker's precache (scripts/sw-precache.mjs), so the two
// can never disagree. A lazy chunk is preview-only when every code module in it belongs to a switch that is off in
// the build (FEATURE paths below); a chunk that a live chunk imports statically downloads with it, so it is live too.

/** Where each switch's code lives (module ids, forward slashes). Keep in step with src/v04/engine/features.ts. */
export const PREVIEW_ONLY = {
  bestiary: [/src\/v04\/(ui|engine)\/bestiary\//],
  liveEvents: [/src\/v04\/(ui|engine)\/liveEvents\//],
  endless: [/src\/v04\/(ui|engine)\/endless\//],
  names2: [/src\/v04\/engine\/names2\.ts$/, /src\/v04\/content\/names2\//, /src\/v04\/content\/looks\/presentation\.json/],
  intro: [/src\/v04\/ui\/intro\//],
  leapfrog: [/src\/v04\/engine\/leapfrog\w*\.ts$/, /src\/v04\/ui\/system\/(SideGauge\.tsx|leapfrog\.css)$/],
  trueScale: [/src\/v04\/(engine\/trueScale\.ts|ui\/trueScaleSprite\.tsx|engine\/lookMetrics\.json|content\/looks\/sizes\.json)$/],
  buildingLevels: [/src\/v04\/engine\/buildings\.ts$/, /src\/v04\/content\/buildings\//], // H1 h1-040: the level table and its rules (buildingsCore.ts stays in the entry)
  redesignC: [/src\/v04\/ui\/results\/(StatementC\.tsx|redesignC\.ts)$/], // S5: redesign C step 1's results parts (docs/98)
  rivalLadder: [/src\/v04\/engine\/rivalLadderFarm\.ts$/, /src\/v04\/engine\/rivalLadderFirmsData\.ts$/, /src\/v04\/content\/rivalLadder\/(firms|classes)\.json$/], // DEMO-1: E9 b0734fb3 firm catalog
};

/**
 * The switches' defaults in a build, read from features.ts's source: `name: true` is on everywhere, `name: P` is on only
 * in the preview build (`VITE_PREVIEW=1`), `name: false` nowhere. (tests/k1-live-chunks.test.ts holds this equal to
 * FEATURE_DEFAULTS, so a change to features.ts that this cannot read fails a test.)
 */
export function featureDefaults(featuresSource, preview = false) {
  const block = featuresSource.slice(featuresSource.indexOf('export const FEATURES = {'));
  const body = block.slice(0, block.indexOf('\n};'));
  const out = {};
  for (const m of body.matchAll(/^\s+(\w+):\s*(true|false|P)\s*,/gm)) out[m[1]] = m[2] === 'true' || (m[2] === 'P' && preview);
  return out;
}

/**
 * The file names of the chunks the build can load with these switch defaults. `chunks`: Rollup/Rolldown output
 * chunks ({ fileName, isEntry, imports, modules: { [id]: { renderedLength } } }). `defaults`: feature id → on.
 */
export function liveChunkFiles(chunks, defaults) {
  const off = Object.entries(PREVIEW_ONLY).filter(([id]) => !defaults[id]).flatMap(([, re]) => re);
  const previewOnly = c => !c.isEntry && off.length > 0 && Object.entries(c.modules).filter(([, m]) => m.renderedLength > 0)
    .every(([id]) => off.some(re => re.test(id.replace(/\\/g, '/'))));
  const live = new Set(chunks.filter(c => !previewOnly(c)).map(c => c.fileName));
  for (let grew = true; grew;) {
    grew = false;
    for (const c of chunks) if (live.has(c.fileName)) for (const i of c.imports) if (!live.has(i)) { live.add(i); grew = true; }
  }
  return live;
}
