/**
 * Q2 (M8, the lead 2027-01-02): the first hours of the four-mode game as a new player goes. The world map's unlocks
 * (src/world/engine/content.ts): the Gate, the Road and the Forge are open from the start; the Guild opens after the first
 * Defense clear; the District (Enterprise) when any unit reaches level 5 or the Guild first clears the grotto (docs/103
 * L-18 and its addendum). The sim asks the world's own `unlocksOf` with facts built from its state (no copied rule).
 * Heroes are exclusive (L-18): one place at a time, so a traveler can't be in the Guild party. Everything runs on the real engines, the shared
 * roster (src/roster, one wallet) and its adapters (settleShift, settleTrip, settleGuild), with the roster's stat mods in
 * combat. Each Defense shift and Expedition trip is 15 minutes of play (docs/99); the Guild runs on game time meanwhile.
 *
 * Policies (what the player does with active time):
 *   P1 "Defense, then the Road": Defense shifts until the first clear, then Expedition trips. The four starting heroes
 *      go to the Guild, so the player hires a hero from the board to travel (the cheapest affordable hero; common is free,
 *      L-11; a free refresh when none is on the board). Without one, the player plays Defense instead.
 *   P2 "Defense throughout": Defense shifts all along (heroes level only through the Guild).
 * The Guild, once open: dispatch the grotto once at a time until its first clear, then endless from floor 1 on push;
 * re-dispatch whenever the party is home (checked at the end of each active run).
 * Events: each unlock, each mode's first clear or return, each level-up, gear drops. A gap is flagged when more than
 * 15 minutes pass with nothing new.
 *
 *   Q2_FIRST_HOUR=1 [Q2_SEEDS=30] npx vitest run --config tools/sim/vitest.config.ts tools/sim/firstHour.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { newRoster } from '../../src/roster/engine/roster';
import { hire, hiringBoard, refreshBoard } from '../../src/roster/engine/recruit';
import type { RosterState } from '../../src/roster/engine/types';
import { modsFrom, statModsOf } from '../../src/roster/api';
import { crewFromRoster, settleShift } from '../../src/roster/adapters/shift';
import { settleTrip, travelerFromRoster, travelerMaxHpFrom } from '../../src/roster/adapters/expedition';
import { adventurersFromRoster, settleGuild } from '../../src/roster/adapters/guild';
import { choose as shiftChoose, fight as shiftFight, newShift, pick as shiftPick, resolve, roll } from '../../src/shift/engine/shift';
import type { ShiftState } from '../../src/shift/engine/types';
import { crewMaxHp, shiftCombatWith } from '../../src/shift/combat';
import { autoStep as tripAuto, bestMatch, forkChoice } from '../../src/expedition/engine/auto';
import { giftPool } from '../../src/expedition/engine/gifts';
import { choose as tripChoose, newTrip, pick as tripPick } from '../../src/expedition/engine/trip';
import { eventChoice } from '../../src/expedition/sim/report';
import { expeditionCombatWith } from '../../src/expedition/combat';
import { dispatch, newGuild, settle as guildSettle, setParty } from '../../src/guild/engine/guild';
import type { GuildState, RouteRef } from '../../src/guild/engine/types';
import { guildCombatWith, heroMaxHp } from '../../src/guild/combat';
import { unlocksOf, type WorldFacts } from '../../src/world/engine/world';

const SEEDS = Number(env.Q2_SEEDS ?? 30), HOURS = Number(env.Q2_HOURS ?? 3), RUN_MIN = 15, GAP_MIN = 15;
const seeds = Array.from({ length: SEEDS }, (_, k) => `sim-${k}`);
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };

type Ev = { t: number; e: string };
function shift(r: RosterState, seed: string, n: number): { r: RosterState; cleared: boolean } {
  const mods = modsFrom(r), port = shiftCombatWith(mods), hp = (k: string, l: number) => crewMaxHp(k, l, statModsOf(r, r.monsters.find(m => m.kind === k)?.id ?? 'm1'));
  let s: ShiftState = newShift({ boardId: 'hollows', crew: crewFromRoster(r), seed: `${seed}:d${n}`, shiftId: `${seed}-d${n}`, threat: 0 });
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
  return { r: settleShift(r, s), cleared: s.phase.t === 'report' && s.phase.won };
}
function trip(r: RosterState, seed: string, n: number, hero: string): { r: RosterState; cleared: boolean; gear: number } {
  const t = travelerFromRoster(r, hero)!, maxHpOf = travelerMaxHpFrom(r, hero), combat = expeditionCombatWith(modsFrom(r));
  let s = newTrip({ destination: 'road', traveler: t.traveler, job: t.job, rank: t.rank, seed: `${seed}:e${n}`, tripId: `${seed}-e${n}`, maxHpOf, pool: giftPool(t.rank) });
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++)
    s = s.phase.t === 'offer' ? tripPick(s, s.phase.offer.kind === 'gift' ? bestMatch(s) : eventChoice(s), { maxHpOf })
      : s.phase.t === 'fork' ? tripChoose(s, forkChoice(s)) : tripAuto(s, { combat, maxHpOf });
  return { r: settleTrip(r, s), cleared: s.phase.t === 'report' && s.phase.result === 'clear', gear: (s.earned.gear ?? []).length };
}

function playthrough(seed: string, policy: 'P1' | 'P2'): Ev[] {
  const ev: Ev[] = [];
  const log = (t: number, e: string) => { if (!ev.some(x => x.e === e)) ev.push({ t, e }); };
  let r = newRoster(seed), t = 0, d = 0, e = 0, defenseClears = 0;
  let g: GuildState | null = null, guildOpen = false, districtOpen = false, traveler: string | null = null;
  /** The world's facts from the sim's state, for the real `unlocksOf` (only the fields the unlocks read matter). */
  const unlocks = () => {
    const gs = g as GuildState | null, cleared = (gs?.records.firstClears ?? []).filter(c => c.endsWith(':clear')).map(c => c.slice(0, -6));
    const f: WorldFacts = {
      defense: { exists: d > 0, clears: defenseClears, threat: 0, inProgress: null },
      expedition: { exists: e > 0, trips: e, clears: 0, bestDay: 0, inProgress: null },
      guild: { exists: !!gs, sorties: gs?.sorties ?? 0, endlessBest: gs?.records.endlessBest ?? 0, cleared, grottoCleared: cleared.includes('mushroom_grotto'), away: null, returned: false },
      enterprise: { exists: false, open: 0, restarts: 0, revenue: 0 },
      roster: { exists: true, heroLevel: Math.max(1, ...r.heroes.map(h => h.level)), unitLevel: Math.max(1, ...r.heroes.map(h => h.level), ...r.monsters.map(m => m.level)), heroes: r.heroes.length, monsters: r.monsters.length },
    };
    return unlocksOf(f);
  };
  /** L-18: the traveler is a hired hero, so the Guild keeps its four. */
  const hireTraveler = () => {
    for (let k = 0; k < 20 && !traveler; k++) {
      const slot = hiringBoard(r).findIndex(c => c.faction === 'hero' && c.price <= r.gold);
      if (slot < 0) { r = refreshBoard(r); continue; }
      const n = r.heroes.length; r = hire(r, slot);
      if (r.heroes.length > n) { traveler = r.heroes.at(-1)!.id; log(t, 'hired a traveler'); }
    }
  };
  const levels = () => Object.fromEntries([...r.heroes, ...r.monsters].map(u => [u.id, u.level]));
  const noteLevels = (before: Record<string, number>) => { for (const u of [...r.heroes, ...r.monsters]) if (u.level > (before[u.id] ?? 1)) for (let l = (before[u.id] ?? 1) + 1; l <= u.level; l++) log(t, `${u.id.startsWith('h') ? 'hero' : 'monster'} ${u.id} level ${l}`); };
  const guildPort = () => guildCombatWith(modsFrom(r));
  const sendParty = () => {
    const base: GuildState = g ?? newGuild(0, seed);
    const ready: GuildState = setParty({ ...base, roster: adventurersFromRoster(r) }, r.heroes.filter(h => h.id !== traveler).slice(0, 4).map(h => h.id));
    const route: RouteRef = ready.records.firstClears.includes('mushroom_grotto:clear') ? { kind: 'endless', start: 1 } : { kind: 'regional', id: 'mushroom_grotto' };
    const mods = statModsOf(r, 'h1');
    g = dispatch(ready, route, route.kind === 'endless' ? 'push' : 'once', t * 60_000, undefined, { maxHpOf: (c, l) => heroMaxHp(c, l, mods) });
  };
  while (t < HOURS * 60) {
    const before = levels();
    if (policy === 'P1' && defenseClears > 0 && !traveler) hireTraveler();
    if (policy === 'P1' && defenseClears > 0 && traveler) {
      const x = trip(r, seed, e++, traveler); r = x.r; t += RUN_MIN;
      log(t, 'first Expedition trip done'); if (x.cleared) log(t, 'first Expedition clear'); if (x.gear) log(t, 'first gear drop (Expedition boss)');
    } else {
      const x = shift(r, seed, d++); r = x.r; t += RUN_MIN;
      log(t, 'first Defense shift done'); if (x.cleared) { defenseClears++; log(t, 'first Defense clear'); }
    }
    if (!guildOpen && unlocks().guild.open) { guildOpen = true; log(t, 'UNLOCK: the Guild'); }
    if (guildOpen) {
      if (g) {
        const was: GuildState = g;
        g = guildSettle(was, t * 60_000, guildPort()).state;
        if (was.sortie && !g!.sortie) {
          r = settleGuild(r, g!); log(t, 'first Guild return');
          if (g!.records.firstClears.includes('mushroom_grotto:clear')) log(t, 'first grotto clear (endless opens)');
        }
      }
      if (!g || !g.sortie) sendParty();
    }
    noteLevels(before);
    if (!districtOpen && unlocks().district.open) { districtOpen = true; log(t, 'UNLOCK: the District (Enterprise)'); }
  }
  return ev.sort((a, b) => a.t - b.t);
}

