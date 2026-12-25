// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { drive, POLICIES, type DriverOptions } from './marcus';
import { REAL_PLAYER } from '../../src/v04/engine/simulate';
import { BRANCH, EMPIRE_RULES } from '../../src/v04/engine/branchRules';
import { levelAllPlan, migrateBranches } from '../../src/v04/engine/branches';
import { totalTakings } from '../../src/v04/engine/branches';
import { dedicatedStudy } from './balance';
import type { CompanyState } from '../../src/v04/engine/company';

/**
 * Package C ladder tuning (docs/proposals/pkg-C/LADDER_TUNING.md, ChatGPT queue item 24 taken over by Claude): the
 * real-simulator pass of docs/proposals/pkg-C/SIMULATOR_PASS.md over candidate Branch Offices ladders. Each variant
 * plays the four players (continuous / idle × roaming / dedicated) under rules batch 1 with the branch spender, and
 * writes files `tools/sim/empire.sim.ts` merges (policy names `real[-idle][-dedicated]-<variant>`):
 *   LADDER_STUDY=1 LADDER_VARIANTS='{"t1":{"branch":{"tau0":1}}}' LADDER_PLAYERS=real,real-idle LADDER_SEEDS=pace-a \
 *     LADDER_HOURS=40 LADDER_OUT=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/ladder.sim.ts
 *   EMPIRE_MERGE=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/empire.sim.ts
 * A variant is `{ rules?: Partial<EMPIRE_RULES>, branch?: Partial<BRANCH> }`. The variant "today" runs the switch off.
 *   LADDER_CATCHUP=1 LADDER_VARIANTS=… : the 20 h save's one-time "Level all" (today's rules for 20 h, then the
 *     migration and one Level all at each payback window) and what it buys.
 */
const list = (raw: string | undefined) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : []);
type Variant = { rules?: Partial<typeof EMPIRE_RULES>; branch?: Partial<typeof BRANCH> };
const variants = (): Record<string, Variant> => JSON.parse(env.LADDER_VARIANTS ?? '{}') as Record<string, Variant>;
const IDLE = { sessionMin: 20, perDay: 3 };
/** The four players of the pass, by their base name. */
const PLAYERS: Record<string, (v: Variant, today: boolean) => Omit<DriverOptions, 'activeHours'>> = {
  real: (v, t) => ({ sim: { ...REAL_PLAYER, branchSpender: !t }, rules: t ? {} : { branches: true, ...v.rules }, branch: v.branch }),
  'real-idle': (v, t) => ({ ...PLAYERS.real!(v, t), schedule: IDLE }),
  'real-dedicated': (v, t) => ({ sim: { ...REAL_PLAYER, crew: 'dedicated', branchSpender: !t }, rules: t ? {} : { branches: true, ...v.rules }, branch: v.branch }),
  'real-idle-dedicated': (v, t) => ({ ...PLAYERS['real-dedicated']!(v, t), schedule: IDLE }),
  // docs/50 R-061 (the LONG_GUARDS "every envelope opened" pair).
  'real-env-greedy': (v, t) => ({ ...PLAYERS.real!(v, t), sim: { ...PLAYERS.real!(v, t).sim, envelopes: 'greedy' } }),
  'real-idle-env-greedy': (v, t) => ({ ...PLAYERS['real-env-greedy']!(v, t), schedule: IDLE }),
};
const withRules = <T,>(v: Variant, today: boolean, f: () => T): T => {
  const saved = { ...EMPIRE_RULES }, savedBranch = { ...BRANCH };
  if (!today) { Object.assign(EMPIRE_RULES, { branches: true, ...v.rules }); Object.assign(BRANCH, v.branch ?? {}); }
  try { return f(); } finally { Object.assign(EMPIRE_RULES, saved); Object.assign(BRANCH, savedBranch); }
};

it.skipIf(!env.LADDER_STUDY)('Package C ladder study: drive and save', () => {
  const out = env.LADDER_OUT ?? 'tools/sim/out/ladder';
  mkdirSync(out, { recursive: true });
  const hours = Number(env.LADDER_HOURS ?? 40);
  for (const [name, v] of Object.entries(variants())) for (const player of list(env.LADDER_PLAYERS ?? Object.keys(PLAYERS).join(','))) for (const seed of list(env.LADDER_SEEDS)) {
    const t0 = Date.now();
    const r = drive(seed, { ...PLAYERS[player]!(v, name === 'today'), activeHours: hours });
    writeFileSync(`${out}/${player}-${name}__${seed}.json`, JSON.stringify(r));
    console.log(`${player}-${name} ${seed}: D${r.final.deepest} best ${r.bestByHour.at(-1)} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
  expect(true).toBe(true);
}, 14_400_000);

// Package B's LONG_GUARDS case (docs/44 §8): the dedicated player at 20 h on `simulatePacing`, under each variant's rules.
it.skipIf(!env.LADDER_DEDICATED)('Package C ladder study: the Package B dedicated guard', () => {
  const out = env.LADDER_OUT ?? 'tools/sim/out/ladder';
  mkdirSync(out, { recursive: true });
  for (const [name, v] of Object.entries(variants())) for (const seed of list(env.LADDER_SEEDS)) {
    const r = withRules(v, name === 'today', () => dedicatedStudy([seed], 20));
    writeFileSync(`${out}/pkgb-${name}__${seed}.dedicated`, JSON.stringify(r));
    console.log(`pkgb ${name} ${seed}: ${JSON.stringify(r)}`);
  }
  expect(true).toBe(true);
}, 14_400_000);

it.skipIf(!env.LADDER_CATCHUP)('Package C ladder study: the 20 h save\'s one-time Level all', () => {
  for (const seed of list(env.LADDER_SEEDS ?? 'pace-a')) {
    let save: CompanyState | null = null, at = 0;
    drive(seed, { ...POLICIES.real!.o, activeHours: Number(env.LADDER_SAVE_HOURS ?? 20), onRaid: (c, _n, _w, h) => { save = c; at = h; } });
    const today = save! as CompanyState;
    const now = 0; // pay already banked by the driver: the save is read at its own clock
    for (const [name, v] of Object.entries(variants())) {
      withRules(v, false, () => {
        const m = migrateBranches(today);
        const rate0 = totalTakings(m);
        for (const w of [0.25, 1, 8, Infinity]) {
          const p = levelAllPlan(m, w, now, 20_000);
          const after = totalTakings(p.after);
          console.log(JSON.stringify({ seed, variant: name, saveHours: Math.round(at * 10) / 10, gold: Math.round(today.gold), branches: m.dungeons.filter(d => d.manager).length,
            window: w, buys: p.buys.length, levels: p.levels, hires: p.hires, promotions: p.promotions, cost: Math.round(p.cost), spentPct: Math.round((100 * p.cost) / Math.max(1, today.gold)),
            takingsBefore: Math.round(rate0), takingsAfter: Math.round(after), gainPct: Math.round((100 * (after - rate0)) / Math.max(1, rate0)),
            levelsBefore: m.dungeons.filter(d => d.manager).map(d => d.manager!.level).join('/'), levelsAfter: p.after.dungeons.filter(d => d.manager).map(d => d.manager!.level).join('/') }));
        }
      });
    }
  }
  expect(true).toBe(true);
}, 14_400_000);
