/**
 * Adventurer's Guild engine (M4): one party, dispatch, floors by game time, policies, offline. Pure and deterministic.
 *   newGuild → setParty → dispatch → settle … (the party fights a floor every GUILD.floorMs) → it comes home (report)
 * - Dispatch snapshots the four (DA-046): class, level, the roster's stat mods, max HP (with them), stance and rules. A later roster change waits for the
 *   next dispatch.
 * - Every settlement counts game time since the last (capped at GUILD.awayCapHours, once; a rewind pays nothing), and
 *   fights each floor that elapsed through the combat port: the same code online and away.
 * - A win carries HP and energy to the next floor, banks the floor's Gold into the sortie's loot, and updates the
 *   endless record, checkpoint and first clears. A wipe (DA-041) ends the sortie with what it earned, except that
 *   `until_target` recovers and redeploys, stopping after GUILD.wipeStop consecutive wipes on one floor.
 *   `retreat_on_knockout` comes home after any knockout; `once` stops at the route's end; `push` repeats a regional
 *   route until a wipe (the endless descent runs until defeat either way). Rewards and XP are banked once, at the return.
 */
import { ENDLESS, GUILD, PRESETS, ROUTES, STARTING_RECRUITS, levelFromXp } from './content';
import type { Fighter, GuildCombatPort, GuildState, Policy, Report, RouteRef, Snapshot, SnapshotMods, Sortie, StopReason } from './types';

export type MaxHpOf = (classId: string, level: number, mods?: SnapshotMods) => number;
/** The roster's stat mods for a unit id (src/roster's `modsFrom`), taken into the snapshot at dispatch. */
export type SnapshotModsOf = (id: string) => SnapshotMods | undefined;

export const newGuild = (now: number, seed = 'guild'): GuildState => ({
  v: 1, seed, roster: STARTING_RECRUITS.map(r => ({ ...r, plan: { ...r.plan } })), party: [], sortie: null,
  records: { endlessBest: 0, endlessCheckpoint: 1, firstClears: [] }, gold: 0, materials: {}, lastReport: null, lastSettled: now, seq: 0, sorties: 0,
});
const bump = (g: GuildState, patch: Partial<GuildState>): GuildState => ({ ...g, ...patch, seq: g.seq + 1 });

/** Choose the party: exactly four distinct roster ids. */
export function setParty(g: GuildState, ids: string[]): GuildState {
  if (g.sortie || ids.length !== 4 || new Set(ids).size !== 4 || !ids.every(id => g.roster.some(r => r.id === id))) return g;
  return bump(g, { party: [...ids] });
}

/** L-04: the endless descent opens after the first grotto clear. */
export const endlessOpen = (g: GuildState): boolean => g.records.firstClears.includes('mushroom_grotto:clear');
/** Endless floors a sortie may start from: 1 and every checkpoint reached (after each boss beaten). */
export const endlessStarts = (g: GuildState): number[] => {
  const out: number[] = [];
  for (let f = 1; f <= g.records.endlessCheckpoint; f += ENDLESS.bossEvery) out.push(f);
  return out;
};
const startFloor = (r: RouteRef) => (r.kind === 'endless' ? r.start : 1);

