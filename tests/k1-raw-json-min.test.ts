// K1 bundle pass (2026-12-27): builds ship `?raw` content JSON re-serialised without whitespace (scripts/raw-json-min.mjs).
// The loaders all JSON.parse that text, so every file must parse to exactly the same value, and text that is not JSON
// must pass through untouched (a broken delivery still falls back to its placeholders).
import { describe, expect, it } from 'vitest';
// @ts-ignore -- a plain .mjs build plugin
import { minifyRawJson, rawJsonMinPlugin } from '../scripts/raw-json-min.mjs';

const RAW = import.meta.glob(['../src/v04/content/**/*.json'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

describe('raw content JSON ships minified with the same value', () => {
  it('every content file parses to the same value after minifying, and gets smaller or stays the same', () => {
    expect(Object.keys(RAW).length).toBeGreaterThan(20);
    for (const [file, text] of Object.entries(RAW)) {
      const min = minifyRawJson(text);
      expect(JSON.parse(min), file).toEqual(JSON.parse(text));
      expect(min.length, file).toBeLessThanOrEqual(text.length);
    }
  });
  it('text that is not JSON passes through unchanged', () => {
    for (const bad of ['{ "a": 1,', '', 'not json', '{"a":1}}']) expect(minifyRawJson(bad)).toBe(bad);
  });
  it('the plugin only handles `.json?raw`, only in builds', () => {
    const p = rawJsonMinPlugin();
    expect(p.apply).toBe('build');
    expect(p.enforce).toBe('pre');
    expect(p.load.call({ addWatchFile() {} }, '/x/y.json')).toBeNull();
    expect(p.load.call({ addWatchFile() {} }, '/x/y.txt?raw')).toBeNull();
  });
});
