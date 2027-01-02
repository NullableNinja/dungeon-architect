/**
 * Q2 (M5, the lead 2027-01-02): roster pacing. How training, gear and rarity (src/roster) shift each mode's clear rate
 * and Gold per hour by level, and what each costs in hours of break-even income (tools/sim/WALLET.md).
 * Each package is built on a real roster (newRoster, deposit, buyTraining, levelGear; rarity set on the units) and
 * read with `statModsOf`; the same mods go to every unit in a fight through the modes' `…CombatWith(modsOf)` ports and
 * max-HP functions. With no package, the fights are the plain ports' (H1: identical), so the baseline is the guard's.
 *
 *   Q2_ROSTER=1 [Q2_SEEDS=30] npx vitest run --config tools/sim/vitest.config.ts tools/sim/rosterPacing.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { deposit, newRoster } from '../../src/roster/engine/roster';
import { buyTraining, trainingPrice } from '../../src/roster/engine/training';
import { levelGear } from '../../src/roster/engine/blacksmith';
import { BLACKSMITH, RARITY, STARTER_GEAR, type Rarity } from '../../src/roster/engine/content';
import { statModsOf, type ModsOf, type StatMods } from '../../src/roster/api';
import type { RosterState } from '../../src/roster/engine/types';
import { choose as shiftChoose, fight as shiftFight, newShift, pick as shiftPick, resolve, roll } from '../../src/shift/engine/shift';
import type { ShiftState } from '../../src/shift/engine/types';
import { crewMaxHp, shiftCombatWith } from '../../src/shift/combat';
import { STARTER_KINDS } from '../../src/shift/sim/report';
import { autoStep as tripAuto, bestMatch, forkChoice } from '../../src/expedition/engine/auto';
import { giftPool } from '../../src/expedition/engine/gifts';
import { choose as tripChoose, newTrip, pick as tripPick } from '../../src/expedition/engine/trip';
import { eventChoice } from '../../src/expedition/sim/report';
import { expeditionCombatWith, travelerMaxHp } from '../../src/expedition/combat';
import { GUILD } from '../../src/guild/engine/content';
import { dispatch, newGuild, recall, settle, setParty } from '../../src/guild/engine/guild';
import type { GuildState, RouteRef } from '../../src/guild/engine/types';
import { guildCombatWith, heroMaxHp } from '../../src/guild/combat';

const SEEDS = Number(env.Q2_SEEDS ?? 30);
const seeds = Array.from({ length: SEEDS }, (_, k) => `sim-${k}`);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const r0 = (x: number) => Math.round(x), r1 = (x: number) => Math.round(x * 10) / 10;
const xpTo = (level: number) => (10 * level * (level - 1)) / 2;
/** WALLET.md's break-even income at L5 (Gold/h the sinks can take), for costs in hours. */
const BREAK_EVEN = 2203;

