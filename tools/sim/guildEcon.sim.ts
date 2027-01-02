/**
 * Q2 (M4, the lead 2027-01-01): the Guild economy check on H1's Guild engine (src/guild/engine, docs/106).
 *   - dispatch return times (game time from dispatch to home) by route, policy and party level;
 *   - a fresh party's way to the first grotto clear (dispatches, each banking its XP, the natural "go again");
 *   - endless depth by level; Gold and XP per hour against Defense (src/shift) and Expedition (src/expedition);
 *   - offline value over the 8 h cap; no Revenue leakage (checked in the report's last section).
 * Everything goes through the engines' own functions and production combat adapters; nothing is patched.
 *
 *   Q2_GUILD=1 [Q2_SEEDS=50] npx vitest run --config tools/sim/vitest.config.ts tools/sim/guildEcon.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
// @ts-ignore
import { readFileSync, readdirSync } from 'node:fs';
import { GROTTO as GROTTO_DEF, GUILD, levelFromXp } from '../../src/guild/engine/content';
import { dispatch, newGuild, recall, settle, setParty } from '../../src/guild/engine/guild';
import type { GuildState, Policy, RouteRef } from '../../src/guild/engine/types';
import { guildCombatPort, heroMaxHp } from '../../src/guild/combat';
import { playShift } from '../../src/shift/sim/report';
import { playTrip } from '../../src/expedition/sim/report';
import { TRIP } from '../../src/expedition/engine/content';

const SEEDS = Number(env.Q2_SEEDS ?? 50);
const seeds = Array.from({ length: SEEDS }, (_, k) => `sim-${k}`);
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const r1 = (x: number) => Math.round(x * 10) / 10;
const GROTTO: RouteRef = { kind: 'regional', id: 'mushroom_grotto' };
const ENDLESS1: RouteRef = { kind: 'endless', start: 1 };
const H8 = GUILD.awayCapHours * 3600 * 1000;

const withLevel = (g: GuildState, level: number): GuildState => ({ ...g, roster: g.roster.map(r => ({ ...r, level, xp: (10 * level * (level - 1)) / 2 })) });
const fresh = (seed: string, level = 1) => withLevel(setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']), level);
/** A party that has cleared the grotto once (L-04: endless opens after it; the grotto's first clear pays no prize). */
const opened = (seed: string, level = 1): GuildState => { const g = fresh(seed, level); return { ...g, records: { ...g.records, firstClears: ['mushroom_grotto:clear'] } }; };

/** Dispatch at `now` and settle a floor at a time until home (or `limitMs`); the return time and the report. */
function run(g0: GuildState, route: RouteRef, policy: Policy, now: number, limitMs = H8, target?: { material: string; count: number }) {
  let g = dispatch(g0, route, policy, now, target, { maxHpOf: heroMaxHp });
  if (!g.sortie) throw new Error('dispatch refused');
  let t = now;
  while (g.sortie && t - now < limitMs) { t += GUILD.floorMs; g = settle(g, t, guildCombatPort).state; }
  const home = !g.sortie;
  if (!home) g = recall(g, t, guildCombatPort);
  return { g, ms: t - now, home, report: g.lastReport! };
}

