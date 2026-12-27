/**
 * v1.0 W8 C10 (docs/46_PLATFORM.md §6, change 20261225-claude-v1-backlog-001): the build swaps artFiles.ts's eager
 * glob for a compact table (scripts/art-table.mjs). The table must expand to exactly the glob's keys, each URL naming a
 * file the plugin emits, so no sprite changes.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLOB_STATEMENT, LAZY_GROUPS, LAZY_STATEMENT, buildArtTable, contentHash, splitTable, tableSource } from '../scripts/art-table.mjs';

const ROOT = 'src/v04/art/v05';
function walk(dir: string, prefix = ''): string[] {
  return (readdirSync(dir) as string[]).flatMap(name => {
    const path = `${dir}/${name}`, rel = prefix ? `${prefix}/${name}` : name;
    return statSync(path).isDirectory() ? walk(path, rel) : [rel];
  });
}
/** Evaluate the generated statement as the built module would (types stripped) and return `files`. */
function expand(source: string, chunkUrl: string, late: Record<string, string> = {}): Record<string, string> {
  const js = source.replace('const files: Record<string, string> = {};', 'const files = {};')
    .replace('(table: Record<string, string>) =>', '(table) =>').replace('table[group]!', 'table[group]')
    .replaceAll('import.meta.url', 'chunkUrl');
  // K1: then the lazy groups, as `loadLazyArt()` expands them in a build.
  return new Function('chunkUrl', 'late', `${js}\nexpandArt(late);\nreturn files;`)(chunkUrl, late) as Record<string, string>;
}

describe('compact art table (build only)', () => {
  const files = walk(ROOT);
  const { table, emit } = buildArtTable(files, (rel: string) => readFileSync(`${ROOT}/${rel}`));
  const { late } = splitTable(table);
  const expanded = expand(tableSource(table), 'https://example.test/game/assets/index-abc.js', late);
  const eagerOnly = expand(tableSource(table), 'https://example.test/game/assets/index-abc.js');
  // the same glob as artFiles.ts: the portrait stages are the Site Visit chunk's own (art-table.mjs SKIP_GROUPS)
  const globKeys = Object.keys(import.meta.glob(['../src/v04/art/v05/**/*.webp', '!../src/v04/art/v05/stages/portrait/*.webp'], { query: '?url' })).map(k => k.replace('../src/v04/', '../'));

  it('artFiles.ts still has the glob and the loadLazyArt statement the plugin replaces', () => {
    expect(readFileSync('src/v04/ui/artFiles.ts', 'utf8')).toMatch(GLOB_STATEMENT);
    expect(readFileSync('src/v04/ui/artFiles.ts', 'utf8')).toMatch(LAZY_STATEMENT);
  });
  it('K1: the lazy groups stay out of the entry table and come back with loadLazyArt()', () => {
    expect(LAZY_GROUPS.length).toBeGreaterThan(0);
    for (const g of LAZY_GROUPS) {
      expect(Object.keys(eagerOnly).some(k => k.startsWith(`../art/v05/${g}/`)), g).toBe(false);
      expect(Object.keys(expanded).some(k => k.startsWith(`../art/v05/${g}/`)), g).toBe(true);
    }
  });
  it('expands to the same keys as the dev glob', () => {
    expect(globKeys.length).toBeGreaterThan(2000);
    expect(Object.keys(expanded).sort()).toEqual([...globKeys].sort());
  });
  it('every URL names an emitted, content-hashed file next to the chunk', () => {
    const emitted = new Set(emit.map(f => f.fileName));
    for (const [key, url] of Object.entries(expanded)) {
      expect(url.startsWith('https://example.test/game/assets/')).toBe(true);
      const file = url.slice('https://example.test/game/'.length);
      expect(emitted.has(file)).toBe(true);
      const rel = key.slice('../art/v05/'.length);
      expect(file).toBe(`assets/${rel.slice(rel.lastIndexOf('/') + 1, -5)}-${contentHash(readFileSync(`${ROOT}/${rel}`))}.webp`);
    }
  });
  it('is far smaller than the glob output it replaces (about 105 bytes a file)', () => {
    expect(tableSource(table).length).toBeLessThan(files.length * 40);
  });
});
