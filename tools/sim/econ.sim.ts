/**
 * Package B "Lite + R6" guard runs (docs/proposals/pkg-B §9, B2 §6.4): the doc 44 long guards and bands, the idle
 * schedule and the dedicated player's staffing guard, with the economy flag on or off. Skipped unless ECON_STUDY=1.
 *
 *   ECON_STUDY=1 ECON_FLAG=on ECON_PARTS=real,real-idle ECON_OUT=/tmp/econ-on.json npx vitest run --config tools/sim/vitest.config.ts tools/sim/econ.sim.ts
 *
 * Parts: any POLICIES name (40 h longStudy on 4 seeds) and `dedicated` (the 20 h dedicated-player study).
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { setEconLiteR6 } from '../../src/v04/engine/econ';
import { dedicatedStudy, longStudy } from './balance';

describe.skipIf(!env.ECON_STUDY)('Package B Lite + R6 guard runs', () => {
  it('runs', () => {
    const was = setEconLiteR6(env.ECON_FLAG === 'on');
    try {
      const seeds = (env.ECON_SEEDS ?? 'pace-a,pace-b,pace-c,pace-d').split(',');
      const hours = Number(env.ECON_HOURS ?? 40);
      const out: Record<string, unknown> = { flag: env.ECON_FLAG === 'on' ? 'on' : 'off', seeds, hours };
      for (const part of (env.ECON_PARTS ?? 'real,real-idle,real-dedicated,real-idle-dedicated,dedicated').split(',')) {
        const t = Date.now();
        const r = part === 'dedicated' ? dedicatedStudy(seeds, Number(env.ECON_DEDICATED_HOURS ?? 20)) : longStudy(part, seeds, hours);
        const { gaps75: _g, firstClear: _f, ...rest } = r as unknown as Record<string, unknown>;
        out[part] = { ...rest, firstClear: (r as { firstClear?: Record<number, number>[] }).firstClear?.map(fc => ({ 5: fc[5], 10: fc[10] })), seconds: Math.round((Date.now() - t) / 1000) };
        console.log(part, JSON.stringify(out[part]));
        writeFileSync(env.ECON_OUT ?? 'econ.json', JSON.stringify(out, null, 1));
      }
    } finally { setEconLiteR6(was); }
  }, 24 * 3600_000);
});
