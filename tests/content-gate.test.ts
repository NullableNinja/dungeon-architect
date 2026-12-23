/**
 * Content gate (docs/33_CHATGPT_WORK_PACKAGES.md, Appendix A). Every text file present in src/v04/content/ must load
 * with ZERO rejected entries: the loaders silently fall back to placeholders, so without this test a typo or an
 * over-long line would ship as Claude's placeholder copy and nobody would notice. It also lints every string.
 * Copy this file verbatim: identical additions on several branches merge cleanly.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENT, validateContent } from '../src/v04/engine/content';
import { CONTENT05 } from '../src/v04/engine/content05';
import { TEXT07_FILES, type Text07File } from '../src/v04/engine/content07';
import { TEXT07_SOURCE } from '../src/v04/engine/text07';
import { HANDBOOK_SOURCE } from '../src/v04/ui/help/handbook';

const DIR = 'src/v04/content';
const present: string[] = (readdirSync(DIR) as string[]).filter(f => f.endsWith('.json')).map(f => f.slice(0, -'.json'.length));
const V04 = ['monsters', 'adventurers', 'gear', 'cards', 'company', 'floors'] as const;
const V05 = ['dungeons', 'parties', 'skills', 'board', 'memos', 'heroEvents'] as const;
const raw = (name: string): string => readFileSync(`${DIR}/${name}.json`, 'utf8');

/** Every string in a JSON value, with its path. */
function strings(v: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof v === 'string') out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out);
  return out;
}
/** Lists of prose lines (every item has a space; id lists such as party classes may repeat) anywhere in a JSON value. */
function stringLists(v: unknown, path: string, out: [string, string[]][] = []): [string, string[]][] {
  if (Array.isArray(v)) {
    if (v.length && v.every(x => typeof x === 'string' && x.includes(' '))) out.push([path, v as string[]]);
    else if (!v.every(x => typeof x === 'string')) v.forEach((x, i) => stringLists(x, `${path}[${i}]`, out));
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringLists(x, `${path}.${k}`, out);
  return out;
}

describe('content gate: every delivered file loads with no rejected entries', () => {
  it.each(present)('%s.json is valid JSON', (name: string) => {
    expect(() => JSON.parse(raw(name))).not.toThrow();
  });

  for (const name of V04.filter(n => present.includes(n))) {
    it(`${name}.json validates in full and is used`, () => {
      expect(validateContent(name, JSON.parse(raw(name)))).toEqual([]);
      expect(CONTENT.source[name]).toBe('chatgpt');
    });
  }
  for (const name of V05.filter(n => present.includes(n))) {
    it(`${name}.json is used (not replaced by placeholders)`, () => expect(CONTENT05.source[name]).toBe('chatgpt'));
  }
  for (const name of TEXT07_FILES.filter(n => present.includes(n)) as Text07File[]) {
    it(`${name}.json: every entry accepted`, () => {
      expect(TEXT07_SOURCE[name].problems).toEqual([]);
      expect(TEXT07_SOURCE[name].status).toBe('delivered');
    });
  }
  if (present.includes('handbook')) it('handbook.json: every entry accepted', () => expect(HANDBOOK_SOURCE.rejected).toEqual([]));
});

describe('content gate: copy lint', () => {
  it.each(present)('%s.json strings are clean', (name: string) => {
    const bad = strings(JSON.parse(raw(name)), name).filter(([, s]) =>
      s !== s.trim() || /\s{2,}/.test(s) || /\b(TODO|TBD|lorem|ipsum|placeholder)\b|XXX|\uFFFD/i.test(s));
    expect(bad.map(([p, s]) => `${p}: ${JSON.stringify(s)}`)).toEqual([]);
  });
  it.each(present)('%s.json has no repeated line inside one list', (name: string) => {
    const dupes = stringLists(JSON.parse(raw(name)), name).filter(([, list]) => new Set(list).size !== list.length);
    expect(dupes.map(([p, list]) => `${p}: ${list.filter((s, i) => list.indexOf(s) !== i).join(' | ')}`)).toEqual([]);
  });
});