// ---------------------------------------------------------------- packages on a real roster
interface Pkg { name: string; cycles: number; tier: number; rarity: Rarity }
const PKGS: Pkg[] = [
  { name: 'plain (no roster: the guard\'s baseline)', cycles: -1, tier: 0, rarity: 'common' },
  { name: 'none (recruit: starter gear tier 1)', cycles: 0, tier: 1, rarity: 'common' },
  { name: 'training cycle 1', cycles: 1, tier: 1, rarity: 'common' },
  { name: 'training cycle 2', cycles: 2, tier: 1, rarity: 'common' },
  { name: 'gear tier 10 (3 pieces)', cycles: 0, tier: 10, rarity: 'common' },
  { name: 'gear tier 20 (max)', cycles: 0, tier: 20, rarity: 'common' },
  { name: 'rare recruit', cycles: 0, tier: 1, rarity: 'rare' },
  { name: 'epic recruit', cycles: 0, tier: 1, rarity: 'epic' },
  { name: 'cycle 2 + tier 10 + rare', cycles: 2, tier: 10, rarity: 'rare' },
];
/** Build the package on a roster; returns the hero and monster mods and the Gold it cost (one hero's gear, one faction's training each). */
function build(p: Pkg): { hero: StatMods; monster: StatMods; heroCost: number; monsterCost: number } {
  if (p.cycles < 0) { const z: StatMods = { hpPct: 0, atkPct: 0, defPct: 0, magPct: 0, resPct: 0, flat: {} }; return { hero: z, monster: z, heroCost: 0, monsterCost: 0 }; }
  let r: RosterState = deposit(newRoster('pacing'), { source: 'defense', id: 'bank', gold: 1e9 });
  const spent = (a: RosterState, b: RosterState) => a.gold - b.gold;
  let training = { hero: 0, monster: 0 };
  for (const f of ['hero', 'monster'] as const) for (let c = 0; c < p.cycles; c++) for (let i = 0; i < 10; i++) for (const t of ['atk', 'def', 'hp'] as const) {
    const before = r; r = buyTraining(r, f, t); training[f] += spent(before, r);
  }
  let gear = { hero: 0, monster: 0 };
  for (const [f, id] of [['hero', 'h1'], ['monster', 'm1']] as const) for (const g of STARTER_GEAR) for (let t = 1; t < p.tier; t++) {
    const before = r; r = levelGear(r, `s-${id}-${g}`); gear[f] += spent(before, r);
  }
  r = { ...r, heroes: r.heroes.map(h => ({ ...h, rarity: p.rarity })), monsters: r.monsters.map(m => ({ ...m, rarity: p.rarity })) };
  const fee = RARITY[p.rarity].fee;
  return { hero: statModsOf(r, 'h1'), monster: statModsOf(r, 'm1'), heroCost: training.hero + gear.hero + fee, monsterCost: training.monster + gear.monster + fee };
}

// ---------------------------------------------------------------- the three modes with mods
function defense(seed: string, level: number, mods: StatMods, threat = 0) {
  const modsOf: ModsOf = () => mods, port = shiftCombatWith(modsOf), hp = (k: string, l: number) => crewMaxHp(k, l, mods);
  let s: ShiftState = newShift({ boardId: 'hollows', crew: STARTER_KINDS.map((kind, i) => ({ id: `c${i}`, kind, level, maxHp: hp(kind, level) })), seed, threat });
  for (let i = 0; i < 5000 && s.phase.t !== 'report'; i++) {
    switch (s.phase.t) {
      case 'ready': s = roll(s); break;
      case 'fork': s = shiftChoose(s, s.rolls % 2); break;
      case 'landed': s = resolve(s, { maxHpOf: hp }); break;
      case 'offer': s = shiftPick(s, 0); break;
      case 'battle': s = shiftFight(s, port); break;
      default: i = 5000;
    }
  }
  return { cleared: s.phase.t === 'report' && s.phase.won, gold: s.earned.gold };
}
function expedition(seed: string, level: number, mods: StatMods) {
  const combat = expeditionCombatWith(() => mods), maxHpOf = (t: Parameters<typeof travelerMaxHp>[0], g: readonly string[]) => travelerMaxHp(t, g, mods);
  let s = newTrip({ destination: 'road', traveler: { id: 'h1', classId: 'knight', level }, job: 'vanguard', rank: 0, seed, maxHpOf, pool: giftPool(0) });
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++)
    s = s.phase.t === 'offer' ? tripPick(s, s.phase.offer.kind === 'gift' ? bestMatch(s) : eventChoice(s), { maxHpOf })
      : s.phase.t === 'fork' ? tripChoose(s, forkChoice(s)) : tripAuto(s, { combat, maxHpOf });
  return { cleared: s.phase.t === 'report' && s.phase.result === 'clear', gold: s.earned.gold };
}
function guild(seed: string, level: number, mods: StatMods, route: RouteRef) {
  const port = guildCombatWith(() => mods), maxHpOf = (c: string, l: number) => heroMaxHp(c, l, mods);
  const g0 = setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']);
  const prizes = route.kind === 'endless' ? ['mushroom_grotto:clear', ...Array.from({ length: 20 }, (_, i) => `endless:${(i + 1) * 10}`)] : [];
  let g: GuildState = dispatch({ ...g0, roster: g0.roster.map(r => ({ ...r, level, xp: xpTo(level) })), records: { ...g0.records, firstClears: prizes } }, route, route.kind === 'endless' ? 'push' : 'once', 0, undefined, { maxHpOf });
  let t = 0;
  while (g.sortie && t < 8 * 3.6e6) { t += GUILD.floorMs; g = settle(g, t, port).state; }
  if (g.sortie) g = recall(g, t, port);
  return { cleared: g.records.firstClears.includes('mushroom_grotto:clear'), gold: g.gold, hours: t / 3.6e6, deepest: g.lastReport!.deepest };
}

