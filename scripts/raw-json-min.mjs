// K1 bundle pass (lead, 2026-12-27): content JSON read through `import.meta.glob(..., { query: '?raw' })` ships as the file's
// text, indentation and all. In builds this re-serialises that text without whitespace, so JSON.parse gives the same value
// (the content loaders all parse it). Text that is not valid JSON ships unchanged, so a broken delivery still falls back
// to its placeholders exactly as before. Dev and vitest serve the files as they are.
import { readFileSync } from 'node:fs';

const RAW_JSON = /\.json\?raw$/;

export function rawJsonMinPlugin() {
  return {
    name: 'da-raw-json-min',
    apply: 'build',
    enforce: 'pre',
    load(id) {
      if (!RAW_JSON.test(id)) return null;
      const file = id.slice(0, -'?raw'.length);
      this.addWatchFile(file);
      const text = readFileSync(file, 'utf8');
      let out = text;
      try { out = JSON.stringify(JSON.parse(text)); } catch { /* not JSON: keep the text, the loader rejects it */ }
      return `export default ${JSON.stringify(out)}`;
    },
  };
}

/** For tests: the text a `.json?raw` import ships in a build. */
export function minifyRawJson(text) {
  try { return JSON.stringify(JSON.parse(text)); } catch { return text; }
}
