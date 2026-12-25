// Doc 57 Lords (change 20261225-claude-lords-001): runner for tools/sim/lords.ts. Skipped unless LORDS_STUDY is set.
//   LORDS_STUDY=corpus LORDS_OUT=/path/corpus.json   the raid corpus's fingerprints (write before, compare after)
//   LORDS_STUDY=golden LORDS_OUT=/path/golden.json        the golden saves played on (compare two engines)
//   LORDS_STUDY=shots LORDS_THEMES=parking,legal LORDS_OUT=/dir   saves stopped at a new Lord's final-boss battle
//   LORDS_STUDY=paired LORDS_SEEDS=… LORDS_DEPTHS=9,12,15 LORDS_RAIDS=24 LORDS_OUT=…  paired raids, each new Lord seated
//   LORDS_STUDY=balance LORDS_SEEDS=pace-a,pace-b LORDS_HOURS=30 LORDS_VARIANT=own|borrowed LORDS_OUT=/path/runs.json
// @ts-ignore -- Node built-ins; the browser project has no Node type dependency.
import { env } from 'node:process';
// @ts-ignore
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { goldenProof, lordBattleSave, lordsRun, pairedStudy, raidCorpus, winByDungeon } from './lords';

describe.skipIf(!env.LORDS_STUDY)('doc 57 Lords study', () => {
  it('runs', () => {
    if (env.LORDS_STUDY === 'corpus') {
      const corpus = raidCorpus();
      writeFileSync(env.LORDS_OUT ?? 'lords-corpus.json', JSON.stringify(corpus, null, 0));
      console.log(`corpus: ${corpus.length} cases, ${corpus.reduce((t, c) => t + c.battles.length, 0)} battles`);
      return;
    }
    if (env.LORDS_STUDY === 'paired') {
      const rows = pairedStudy((env.LORDS_SEEDS ?? 'pace-a').split(','), (env.LORDS_DEPTHS ?? '9,12,15').split(',').map(Number), Number(env.LORDS_RAIDS ?? 24));
      writeFileSync(env.LORDS_OUT ?? 'lords-paired.json', JSON.stringify(rows));
      return;
    }
    if (env.LORDS_STUDY === 'shots') {
      const text = readFileSync('tests/fixtures/saves/20h.json', 'utf8') as string;
      for (const theme of (env.LORDS_THEMES ?? 'parking,callcentre').split(',')) {
        const save = lordBattleSave(text, theme as never, Number(env.LORDS_SHARES ?? 0));
        if (save) writeFileSync(`${env.LORDS_OUT ?? '.'}/save-${theme}.json`, save);
        console.log(theme, save ? 'saved' : 'no final battle');
      }
      return;
    }
    if (env.LORDS_STUDY === 'golden') {
      const dir = 'tests/fixtures/saves', names = (readdirSync(dir) as string[]).filter(f => f.endsWith('.json')).sort();
      writeFileSync(env.LORDS_OUT ?? 'lords-golden.json', JSON.stringify(goldenProof(names.map(f => [f, readFileSync(`${dir}/${f}`, 'utf8') as string])), null, 1));
      return;
    }
    const seeds: string[] = (env.LORDS_SEEDS ?? 'pace-a').split(','), hours = Number(env.LORDS_HOURS ?? 30), variant = (env.LORDS_VARIANT ?? 'own') as 'own' | 'borrowed';
    const runs = seeds.map((seed: string) => lordsRun(seed, hours, variant));
    writeFileSync(env.LORDS_OUT ?? `lords-${variant}.json`, JSON.stringify(runs));
    console.log(JSON.stringify({ variant, byDungeon: winByDungeon(runs), deepest: runs.map((r: { deepest: number }) => r.deepest) }));
  }, 36_000_000);
});
