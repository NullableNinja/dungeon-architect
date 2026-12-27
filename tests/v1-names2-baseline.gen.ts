// Shared by the baseline test and its one-off generator: the outputs that must not move when names2 is off.
// @ts-ignore -- Node built-ins; the browser project has no Node types
import { readdirSync, readFileSync } from 'node:fs';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { generateParty } from '../src/v04/engine/party';
import { nemesisIdentity } from '../src/v04/engine/nemesis';

/** The golden saves' company seeds (tests/fixtures/saves), plus six fresh ones. */
export function goldenSeeds(): string[] {
  const dir = 'tests/fixtures/saves';
  const seeds = (readdirSync(dir) as string[]).filter((f: string) => f.endsWith('.json')).map((f: string) => {
    try { const j = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')); return (j.company ?? j)?.seed as string | undefined; } catch { return undefined; }
  }).filter((s: unknown): s is string => typeof s === 'string');
  return [...new Set([...seeds, 'baseline-a', 'baseline-b', 'baseline-c', 'baseline-d', 'baseline-e', 'baseline-f'])].sort();
}
const hash = (v: unknown): string => {
  const s = JSON.stringify(v); let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0; h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0; }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
};
/** One hash per seed for each generator: every raid party (dungeons 1–13, raids 1–5 with the champion, replays), the Nemesis, v0.4 waves. */
export function baselineHashes(): Record<string, { raids: string; nemesis: string; waves: string }> {
  const out: Record<string, { raids: string; nemesis: string; waves: string }> = {};
  for (const seed of goldenSeeds()) {
    const raids: unknown[] = [];
    for (let n = 1; n <= 13; n++) for (let raid = 1; raid <= 5; raid++) for (const replay of [false, true]) raids.push(generateRaidParty(seed, n, raid, 5, replay));
    const waves: unknown[] = [];
    for (let floor = 1; floor <= 4; floor++) for (let wave = 1; wave <= 10; wave++) waves.push(generateParty(seed, floor, wave));
    out[seed] = { raids: hash(raids), nemesis: hash(nemesisIdentity(seed)), waves: hash(waves) };
  }
  return out;
}
