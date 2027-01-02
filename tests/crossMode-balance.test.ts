// Q2 (M5, docs/103 L-05, L-08; the lead 2027-01-02): the cross-mode Gold guard. Defense, Expeditions and the Guild pay one
// shared adventure Gold wallet, so no mode may pay more than 1.5× another's Gold per hour. It runs on the real engines and
// the production combat adapters, with the shared roster's stat mods (src/roster: training, gear at L-13's 0.3 a level,
// rarity) through each mode's `…CombatWith(modsOf)` port, so a future tuning change can't quietly break the balance.
// - Three roster packages: L5 with plain ports, L10 typical progress (gear tier 10, two training cycles) and L10 heavy
//   (two cycles, gear tier 20, a rare recruit). Each is built with the roster's own actions and read with `statModsOf`.
// - Defense: the player raises threat as the crew gets stronger, so each package plays at the highest threat (0–4) its
//   crew clears on at least 90% of the seeds (the lead's ruling). A full Auto shift is 15 minutes of play (docs/99).
// - Expedition: a full Auto trip at 15 minutes of play. If measured lengths replace these, change RUN_MINUTES.
// - The Guild: endless from floor 1 on push, per game hour of dispatch, first-clear prizes already taken (the recurring
//   rate). The grotto is the material route, judged with its thread (tools/sim/WALLET.md), not here.
// The numbers: tools/sim/WALLET.md and tools/sim/ROSTER_PACING.md (tools/sim/rosterPacing.sim.ts).
import { describe, expect, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { GUILD } from '../src/guild/engine/content';
import { dispatch, newGuild, recall, settle, setParty } from '../src/guild/engine/guild';
import { guildCombatWith, heroMaxHp } from '../src/guild/combat';
import { STARTER_KINDS } from '../src/shift/sim/report';
import { choose as shiftChoose, fight as shiftFight, newShift, pick as shiftPick, resolve, roll } from '../src/shift/engine/shift';
import type { ShiftState } from '../src/shift/engine/types';
import { crewMaxHp, shiftCombatWith } from '../src/shift/combat';
import { autoStep as tripAuto, bestMatch, forkChoice } from '../src/expedition/engine/auto';
import { giftPool } from '../src/expedition/engine/gifts';
import { choose as tripChoose, newTrip, pick as tripPick } from '../src/expedition/engine/trip';
import { eventChoice } from '../src/expedition/sim/report';
import { expeditionCombatWith, travelerMaxHp } from '../src/expedition/combat';
import { deposit, newRoster } from '../src/roster/engine/roster';
import { buyTraining } from '../src/roster/engine/training';
import { levelGear } from '../src/roster/engine/blacksmith';
import { STARTER_GEAR, type Rarity } from '../src/roster/engine/content';
import { statModsOf, type StatMods } from '../src/roster/api';
import type { RosterState } from '../src/roster/engine/types';

const SEEDS = Array.from({ length: 20 }, (_, k) => `sim-${k}`);
const RUN_MINUTES = 15, LIMIT = 1.5, CLEAR_SHARE = 0.9;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const xpTo = (level: number) => (10 * level * (level - 1)) / 2;
const NONE: StatMods = { hpPct: 0, atkPct: 0, defPct: 0, magPct: 0, resPct: 0, flat: {} };

/** A roster package: training cycles for both factions, the three starter pieces at `tier`, rarity on every unit. */
function mods(cycles: number, tier: number, rarity: Rarity): { hero: StatMods; monster: StatMods } {
  let r: RosterState = deposit(newRoster('guard'), { source: 'defense', id: 'bank', gold: 1e12 });
  for (const f of ['hero', 'monster'] as const) for (let c = 0; c < cycles; c++) for (let i = 0; i < 10; i++) for (const t of ['atk', 'def', 'hp'] as const) r = buyTraining(r, f, t);
  for (const id of ['h1', 'm1']) for (const g of STARTER_GEAR) for (let t = 1; t < tier; t++) r = levelGear(r, `s-${id}-${g}`);
  r = { ...r, heroes: r.heroes.map(h => ({ ...h, rarity })), monsters: r.monsters.map(m => ({ ...m, rarity })) };
  return { hero: statModsOf(r, 'h1'), monster: statModsOf(r, 'm1') };
}

function defense(seed: string, level: number, m: StatMods, threat: number) {
  const port = shiftCombatWith(() => m), hp = (k: string, l: number) => crewMaxHp(k, l, m);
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
/** Defense Gold per hour at the highest threat the crew clears on ≥ 90% of the seeds. */
function defenseRate(level: number, m: StatMods): { threat: number; rate: number } {
  let best = { threat: 0, rate: mean(SEEDS.map(s => defense(s, level, m, 0).gold)) * (60 / RUN_MINUTES) };
  for (let threat = 1; threat <= 4; threat++) {
    const runs = SEEDS.map(s => defense(s, level, m, threat));
    if (runs.filter(x => x.cleared).length < CLEAR_SHARE * SEEDS.length) break;
    best = { threat, rate: mean(runs.map(x => x.gold)) * (60 / RUN_MINUTES) };
  }
  return best;
}
function expeditionRate(level: number, m: StatMods): number {
  const combat = expeditionCombatWith(() => m), maxHpOf = (t: Parameters<typeof travelerMaxHp>[0], g: readonly string[]) => travelerMaxHp(t, g, m);
  return mean(SEEDS.map(seed => {
    let s = newTrip({ destination: 'road', traveler: { id: 'h1', classId: 'knight', level }, job: 'vanguard', rank: 0, seed, maxHpOf, pool: giftPool(0) });
    for (let i = 0; i < 500 && s.phase.t !== 'report'; i++)
      s = s.phase.t === 'offer' ? tripPick(s, s.phase.offer.kind === 'gift' ? bestMatch(s) : eventChoice(s), { maxHpOf })
        : s.phase.t === 'fork' ? tripChoose(s, forkChoice(s)) : tripAuto(s, { combat, maxHpOf });
    return s.earned.gold;
  })) * (60 / RUN_MINUTES);
}
function guildEndlessRate(level: number, m: StatMods): number {
  const port = guildCombatWith(() => m), maxHpOf = (c: string, l: number) => heroMaxHp(c, l, m);
  const prizes = ['mushroom_grotto:clear', ...Array.from({ length: 20 }, (_, i) => `endless:${(i + 1) * 10}`)];
  const runs = SEEDS.map(seed => {
    const g0 = setParty(newGuild(0, seed), ['r0', 'r1', 'r2', 'r3']);
    let g = dispatch({ ...g0, roster: g0.roster.map(r => ({ ...r, level, xp: xpTo(level) })), records: { ...g0.records, firstClears: prizes } }, { kind: 'endless', start: 1 }, 'push', 0, undefined, { maxHpOf });
    let t = 0;
    while (g.sortie && t < 8 * 3.6e6) { t += GUILD.floorMs; g = settle(g, t, port).state; }
    if (g.sortie) g = recall(g, t, port);
    return { gold: g.gold, hours: t / 3.6e6 };
  });
  return mean(runs.map(r => r.gold)) / mean(runs.map(r => r.hours));
}

describe('cross-mode Gold balance with the shared roster (one adventure wallet, docs/103 L-05)', () => {
  const packages: [string, number, { hero: StatMods; monster: StatMods }][] = [
    ['L5, plain ports', 5, { hero: NONE, monster: NONE }],
    ['L10, typical (gear tier 10, 2 training cycles)', 10, mods(2, 10, 'common')],
    ['L10, heavy (2 cycles, gear tier 20, rare)', 10, mods(2, 20, 'rare')],
  ];
  for (const [name, level, m] of packages) {
    it(`${name}: no mode pays more than ${LIMIT}× another's Gold per hour (Defense at its best ≥90% threat)`, () => {
      const d = defenseRate(level, m.monster);
      const rates: Record<string, number> = { [`Defense (threat ${d.threat})`]: d.rate, Expedition: expeditionRate(level, m.hero), 'Guild endless': guildEndlessRate(level, m.hero) };
      const v = Object.values(rates);
      if (env.Q2_RATES) console.log(name, JSON.stringify(Object.fromEntries(Object.entries(rates).map(([k, x]) => [k, Math.round(x)]))), (Math.max(...v) / Math.min(...v)).toFixed(2));
      for (const [mode, r] of Object.entries(rates)) expect(r, mode).toBeGreaterThan(0);
      expect(Math.max(...v) / Math.min(...v), JSON.stringify(Object.fromEntries(Object.entries(rates).map(([k, x]) => [k, Math.round(x)])))).toBeLessThanOrEqual(LIMIT);
    }, 120_000);
  }
});