function returnTimes(): string {
  const rows: string[] = [];
  for (const level of [1, 3, 5, 8]) {
    for (const [name, route, policy] of [['grotto once', GROTTO, 'once'], ['grotto push (repeats)', GROTTO, 'push'], ['endless push', ENDLESS1, 'push'], ['endless retreat on knockout', ENDLESS1, 'retreat_on_knockout']] as const) {
      const rs = seeds.map(s => run(route.kind === 'endless' ? opened(s, level) : fresh(s, level), route, policy, 0));
      const mins = rs.map(r => r.ms / 60000), gold = rs.map(r => r.report.loot.gold), floors = rs.map(r => r.report.floorsCleared);
      rows.push(`| ${level} | ${name} | ${r1(median(mins))} (${r1(Math.min(...mins))}–${r1(Math.max(...mins))}) | ${median(floors)} | ${Math.round(median(gold))} | ${Math.round(mean(rs.map(r => r.report.loot.gold / (r.ms / 3.6e6))))} | ${Math.round(mean(floors.map((f, i) => (f * GUILD.xpPerFloor) / (rs[i]!.ms / 3.6e6))))} |`);
    }
    // Repeat the grotto with no target: runs until two wipes on one floor, or the 8 h cap.
    const rep = seeds.map(s => run(fresh(s, level), GROTTO, 'until_target', 0));
    const mins = rep.map(r => r.ms / 60000);
    rows.push(`| ${level} | grotto until_target (no target) | ${r1(median(mins))} (${r1(Math.min(...mins))}–${r1(Math.max(...mins))}); at cap ${rep.filter(r => !r.home).length}/${SEEDS} | ${median(rep.map(r => r.report.floorsCleared))} | ${Math.round(median(rep.map(r => r.report.loot.gold)))} | ${Math.round(mean(rep.map(r => r.report.loot.gold / (r.ms / 3.6e6))))} | ${Math.round(mean(rep.map(r => (r.report.floorsCleared * GUILD.xpPerFloor) / (r.ms / 3.6e6))))} |`);
  }
  return ['| level | dispatch | minutes to home: median (range) | floors cleared (median) | Gold (median) | Gold/h (mean) | XP/h per hero (mean) |', '|---|---|---|---|---|---|---|', ...rows].join('\n');
}

/** A fresh party sends the grotto on push, again and again, banking XP each time: dispatches and game time to the first clear. */
function firstClear(): string {
  const out = seeds.map(seed => {
    let g = fresh(seed), now = 0, n = 0;
    const levels: number[] = [];
    while (n < 20) {
      const r = run(g, GROTTO, 'once', now);
      n++; now += r.ms; g = r.g; levels.push(g.roster[0]!.level);
      if (g.records.firstClears.includes('mushroom_grotto:clear')) return { n, minutes: now / 60000, level: levels.at(-2) ?? 1 };
    }
    return { n: Infinity, minutes: now / 60000, level: levels.at(-1)! };
  });
  const ns = out.map(o => o.n);
  const dist = [1, 2, 3, 4, 5, 6].map(k => `${k}: ${ns.filter(n => n === k).length}`).join(', ');
  return [
    `Dispatches to the first grotto clear, fresh party, one grotto run a dispatch (${SEEDS} seeds): median ${median(ns)}; within 2–4: ${ns.filter(n => n >= 2 && n <= 4).length}/${SEEDS}; on the 1st: ${ns.filter(n => n === 1).length}; more than 4: ${ns.filter(n => n > 4).length}.`,
    `Distribution: ${dist}; >6: ${ns.filter(n => n > 6).length}.`,
    `Game time to the clear (minutes, median): ${r1(median(out.map(o => o.minutes)))}; party level on the clearing dispatch (median): ${median(out.map(o => o.level))}.`,
  ].join('\n');
}

function endlessDepth(): string {
  const rows = [1, 3, 5, 8, 10, 15, 20, 30].map(level => {
    const d = seeds.map(s => run(opened(s, level), ENDLESS1, 'push', 0).report.deepest);
    return `| ${level} | ${median(d)} | ${Math.min(...d)}–${Math.max(...d)} |`;
  });
  return ['| level | endless deepest from floor 1 (median) | range |', '|---|---|---|', ...rows].join('\n');
}

/** XP to a level on the shared curve (Guild heroes and Defense crew both use 10·n(n−1)/2). */
const xpFor = (level: number) => (10 * level * (level - 1)) / 2;

