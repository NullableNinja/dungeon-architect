/**
 * Hero Expedition trip (M2 groundwork): one traveler, one roll a day for 30 days (DA-005, DA-062). Pure and seeded;
 * every transition bumps `seq` and returns a new state, so a reload resumes exactly (DA-039) and a day counts once.
 *   newTrip → roll → resolve → (pick | fight) → … → report
 * A day is fixed by the destination's table (gifts, events, discoveries, guaranteed fights, elites, bosses) or rolled
 * (fight, camp or treasure). Fights go through an injected combat port (production simulateBattle in
 * src/expedition/combat.ts). A failed trip keeps what was collected but forfeits the clear reward; gifts expire either way.
 */
import { int, seedFrom } from '../../shift/engine/rng';
import { forkLandings, walkGraph, type WalkGraph } from '../../shift/engine/walk';
import { DESTINATIONS, EVENTS, EVENT_ORDER, GEAR, JOBS, MASTERY, TRIP, rolledKind, type DestinationDef } from './content';
import { GIFTS, drawOffer, eligible, tripValue } from './gifts';
import type { DayKind, Foe, Phase, TravelerDef, TravelerState, TripCombatPort, TripState } from './types';

/** How the engine learns the traveler's max HP without importing production (the shell passes the combat adapter's). */
export type MaxHpOf = (t: Pick<TravelerState, 'classId' | 'level' | 'job' | 'rank'>, gifts: readonly string[]) => number;

export const destination = (s: Pick<TripState, 'destination'>): DestinationDef => DESTINATIONS[s.destination]!;

/** The gifts a job starts a trip with: its own, plus its signature once mastered far enough (DA-031). */
export function startingGifts(job: string, rank: number): string[] {
  const j = JOBS[job];
  if (!j) return [];
  const out: string[] = [];
  for (const id of [...j.start, ...(rank >= MASTERY.signatureAt ? [j.signature] : [])]) if (GIFTS[id] && eligible(id, out)) out.push(id);
  return out;
}

export function newTrip(opts: { destination: string; traveler: TravelerDef; job: string; rank?: number; seed: string; tripId?: string; maxHpOf?: MaxHpOf; /** The gifts offers may draw (giftPool of the profile's ranks); absent = all. */ pool?: readonly string[] }): TripState {
  const d = DESTINATIONS[opts.destination]!;
  const rank = Math.max(0, Math.min(MASTERY.maxRank, opts.rank ?? 0));
  const gifts = startingGifts(opts.job, rank);
  const base = { id: opts.traveler.id, classId: opts.traveler.classId, job: opts.job, level: Math.max(1, opts.traveler.level), rank };
  const maxHp = Math.max(1, Math.round(opts.maxHpOf ? opts.maxHpOf(base, gifts) : 100));
  return {
    v: 1, tripId: opts.tripId ?? `trip-${opts.seed}`, destination: d.id, rng: seedFrom(opts.seed), day: 0, days: d.days,
    traveler: { ...base, hp: maxHp, maxHp, energy: 0 }, gifts, rescues: TRIP.rescues, rerolls: TRIP.rerolls,
    ...(opts.pool ? { pool: [...opts.pool] } : {}), phase: { t: 'ready' },
    earned: { gold: 0, xp: 0, finds: [], gear: [] }, goldPct: 0, seq: 0, log: [],
  };
}

const bump = (s: TripState, patch: Partial<TripState>, line?: string): TripState =>
  ({ ...s, ...patch, seq: s.seq + 1, log: line ? [...s.log, line].slice(-40) : s.log });

/** What day `day` holds on this destination, given the roll. */
export function dayKind(d: DestinationDef, day: number, roll: number): DayKind {
  if (d.bossDays.includes(day)) return 'boss';
  if (d.eliteDays.includes(day)) return 'elite';
  if (d.giftDays.includes(day)) return 'gift';
  if (d.eventDays.includes(day)) return 'event';
  if (d.discoveryDays.includes(day)) return 'discovery';
  if (d.battleDays.includes(day)) return 'battle';
  return rolledKind(roll);
}