/** Send the party out (the Guild has one party: refused while it is away, or for an unreached start or unknown route). */
export function dispatch(g: GuildState, route: RouteRef, policy: Policy, now: number, target?: { material: string; count: number }, opts: { maxHpOf?: MaxHpOf; modsOf?: SnapshotModsOf; busy?: (id: string) => boolean } = {}): GuildState {
  if (g.sortie || g.party.length !== 4) return g;
  // L-18: one place per hero (a member away elsewhere, e.g. on an Expedition, can't go).
  if (opts.busy && g.party.some(id => opts.busy!(id))) return g;
  if (route.kind === 'regional' ? !ROUTES[route.id] : !endlessOpen(g) || !endlessStarts(g).includes(route.start)) return g;
  const t = settleTo(g, now);
  const snapshot: Snapshot[] = t.party.map(id => {
    const a = t.roster.find(r => r.id === id)!, p = PRESETS[a.plan.preset];
    const mods = opts.modsOf?.(a.id);
    const maxHp = Math.max(1, Math.round(opts.maxHpOf ? opts.maxHpOf(a.classId, a.level, mods) : GUILD.fallbackHp(a.level)));
    return { id: a.id, classId: a.classId, role: a.role, level: a.level, maxHp, stance: p.stance, rules: (a.plan.rules ?? p.rules[a.role]).map(r => ({ ...r })),
      ...(mods ? { mods: { ...mods, flat: { ...mods.flat } } } : {}) };
  });
  const sortie: Sortie = {
    id: `sortie-${t.sorties + 1}`, route, policy, ...(target ? { target: { ...target } } : {}), snapshot, floor: startFloor(route), clockMs: 0,
    hp: snapshot.map(m => m.maxHp), energy: snapshot.map(() => 0), wipes: 0, wipeFloor: null, runs: 0, floorsCleared: 0, deepest: 0, fought: 0, clears: 0,
    loot: { gold: 0, materials: {} }, log: [], dispatchedAt: now,
  };
  return bump(t, { sortie, sorties: t.sorties + 1, lastReport: null });
}
const settleTo = (g: GuildState, now: number): GuildState => (now > g.lastSettled ? { ...g, lastSettled: now } : g);

const STOP_TEXT: Record<StopReason, (f: number) => string> = {
  target: () => 'Target reached.', done: () => 'Route cleared.', wipe: f => `Wiped on floor ${f}.`,
  two_wipes: f => `Stopped after two wipes on floor ${f}.`, knockout: f => `Came home after a knockout on floor ${f}.`, recalled: () => 'Called home.',
};
/** Bring the party home: bank loot and XP once, write the report. */
/** `at`: the game time of the return (the last floor's end; `recall` passes its own time). */
function comeHome(g: GuildState, s: Sortie, stop: StopReason, floor: number, at = s.dispatchedAt + s.fought * GUILD.floorMs): GuildState {
  const materials = { ...g.materials };
  for (const [k, v] of Object.entries(s.loot.materials)) materials[k] = (materials[k] ?? 0) + v;
  const xp = s.floorsCleared * GUILD.xpPerFloor, ids = new Set(s.snapshot.map(m => m.id));
  const levelUps: Report['levelUps'] = [];
  const roster = g.roster.map(r => {
    if (!ids.has(r.id)) return r;
    const level = Math.max(r.level, levelFromXp(r.xp + xp));
    if (level > r.level) levelUps.push({ id: r.id, from: r.level, to: level });
    return { ...r, xp: r.xp + xp, level };
  });
  const report: Report = { route: s.route, stop, floor, floorsCleared: s.floorsCleared, deepest: s.deepest, loot: s.loot, ...(s.note ? { note: s.note } : {}), text: STOP_TEXT[stop](floor),
    awayMs: Math.max(0, at - s.dispatchedAt), xp, levelUps };
  return { ...g, sortie: null, roster, gold: g.gold + s.loot.gold, materials, lastReport: report };
}
const recover = (s: Sortie): Sortie => ({ ...s, floor: startFloor(s.route), hp: s.snapshot.map(m => m.maxHp), energy: s.snapshot.map(() => 0), runs: s.runs + 1 });