describe.runIf(env.Q2_FIRST_HOUR)('Q2 M8 first-hour pacing', () => {
  it('report', () => {
    const out: string[] = [`# First hours of the four-mode game (${SEEDS} seeds, ${HOURS} h; ${RUN_MIN}-min shifts and trips)`];
    for (const policy of ['P1', 'P2'] as const) {
      const runs = seeds.map(s => playthrough(s, policy));
      const keys = ['first Defense shift done', 'first Defense clear', 'UNLOCK: the Guild', 'first Guild return', 'first grotto clear (endless opens)', 'first Expedition trip done', 'first Expedition clear', 'first gear drop (Expedition boss)', 'hired a traveler', 'hero h1 level 2', 'hero h1 level 3', 'monster m1 level 4', 'monster m1 level 5', 'UNLOCK: the District (Enterprise)'];
      const rows = keys.map(k => { const ts = runs.map(r => r.find(x => x.e === k)?.t).filter((x): x is number => x !== undefined); return `| ${k} | ${ts.length ? median(ts) : '–'} | ${ts.length ? `${Math.min(...ts)}–${Math.max(...ts)}` : '–'} | ${ts.length}/${SEEDS} |`; });
      // Gaps: the longest stretch with nothing new, per seed (from the start to the District or the end).
      const gaps = runs.map(evs => { const end = evs.find(x => x.e.startsWith('UNLOCK: the District'))?.t ?? HOURS * 60; let last = 0, worst = 0, at = 0; for (const x of evs) { if (x.t > end) break; if (x.t - last > worst) { worst = x.t - last; at = last; } last = x.t; } return { worst, at }; });
      const over = gaps.filter(x => x.worst > GAP_MIN);
      out.push(`\n## ${policy === 'P1' ? 'P1: Defense until the first clear, then Expedition trips (Guild in the background)' : 'P2: Defense throughout (Guild in the background)'}`,
        '| event | minutes (median) | range | seeds |', '|---|---|---|---|', ...rows,
        `\nLongest stretch with nothing new before the District: median ${median(gaps.map(x => x.worst))} min; over ${GAP_MIN} min on ${over.length}/${SEEDS} seeds${over.length ? ` (starting at minute ${median(over.map(x => x.at))}, median)` : ''}.`,
        `Seed sim-0 timeline: ${runs[0]!.filter(x => x.t <= 120).map(x => `${x.t}′ ${x.e}`).join('; ')}`);
    }
    console.log(out.join('\n'));
  }, 3_600_000);
});