function table(level: number): string {
  const rows = PKGS.map(p => {
    const b = build(p);
    const d = seeds.map(s => defense(s, level, b.monster)), e = seeds.map(s => expedition(s, level, b.hero));
    const gr = seeds.map(s => guild(s, level, b.hero, { kind: 'regional', id: 'mushroom_grotto' })), en = seeds.map(s => guild(s, level, b.hero, { kind: 'endless', start: 1 }));
    const dG = mean(d.map(x => x.gold)) * 4, eG = mean(e.map(x => x.gold)) * 4, nG = mean(en.map(x => x.gold)) / mean(en.map(x => x.hours));
    const v = [dG, eG, nG];
    return `| ${p.name} | ${r0(b.hero.atkPct)}% / +${r1(b.hero.flat.atk ?? 0)} atk, +${r1(b.hero.flat.hp ?? 0)} hp | ${r0(b.heroCost)} (${r1(b.heroCost / BREAK_EVEN)} h) | ${d.filter(x => x.cleared).length}/${SEEDS} · ${r0(dG)} | ${e.filter(x => x.cleared).length}/${SEEDS} · ${r0(eG)} | ${gr.filter(x => x.cleared).length}/${SEEDS} | ${mean(en.map(x => x.deepest)).toFixed(1)} · ${r0(nG)} | ${(Math.max(...v) / Math.min(...v)).toFixed(2)} |`;
  });
  return [`### Level ${level} (${SEEDS} seeds; Defense and Expedition at 15 min a run; endless per game hour, prizes taken)`, '',
    '| package | hero mods (percent / flat) | Gold for one hero (hours at break-even) | Defense clears · Gold/h | Expedition clears · Gold/h | grotto cleared (once) | endless deepest · Gold/h | max ÷ min (no grotto) |',
    '|---|---|---|---|---|---|---|---|', ...rows].join('\n');
}

import { heroStats } from '../../src/guild/combat';
describe.runIf(env.Q2_ROSTER)('Q2 M5 roster pacing', () => {
  it('report', () => {
    const t0 = Date.now();
    const price = `first ${trainingPrice(newRoster('p'), 'hero')}`;
    console.log([`# M5 roster pacing`, `Hero base stats (Guild): knight L1 ${JSON.stringify(heroStats('knight', 1))}; L5 ${JSON.stringify(heroStats('knight', 5))}; mage L5 ${JSON.stringify(heroStats('mage', 5))}.`, `Blacksmith tier t costs ${BLACKSMITH.levelPrice(1)} (t=1) … ${BLACKSMITH.levelPrice(19)} (t=19); training price: ${price}.`, '', table(1), '', table(5), `\n(${Math.round((Date.now() - t0) / 1000)} s)`].join('\n'));
  }, 3_600_000);
});

/** L-02 with the roster: fresh grotto clear rates at L1–L3 for the plain ports and with the recruit's starter gear,
 *  at GROTTO.base 3 (the engine) and trial bases (patched in memory, restored). Q2_ROSTER_GROTTO=1. */