/** Fight the sortie's current floor; returns the Guild with the sortie advanced, or home. */
function fightFloor(g: GuildState, s: Sortie, port: GuildCombatPort): GuildState {
  const f = s.floor, regional = s.route.kind === 'regional' ? ROUTES[s.route.id]! : null;
  const foes = regional ? regional.foes(f) : ENDLESS.foes(f);
  // The whole party goes in; members knocked out on an earlier floor stay down (0 HP) until revived (DA-041).
  const fighters: Fighter[] = s.snapshot.map((m, i) => ({ ...m, hp: s.hp[i]!, energy: s.energy[i]! }));
  const out = port.fight(fighters, foes, `${g.seed}:${s.id}:f${f}:r${s.runs}`, { quiet: true });
  const by = new Map(out.party.map(p => [p.id, p]));
  const hp = s.snapshot.map((m, i) => Math.max(0, Math.min(m.maxHp, by.get(m.id)?.hp ?? s.hp[i]!)));
  const energy = s.snapshot.map((m, i) => Math.max(0, Math.min(100, by.get(m.id)?.energy ?? s.energy[i]!)));
  const log = [...s.log, ...out.log.slice(-3)].slice(-30);
  if (!out.won || hp.every(h => h <= 0)) {
    const wipes = s.wipeFloor === f ? s.wipes + 1 : 1;
    const lost: Sortie = { ...s, hp, energy, log, wipes, wipeFloor: f, ...(out.note ? { note: out.note } : {}) };
    if (s.policy !== 'until_target') return comeHome(g, lost, 'wipe', f);
    if (wipes >= GUILD.wipeStop) return comeHome(g, lost, 'two_wipes', f);
    return { ...g, sortie: recover(lost) };
  }
  let records = g.records, loot = { ...s.loot, gold: s.loot.gold + (regional ? regional.gold(f) : ENDLESS.gold(f)) };
  if (!regional) {
    records = { ...records, endlessBest: Math.max(records.endlessBest, f) };
    if (f % ENDLESS.bossEvery === 0) {
      records = { ...records, endlessCheckpoint: Math.max(records.endlessCheckpoint, f + 1) };
      const id = `endless:${f}`;
      if (!records.firstClears.includes(id)) { records = { ...records, firstClears: [...records.firstClears, id] }; loot = { ...loot, gold: loot.gold + ENDLESS.firstClearGold(f) }; }
    }
  }
  // Only clearing the floor that wiped the party resets its count of consecutive wipes there.
  let next: Sortie = { ...s, hp, energy, log, loot, floor: f + 1, floorsCleared: s.floorsCleared + 1, deepest: Math.max(s.deepest, f), ...(s.wipeFloor === f ? { wipes: 0, wipeFloor: null } : {}), ...(out.note ? { note: out.note } : {}) };
  let h: GuildState = { ...g, records };
  if (regional && f >= regional.floors) {
    const m = regional.material;
    next = { ...next, loot: { ...next.loot, materials: { ...next.loot.materials, [m]: (next.loot.materials[m] ?? 0) + regional.materialPerClear } } };
    const id = `${regional.id}:clear`;
    if (!records.firstClears.includes(id)) h = { ...h, records: { ...h.records, firstClears: [...h.records.firstClears, id] } };
    const tg = s.target, have = tg ? (h.materials[tg.material] ?? 0) + (next.loot.materials[tg.material] ?? 0) : 0;
    if (tg && have >= tg.count) return comeHome(h, next, 'target', f);
    next = { ...next, clears: next.clears + 1 };
    if ((s.policy === 'until_target' || s.policy === 'push') && (tg || next.clears < GUILD.repeatClears)) return { ...h, sortie: recover(next) };
    return comeHome(h, next, 'done', f);
  }
  if (s.policy === 'retreat_on_knockout' && hp.some(x => x <= 0)) return comeHome(h, next, 'knockout', f);
  return { ...h, sortie: next };
}

/** Settle to `now`: fight every floor that elapsed (capped), the same online and away. */
export function settle(g: GuildState, now: number, port: GuildCombatPort): { state: GuildState; floors: number; seconds: number; capped: boolean } {
  if (!(now > g.lastSettled)) return { state: g, floors: 0, seconds: 0, capped: false };
  const full = now - g.lastSettled, cap = GUILD.awayCapHours * 3600 * 1000, dt = Math.min(full, cap);
  let h: GuildState = { ...g, lastSettled: now, seq: g.seq + 1 }, floors = 0;
  if (h.sortie) {
    let clock = h.sortie.clockMs + dt;
    while (h.sortie && clock >= GUILD.floorMs) {
      clock -= GUILD.floorMs;
      h = fightFloor(h, { ...h.sortie, fought: h.sortie.fought + 1 }, port); floors++;
      // L-07: without a material target the party comes home within the hour.
      const s = h.sortie;
      if (s && !s.target && s.fought * GUILD.floorMs >= GUILD.maxSortieMin * 60_000) h = comeHome(h, s, 'done', s.floor - 1);
    }
    if (h.sortie) h = { ...h, sortie: { ...h.sortie, clockMs: clock } };
  }
  return { state: h, floors, seconds: dt / 1000, capped: full > cap };
}

