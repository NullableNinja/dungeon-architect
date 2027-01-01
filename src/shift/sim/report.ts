/**
 * H1 (M1 tuning, for Q2): the Defense shift sim. A starter crew plays full shifts on Auto through the production combat
 * adapter, over many seeds and crew levels, and the report is the table the lead tunes against: each lap's invasion won
 * among the shifts that reached it, raids won, and the shifts that ended in a raid. Pure and deterministic (seeded).
 * Runner: src/shift/sim/report.test.ts (`npm run sim:shift`, or SHIFT_SIM=1 npx vitest run src/shift/sim).
 * Auto's choices: forks alternate by roll count, the first offer option.
 */
import { choose, fight, newShift, pick, resolve, roll, withThreat } from '../engine/shift';
import { levelFromXp, newProfile, settle, type ShiftProfile } from '../engine/save';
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

export interface ShiftRun { lapsWon: number; cleared: boolean; raids: number; raidsWon: number; raidWipe: boolean; final: ShiftState }
/** A full Auto shift for a seed and crew level. */
export function playShift(seed: string, level: number, boardId = 'hollows', threat = 0): ShiftRun {
  return playShiftWith(seed, starterCrew(level), boardId, threat);
}
/** A full Auto shift for a seed and a given crew. */
export function playShiftWith(seed: string, crew: Omit<CrewMember, 'hp' | 'energy'>[], boardId = 'hollows', threat = 0): ShiftRun {
  let s = newShift({ boardId, crew, seed, threat });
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
  return { lapsWon: s.lap, cleared: s.phase.t === 'report' && s.phase.won, raids, raidsWon, raidWipe, final: s };
}

export interface SimRow { level: number; threat: number; laps: { reached: number; won: number }[]; raids: number; raidsWon: number; raidWipes: number; clears: number }
/** Every level's row over `seeds` seeds (seed names `sim-0` … `sim-(n−1)`, so runs compare across tuning changes). */
export function shiftSim(opts: { seeds?: number; levels?: readonly number[]; laps?: number; threat?: number } = {}): SimRow[] {
  const seeds = opts.seeds ?? 100, levels = opts.levels ?? [1, 2, 3, 5], laps = opts.laps ?? 5, threat = opts.threat ?? 0;
  return levels.map(level => {
    const runs = Array.from({ length: seeds }, (_, k) => playShift(`sim-${k}`, level, 'hollows', threat));
    return {
      level, threat,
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

// ---------------------------------------------------------------- between shifts (the lead: M1 progression)
/** The starter crew at the levels a profile has banked (as prep's crewFor reads them: `levelFromXp`). */
export const crewFromProfile = (p: ShiftProfile): Omit<CrewMember, 'hp' | 'energy'>[] =>
  STARTER_KINDS.map((kind, i) => { const level = levelFromXp(p.xp[kind] ?? 0); return { id: `c${i}`, kind, level, maxHp: crewMaxHp(kind, level) }; });

export interface CampaignShift { cleared: boolean; lapsWon: number; gold: number; ore: number; levels: number[]; threat: number; reached: number }
/**
 * L-01: how the sim player picks a threat at prep. 'max' always plays the highest reached; 'retreat' (the default, the
 * likely player) plays the highest but steps down one after a loss at it, and goes back up after a clear.
 */
export type ThreatPolicy = 'base' | 'max' | 'retreat';
/** One player's N shifts in a row: play on Auto, settle (bank Gold, ore and XP), and the next prep uses the new levels. */
export function playCampaign(seed: string, shifts: number, policy: ThreatPolicy = 'retreat'): CampaignShift[] {
  let p = newProfile();
  const out: CampaignShift[] = [];
  let lostAtTop = false;
  for (let k = 0; k < shifts; k++) {
    const threat: number = policy === 'base' ? 0 : withThreat(p, p.threat - (policy === 'retreat' && lostAtTop ? 1 : 0));
    const run = playShiftWith(`${seed}:shift${k}`, crewFromProfile(p), 'hollows', threat);
    const before = p;
    p = settle(p, run.final);
    lostAtTop = !run.cleared && threat === before.threat;
    out.push({ cleared: run.cleared, lapsWon: run.lapsWon, gold: p.gold - before.gold, ore: p.ore - before.ore, levels: STARTER_KINDS.map(k2 => levelFromXp(p.xp[k2] ?? 0)), threat, reached: p.threat });
  }
  return out;
}

/** The progression report over `players` campaigns of `shifts` shifts each. */
export function campaignTable(players = 100, shifts = 20, policy: ThreatPolicy = 'retreat'): string {
  const runs = Array.from({ length: players }, (_, k) => playCampaign(`camp-${k}`, shifts, policy));
  const firsts = runs.map(r => r.findIndex(x => x.cleared)).map(i => (i < 0 ? Infinity : i + 1));
  const done = firsts.filter(Number.isFinite).sort((a, b) => a - b);
  const median = done.length ? done[Math.floor((done.length - 1) / 2)]! : NaN;
  const within = (n: number) => firsts.filter(f => f <= n).length;
  const pc = (n: number) => `${Math.round((100 * n) / players)}%`;
  const avg = (f: (r: CampaignShift) => number, k: number) => runs.reduce((t, r) => t + f(r[k]!), 0) / players;
  const marks = [1, 2, 3, 4, 5, 10, 15, 20, 30].filter(n => n <= shifts);
  const lines = [
    `First clear: median shift ${median}; by shift 2: ${pc(within(2))}, by 4: ${pc(within(4))}, by 10: ${pc(within(10))}; never in ${shifts}: ${pc(players - done.length)}`,
    '',
    `Threat policy: ${policy}`,
    '',
    '| shift | cleared | laps won (avg) | threat played (avg) | threat reached (avg) | Gold banked | ore banked | levels (grunt / slime / imp) |', '|---|---|---|---|---|---|---|---|',
    ...marks.map(n => {
      const k = n - 1;
      const lv = STARTER_KINDS.map((_, i) => avg(r => r.levels[i]!, k).toFixed(1)).join(' / ');
      return `| ${n} | ${Math.round((100 * runs.filter(r => r[k]!.cleared).length) / players)}% | ${avg(r => r.lapsWon, k).toFixed(1)} | ${avg(r => r.threat, k).toFixed(1)} | ${avg(r => r.reached, k).toFixed(1)} | ${Math.round(avg(r => r.gold, k))} | ${avg(r => r.ore, k).toFixed(1)} | ${lv} |`;
    }),
  ];
  return lines.join('\n');
}

/** L-01: the clear rate by crew level (rows) and threat (columns), the grid the lead tunes the threat step against. */
export function threatTable(seeds = 100, levels: readonly number[] = [1, 3, 5, 8, 12], threats: readonly number[] = [0, 1, 2, 3, 4, 5, 8]): string {
  const head = ['crew level', ...threats.map(t => `threat ${t}`)];
  return [
    `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`,
    ...levels.map(level => `| ${level} | ${threats.map(threat => {
      const won = Array.from({ length: seeds }, (_, k) => playShift(`sim-${k}`, level, 'hollows', threat)).filter(r => r.cleared).length;
      return pct(won, seeds);
    }).join(' | ')} |`),
  ].join('\n');
}
