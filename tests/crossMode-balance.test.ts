// Q2 (M5, docs/103 L-05, L-08): the cross-mode Gold guard. Defense, Expeditions and the Guild pay one shared adventure
// Gold wallet, so no mode may pay more than 1.5× another's Gold per hour at level 5. It runs on the real engines and the
// production combat adapters, with no patches, so a future tuning change can't quietly break the balance.
// - Defense and Expedition: a full Auto run over 20 seeds, at 15 minutes of play a run (docs/99's M1 target; neither
//   engine models play time). If a measured trip or shift length replaces it, change RUN_MINUTES here.
// - The Guild: endless from floor 1 on push, per game hour of dispatch, with the first-clear prizes already taken (the
//   recurring rate). The grotto is the material route and is judged with its thread (tools/sim/WALLET.md), not here.
// The numbers and the sinks: tools/sim/WALLET.md and tools/sim/wallet.sim.ts. (Landed by H1 with L-04/L-08, fh-h1-024.)
import { describe, expect, it } from 'vitest';
import { GUILD } from '../src/guild/engine/content';
import { dispatch, newGuild, recall, settle, setParty } from '../src/guild/engine/guild';
import { guildCombatPort, heroMaxHp } from '../src/guild/combat';
import { playShift } from '../src/shift/sim/report';
import { playTrip } from '../src/expedition/sim/report';

const SEEDS = Array.from({ length: 20 }, (_, k) => `sim-${k}`);
const LEVEL = 5, RUN_MINUTES = 15, LIMIT = 1.5;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const xpTo = (level: number) => (10 * level * (level - 1)) / 2;

function guildEndlessGoldPerHour(): number {
  const runs = SEEDS.map(seed => {
    const g0 = setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']);
    const prizes = ['mushroom_grotto:clear', ...Array.from({ length: 20 }, (_, i) => `endless:${(i + 1) * 10}`)];
    let g = dispatch({ ...g0, roster: g0.roster.map(r => ({ ...r, level: LEVEL, xp: xpTo(LEVEL) })), records: { ...g0.records, firstClears: prizes } },
      { kind: 'endless', start: 1 }, 'push', 0, undefined, { maxHpOf: heroMaxHp });
    let t = 0;
    while (g.sortie && t < 8 * 3.6e6) { t += GUILD.floorMs; g = settle(g, t, guildCombatPort).state; }
    if (g.sortie) g = recall(g, t, guildCombatPort);
    return { gold: g.gold, hours: t / 3.6e6 };
  });
  return mean(runs.map(r => r.gold)) / mean(runs.map(r => r.hours));
}

describe('cross-mode Gold balance (one adventure wallet, docs/103 L-05)', () => {
  const perHour = 60 / RUN_MINUTES;
  const rates: Record<string, number> = {
    Defense: mean(SEEDS.map(s => playShift(s, LEVEL).final.earned.gold)) * perHour,
    Expedition: mean(SEEDS.map(s => playTrip(s, 'vanguard', 0, undefined, undefined, LEVEL).gold)) * perHour,
    'Guild endless': guildEndlessGoldPerHour(),
  };
  it(`no mode pays more than ${LIMIT}× another's Gold per hour at level ${LEVEL}`, () => {
    const v = Object.values(rates);
    for (const [mode, r] of Object.entries(rates)) expect(r, mode).toBeGreaterThan(0);
    expect(Math.max(...v) / Math.min(...v), JSON.stringify(Object.fromEntries(Object.entries(rates).map(([k, x]) => [k, Math.round(x)])))).toBeLessThanOrEqual(LIMIT);
  });
});