/** Whether a day is fixed by the destination's table (else it is rolled along the day's road). */
export const fixedDay = (d: DestinationDef, day: number): boolean =>
  [d.bossDays, d.eliteDays, d.giftDays, d.eventDays, d.discoveryDays, d.battleDays].some(l => l.includes(day));

/** A day's road (docs/103 M2 §10): `start`, then `roadLength` tiles; on a fork day a second branch (`altRoad`). */
export interface DayRoad { start: string; nodes: { id: string; kind: DayKind | null; next: string[] }[] }
export function dayRoad(s: Pick<TripState, 'destination'>, day: number): DayRoad {
  const d = destination(s), n = d.roadLength, fork = d.forkDays.includes(day);
  const branch = (b: 'a' | 'b', kinds: (i: number) => DayKind) =>
    Array.from({ length: n }, (_, i) => ({ id: `${b}${i + 1}`, kind: kinds(i), next: i + 1 < n ? [`${b}${i + 2}`] : [] }));
  return { start: 'start', nodes: [{ id: 'start', kind: null, next: fork ? ['a1', 'b1'] : ['a1'] }, ...branch('a', i => rolledKind(i + 1)), ...(fork ? branch('b', i => d.altRoad[i] ?? rolledKind(i + 1)) : [])] };
}
const graphOf = (road: DayRoad): { g: WalkGraph; kind: (id: string) => DayKind } => {
  const m = new Map(road.nodes.map(x => [x.id, x]));
  return { g: { next: id => m.get(id)?.next ?? [] }, kind: id => m.get(id)?.kind ?? 'camp' };
};

/** Roll the day (1–6). `forced` is for tests only. A day is spent once, at the roll. */
export function roll(s: TripState, forced?: number): TripState {
  if (s.phase.t !== 'ready' || s.day >= s.days) return s;
  let rng = s.rng, die = forced ?? 0;
  if (!forced) { const [v, r] = int(rng, 6); die = v + 1; rng = r; }
  const day = s.day + 1, d = destination(s);
  if (fixedDay(d, day)) return bump(s, { rng, day, phase: { t: 'travel', day, roll: die, kind: dayKind(d, day, die) } }, `Day ${day} · rolled ${die}`);
  // The roll walks the day's road (the Defense walk rule); a fork shows both landings and waits for a choice.
  const road = dayRoad(s, day), { g, kind } = graphOf(road);
  const w = walkGraph(g, road.start, die);
  if (w.fork) {
    const previews = forkLandings(g, w.at, w.left);
    const kinds = previews.map(p => kind(p.at));
    if (kinds.some(k => k !== kinds[0])) {
      const landings = [previews[0]!.at, previews[1]!.at] as [string, string];
      return bump(s, { rng, day, phase: { t: 'fork', day, roll: die, at: w.at, stepsLeft: w.left, landings, pathA: [w.path, ...previews.map(p => p.path)], kinds } }, `Day ${day} · rolled ${die} · a fork`);
    }
    return bump(s, { rng, day, phase: { t: 'travel', day, roll: die, kind: kinds[0]!, path: [...w.path, ...previews[0]!.path] } }, `Day ${day} · rolled ${die}`);
  }
  return bump(s, { rng, day, phase: { t: 'travel', day, roll: die, kind: kind(w.at), path: w.path } }, `Day ${day} · rolled ${die}`);
}

/** DA-067 at a fork: take branch `i`; the day's roll is spent on it. */
export function choose(s: TripState, i: number): TripState {
  if (s.phase.t !== 'fork') return s;
  const kind = s.phase.kinds[i], tail = s.phase.pathA[i + 1];
  if (!kind || !tail) return s;
  const path = [...(s.phase.pathA[0] ?? []), ...tail];
  return bump(s, { phase: { t: 'travel', day: s.phase.day, roll: s.phase.roll, kind, path } }, `Took road ${'AB'[i] ?? i + 1}`);
}

