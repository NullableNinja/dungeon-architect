/**
 * Rex's v0.22 stress pass (docs/audits/2026-12-25-v022-qa-rex.md, branch claude/v1-qa-rex): regression tests for the
 * Medium save findings fixed on claude/v1-qa-fixes. Each block names its finding.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave, loadSave, V04_SAVE_KEY } from '../src/v04/engine/save';

const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string;
const memory = (text: string) => { const m = new Map([[V04_SAVE_KEY, text]]); return { getItem: (k: string) => m.get(k) ?? null, m }; };

// ---------- REX22-02: a save from a newer version in storage ----------
describe('REX22-02: a stored save from a newer version says so and is kept untouched', () => {
  const env = JSON.parse(fixture('3h'));
  for (const version of [3, '3', 99, 2.5]) {
    it(`version ${JSON.stringify(version)}: "newer version", not "Not a Dungeon Architect save"`, () => {
      const text = JSON.stringify({ ...env, version });
      const store = memory(text);
      const r = loadSave(store);
      expect(r.status).toBe('error');
      if (r.status === 'error') {
        expect(r.message).toMatch(/newer version of the game/);
        expect(r.message).not.toMatch(/Not a Dungeon Architect save/);
      }
      expect(store.m.get(V04_SAVE_KEY)).toBe(text); // reading never writes
    });
  }
  it('a version written as text that this build reads ("2") loads like version 2', () => {
    const c = decodeSave(JSON.stringify({ ...env, version: '2' }));
    expect(encodeSave(c)).toBe(encodeSave(decodeSave(JSON.stringify(env))));
  });
  for (const [label, version] of [['missing', undefined], ['zero', 0], ['negative', -1], ['words', 'two'], ['an object', {}]] as const) {
    it(`a version that is ${label} is still not a save`, () => {
      expect(() => decodeSave(JSON.stringify({ ...env, version }))).toThrow(/Not a Dungeon Architect save/);
    });
  }
  it('a foreign format with a high version is not a save, not "newer"', () => {
    expect(() => decodeSave(JSON.stringify({ ...env, format: 'someone-else', version: 3 }))).toThrow(/Not a Dungeon Architect save/);
  });
});
