// H1 fh-h1-037 (M8 item 2, the lead): the save round-trip audit. For every key the four modes, the roster and the map
// write (da:shift:1, da:shift:profile:1, da:expedition:1, da:expedition:profile:1, da:guild:1, da:enterprise:1,
// da:roster:1, da:world:1):
// - what is written reads back equal, fresh and after play;
// - a save from a newer build (v + 1) is refused cleanly, never half-read;
// - corrupt data (cut short, each field replaced by junk of another type, each field deleted) never throws;
// - whatever a reader accepts from corrupt data is usable: the mode's next steps, the roster's view and the map's
//   reading of every save run without throwing.
import { describe, expect, it } from 'vitest';
import { newShift } from '../src/shift/engine/shift';
import { PROFILE_KEY, SHIFT_KEY, newProfile, readProfile, readShift, serialize as serializeShift, settle as settleProfile } from '../src/shift/engine/save';
import { autoStep as shiftStep, starterCrew } from '../src/shift/sim/report';
import type { ShiftState } from '../src/shift/engine/types';
import { choose as tripChoose, newTrip, pick as tripPick } from '../src/expedition/engine/trip';
import { autoStep as tripStep } from '../src/expedition/engine/auto';
import { EXPEDITION_PROFILE_KEY, TRIP_KEY, newExpeditionProfile, readExpeditionProfile, readTrip, serializeTrip, settleTrip as settleTripProfile } from '../src/expedition/engine/save';
import { travelerMaxHp } from '../src/expedition/combat';
import type { TripCombatPort, TripState } from '../src/expedition/engine/types';
import { dispatch, newGuild, recall, setParty, settle as settleGuildTime } from '../src/guild/engine/guild';
import { GUILD_KEY, readGuild, serializeGuild } from '../src/guild/engine/save';
import type { GuildCombatPort, GuildState } from '../src/guild/engine/types';
import { destinationsOf, guildReturn, partyOf } from '../src/guild/views';
import { buy, hire as hireBiz, newEnterprise, settle as settleEnterprise, tap } from '../src/enterprise/engine/enterprise';
import { ENTERPRISE_KEY, readEnterprise, serializeEnterprise } from '../src/enterprise/engine/save';
import type { Enterprise } from '../src/enterprise/engine/types';
import { businessIds } from '../src/enterprise/sim/economy';
import { acquire, quoteFor, regionView } from '../src/regions/engine/regions';
import { newRoster } from '../src/roster/engine/roster';
import { ROSTER_KEY, readRoster, serializeRoster } from '../src/roster/engine/save';
import type { RosterState } from '../src/roster/engine/types';
import { applyRoster, rosterView, settleAll } from '../src/roster/shell';
import { statModsOf } from '../src/roster/api';
import { WORLD_KEY, markJournalRead, markSeen, newWorld, placesOf, readFacts, readWorld, serializeWorld, threadsOf, unlocksOf } from '../src/world/engine/world';

const T0 = 1_800_000_000_000, HOUR = 3600_000;
// Stub combat ports: the audit is about saves, not balance (fast and deterministic).
let flip = 0;
const tripPort: TripCombatPort = { fight: t => ({ won: (flip++ % 3) !== 2, traveler: { hp: Math.max(1, t.hp - 7), energy: Math.min(100, t.energy + 30) }, rescuesUsed: 0, log: [] }) };
const guildPort: GuildCombatPort = { fight: party => ({ won: (flip++ % 4) !== 3, party: party.map(p => ({ id: p.id, hp: Math.max(0, p.hp - 9), energy: Math.min(100, p.energy + 20) })), log: [] }) };

