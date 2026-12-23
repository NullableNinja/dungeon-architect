import { walk } from '../../src/v04/engine/board';
import type { CompanyState } from '../../src/v04/engine/company';
import { dungeonOf, layoutOf, raidsNeeded, tempsAt, type DungeonState } from '../../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, gateAt, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { arrange, simulatePacing, type NudgePolicy } from '../../src/v04/engine/simulate';
import { bestNudge } from '../../src/v04/engine/forkChoice'; // v0.9 WP-02
import { BOSS_GATES, type BossGate } from '../../src/v04/engine/types';

/** v0.9 WP-02: 'nudge' plays forks like 'landing' and also spends Red Tape by `bestNudge` (the smart nudge player). */
export const POLICIES = ['random', 'landing', 'nudge'] as const;
export type Policy = (typeof POLICIES)[number];
const MAX_STEPS = 600;
const CHAMPION_HOUR_CAP = 20;
const round = (value: number) => Math.round(value * 100) / 100;
const percent = (value: number, total: number) => total ? round(value * 100 / total) : 0;
const mean = (values: number[]) => values.length ? round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
const gateValues = <T,>(get: (gate: BossGate) => T) => ({ mini: get('mini'), mid: get('mid'), final: get('final') });

export interface ProbeOptions {
  seeds: readonly string[];
  hours: readonly number[];
  raids: number;
}

export const DEFAULT_PROBE: ProbeOptions = {
  seeds: ['probe-a', 'probe-b', 'probe-c', 'probe-d', 'probe-e', 'probe-f'],
  hours: [1, 3],
  raids: 6,
};

export const WP01_TARGETS = {
  finalGateHpPct: { min: 35, max: 50 },
  boardHealingToDamagePctMax: 50,
  landingWinRatePointsMin: 12,
};

function frontier(company: CompanyState): DungeonState {
  const dungeon = company.dungeons.find(dungeon => !dungeon.cleared) ?? company.dungeons.at(-1);
  if (!dungeon) throw new Error('Cannot probe a company without a frontier.');
  return dungeon;
}

function tileScore(company: CompanyState, dungeon: DungeonState, position: number): number {
  const kind = dungeon.tiles[position]?.kind;
  if (kind === 'trap') return 3;
  if (kind === 'minion_room' && ((dungeon.rooms[String(position)]?.length ?? 0) > 0 || tempsAt(dungeon, { kind: 'room', tile: position }, company) > 0)) return 2;
  if (kind === 'campfire' || kind === 'vault') return 0;
  return 1;
}

function bestLanding(company: CompanyState): { option: number; score: number } {
  const raid = company.raid;
  const fork = raid?.fork;
  if (!raid || !fork) throw new Error('Landing policy requires an active fork.');
  const dungeon = dungeonOf(company, raid.dungeon);
  let best: { option: number; score: number } | undefined;
  for (const option of fork.options) {
    const candidate = choosePath(structuredClone(company), option);
    // A second fork is another decision on the same die roll. Look through it to the tile the party lands on.
    if (candidate.raid?.stage === 'fork' && (!candidate.raid.fork || candidate.raid.fork.steps >= fork.steps)) {
      throw new Error('Fork simulation did not consume any remaining movement.');
    }
    // A lethal landing clears the active raid, so recover its tile via the engine's public board traversal.
    const position = candidate.raid?.pos ?? walk(layoutOf(dungeon), raid.pos, fork.steps, option).path.at(-1) ?? raid.pos;
    const score = candidate.raid?.stage === 'fork' ? bestLanding(candidate).score : tileScore(company, dungeon, position);
    if (!best || score > best.score) best = { option, score };
  }
  if (!best) throw new Error('No choices are available at the fork.');
  return best;
}

export interface ProbeRaid {
  seed: string;
  hours: number;
  trial: number;
  raidCounter: number;
  dungeon: number;
  raidNumber: number;
  replay: boolean;
  policy: Policy;
  won: boolean;
  gateHpPct: Record<BossGate, number | null>;
  boardDamagePct: number;
  boardHealingPct: number;
  boardHealingToDamagePct: number | null;
  roomFights: number;
  roomDamagePct: number;
  /** v0.9 WP-02: boss-fight damage (share of party max HP) and Red Tape nudges spent. */
  bossDamagePct: number;
  nudges: number;
  turns: number;
  end: BossGate | 'board';
}

