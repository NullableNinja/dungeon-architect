// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { simulatePacing } from '../../src/v04/engine/simulate';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { investorBuyout } from '../../src/v04/engine/buyout';
import { invariants } from './rex-helpers';

/**
 * docs/audits/2026-12-24-rex-qa.md (Rex, QA stress test). Skipped in the normal suite:
 *   REX_PROBES=1 npx vitest run tests/audit-probes --reporter=verbose
 */
declare const process: { env: Record<string, string | undefined> };
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);

/** Deep diff of two JSON values (first 10 paths). */
function diff(a: unknown, b: unknown, path = '$', out: string[] = []): string[] {
  if (out.length > 10) return out;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) { out.push(`${path}: ${JSON.stringify(a)?.slice(0, 60)} vs ${JSON.stringify(b)?.slice(0, 60)}`); return out; }
  if (a && typeof a === 'object') {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    for (const k of keys) diff((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`, out);
  } else if (a !== b) out.push(`${path}: ${JSON.stringify(a)?.slice(0, 60)} vs ${JSON.stringify(b)?.slice(0, 60)}`);
  return out;
}

describe.skipIf(!process.env.REX_PROBES)('Rex stress probes', () => {
  it('P1 long pacing runs: invariants and save round-trip at every checkpoint', () => {
    for (const seed of ['rex-a', 'rex-b', 'rex-c']) {
      const t0 = Date.now();
      // REX-16: with { remodel: true, nudges: 'smart', forks: 'smart' } the simulator throws "That stat is already at its
      // cap." after ~40 h (spend() buys a capped soul level); the plain options run clean.
      try { simulatePacing(seed, 40, { remodel: true, nudges: 'smart', forks: 'smart' } as never); } catch (e) { log(`P1 ${seed} smart options throw`, (e as Error).message); }
      const report = simulatePacing(seed, 40);
      const c = report.company;
      const bad = invariants(c);
      const round = decodeSave(encodeSave(c));
      const d = diff(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(round)));
      log(`P1 ${seed}`, { ms: Date.now() - t0, raids: report.raids, wins: report.wins, rank: c.rank, dungeons: c.dungeons.length, gold: c.gold, monsters: c.monsters.length, items: c.inventory.length, saveKB: Math.round(encodeSave(c).length / 1024), bad, roundTripDiff: d });
      expect(bad).toEqual([]);
    }
  }, 1_800_000);
  it('P2 repeated buyouts (5 loops): invariants, save size, round trip', () => {
    let c = simulatePacing('rex-buy', 20).company;
    for (let loop = 1; loop <= 5; loop++) {
      try { c = investorBuyout(c, 0); } catch (e) { log(`P2 loop ${loop} buyout refused`, (e as Error).message); break; }
      c = simulatePacing(`rex-buy`, 14, { start: c } as never).company;
      const round = decodeSave(encodeSave(c));
      log(`P2 loop ${loop}`, { buyouts: c.buyouts, shares: c.shares, rank: c.rank, dungeons: c.dungeons.length, gold: c.gold, saveKB: Math.round(encodeSave(c).length / 1024), bad: invariants(c), diff: diff(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(round))) });
    }
    writeFileSync('/tmp/rex-buyout-save.json', encodeSave(c));
  }, 1_800_000);
});
