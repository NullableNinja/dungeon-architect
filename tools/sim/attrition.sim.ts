// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { DEFAULT_PROBE, POLICIES, formatReport, probeAttrition } from './probe';

function list(raw: string | undefined, fallback: readonly string[]): string[] {
  return raw === undefined ? [...fallback] : raw.split(',').map(value => value.trim()).filter(Boolean);
}

it('measures and writes the board attrition baseline', () => {
  const seeds = list(env.PROBE_SEEDS, DEFAULT_PROBE.seeds);
  const hours = list(env.PROBE_HOURS, DEFAULT_PROBE.hours.map(String)).map(Number);
  const raids = Number(env.PROBE_RAIDS ?? DEFAULT_PROBE.raids);
  const report = probeAttrition({ seeds, hours, raids });
  expect(report.trials).toHaveLength(seeds.length * hours.length * raids * POLICIES.length);
  expect(report.ages).toHaveLength(hours.length);
  expect(report.champion.bySeed.map(result => result.seed)).toEqual(seeds);
  expect(report.trials.every(trial => trial.turns > 0)).toBe(true);
  mkdirSync('tools/sim/out', { recursive: true });
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(`tools/sim/out/attrition-${date}.json`, `${JSON.stringify(report, null, 2)}\n`);
  console.log(formatReport(report));
}, 600_000);
