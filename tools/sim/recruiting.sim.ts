// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { CHECKPOINTS, STUDY_VARIANTS, runRecruiting, type RunResult } from './recruiting';

/**
 * Recruiting-economy study (docs/36_RECRUITING_ECONOMY.md). Skipped unless RECRUIT_STUDY=1:
 *   RECRUIT_STUDY=1 [RECRUIT_SEEDS=pace-a,...] [RECRUIT_HOURS=20] [RECRUIT_VARIANTS=current,merge-focus] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/recruiting.sim.ts
 * Writes tools/sim/out/recruiting.json (or RECRUIT_OUT; gitignored) and prints the doc's tables.
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const SEEDS = list(env.RECRUIT_SEEDS, ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f']);
const HOURS = Number(env.RECRUIT_HOURS ?? 20);
const median = (xs: (number | null | undefined)[]) => {
  const v = xs.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b);
  if (v.length < Math.ceil(xs.length / 2)) return null; // most seeds never got there
  return v.length % 2 ? v[(v.length - 1) / 2]! : (v[v.length / 2 - 1]! + v[v.length / 2]!) / 2;
};
const f = (x: number | null, d = 2) => (x === null ? '—' : x.toFixed(d));
const k = (x: number | null) => (x === null ? '—' : x >= 1e6 ? `${(x / 1e6).toFixed(2)}M` : x >= 1e4 ? `${Math.round(x / 1e3)}k` : String(Math.round(x)));
const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)}%`);

it.skipIf(!env.RECRUIT_STUDY)('recruiting economy study', () => {
  const variants = STUDY_VARIANTS.filter(v => !env.RECRUIT_VARIANTS || list(env.RECRUIT_VARIANTS, []).includes(v.name));
  const results: Record<string, RunResult[]> = {};
  for (const v of variants) results[v.name] = SEEDS.map(seed => runRecruiting(seed, HOURS, v.name, v.opts));
  mkdirSync('tools/sim/out', { recursive: true });
  writeFileSync(env.RECRUIT_OUT ?? 'tools/sim/out/recruiting.json', `${JSON.stringify({ seeds: SEEDS, hours: HOURS, variants: variants.map(v => ({ name: v.name, note: v.note })), results }, null, 1)}\n`);
  const lines: string[] = [];
  const cp = (rs: RunResult[], h: number) => rs.map(r => r.checkpoints.find(c => c.hours === h)).filter(Boolean) as RunResult['checkpoints'];
  lines.push('### Gold in / out and roster by checkpoint (medians)', '', '| Variant | h | Gold in | → hires | → mergers | → training | → building | → forge | → supervisors | hires % in | mergers % in | monsters | recruits | mergers | common hire price | …if merged heads still counted | gold per recruit | rank | frontier |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const v of variants) for (const h of CHECKPOINTS) {
    const xs = cp(results[v.name]!, h);
    if (!xs.length) continue;
    const m = (fn: (c: RunResult['checkpoints'][number]) => number) => median(xs.map(fn));
    lines.push(`| ${v.name} | ${h} | ${k(m(c => c.income))} | ${k(m(c => c.out.hire))} | ${k(m(c => c.out.merge))} | ${k(m(c => c.out.training))} | ${k(m(c => c.out.build))} | ${k(m(c => c.out.forge))} | ${k(m(c => c.out.supervisors))} | ${pct(m(c => c.out.hire / Math.max(1, c.income)))} | ${pct(m(c => c.out.merge / Math.max(1, c.income)))} | ${k(m(c => c.monsters))} | ${k(m(c => c.recruits))} | ${k(m(c => c.merges))} | ${k(m(c => c.commonPrice))} | ${k(m(c => c.commonPriceNoMerge))} | ${k(m(c => c.out.hire / Math.max(1, c.recruits)))} | ${k(m(c => c.rank))} | ${k(m(c => c.frontier))} |`);
  }
  lines.push('', '### Targets and rarity (medians; — = most seeds never got there)', '', '| Variant | n | first Rare (h) | first Epic (h) | rares @20 h | epics @20 h | D1 clear | D5 clear (buyout) | D8 | monster #20 | starved 0–3 h | fill 0–3 h | free recruits |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const v of variants) {
    const rs = results[v.name]!;
    const end = (fn: (c: RunResult['checkpoints'][number]) => number) => median(rs.map(r => { const c = r.checkpoints.at(-1); return c ? fn(c) : null; }));
    lines.push(`| ${v.name} | ${rs.length} | ${f(median(rs.map(r => r.firstRare)))} | ${f(median(rs.map(r => r.firstEpic)))} | ${k(end(c => c.rarities.rare))} | ${k(end(c => c.rarities.epic))} | ${f(median(rs.map(r => r.clearHours[1])))} | ${f(median(rs.map(r => r.clearHours[5])))} | ${f(median(rs.map(r => r.clearHours[8])))} | ${f(median(rs.map(r => r.monsterHours[20])))} | ${pct(median(rs.map(r => r.starved3h)))} | ${pct(median(rs.map(r => r.fill3h)))} | ${k(median(rs.map(r => r.freeRecruits)))} |`);
  }
  lines.push('', '### Per seed: first Rare / first Epic / D5 (h)', '', `| Variant | ${SEEDS.join(' | ')} |`, `|---|${SEEDS.map(() => '---').join('|')}|`);
  for (const v of variants) lines.push(`| ${v.name} | ${results[v.name]!.map(r => `${f(r.firstRare, 1)} / ${f(r.firstEpic, 1)} / ${f(r.clearHours[5] ?? null, 1)}`).join(' | ')} |`);
  console.log(lines.join('\n'));
  expect(Object.values(results).every(rs => rs.every(r => r.checkpoints.length > 0))).toBe(true);
}, 3_600_000);
