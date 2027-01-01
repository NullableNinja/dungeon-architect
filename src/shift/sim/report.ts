/**
 * H1 (M1 tuning, for Q2): the Defense shift sim. A starter crew plays full shifts on Auto through the production combat
 * adapter, over many seeds and crew levels, and the report is the table the lead tunes against: each lap's invasion won
 * among the shifts that reached it, raids won, and the shifts that ended in a raid. Pure and deterministic (seeded).
 * Runner: src/shift/sim/report.test.ts (`npm run sim:shift`, or SHIFT_SIM=1 npx vitest run src/shift/sim).
 * Auto's choices: forks alternate by roll count, the first offer option.
 */
import { choose, fight, newShift, pick, resolve, roll } from '../engine/shift';
import type { CrewMember, ShiftState } from '../engine/types';
import { crewMaxHp, shiftCombat } from '../combat';

/** The starter crew (commander first), as prep builds it. */
export const STARTER_KINDS = ['goblin_grunt', 'slime_intern', 'imp_marketing'] as const;
export const starterCrew = (level: number): Omit<CrewMember, 'hp' | 'energy'>[] =>
  STARTER_KINDS.map((kind, i) => ({ id: `c${i}`, kind, level, maxHp: crewMaxHp(kind, level) }));

/** One Auto step: roll, forks alternate, the first offer option, fights through the production adapter. */
export function autoStep(s: ShiftState): ShiftState {
  switch (s.phase.t) {
    case 'ready': return roll(s);
    case 'fork': return choose(s, s.rolls % 2);
    case 'landed': return resolve(s, { maxHpOf: crewMaxHp });
    case 'offer': return pick(s, 0);
    case 'battle': return fight(s, shiftCombat);
    default: return s;
  }
}

export interface ShiftRun { lapsWon: number; cleared: boolean; raids: number; raidsWon: number; raidWipe: boolean }
/** A full Auto shift for a seed and crew level. */
export function playShift(seed: string, level: number, boardId = 'hollows'): ShiftRun {
  let s = newShift({ boardId, crew: starterCrew(level), seed });
  let raids = 0, raidsWon = 0, raidWipe = false;
  for (let i = 0; i < 5000 && s.phase.t !== 'report'; i++) {
    const before = s;
    s = autoStep(s);
    if (before.phase.t === 'battle' && before.phase.kind === 'raid') {
      raids++;
      if (s.log.at(-1)?.startsWith('Raid repelled')) raidsWon++;
      if (s.phase.t === 'report') raidWipe = true; // a lost raid that leaves nobody standing ends the shift
    }
  }
  return { lapsWon: s.lap, cleared: s.phase.t === 'report' && s.phase.won, raids, raidsWon, raidWipe };
}

export interface SimRow { level: number; laps: { reached: number; won: number }[]; raids: number; raidsWon: number; raidWipes: number; clears: number }
/** Every level's row over `seeds` seeds (seed names `sim-0` … `sim-(n−1)`, so runs compare across tuning changes). */
export function shiftSim(opts: { seeds?: number; levels?: readonly number[]; laps?: number } = {}): SimRow[] {
  const seeds = opts.seeds ?? 100, levels = opts.levels ?? [1, 2, 3, 5], laps = opts.laps ?? 5;
  return levels.map(level => {
    const runs = Array.from({ length: seeds }, (_, k) => playShift(`sim-${k}`, level));
    return {
      level,
      laps: Array.from({ length: laps }, (_, i) => ({ reached: runs.filter(r => r.lapsWon >= i).length, won: runs.filter(r => r.lapsWon >= i + 1).length })),
      raids: runs.reduce((t, r) => t + r.raids, 0), raidsWon: runs.reduce((t, r) => t + r.raidsWon, 0),
      raidWipes: runs.filter(r => r.raidWipe).length, clears: runs.filter(r => r.cleared).length,
    };
  });
}

const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–');
/** The table, as Markdown. */
export function simTable(rows: readonly SimRow[]): string {
  const laps = rows[0]?.laps.length ?? 5;
  const head = ['crew level', ...Array.from({ length: laps }, (_, i) => (i === laps - 1 ? `lap ${i + 1} (clear)` : `lap ${i + 1}`)), 'raids won', 'shifts ended in a raid'];
  return [
    `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`,
    ...rows.map(r => `| ${r.level} | ${r.laps.map(l => `${pct(l.won, l.reached)} (${l.won}/${l.reached})`).join(' | ')} | ${pct(r.raidsWon, r.raids)} of ${r.raids} | ${r.raidWipes} |`),
  ].join('\n');
}
