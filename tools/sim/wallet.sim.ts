/**
 * Q2 (M5, the lead 2027-01-01): the shared adventure Gold wallet (docs/103 L-05). Defense, Expeditions and the Guild pay
 * one wallet; the Blacksmith, training and recruitment spend it. This measures what each mode pays per hour (through the
 * engines and production combat), the hero XP each pays per hour, and solves the sink parameters (docs/103 shapes):
 *   Blacksmith: a gear piece's upgrade to tier t costs smithBase × 1.15^t;
 *   training:   a level step L→L+1 bought with Gold costs 20% of the XP-level value (the Gold a player earns while earning
 *               that step's XP, at the modes' mean Gold per XP);
 *   recruits:   a flat fee by rarity.
 * Everything runs on the engines' own values (no patches): the Guild's L-02/L-03/L-07 landed in fh-shift b03a60783.
 *
 *   Q2_WALLET=1 [Q2_SEEDS=30] npx vitest run --config tools/sim/vitest.config.ts tools/sim/wallet.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { GUILD } from '../../src/guild/engine/content';
import { dispatch, newGuild, recall, settle, setParty } from '../../src/guild/engine/guild';
import type { GuildState, RouteRef } from '../../src/guild/engine/types';
import { guildCombatPort, heroMaxHp } from '../../src/guild/combat';
import { playShift } from '../../src/shift/sim/report';
import { playTrip } from '../../src/expedition/sim/report';

const SEEDS = Number(env.Q2_SEEDS ?? 30);
const seeds = Array.from({ length: SEEDS }, (_, k) => `sim-${k}`);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const r0 = (x: number) => Math.round(x), r1 = (x: number) => Math.round(x * 10) / 10, r2 = (x: number) => Math.round(x * 100) / 100;
/** The shared level curve (Guild heroes and Defense crew): level n needs 10·n(n−1)/2 XP in all. */
const xpTo = (level: number) => (10 * level * (level - 1)) / 2;
const xpStep = (level: number) => xpTo(level + 1) - xpTo(level);
/** Play minutes per Defense shift and Expedition trip (docs/99's M1 target; neither engine models play time). */
const MINUTES_PER_RUN = Number(env.Q2_RUN_MIN ?? 15);
const LEVELS = [1, 3, 5, 8, 10];

/** The engines' own values: docs/103 L-02/L-03/L-07 are in the Guild engine (fh-shift b03a60783); nothing is patched. */
const ADOPTED = () => () => {};

const party = (seed: string, level: number): GuildState => {
  const g = setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']);
  return { ...g, roster: g.roster.map(r => ({ ...r, level, xp: xpTo(level) })), records: { ...g.records, firstClears: ['mushroom_grotto:clear', ...Array.from({ length: 20 }, (_, i) => `endless:${(i + 1) * 10}`)] } };
};
/** One dispatch to home: Gold, floors cleared and game hours. First-clear prizes are taken already (the recurring rate). */
function guildRun(seed: string, level: number, route: RouteRef) {
  let g = dispatch(party(seed, level), route, 'push', 0, undefined, { maxHpOf: heroMaxHp }), t = 0;
  while (g.sortie && t < 8 * 3.6e6) { t += GUILD.floorMs; g = settle(g, t, guildCombatPort).state; }
  if (g.sortie) g = recall(g, t, guildCombatPort);
  return { gold: g.gold, floors: g.lastReport!.floorsCleared, hours: t / 3.6e6 };
}

interface Rate { mode: string; level: number; goldH: number; xpH: number; members: number }
function rates(): Rate[] {
  const out: Rate[] = [];
  const perRun = 60 / MINUTES_PER_RUN;
  for (const level of LEVELS) {
    const d = seeds.map(s => playShift(s, level));
    // Defense XP per crew member: the commander's banked XP (every surviving member earns the same).
    out.push({ mode: 'Defense', level, goldH: mean(d.map(r => r.final.earned.gold)) * perRun, xpH: mean(d.map(r => r.final.earned.xp['goblin_grunt'] ?? 0)) * perRun, members: 3 });
    const e = seeds.map(s => playTrip(s, 'vanguard', 0, undefined, undefined, level));
    // L-06: Expeditions will level the traveler on the shared curve; its XP is not built yet (shown as –).
    out.push({ mode: 'Expedition', level, goldH: mean(e.map(r => r.gold)) * perRun, xpH: NaN, members: 1 });
    for (const [mode, route] of [['Guild grotto', { kind: 'regional', id: 'mushroom_grotto' }], ['Guild endless', { kind: 'endless', start: 1 }]] as const) {
      const g = seeds.map(s => guildRun(s, level, route));
      const hours = mean(g.map(x => x.hours));
      out.push({ mode, level, goldH: mean(g.map(x => x.gold)) / hours, xpH: (mean(g.map(x => x.floors)) * GUILD.xpPerFloor) / hours, members: 4 });
    }
  }
  return out;
}