function playProbeRaid(
  company: CompanyState,
  dungeon: DungeonState,
  seed: string,
  hours: number,
  trial: number,
  policy: Policy,
): ProbeRaid {
  const raidCounter = company.counters.raids + trial;
  let current = startRaid({ ...company, counters: { ...company.counters, raids: raidCounter } }, dungeon.n);
  const opening = current.raid!;
  const maxHp = opening.heroes.reduce((total, hero) => total + hero.maxHp, 0);
  const gateHpPct = gateValues<number | null>(() => null);
  let boardDamage = 0;
  let boardHealing = 0;
  let roomDamage = 0;
  let roomFights = 0;
  let bossDamage = 0;
  let nudges = 0;
  let turns = 0;
  let end: ProbeRaid['end'] = 'board';
  for (let iteration = 0; current.raid && iteration < MAX_STEPS; iteration++) {
    const raid = current.raid;
    let gate: BossGate | null = null;
    let next: CompanyState;
    switch (raid.stage) {
      case 'roll': {
        turns = raid.turn + 1;
        gate = gateAt(dungeonOf(current, raid.dungeon), raid.gatesDone, turns);
        if (gate) gateHpPct[gate] = percent(raid.heroes.reduce((total, hero) => total + hero.hp, 0), maxHp);
        const nudge = policy === 'nudge' ? bestNudge(current) : 0; // v0.9 WP-02
        if (nudge) nudges++;
        next = rollDie(current, nudge);
        break;
      }
      case 'fork': {
        const choices = raid.fork?.options;
        if (!choices?.length) throw new Error('Fork has no route options.');
        const option = policy !== 'random' ? bestLanding(current).option : choices[raid.turn % choices.length]!;
        next = choosePath(current, option);
        break;
      }
      case 'battle': {
        const battle = raid.battle;
        if (!battle || !raid.context) throw new Error('Battle is missing its context or results.');
        if (raid.context.kind === 'room') {
          roomFights++;
          roomDamage += raid.heroes.reduce((total, hero) => total + Math.max(0, hero.hp - (battle.finalHp[hero.id] ?? hero.hp)), 0);
        } else {
          gate = raid.context.gate;
          bossDamage += raid.heroes.reduce((total, hero) => total + Math.max(0, hero.hp - (battle.finalHp[hero.id] ?? hero.hp)), 0);
        }
        next = resolveRaidBattle(current);
        break;
      }
      case 'pick': {
        const offered = raid.offer ?? [];
        const onShrine = raid.log.at(-1)?.kind === 'card_shrine';
        const choice = (onShrine ? offered.find(isSkillOffer) : undefined) ?? offered[0];
        if (!choice) throw new Error('Pick has no card options.');
        next = pickOffer(current, choice);
        break;
      }
      case 'build': next = chooseBuild(current, 0); break;
      case 'memo': next = chooseMemo(current, 0); break;
      default: throw new Error(`Unhandled raid stage: ${raid.stage} (${seed}, ${hours}h, ${policy}, trial ${trial + 1}).`);
    }

    if (raid.stage !== 'battle' && !gate) {
      // Terminal board wins remove the raid after all heroes fall. On other terminal transitions no board HP changed.
      const after = new Map(next.raid?.heroes.map(hero => [hero.id, hero.hp]) ?? []);
      for (const hero of raid.heroes) {
        const hp = after.get(hero.id) ?? (!next.raid && next.lastOutcome?.won ? 0 : hero.hp);
        boardDamage += Math.max(0, hero.hp - hp);
        boardHealing += Math.max(0, hp - hero.hp);
      }
    }
    if (!next.raid) end = gate ?? 'board';
    current = next;
  }
  if (current.raid || !current.lastOutcome) {
    throw new Error(`Raid did not finish in ${MAX_STEPS} steps: ${seed}, ${hours}h, ${policy}, trial ${trial + 1}.`);
  }
  return {
    seed, hours, trial: trial + 1, raidCounter, dungeon: dungeon.n, raidNumber: opening.raidNo, replay: opening.replay, policy,
    won: current.lastOutcome.won, gateHpPct,
    boardDamagePct: percent(boardDamage, maxHp),
    boardHealingPct: percent(boardHealing, maxHp),
    boardHealingToDamagePct: boardDamage ? percent(boardHealing, boardDamage) : null,
    roomFights, roomDamagePct: percent(roomDamage, maxHp), bossDamagePct: percent(bossDamage, maxHp), nudges, turns, end,
  };
}

