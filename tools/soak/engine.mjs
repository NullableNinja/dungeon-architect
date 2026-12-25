#!/usr/bin/env node
// Engine soak launcher (tools/soak/README.md): runs tests/soak/engineSoak.test.ts in SOAK_SHARDS parallel vitest
// processes (default: CPU count, at most 4), each writing tools/soak/out/engine-<i>of<k>.json. Every SOAK_* variable is
// passed through. APP_DIR points it at another worktree (its engine and fixtures; the output stays in that tree).
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const appDir = resolve(process.env.APP_DIR ?? process.cwd());
const shards = Math.max(1, Number(process.env.SOAK_SHARDS ?? Math.min(4, availableParallelism())));
const out = resolve(appDir, process.env.SOAK_OUT ?? 'tools/soak/out');
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^engine(-\d+of\d+)?\.json$/.test(f)) rmSync(resolve(out, f));
rmSync(resolve(out, 'repro'), { recursive: true, force: true });
console.log(`[soak:engine] ${shards} shard(s) in ${appDir} → ${out}`);
const t0 = Date.now();
const runs = Array.from({ length: shards }, (_, i) => new Promise(done => {
  const child = spawn('npx', ['vitest', 'run', 'tests/soak/engineSoak.test.ts', '--disableConsoleIntercept', '--maxWorkers=1'], {
    cwd: appDir, env: { ...process.env, SOAK: '1', SOAK_SHARD: `${i}/${shards}`, SOAK_OUT: out},
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const relay = stream => { let buf = ''; stream.on('data', d => { buf += d; let k; while ((k = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, k); buf = buf.slice(k + 1); if (/\[soak|FAIL|Error|×/.test(line)) console.log(line); } }); };
  relay(child.stdout); relay(child.stderr);
  child.on('close', code => { console.log(`[soak:engine] shard ${i}/${shards} exited ${code}`); done(code); });
}));
const codes = await Promise.all(runs);
console.log(`[soak:engine] done in ${((Date.now() - t0) / 60000).toFixed(1)} min; merge with: node tools/soak/report.mjs`);
process.exit(codes.some(c => c !== 0) ? 1 : 0);