// ------------------------------------------------------------ played states, per key
function shifts(): ShiftState[] {
  const out: ShiftState[] = [];
  let s = newShift({ boardId: 'hollows', crew: starterCrew(2), seed: 'audit' });
  for (let i = 0; i < 400 && s.phase.t !== 'report'; i++) { if (i % 37 === 0) out.push(s); s = shiftStep(s); }
  return [...out, s];
}
function trips(): TripState[] {
  const out: TripState[] = [];
  let s = newTrip({ destination: 'road', traveler: { id: 'traveler', classId: 'knight', level: 2 }, job: 'vanguard', rank: 1, seed: 'audit', maxHpOf: travelerMaxHp });
  for (let i = 0; i < 300 && s.phase.t !== 'report'; i++) {
    if (i % 23 === 0) out.push(s);
    s = s.phase.t === 'offer' ? tripPick(s, 0, { maxHpOf: travelerMaxHp }) : s.phase.t === 'fork' ? tripChoose(s, 0) : tripStep(s, { combat: tripPort, maxHpOf: travelerMaxHp });
  }
  return [...out, s];
}
function guilds(): GuildState[] {
  const g0 = setParty(newGuild(T0, 'audit'), ['r0', 'r1', 'r2', 'r3']);
  const away = dispatch(g0, { kind: 'regional', id: 'mushroom_grotto' }, 'until_target', T0, { material: 'spore', count: 2 });
  const mid = settleGuildTime(away, T0 + 5 * 60_000, guildPort).state;
  const home = recall(mid, T0 + 6 * 60_000, guildPort);
  return [g0, away, mid, home];
}
function enterprises(): Enterprise[] {
  let s = newEnterprise(T0);
  const out = [s];
  s = tap(s, businessIds()[0]!, T0).state;
  s = settleEnterprise(s, T0 + 30_000).state; out.push(s);
  s = { ...s, econ: { ...s.econ, cash: 1e40, ops: Object.fromEntries(businessIds().map(id => [id, { level: 60, auto: true, running: true, progress: 0.5 }])) } };
  s = settleEnterprise(s, T0 + 60_000).state; out.push(s);
  s = acquire(s, 'r2', 'absorb', T0 + 61_000).state; out.push(s);
  s = hireBiz(buy(s, 'biz13', 5, T0 + 62_000).state, 'biz13', T0 + 62_000).state; out.push(s);
  return out;
}
function rosters(): RosterState[] {
  let r: RosterState = { ...newRoster('audit'), gold: 50_000 };
  const out = [newRoster('audit')];
  for (const a of [{ t: 'hire', slot: 0 }, { t: 'refresh', now: T0 }, { t: 'train', faction: 'hero', track: 'atk' }, { t: 'job', id: 'h1', job: 'warden' }] as const) r = applyRoster(r, a as never).state;
  out.push(r);
  out.push(settleAll(r, { guild: guildHome(), shift: lastShift(), trip: lastTrip() }));
  return out;
}
/** Computed once: the finished runs the roster and the profiles bank. */
const once = <T>(f: () => T) => { let v: T | undefined; return () => (v ??= f()); };
const lastShift = once(() => shifts().at(-1)!), lastTrip = once(() => trips().at(-1)!), guildHome = once(() => guilds()[3]!);
const worlds = () => [newWorld(), markSeen(newWorld(), 'opening'), markJournalRead(newWorld(), readFacts({ getItem: () => null }))];
const shiftProfiles = () => [newProfile(), settleProfile(newProfile(), lastShift())];
const tripProfiles = () => [newExpeditionProfile(), settleTripProfile(newExpeditionProfile(), lastTrip())];

// ------------------------------------------------------------ the keys
interface KeyCase<S> {
  key: string; states: () => S[]; write: (s: S) => string;
  /** The reader: the state, or null (with or without a reason) when it refuses. */
  read: (text: string | null) => S | null;
  /** A reader that never refuses (the profiles) falls back to this: refusing means returning it. */
  fallback?: S;
  /** What the game does next with an accepted state; must not throw. */
  use: (s: S) => void;
}
const cases0: KeyCase<unknown>[] = [
  { key: SHIFT_KEY, states: shifts, write: s => serializeShift(s as ShiftState), read: t => readShift(t).state,
    use: s => { let x = s as ShiftState; for (let i = 0; i < 6; i++) x = shiftStep(x); settleProfile(newProfile(), x); settleAll(newRoster('u'), { shift: x }); } },
  { key: PROFILE_KEY, states: shiftProfiles, write: s => JSON.stringify(s), read: t => readProfile(t), fallback: newProfile(),
    use: s => { settleProfile(s as ReturnType<typeof newProfile>, lastShift()); } },
  { key: TRIP_KEY, states: trips, write: s => serializeTrip(s as TripState), read: t => readTrip(t).state,
    use: s => { let x = s as TripState; for (let i = 0; i < 6; i++) x = x.phase.t === 'offer' ? tripPick(x, 0, { maxHpOf: travelerMaxHp }) : x.phase.t === 'fork' ? tripChoose(x, 0) : tripStep(x, { combat: tripPort, maxHpOf: travelerMaxHp }); settleTripProfile(newExpeditionProfile(), x); settleAll(newRoster('u'), { trip: x }); } },
  { key: EXPEDITION_PROFILE_KEY, states: tripProfiles, write: s => JSON.stringify(s), read: t => readExpeditionProfile(t), fallback: newExpeditionProfile(),
    use: s => { settleTripProfile(s as ReturnType<typeof newExpeditionProfile>, lastTrip()); } },
  { key: GUILD_KEY, states: guilds, write: s => serializeGuild(s as GuildState), read: t => readGuild(t).state,
    use: s => { const g = s as GuildState, h = settleGuildTime(g, g.lastSettled + 8 * HOUR, guildPort).state; destinationsOf(h); partyOf(h); guildReturn(h); recall(h, h.lastSettled + 1, guildPort); settleAll(newRoster('u'), { guild: h }); } },
  { key: ENTERPRISE_KEY, states: enterprises, write: s => serializeEnterprise(s as Enterprise), read: t => readEnterprise(t).state,
    use: s => { const e = s as Enterprise, now = e.lastSettled + 8 * HOUR, v = regionView(e, now); for (const d of v.districts) { quoteFor(e, d.id, now); acquire(e, d.id, 'brand', now); } for (const id of Object.keys(e.econ.ops)) buy(e, id, 'max', now); } },
  { key: ROSTER_KEY, states: rosters, write: s => serializeRoster(s as RosterState), read: t => readRoster(t).state,
    use: s => { const r = s as RosterState; rosterView(r, T0); for (const u of [...r.heroes, ...r.monsters]) statModsOf(r, u.id); applyRoster(r, { t: 'refresh', now: T0 }); applyRoster(r, { t: 'hire', slot: 0 }); settleAll(r, { guild: guildHome() }); } },
  { key: WORLD_KEY, states: worlds, write: s => serializeWorld(s as ReturnType<typeof newWorld>), read: t => readWorld(t).state,
    use: s => { const f = readFacts({ getItem: () => null }); threadsOf(f, s as ReturnType<typeof newWorld>); markJournalRead(s as ReturnType<typeof newWorld>, f); } },
] as KeyCase<unknown>[];
const cases = cases0.map(c => ({ ...c, states: once(c.states) }));