function report(rs: Rate[]): string {
  const modes = [...new Set(rs.map(r => r.mode))];
  const at = (m: string, l: number) => rs.find(r => r.mode === m && r.level === l)!;
  const lines: string[] = [];
  lines.push(`## Gold per hour by mode (${SEEDS} seeds; Defense and Expedition at ${MINUTES_PER_RUN} min a run; Guild per game hour of dispatch, first-clear prizes excluded; the engines' own values)`);
  lines.push(['| mode | ' + LEVELS.map(l => `L${l}`).join(' | ') + ' |', '|---|' + LEVELS.map(() => '---').join('|') + '|',
    ...modes.map(m => `| ${m} | ${LEVELS.map(l => r0(at(m, l).goldH)).join(' | ')} |`),
    `| **max ÷ min** | ${LEVELS.map(l => { const v = modes.map(m => at(m, l).goldH); return `**${r2(Math.max(...v) / Math.min(...v))}**`; }).join(' | ')} |`,
    `| **max ÷ min without the grotto** (the guard's view) | ${LEVELS.map(l => { const v = modes.filter(m => m !== 'Guild grotto').map(m => at(m, l).goldH); return `**${r2(Math.max(...v) / Math.min(...v))}**`; }).join(' | ')} |`,
  ].join('\n'));
  lines.push('## Hero XP per hour per member (shared curve 10·n(n−1)/2)');
  lines.push(['| mode | ' + LEVELS.map(l => `L${l}`).join(' | ') + ' | hours L1→L10 at the L5 rate |', '|---|' + LEVELS.map(() => '---').join('|') + '|---|',
    ...modes.map(m => `| ${m} | ${LEVELS.map(l => (Number.isNaN(at(m, l).xpH) ? '–' : r0(at(m, l).xpH))).join(' | ')} | ${Number.isNaN(at(m, 5).xpH) ? '–' : r1(xpTo(10) / at(m, 5).xpH)} |`),
  ].join('\n'));

  // The wallet's budget per hero level: Gold a mode pays while one hero earns one level step (Gold per XP × the step).
  const gpx = (l: number) => mean(modes.filter(m => !Number.isNaN(at(m, l).xpH)).map(m => at(m, l).goldH / at(m, l).xpH));
  const interp = (l: number) => { const i = LEVELS.findIndex(x => x >= l); if (LEVELS[i] === l || i <= 0) return gpx(LEVELS[Math.max(0, i)]!); const a = LEVELS[i - 1]!, b = LEVELS[i]!; return gpx(a) + ((gpx(b) - gpx(a)) * (l - a)) / (b - a); };
  const levelValue = (l: number) => interp(l) * xpStep(l);
  // Sinks, per hero per level step: training 20% of the level value (if bought); the Blacksmith one tier per level on each
  // of PIECES pieces; a recruit (to fill the Guild's four and the Expedition's traveler) amortized over its first 10 levels.
  const PIECES = 3, TRAIN = 0.2, SMITH_SHARE = 0.5;
  // Solve smithBase so the gear at the level-5 step costs SMITH_SHARE of that step's level value: PIECES × base × 1.15^5.
  const smithBase = (SMITH_SHARE * levelValue(5)) / (PIECES * 1.15 ** 5);
  lines.push('## Sink solve (per hero, per level step)');
  lines.push(`Mean Gold per XP across the modes that pay hero XP: ${LEVELS.map(l => `L${l} ${r1(gpx(l))}`).join(', ')}. The level value is that × the step's XP.`);
  lines.push(`Blacksmith: ${PIECES} pieces a hero, one tier a level, the level-5 step's upgrades at ${SMITH_SHARE * 100}% of its level value, gives **smithBase ≈ ${r0(smithBase)}** (tier t costs ${r0(smithBase)} × 1.15^t).`);
  lines.push(['| level step | XP | level value (Gold) | training at 20% | gear (3 pieces, tier = level) | gear ÷ level value |', '|---|---|---|---|---|---|',
    ...[1, 2, 3, 5, 8, 10, 15, 20, 30].map(l => { const v = levelValue(l), gear = PIECES * smithBase * 1.15 ** l; return `| ${l}→${l + 1} | ${xpStep(l)} | ${r0(v)} | ${r0(TRAIN * v)} | ${r0(gear)} | ${r2(gear / v)} |`; }),
  ].join('\n'));
  // Growth sweep: the Blacksmith's growth per tier, with the base re-solved at the level-5 step each time.
  const steps = [1, 3, 5, 8, 10, 15, 20, 25, 30];
  lines.push(['| growth per tier | base | ' + steps.map(l => `gear ÷ value ${l}→${l + 1}`).join(' | ') + ' |', '|---|---|' + steps.map(() => '---').join('|') + '|',
    ...[1.15, 1.12, 1.1, 1.08, 1.06].map(g => { const b = (SMITH_SHARE * levelValue(5)) / (PIECES * g ** 5); return `| ${g} | ${r0(b)} | ${steps.map(l => r2((PIECES * b * g ** l) / levelValue(l))).join(' | ')} |`; }),
  ].join('\n'));
  // Expedition at other trip lengths (its Gold per hour is per run ÷ play time).
  lines.push(`Expedition Gold/h at L5 by trip length: ${[15, 20, 25, 30].map(m => `${m} min ${r0((at('Expedition', 5).goldH * MINUTES_PER_RUN) / m)}`).join(', ')}.`);
  // Break-even: the Gold per hour a player can spend without the wallet growing, at each level (the mean of the modes).
  lines.push('## Break-even sink rate (Gold per hour the sinks may take so the wallet neither piles up nor starves)');
  lines.push(LEVELS.map(l => { const v = modes.map(m => at(m, l).goldH); return `L${l}: ${r0(mean(v))} Gold/h on average (${r0(Math.min(...v))}–${r0(Math.max(...v))} by mode)`; }).join('; ') + '.');
  return lines.join('\n\n');
}

describe.runIf(env.Q2_WALLET)('Q2 M5 wallet model', () => {
  it('report', () => {
    const undo = ADOPTED();
    try { const t0 = Date.now(); console.log(`# M5 shared adventure Gold: wallet model\n\n${report(rates())}\n\n(${Math.round((Date.now() - t0) / 1000)} s)`); }
    finally { undo(); }
  }, 3_600_000);
});