function crossMode(): string {
  // Defense: a full Auto shift; XP per crew member is the commander's banked XP. 15 minutes a shift (docs/99 M1 target).
  const def = [1, 3, 5].map(level => {
    const rs = seeds.map(s => playShift(s, level));
    const gold = mean(rs.map(r => r.final.earned.gold)), xp = mean(rs.map(r => r.final.earned.xp['goblin_grunt'] ?? 0));
    return { level, gold, xp, clears: rs.filter(r => r.cleared).length };
  });
  // Expedition: a full trip on Auto. Its XP is job mastery (12 a rank, about one cleared trip: docs/100), not hero levels.
  const exp = seeds.map(s => playTrip(s, 'vanguard', 0));
  const expGold = mean(exp.map(r => r.gold)), expClears = exp.filter(r => r.result === 'clear').length;
  // Guild: the first hour of active play for a level-L party (push the grotto, then endless from 1, whichever pays more).
  const guild = [1, 3, 5].map(level => {
    const g = seeds.map(s => run(fresh(s, level), GROTTO, 'once', 0)), e1 = seeds.map(s => run(opened(s, level), ENDLESS1, 'push', 0));
    // The recurring rate: a second endless push from floor 1, with the first-clear prizes already taken (XP not re-banked into level).
    const e = e1.map((r, i) => run(withLevel(r.g, level), ENDLESS1, 'push', r.ms));
    const gh = (rs: typeof g) => mean(rs.map(r => r.report.loot.gold / (r.ms / 3.6e6)));
    const xh = (rs: typeof g) => mean(rs.map(r => (r.report.floorsCleared * GUILD.xpPerFloor) / (r.ms / 3.6e6)));
    return { level, grottoGold: gh(g), firstGold: gh(e1), endlessGold: gh(e), grottoXp: xh(g), endlessXp: xh(e) };
  });
  const lines = [
    '| mode (party/crew level) | Gold per run | minutes per run | Gold/h | XP/h per member | hours of that to reach level 5 / 10 |',
    '|---|---|---|---|---|---|',
    ...def.map(d => `| Defense shift (L${d.level}, cleared ${d.clears}/${SEEDS}) | ${Math.round(d.gold)} | 15 (assumed) | ${Math.round(d.gold * 4)} | ${r1(d.xp * 4)} | ${r1(xpFor(5) / (d.xp * 4))} / ${r1(xpFor(10) / (d.xp * 4))} |`),
    `| Expedition trip (vanguard rank 0, cleared ${expClears}/${SEEDS}) | ${Math.round(expGold)} | 15 (assumed) | ${Math.round(expGold * 4)} | job mastery only (${TRIP.xpClear} a clear; 12 a rank), no hero XP | – |`,
    ...guild.map(x => `| Guild grotto once (L${x.level}) | – | ${GUILD.floorMs / 1000} s a floor | ${Math.round(x.grottoGold)} | ${r1(x.grottoXp)} | ${r1(xpFor(5) / x.grottoXp)} / ${r1(xpFor(10) / x.grottoXp)} |`),
    ...guild.map(x => `| Guild endless push (L${x.level}), first time (with first-clear prizes) | – | ${GUILD.floorMs / 1000} s a floor | ${Math.round(x.firstGold)} | | |`),
    ...guild.map(x => `| Guild endless push (L${x.level}), again (recurring) | – | ${GUILD.floorMs / 1000} s a floor | ${Math.round(x.endlessGold)} | ${r1(x.endlessXp)} | ${r1(xpFor(5) / x.endlessXp)} / ${r1(xpFor(10) / x.endlessXp)} |`),
  ];
  return lines.join('\n');
}

/** The 8 h away value: a level-L party left on the grotto with repeat and no target, vs endless push. */
function offline(): string {
  const rows = [1, 3, 5, 8].map(level => {
    const rep = seeds.map(s => { let g = dispatch(fresh(s, level), GROTTO, 'until_target', 0, undefined, { maxHpOf: heroMaxHp }); const st = settle(g, H8, guildCombatPort); g = st.state; const home = !g.sortie; if (g.sortie) g = recall(g, H8, guildCombatPort); return { gold: g.gold, floors: g.lastReport!.floorsCleared, home, thread: g.materials['thread'] ?? 0 }; });
    const end = seeds.map(s => { let g = dispatch(opened(s, level), ENDLESS1, 'push', 0, undefined, { maxHpOf: heroMaxHp }); g = settle(g, H8, guildCombatPort).state; return g.gold; });
    return `| ${level} | ${Math.round(median(rep.map(r => r.gold)))} | ${median(rep.map(r => r.thread))} | ${median(rep.map(r => r.floors * GUILD.xpPerFloor))} (→ L${levelFromXp(xpFor(level) + median(rep.map(r => r.floors * GUILD.xpPerFloor)))}) | ${rep.filter(r => !r.home).length}/${SEEDS} | ${Math.round(median(end))} |`;
  });
  return ['| level | 8 h grotto until_target, no target: Gold | thread | XP per hero (level after) | still out at 8 h | 8 h endless push: Gold |', '|---|---|---|---|---|---|', ...rows].join('\n');
}