// ------------------------------------------------------------ corruption
const JUNK: unknown[] = [null, -1, 0.5, 1e308, '', 'x', true, [], {}, [null], { v: 1 }];
type Path = (string | number)[];
function paths(o: unknown, at: Path = [], out: Path[] = []): Path[] {
  if (at.length) out.push(at);
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) paths(v, [...at, Array.isArray(o) ? Number(k) : k], out);
  return out;
}
function setAt(o: unknown, p: Path, v: unknown, del = false): unknown {
  const copy = JSON.parse(JSON.stringify(o));
  let cur = copy;
  for (const k of p.slice(0, -1)) cur = cur[k as never];
  const last = p.at(-1)!;
  if (del) { if (Array.isArray(cur)) cur.splice(last as number, 1); else delete cur[last as never]; } else cur[last as never] = v as never;
  return copy;
}
/** Every corrupt variant of a written save: cut short, each field replaced by each junk value or deleted (sampled). */
function* corrupt(text: string): Generator<string> {
  for (let k = 0; k < text.length; k += Math.max(1, Math.floor(text.length / 40))) yield text.slice(0, k);
  yield '{'; yield '[]'; yield 'null'; yield '"save"'; yield '42';
  const o = JSON.parse(text), ps = paths(o);
  const step = Math.max(1, Math.floor(ps.length / 150));
  for (let i = 0; i < ps.length; i += step) {
    for (const j of JUNK) yield JSON.stringify(setAt(o, ps[i]!, j));
    yield JSON.stringify(setAt(o, ps[i]!, undefined, true));
  }
}

describe('the save round-trip audit (every da: key the new game writes)', () => {
  for (const c of cases) describe(c.key, () => {
    it('what is written reads back equal (fresh and after play), and reading is idempotent', () => {
      for (const s of c.states()) {
        const text = c.write(s), back = c.read(text);
        expect(back).toEqual(s);
        expect(c.write(back)).toBe(text);
      }
    });
    it('a save from a newer build is refused, not half-read; an empty key reads as nothing', () => {
      for (const s of c.states()) {
        const o = JSON.parse(c.write(s));
        const future = c.read(JSON.stringify({ ...o, v: (o.v ?? 1) + 1 }));
        if (c.fallback === undefined) expect(future).toBeNull(); else expect(future).toEqual(c.fallback);
      }
      const empty = c.read(null);
      if (c.fallback === undefined) expect(empty).toBeNull(); else expect(empty).toEqual(c.fallback);
    });
    it('corrupt data never throws, and whatever is accepted is usable', () => {
      let tried = 0, accepted = 0;
      for (const s of c.states()) for (const bad of corrupt(c.write(s))) {
        tried++;
        let got: unknown;
        expect(() => { got = c.read(bad); }, `${c.key}: ${bad.slice(0, 120)}`).not.toThrow();
        if (got === null || got === undefined) continue;
        accepted++;
        expect(() => c.use(got), `${c.key} used after reading: ${bad.slice(0, 160)}`).not.toThrow();
        expect(c.read(c.write(got)), `${c.key}: re-read`).toEqual(got);
      }
      expect(tried).toBeGreaterThan(50);
      expect(accepted).toBeGreaterThan(0);
    }, 120_000);
  });
  it('every monster kind the roster can hire is one a Defense save accepts in its crew', async () => {
    const { MONSTER_KINDS } = await import('../src/roster/engine/content');
    const { CREW_KINDS } = await import('../src/shift/engine/shift');
    for (const k of MONSTER_KINDS) expect(CREW_KINDS).toContain(k);
  });
  it('the map reads every key at once, however broken, without throwing', () => {
    const good: Record<string, string> = {};
    for (const c of cases) good[c.key] = c.write(c.states().at(-1));
    const kv = (m: Record<string, string>) => ({ getItem: (k: string) => m[k] ?? null });
    for (const c of cases) for (const bad of corrupt(good[c.key]!)) {
      const m = { ...good, [c.key]: bad };
      expect(() => { const f = readFacts(kv(m), { now: T0 + HOUR, guildPort }); placesOf(f, unlocksOf(f)); threadsOf(f, readWorld(m[WORLD_KEY]).state ?? newWorld()); }, `${c.key}: ${bad.slice(0, 120)}`).not.toThrow();
    }
  }, 120_000);
});
