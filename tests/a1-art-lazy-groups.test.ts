/**
 * A1 (bundle size, the lead 2026-12-28): the Bestiary's art group joins K1's LAZY_GROUPS (scripts/art-table.mjs), so a
 * build leaves it out of the entry chunk's URL table. Only the lazy Bestiary chunk may draw it, and every loader of that
 * chunk must await loadLazyArt(): a lookup that missed would draw nothing, a visual change.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LAZY_GROUPS } from '../scripts/art-table.mjs';

function walk(dir: string): string[] {
  return (readdirSync(dir) as string[]).flatMap(name => {
    const path = `${dir}/${name}`;
    return statSync(path).isDirectory() ? walk(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
const SRC = walk('src').map(path => ({ path, text: readFileSync(path, 'utf8') as string }));

describe('the Bestiary art group loads with the Bestiary', () => {
  it('is a lazy group; the events group stays eager (the raid layer, in the entry chunk, draws its stickers)', () => {
    expect(LAZY_GROUPS).toContain('bestiary');
    expect(LAZY_GROUPS).not.toContain('events');
  });
  it('only the Bestiary room and its entry files look it up', () => {
    const users = SRC.filter(f => /v05File\(\s*['"]bestiary['"]/.test(f.text)).map(f => f.path).sort();
    expect(users).toEqual(['src/v04/ui/bestiary/Bestiary.tsx', 'src/v04/ui/bestiary/dossier/EntryFile.tsx']);
    // and nothing outside the Bestiary chunk imports those two modules statically
    const importers = SRC.filter(f => !f.path.startsWith('src/v04/ui/bestiary/') && /from '[^']*bestiary\/(Bestiary|dossier\/EntryFile)'/.test(f.text)).map(f => f.path);
    expect(importers).toEqual([]);
    for (const f of SRC.filter(f => f.path.startsWith('src/v04/ui/bestiary/') && !/Bestiary\.tsx$|dossier\//.test(f.path)))
      expect(/from '\.\/(Bestiary|dossier\/EntryFile)'/.test(f.text), `${f.path} imports the Bestiary chunk statically`).toBe(false);
  });
  it('every loader of the Bestiary room awaits loadLazyArt()', () => {
    const loaders = SRC.flatMap(({ path, text }) => text.split('\n').filter(l => /lazy\(\(\) =>.*import\('[^']*\/Bestiary'\)/.test(l)).map(l => ({ path, l })));
    expect(loaders.length).toBeGreaterThanOrEqual(2);
    for (const { path, l } of loaders) expect(l, path).toMatch(/loadLazyArt\(\)/);
  });
});