/** The region (third of the trip) a day is in: 0, 1 or 2. */
const region = (d: DestinationDef, day: number) => Math.min(d.pools.length - 1, Math.floor(((day - 1) * d.pools.length) / d.days));
/** Gold after the trip's multipliers (events and Harvest). */
const gold = (s: TripState, base: number) => Math.round(base * (1 + (s.goldPct + tripValue(s.gifts, 'goldPct')) / 100));
const heal = (t: TravelerState, pct: number): TravelerState => ({ ...t, hp: Math.min(t.maxHp, t.hp + Math.round(t.maxHp * pct)) });

/** The foes for a fight day. */
function foesFor(s: TripState, kind: 'battle' | 'elite' | 'boss', die: number, rng: number): [Foe[], number] {
  const d = destination(s), reg = region(d, s.day), level = d.foeLevel(s.day), pool = d.pools[reg]!;
  if (kind === 'boss') return [[{ kind: d.bosses[reg]!, level: level + 1, boss: true, scale: d.bossScale[reg] ?? 1 }], rng];
  const count = kind === 'elite' ? 3 : die <= 2 ? 2 : die === 3 && s.day > 7 ? 3 : 1;
  const foes: Foe[] = [];
  let r = rng;
  for (let i = 0; i < count; i++) { const [k, n] = int(r, pool.length); r = n; foes.push({ kind: pool[k]!, level: kind === 'elite' ? level + 1 : level, ...(kind === 'elite' ? { scale: d.eliteScale } : {}) }); }
  return [foes, r];
}

/** Finish the day: the next roll, or the end of the trip once the last day is done. */
const dayDone = (s: TripState, patch: Partial<TripState>, line: string): TripState =>
  bump(s, { ...patch, phase: s.day >= s.days ? { t: 'report', result: 'clear' } : { t: 'ready' } }, line);

/** Resolve the rolled day exactly once. */
export function resolve(s: TripState): TripState {
  if (s.phase.t !== 'travel') return s;
  const { day, roll: die, kind } = s.phase;
  let rng = s.rng;
  switch (kind) {
    case 'battle': case 'elite': case 'boss': {
      const [foes, r] = foesFor(s, kind, die, rng);
      return bump(s, { rng: r, phase: { t: 'battle', day, kind, foes, seed: `${s.tripId}:d${day}:${s.seq}` } }, kind === 'boss' ? 'A guardian blocks the road' : 'Ambush!');
    }
    case 'treasure': { const g = gold(s, TRIP.treasureGold(day, die)); return dayDone(s, { earned: { ...s.earned, gold: s.earned.gold + g } }, `Treasure · +${g} Gold`); }
    case 'camp': { const t = heal(s.traveler, TRIP.campHealPct); return dayDone(s, { traveler: t }, `Camp · +${t.hp - s.traveler.hp} HP`); }
    case 'discovery': {
      const find = `${s.destination}:day${day}`, g = gold(s, TRIP.treasureGold(day, die));
      return dayDone(s, { earned: { ...s.earned, gold: s.earned.gold + g, finds: [...s.earned.finds, find] } }, `Discovery · +${g} Gold`);
    }
    case 'gift': {
      const fixed = destination(s).fixedOffers?.[day];
      const [options, r] = fixed && fixed.every(id => eligible(id, s.gifts, s.pool)) ? [fixed, rng] : drawOffer(rng, s.gifts, 2, { pool: s.pool }); rng = r;
      if (!options.length) return dayDone(s, { rng }, 'A quiet shrine');
      return bump(s, { rng, phase: { t: 'offer', day, offer: { kind: 'gift', options } } }, 'A shrine offers a gift');
    }
    case 'event': {
      const id = EVENT_ORDER[destination(s).eventDays.indexOf(day)] ?? EVENT_ORDER[0]!;
      return bump(s, { phase: { t: 'offer', day, offer: { kind: 'event', id, options: EVENTS[id]!.options.map(o => o.id) } } }, 'Someone on the road');
    }
  }
}