/**
 * M8 performance: settle towards `now` fighting at most `maxFloors` floors, for a shell that spreads a long absence over
 * frames. Called until `done`, it ends exactly where one `settle(g, now)` ends (the state, the floors, `capped`), except
 * `seq`, which counts each slice. The away cap applies once: time beyond it is dropped first, then floors are fought.
 */
export function settleSome(g: GuildState, now: number, port: GuildCombatPort, maxFloors: number): { state: GuildState; floors: number; seconds: number; capped: boolean; done: boolean } {
  if (!(now > g.lastSettled)) return { state: g, floors: 0, seconds: 0, capped: false, done: true };
  const full = now - g.lastSettled, cap = GUILD.awayCapHours * 3600 * 1000;
  if (!g.sortie) return { ...settle(g, now, port), done: true };
  // Drop the time beyond the cap first (no floors are fought in it either way).
  const h = full > cap ? { ...g, lastSettled: now - cap } : g;
  const toNext = GUILD.floorMs - h.sortie!.clockMs, need = Math.floor((now - h.lastSettled - toNext) / GUILD.floorMs) + 1;
  if (need <= maxFloors) { const r = settle(h, now, port); return { ...r, capped: full > cap, done: true }; }
  const r = settle(h, h.lastSettled + toNext + (Math.max(1, maxFloors) - 1) * GUILD.floorMs, port);
  return { ...r, capped: full > cap, done: false };
}

/** Call the party home now (after settling), with what it has earned. */
export function recall(g: GuildState, now: number, port: GuildCombatPort): GuildState {
  const t = settle(g, now, port).state;
  if (!t.sortie) return t;
  return bump(comeHome(t, t.sortie, 'recalled', t.sortie.floor, t.lastSettled), {});
}

/**
 * When a regional sortie is planned home (the route's remaining floors at one per GUILD.floorMs; `once` only), in game
 * time, or null (the endless descent, a repeat, or home). What the Guild and the map show as "back in N min": it never
 * reads the fights, so it doesn't leak a wipe (the lead, 2 January).
 */
export function expectedBack(g: GuildState): number | null {
  const s = g.sortie;
  if (!s || s.route.kind !== 'regional' || s.policy !== 'once') return null;
  const left = ROUTES[s.route.id]!.floors - s.floor + 1;
  return g.lastSettled + Math.max(0, GUILD.floorMs - s.clockMs) + (left - 1) * GUILD.floorMs;
}

/**
 * When the party will be home, if nothing changes (S7's "back in N min"): the sortie played forward on a copy through the
 * same combat port, floor by floor, at most GUILD.awayCapHours ahead. Null when the party is home. Pure; deterministic.
 */
const projections = new WeakMap<GuildCombatPort, Map<string, number | null>>();
export function projectReturn(g: GuildState, port: GuildCombatPort): number | null {
  if (!g.sortie) return null;
  // M8 performance: the map re-reads every 30 s; the answer only changes when the saved state does.
  const key = `${g.seed}:${g.sortie.id}:${g.seq}:${g.lastSettled}:${g.sortie.fought}:${g.sortie.clockMs}`;
  let m = projections.get(port);
  if (!m) projections.set(port, (m = new Map()));
  if (m.has(key)) return m.get(key)!;
  if (m.size > 64) m.clear();
  const at = projectFresh(g, port);
  m.set(key, at);
  return at;
}
function projectFresh(g: GuildState, port: GuildCombatPort): number | null {
  if (!g.sortie) return null;
  let h = g;
  const limit = g.lastSettled + GUILD.awayCapHours * 3600 * 1000;
  for (let t = g.lastSettled; h.sortie && t < limit;) { t = Math.min(limit, t + GUILD.floorMs); h = settle(h, t, port).state; }
  return h.sortie || !h.lastReport ? null : g.sortie.dispatchedAt + h.lastReport.awayMs;
}