/** No Revenue leakage: nothing under src/guild imports Enterprise, and the Guild state has no Revenue field. */
function leakage(): string {
  const files: string[] = [];
  const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p); } };
  walk('src/guild');
  const bad = files.filter(f => /enterprise|Revenue|revenue/.test(readFileSync(f, 'utf8').split('\n').filter((l: string) => /import|from '/.test(l)).join('\n')));
  const stateKeys = Object.keys(newGuild(0));
  return `Files under src/guild: ${files.length}; importing Enterprise or Revenue: ${bad.length ? bad.join(', ') : 'none'}. GuildState keys: ${stateKeys.join(', ')}.`;
}

describe.runIf(env.Q2_GUILD)('Q2 Guild economy check (M4)', () => {
  it('report', () => {
    const t0 = Date.now();
    const out = [
      `# Guild economy check (${SEEDS} seeds; floor ${GUILD.floorMs / 1000} s; ${GUILD.xpPerFloor} XP a floor; away cap ${GUILD.awayCapHours} h)`,
      '## Dispatch return times', returnTimes(),
      '## A fresh party to the first grotto clear', firstClear(),
      '## Endless depth by level', endlessDepth(),
      '## Gold and XP per hour, across modes', crossMode(),
      '## Away (8 h)', offline(),
      '## Revenue leakage', leakage(),
      `(${Math.round((Date.now() - t0) / 1000)} s)`,
    ].join('\n\n');
    console.log(out);
  }, 3_600_000);
});

/**
 * Trial arms for the first clear (patched in memory and restored after each arm; no engine default changes):
 * GROTTO.bossLevel and GUILD.xpPerFloor. Q2_GUILD_SWEEP=1.
 */
function clearArm(bossLevel: number, xpPerFloor: number, base = GROTTO_DEF.base) {
  const was = { ...GROTTO_DEF }, wasXp = GUILD.xpPerFloor;
  Object.assign(GROTTO_DEF, { bossLevel, base }); GUILD.xpPerFloor = xpPerFloor;
  try {
    const ns = seeds.map(seed => {
      let g = fresh(seed), now = 0;
      for (let n = 1; n <= 12; n++) { const r = run(g, GROTTO, 'once', now); now += r.ms; g = r.g; if (g.records.firstClears.includes('mushroom_grotto:clear')) return { n, level: levelFromXp(g.roster[0]!.xp) }; }
      return { n: 13, level: g.roster[0]!.level };
    });
    const at = (L: number) => seeds.filter(s => run(fresh(s, L), GROTTO, 'once', 0).g.records.firstClears.includes('mushroom_grotto:clear')).length;
    const n = ns.map(x => x.n);
    return `| ${bossLevel} | ${base} | ${xpPerFloor} | ${at(1)}/${at(2)}/${at(3)}/${at(4)} of ${SEEDS} | ${median(n)} (mean ${r1(mean(n))}) | ${[1, 2, 3, 4].map(k => n.filter(x => x === k).length).join(' / ')} / ${n.filter(k => k > 4).length} | ${r1(mean(ns.map(x => x.level)))} |`;
  } finally { Object.assign(GROTTO_DEF, was); GUILD.xpPerFloor = wasXp; }
}
describe.runIf(env.Q2_GUILD_SWEEP)('Q2 Guild first-clear sweep', () => {
  it('sweep', () => {
    const arms: [number, number, number?][] = [[12, 2], [16, 2], [12, 1], [12, 2, 3], [13, 2, 3], [12, 1, 3], [12, 2, 4]];
    console.log(['| boss level | base | XP a floor | fresh clears at L1/L2/L3/L4 | dispatches to first clear | cleared on the 1st / 2nd / 3rd / 4th / later | level after the clear (mean) |', '|---|---|---|---|---|---|---|', ...arms.map(([b, x, base]) => clearArm(b, x, base))].join('\n'));
  }, 3_600_000);
});
