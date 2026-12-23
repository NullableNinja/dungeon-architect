// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ART_LIBRARY } from '../src/v04/engine/artLibrary';
import { ThemeArtVars, themeArtCss, themeArtUrl, themeArtVar } from '../src/v04/ui/art05';

// v0.9 theme-library (docs/39): every manifest id is processed, keeps its size, tiling and alpha mode, and is
// published to CSS as a variable the theme stylesheet can use with a fallback.
const manifest = JSON.parse(readFileSync('art-source/theme-library/manifest.json', 'utf8')) as {
  entries: { id: string; kind: string; tile: string; alpha: boolean; width: number; height: number; frames?: number }[];
};

describe('v0.9 theme art', () => {
  it('every manifest entry is processed with its kind, tiling, alpha and size', () => {
    expect(manifest.entries.length).toBe(24);
    for (const e of manifest.entries) {
      const meta = ART_LIBRARY.theme[e.id];
      expect(meta, e.id).toBeTruthy();
      expect(themeArtUrl(e.id), e.id).toMatch(new RegExp(`theme/${e.id}`));
      expect(meta).toMatchObject({ kind: e.kind, tile: e.tile, alpha: e.alpha, width: e.width, height: e.height });
    }
  });
  it('atlas crops become their own files at the cell or row size', () => {
    expect(ART_LIBRARY.theme.seal_horn_ember).toMatchObject({ width: 256, height: 256, alpha: true });
    expect(ART_LIBRARY.theme.tape_masking).toMatchObject({ width: 1024, height: 96, tile: 'x' });
  });
  it('the ember loop stays one four-frame strip', () => {
    expect(ART_LIBRARY.theme.embers).toMatchObject({ kind: 'fx', frames: 4, loop: true, width: 1024, height: 256 });
  });
  it('publishes each asset as a CSS variable, with the ember frame count and duration', () => {
    const css = themeArtCss();
    for (const e of manifest.entries) expect(css).toContain(`${themeArtVar(e.id)}: url(`);
    expect(themeArtVar('paper_lined')).toBe('--art-paper-lined');
    expect(css).toContain('--art-embers-frames: 4');
    expect(css).toMatch(/--art-embers-ms: \d+ms/);
    expect(renderToStaticMarkup(<ThemeArtVars />)).toContain('data-theme-art');
  });
});
