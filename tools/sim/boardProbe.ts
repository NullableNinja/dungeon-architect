/**
 * Q2 (docs/78; lead 2026-12-26): the designer's board probe, copied verbatim from tests/v08-board-bites.test.ts (the
 * WP-01 "the board decides the raid" probe) so the economy v2 guard can compare it with the switch off and on. Keep the
 * two in step: if the probe in that test changes, change this copy (tests/econv2-guard.test.ts checks they match).
 */
import { arrange, simulatePacing, smartFork, type ForkPolicy } from '../../src/v04/engine/simulate';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';

/**
 * The designer's probe (scratchpad designer-exp): simulator saves at 1 h and 3 h, six frontier raids per save, played
 * by the v0.5 `turn % length` fork player and by the landing-aware `smartFork`. Damage and healing are shares of the
 * party's total max HP; the tile share is board damage net of healing plus room-fight damage, over that plus boss damage.
 */
export function boardProbe(hours: number, seeds: string[], forks: ForkPolicy, raids = 6) {
  let wins = 0, n = 0, boardDmg = 0, boardHeal = 0, roomDmg = 0, bossDmg = 0;
  const atFinal: number[] = [];
  for (const seed of seeds) {
    const save = simulatePacing(seed, hours).company;
    const front = save.dungeons.filter(d => !d.cleared).at(-1) ?? save.dungeons.at(-1)!;
    const base = arrange(save, front.n);
    for (let k = 0; k < raids; k++) {
      let c = startRaid({ ...base, raid: null, lastOutcome: null, counters: { ...base.counters, raids: base.counters.raids + k } }, front.n);
      for (let g = 0; g < 600 && c.raid; g++) {
        const r = c.raid, max = r.heroes.reduce((t, h) => t + h.maxHp, 0);
        const hp = (hs: { id: string; hp: number }[], final?: Record<string, number>) => hs.reduce((t, h) => t + Math.max(0, final?.[h.id] ?? h.hp), 0);
        const hp0 = hp(r.heroes);
        if (r.stage === 'battle') {
          const lost = (hp0 - hp(r.heroes, r.battle!.finalHp)) / max;
          if (r.context!.kind === 'room') roomDmg += lost; else bossDmg += lost;
          c = resolveRaidBattle(c);
          continue;
        }
        if (r.stage === 'roll') c = rollDie(c);
        else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
        else if (r.stage === 'build') c = chooseBuild(c, 0);
        else if (r.stage === 'memo') c = chooseMemo(c, 0);
        else if (r.stage === 'fork') c = choosePath(c, forks === 'smart' ? smartFork(c) : r.fork!.options[r.turn % r.fork!.options.length]!);
        if (c.raid?.stage === 'battle' && c.raid.context?.kind === 'boss' && c.raid.context.gate === 'final' && r.stage === 'roll') atFinal.push(hp0 / max);
        if (r.stage === 'roll' || r.stage === 'fork') { const d = (hp(c.raid?.heroes ?? []) - hp0) / max; if (c.raid) { if (d < 0) boardDmg -= d; else boardHeal += d; } }
      }
      n++; if (c.lastOutcome?.won) wins++;
    }
  }
  const net = (boardDmg - boardHeal + roomDmg) / n;
  return { winPct: 100 * wins / n, boardDmg: boardDmg / n, boardHeal: boardHeal / n, tileShare: net / (net + bossDmg / n), hpAtFinal: atFinal.reduce((a, b) => a + b, 0) / Math.max(1, atFinal.length) };
}

/** The probe's seeds: exp-a … exp-l are v08-board-bites' own 12; n > 12 adds exp-m, exp-n, … for a less noisy read. */
export const seedsFor = (n: number) => Array.from({ length: n }, (_, i) => `exp-${String.fromCharCode(97 + (i % 26))}${i >= 26 ? Math.floor(i / 26) : ''}`);