interface PolicySummary {
  policy: Policy;
  hours: number;
  raids: number;
  won: number;
  winRatePct: number;
  gateHpPct: Record<BossGate, { mean: number | null; reached: number }>;
  meanBoardDamagePct: number | null;
  meanBoardHealingPct: number | null;
  boardHealingToDamagePct: number | null;
  meanRoomFights: number | null;
  meanRoomDamagePct: number | null;
  /** v0.9 WP-02: board damage net of healing plus room damage, over that plus boss damage (the board-bites tile share). */
  tileSharePct: number | null;
  meanNudges: number | null;
  meanTurns: number | null;
  ends: Record<ProbeRaid['end'], number>;
}

function summarize(raids: ProbeRaid[], policy: Policy, hours: number): PolicySummary {
  const group = raids.filter(raid => raid.policy === policy && raid.hours === hours);
  const wins = group.filter(raid => raid.won).length;
  const totalBoardDamage = group.reduce((total, raid) => total + raid.boardDamagePct, 0);
  const totalBoardHealing = group.reduce((total, raid) => total + raid.boardHealingPct, 0);
  const ends = { mini: 0, mid: 0, final: 0, board: 0 };
  for (const raid of group) ends[raid.end]++;
  return {
    policy, hours, raids: group.length, won: wins, winRatePct: percent(wins, group.length),
    gateHpPct: gateValues(gate => {
      const reached = group.flatMap(raid => raid.gateHpPct[gate] ?? []);
      return { mean: mean(reached), reached: reached.length };
    }),
    meanBoardDamagePct: mean(group.map(raid => raid.boardDamagePct)),
    meanBoardHealingPct: mean(group.map(raid => raid.boardHealingPct)),
    boardHealingToDamagePct: totalBoardDamage ? percent(totalBoardHealing, totalBoardDamage) : null,
    meanRoomFights: mean(group.map(raid => raid.roomFights)),
    meanRoomDamagePct: mean(group.map(raid => raid.roomDamagePct)),
    tileSharePct: (() => {
      const net = group.reduce((total, raid) => total + raid.boardDamagePct - raid.boardHealingPct + raid.roomDamagePct, 0);
      const boss = group.reduce((total, raid) => total + raid.bossDamagePct, 0);
      return net + boss ? percent(net, net + boss) : null;
    })(),
    meanNudges: mean(group.map(raid => raid.nudges)),
    meanTurns: mean(group.map(raid => raid.turns)),
    ends,
  };
}

function championAttempts(seed: string, dungeon = 1, nudges: NudgePolicy = 'off') {
  const pacing = simulatePacing(seed, CHAMPION_HOUR_CAP, { stopAtClear: dungeon, nudges });
  const target = pacing.company.dungeons.find(d => d.n === dungeon);
  const record = target ? pacing.trace[`${dungeon}:${raidsNeeded(target)}`] : undefined;
  return { seed, attempts: record?.[0] ?? 0, won: Boolean(record?.[1]), hours: round(pacing.hours) };
}
/** v0.9 WP-02: Red Tape opens after the Dungeon 2 clear, so the first champion it can touch is Dungeon 3's. */
export const RED_TAPE_CHAMPION = 3;

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