/** Take an offer's option. `maxHpOf` re-reads max HP when a gift changes it (HP rises by the same amount). */
export function pick(s: TripState, i: number, opts: { maxHpOf?: MaxHpOf } = {}): TripState {
  if (s.phase.t !== 'offer') return s;
  const o = s.phase.offer, choice = o.options[i];
  if (choice === undefined) return s;
  if (o.kind === 'gift') {
    const gifts = [...s.gifts, choice];
    let t = s.traveler;
    if (opts.maxHpOf) { const maxHp = Math.max(1, Math.round(opts.maxHpOf(t, gifts))); t = { ...t, maxHp, hp: Math.max(1, Math.min(maxHp, t.hp + (maxHp - t.maxHp))) }; }
    return dayDone(s, { gifts, traveler: t }, `Gift · ${GIFTS[choice]?.name ?? choice}`);
  }
  const opt = EVENTS[o.id]!.options[i]!;
  let t = s.traveler;
  if (opt.heal) t = heal(t, opt.heal);
  if (opt.energy) t = { ...t, energy: Math.min(100, t.energy + opt.energy) };
  return dayDone(s, { traveler: t, goldPct: s.goldPct + (opt.goldPct ?? 0) }, `Event · ${opt.id}`);
}

/** Docs/103 M2 §4: spend the trip's free reroll on a gift offer: two new options (none of the current ones, when the pool allows). */
export function reroll(s: TripState): TripState {
  if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift' || (s.rerolls ?? 0) < 1) return s;
  const current = s.phase.offer.options;
  let [options, rng] = drawOffer(s.rng, s.gifts, 2, { pool: s.pool, exclude: current });
  if (options.length < 2) [options, rng] = drawOffer(s.rng, s.gifts, 2, { pool: s.pool, exclude: options.length ? current : [] });
  if (!options.length) return s;
  return bump(s, { rng, rerolls: s.rerolls - 1, phase: { ...s.phase, offer: { kind: 'gift', options } } }, 'Rerolled the shrine');
}

/** Run the pending fight through the combat port and apply it. */
export function fight(s: TripState, combat: TripCombatPort): TripState {
  if (s.phase.t !== 'battle') return s;
  const p = s.phase;
  const out = combat.fight(s.traveler, p.foes, p.seed, s.gifts, s.rescues);
  const traveler: TravelerState = { ...s.traveler, hp: Math.max(0, Math.min(s.traveler.maxHp, out.traveler.hp)), energy: Math.max(0, Math.min(100, out.traveler.energy)) };
  const rescues = Math.max(0, s.rescues - out.rescuesUsed);
  const log = [...s.log, ...out.log.slice(-4)].slice(-40);
  if (!out.won || traveler.hp <= 0) return bump(s, { traveler: { ...traveler, hp: 0 }, rescues, log, phase: { t: 'report', result: 'loss' } }, 'The road got the last word');
  const boss = p.kind === 'boss', g = gold(s, boss ? TRIP.bossGold : TRIP.battleGold(p.day, 1)), xp = boss ? TRIP.xpBoss : TRIP.xpBattle;
  let rng = s.rng, gear = s.earned.gear ?? [];
  if (boss) { // docs/103 M2 §9: one gear drop per boss, from the region's list
    const reg = region(destination(s), p.day), list = GEAR[Math.min(reg, GEAR.length - 1)]!;
    const [k, r] = int(rng, list.length); rng = r;
    gear = [...gear, { id: list[k]!, day: p.day, from: `${s.destination}:boss${reg}`, trip: s.tripId }];
  }
  const earned = { ...s.earned, gold: s.earned.gold + g, xp: s.earned.xp + xp, gear };
  if (s.day >= s.days) return bump(s, { rng, traveler, rescues, log, earned: { ...earned, gold: earned.gold + gold(s, TRIP.clearGold), xp: earned.xp + TRIP.xpClear }, phase: { t: 'report', result: 'clear' } }, 'The road is yours · trip cleared');
  return bump(s, { rng, traveler, rescues, log, earned, phase: { t: 'ready' } }, `${boss ? 'Guardian defeated' : 'Battle won'} · +${g} Gold`);
}

/** Head home with what was collected (no clear reward). Only between days. */
export function leave(s: TripState): TripState {
  if (s.phase.t !== 'ready') return s;
  return bump(s, { phase: { t: 'report', result: 'leave' } }, 'Returned with the spoils');
}

/** The day's phase as the UI names it (for tests and logs). */
export const phaseOf = (s: TripState): Phase['t'] => s.phase.t;
