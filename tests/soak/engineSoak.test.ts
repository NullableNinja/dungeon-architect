/**
 * Engine soak entry (tools/soak/README.md). Skipped unless SOAK=1, so `npx vitest run` never plays it. `npm run soak:engine`
 * runs it in parallel shards (SOAK_SHARD=i/k); a repro reruns one entry with SOAK_ONLY='policy|start'.
 */
import { describe, expect, it } from 'vitest';
import { configFromEnv, runSoak, writeResult } from '../../tools/soak/engineSoak';

declare const process: { env: Record<string, string | undefined> };

describe.skipIf(!process.env.SOAK)('engine soak', () => {
  it('plays every policy from fresh companies and golden saves and records what broke', () => {
    const config = configFromEnv();
    const t0 = Date.now();
    const result = runSoak({ ...config, onRun: r => console.log(`[soak ${config.shard ? `${config.shard.index}/${config.shard.count}` : '1/1'}] ${r.run}: ${r.days}/${r.targetDays} d${r.truncated ? ' (budget)' : ''}, ${r.activeHours} h active, ${r.raids} raids (${r.wins} won), ${r.actions} actions, ${r.roundTrips} reloads, rank ${r.final.rank}, D${r.final.frontier}, ${r.findings} new findings, ${(r.wallMs / 1000).toFixed(0)} s`) });
    const path = writeResult(config, result);
    console.log(`[soak] ${result.runs.length} runs, ${result.findings.length} distinct findings in ${((Date.now() - t0) / 60000).toFixed(1)} min → ${path}`);
    for (const f of result.findings) console.log(`[soak] ${f.severity.toUpperCase()} ${f.kind} ×${f.count}: ${f.message} (${f.first.repro})`);
    // The soak reports; it does not gate. A run that did nothing at all is the bot's own failure.
    expect(result.runs.every(r => r.actions > 0)).toBe(true);
  }, 24 * 3_600_000);
});