import { GROTTO } from '../../src/guild/engine/content';
describe.runIf(env.Q2_ROSTER_GROTTO)('Q2 grotto with starter gear', () => {
  it('sweep', () => {
    const plain = build(PKGS[0]!).hero, starter = build(PKGS[1]!).hero, was = GROTTO.base;
    const rows: string[] = [];
    try {
      for (const base of [3, 4, 5]) {
        GROTTO.base = base;
        for (const [name, m] of [['plain', plain], ['starter gear', starter]] as const)
          rows.push(`| ${base} | ${name} | ${[1, 2, 3].map(l => `${seeds.filter(s => guild(s, l, m, { kind: 'regional', id: 'mushroom_grotto' }).cleared).length}/${SEEDS}`).join(' | ')} |`);
      }
    } finally { GROTTO.base = was; }
    console.log(['| GROTTO.base | party | fresh clears at L1 | L2 | L3 |', '|---|---|---|---|---|', ...rows].join('\n'));
  }, 3_600_000);
});

/**
 * Cross-mode Gold with the shared roster (the lead 2027-01-02; docs/103 L-05, L-12, L-13): Gold per hour in each mode at
 * L5 and L10 with the roster's mods, against the 1.5× guard (grotto excluded, as in tests/crossMode-balance.test.ts).
 * Packages: a fresh recruit (starter gear tier 1); typical progress (gear tier = level, one training cycle per 5 levels);
 * heavy (cycle 2, tier 20, rare). Q2_ROSTER_XMODE=1.
 */
describe.runIf(env.Q2_ROSTER_XMODE)('Q2 cross-mode Gold with the shared roster', () => {
  it('report', () => {
    const rows: string[] = [];
    for (const level of [5, 10]) {
      const pk: Pkg[] = [
        { name: 'plain ports (the guard)', cycles: -1, tier: 0, rarity: 'common' },
        { name: 'recruit: starter gear tier 1', cycles: 0, tier: 1, rarity: 'common' },
        { name: `typical: gear tier ${level}, ${Math.floor(level / 5)} training cycle(s)`, cycles: Math.floor(level / 5), tier: level, rarity: 'common' },
        { name: 'heavy: cycle 2, tier 20, rare', cycles: 2, tier: 20, rarity: 'rare' },
      ];
      for (const p of pk) {
        const b = build(p);
        const d = mean(seeds.map(s => defense(s, level, b.monster).gold)) * 4, e = mean(seeds.map(s => expedition(s, level, b.hero).gold)) * 4;
        const en = seeds.map(s => guild(s, level, b.hero, { kind: 'endless', start: 1 })), gr = seeds.map(s => guild(s, level, b.hero, { kind: 'regional', id: 'mushroom_grotto' }));
        const n = mean(en.map(x => x.gold)) / mean(en.map(x => x.hours)), g = mean(gr.map(x => x.gold)) / mean(gr.map(x => x.hours));
        const v = [d, e, n], ratio = Math.max(...v) / Math.min(...v);
        rows.push(`| L${level} | ${p.name} | ${r0(d)} | ${r0(e)} | ${r0(n)} | ${r0(g)} | **${ratio.toFixed(2)}** ${ratio <= 1.5 ? 'ok' : 'OVER'} |`);
      }
    }
    console.log(['| level | roster package | Defense Gold/h | Expedition Gold/h | Guild endless Gold/h | grotto Gold/h | max ÷ min (no grotto) |', '|---|---|---|---|---|---|---|', ...rows].join('\n'));
  }, 3_600_000);
});

describe.runIf(env.Q2_ROSTER_THREAT)('Q2 Defense threat with roster power', () => {
  it('report', () => {
    const rows: string[] = [];
    for (const [level, p] of [[10, { name: 'heavy', cycles: 2, tier: 20, rarity: 'rare' as Rarity }], [10, { name: 'typical', cycles: 2, tier: 10, rarity: 'common' as Rarity }], [5, { name: 'typical', cycles: 1, tier: 5, rarity: 'common' as Rarity }]] as const) {
      const b = build(p);
      for (const threat of [0, 1, 2, 3, 4]) { const d = seeds.map(s => defense(s, level, b.monster, threat)); rows.push(`| L${level} ${p.name} | ${threat} | ${d.filter(x => x.cleared).length}/${SEEDS} | ${r0(mean(d.map(x => x.gold)) * 4)} |`); }
    }
    console.log(['| package | Defense threat | clears | Gold/h |', '|---|---|---|---|', ...rows].join('\n'));
  }, 3_600_000);
});