export function probeAttrition(options: ProbeOptions = DEFAULT_PROBE) {
  if (!options.seeds.length || !options.hours.length || !Number.isSafeInteger(options.raids) || options.raids < 1) {
    throw new Error('Probe requires seeds, ages and a positive integer number of raids.');
  }
  if (new Set(options.seeds).size !== options.seeds.length || new Set(options.hours).size !== options.hours.length
      || options.hours.some(hours => !Number.isFinite(hours) || hours <= 0)) {
    throw new Error('Probe seeds and ages must be unique, and ages must be positive finite numbers.');
  }

  const trials: ProbeRaid[] = [];
  for (const seed of options.seeds) for (const hours of options.hours) {
    const save = simulatePacing(seed, hours).company;
    const target = frontier(save);
    const staffed = arrange(save, target.n);
    for (let trial = 0; trial < options.raids; trial++) {
      for (const policy of POLICIES) trials.push(playProbeRaid(staffed, target, seed, hours, trial, policy));
    }
  }
  const ages = options.hours.map(hours => {
    const random = summarize(trials, 'random', hours);
    const landing = summarize(trials, 'landing', hours);
    const nudge = summarize(trials, 'nudge', hours);
    return { hours, random, landing, nudge, landingWinRatePoints: round((landing.won - random.won) * 100 / random.raids),
      nudgeWinRatePoints: round((nudge.won - landing.won) * 100 / landing.raids),
      nudgeTileSharePoints: nudge.tileSharePct !== null && landing.tileSharePct !== null ? round(nudge.tileSharePct - landing.tileSharePct) : null };
  });
  const attempts = options.seeds.map(seed => championAttempts(seed));
  const allChampionsBeaten = attempts.every(result => result.won);
  // v0.9 WP-02: the Dungeon 3 champion with and without smart nudges (pacing runs stopped at the Dungeon 3 clear).
  const redTape = (['off', 'smart'] as const).map(nudges => {
    const bySeed = options.seeds.map(seed => championAttempts(seed, RED_TAPE_CHAMPION, nudges));
    return { nudges, medianAttempts: bySeed.every(result => result.won) ? median(bySeed.map(result => result.attempts)) : null,
      medianClearHours: median(bySeed.map(result => result.hours)), bySeed };
  });
  return {
    config: options,
    targets: WP01_TARGETS,
    ages,
    champion: {
      hourCap: CHAMPION_HOUR_CAP,
      medianAttempts: allChampionsBeaten ? median(attempts.map(result => result.attempts)) : null,
      bySeed: attempts,
    },
    redTapeChampion: { dungeon: RED_TAPE_CHAMPION, hourCap: CHAMPION_HOUR_CAP, runs: redTape },
    trials,
  };
}

export type ProbeReport = ReturnType<typeof probeAttrition>;

export function formatReport(report: ProbeReport): string {
  const value = (number: number | null, suffix = '') => number === null ? '—' : `${number}${suffix}`;
  const rows = report.ages.flatMap(age => [age.random, age.landing, age.nudge].map(summary => [
    `${age.hours}h`, summary.policy, `${summary.won}/${summary.raids} (${summary.winRatePct}%)`,
    ...BOSS_GATES.map(gate => `${value(summary.gateHpPct[gate].mean, '%')} (${summary.gateHpPct[gate].reached})`),
    value(summary.meanBoardDamagePct, '%'), value(summary.meanBoardHealingPct, '%'), value(summary.boardHealingToDamagePct, '%'),
    value(summary.meanRoomFights), value(summary.meanRoomDamagePct, '%'), value(summary.tileSharePct, '%'), value(summary.meanNudges), value(summary.meanTurns),
    `${summary.ends.board}/${summary.ends.mini}/${summary.ends.mid}/${summary.ends.final}`,
    summary.policy === 'landing' ? `${age.landingWinRatePoints} pp` : summary.policy === 'nudge' ? `${age.nudgeWinRatePoints} pp vs landing` : '—',
  ]));
  const header = '| Age | Policy | Wins | Mini HP (n) | Mid HP (n) | Final HP (n) | Board dmg | Board heal | Heal / dmg | Room fights | Room dmg | Tile share | Nudges | Turns | End board/mini/mid/final | Policy Δ |';
  const rt = report.redTapeChampion;
  return [
    header,
    `|${'---|'.repeat(16)}`,
    ...rows.map(row => `| ${row.join(' | ')} |`),
    '',
    'WP-01 targets — Final gate HP 35–50%, board healing ≤50% of board damage, landing win rate ≥12 percentage points above random.',
    `WP-15 — Median dungeon 1 champion attempts: ${report.champion.medianAttempts ?? `unknown (${report.champion.hourCap}h window)`}.`,
    `WP-02 — Median dungeon ${rt.dungeon} champion attempts, nudges off / smart: ${rt.runs.map(run => run.medianAttempts ?? 'unknown').join(' / ')} (median clear ${rt.runs.map(run => `${run.medianClearHours} h`).join(' / ')}).`,
  ].join('\n');
}
