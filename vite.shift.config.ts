/**
 * K1, M1 (docs/99): the Defense shift's own build, isolated from the live game. `npm run build:shift` builds shift.html
 * into dist-shift/ for the /shift/ path: none of it reaches the live bundle (vite.config.ts builds index.html only) or
 * the live service worker (no sw plugin here). The Test Lab is dev only (import.meta.env.DEV).
 */
// @ts-expect-error: Node built-in; this project does not install @types/node (the config runs under Node only).
import { readFileSync, renameSync } from 'node:fs';
// @ts-expect-error: Node built-in (as above).
import { dirname, join, relative } from 'node:path';
// @ts-expect-error: Node built-in (as above).
import { execSync } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';

/**
 * The page is authored as shift.html (so it never shadows the live index.html); /shift/ serves it as index.html.
 * In whatever folder the build writes (`--outDir`), so the hosting test can build straight into its Pages layout.
 */
const asIndex = (): Plugin => {
  let out = 'dist-shift';
  return {
    name: 'shift-as-index', apply: 'build', enforce: 'post',
    configResolved(c) { out = c.build.outDir; },
    closeBundle() { try { renameSync(join(out, 'shift.html'), join(out, 'index.html')); } catch { /* already renamed */ } },
  };
};

/**
 * Only the art the shift can show (docs/101). The production art tables glob every image in the game (about 61 MB).
 * For this build only, each of those globs is narrowed to the files in src/shift/ui/shiftArt.json. shiftArt.test.tsx
 * writes that list by rendering every sprite, look, pose and board the shift can put on screen, and fails when it
 * drifts. The live build and the modules' own source are untouched.
 */
const ART_GLOBS: Record<string, { under: string; not?: string }> = {
  'src/v04/ui/art.tsx': { under: 'src/v04/art/', not: 'src/v04/art/v05/' },
  'src/v04/ui/artFiles.ts': { under: 'src/v04/art/v05/' },
  'src/V03Art.tsx': { under: 'src/assets/v03-' },
};
const onlyShiftArt = (): Plugin => {
  const list: string[] = JSON.parse(readFileSync('src/shift/ui/shiftArt.json', 'utf8'));
  let root = '';
  return {
    name: 'shift-art-only', enforce: 'pre',
    configResolved(c) { root = c.root; },
    transform(code, id) {
      const rel = relative(root, id.split('?')[0]!).split('\\').join('/');
      const spec = ART_GLOBS[rel]; if (!spec) return null;
      const files = list.filter(f => f.startsWith(spec.under) && !(spec.not && f.startsWith(spec.not)))
        .map(f => { const r = relative(dirname(rel), f).split('\\').join('/'); return r.startsWith('.') ? r : `./${r}`; });
      let n = 0;
      const out = code.replace(/import\.meta\.glob\(\s*(\[[^\]]*\]|'[^']*'|"[^"]*")/g, () => { n++; return `import.meta.glob(${JSON.stringify(files.length ? files : ['./__no_shift_art__.webp'])}`; });
      if (n !== 1) this.error(`shift-art-only: expected one art glob in ${rel}, found ${n}`);
      return { code: out, map: null };
    },
  };
};

/** The build's label for the review (the lead, M8): the commit it was built from, "+" when the tree had changes. */
function buildId(): string {
  try {
    const sha = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
    const dirty = execSync('git status --porcelain', { encoding: 'utf8' }).trim() !== '';
    return sha + (dirty ? '+' : '');
  } catch { return 'unknown'; }
}

// @ts-expect-error: Node global (as above).
const env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {};
/** The build's date (UTC), for the label. */
const buildDate = (): string => env.SHIFT_BUILD_DATE || new Date().toISOString().slice(0, 10);

export default defineConfig({
  // SHIFT_BUILD_DATE overrides the date (UTC, YYYY-MM-DD) for a reproducible build.
  define: { __SHIFT_BUILD__: JSON.stringify(buildId()), __SHIFT_BUILD_DATE__: JSON.stringify(buildDate()) },
  // Relative URLs: the bundle works from /shift/, /dungeon-architect/shift/ or any other folder, with no rebuild.
  base: './',
  plugins: [onlyShiftArt(), asIndex()],
  publicDir: false, // not the live game's manifest, icons or service worker
  build: {
    outDir: 'dist-shift',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: { input: { shift: 'shift.html' } },
  },
});
