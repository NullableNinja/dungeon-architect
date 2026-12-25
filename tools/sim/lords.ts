/**
 * Doc 57 Lords (change 20261225-claude-lords-001): the seven new Lords' own auras and abilities, and the new themes'
 * loot pools. Two studies, neither of which changes an engine rule:
 *
 * - `raidCorpus`: real raids (`playRaid`) on every dungeon D2–D14 with no Director or one of the original six seated,
 *   on boards whose stored theme is the current cycle's (where it is one of the original six) or the old six-theme
 *   cycle's (an existing save), plus a Supply Crate and a supervisor's gear on each. Every battle, outcome and item is
 *   fingerprinted. Written before the change and compared after: the original Directors and every existing dungeon's
 *   loot must replay byte for byte.
 * - `lordsStudy`: frontier win rate per dungeon on the realistic simulator (`REAL_PLAYER`), with the new Lords' own
 *   mechanics against the mechanics they borrowed until now (`BORROWED`, patched into `DIRECTORS` and restored).
 *
 * Runner: tools/sim/lords.sim.ts (skipped unless LORDS_STUDY is set).
 */
import type { CompanyState } from '../../src/v04/engine/company';
import { dungeonOf, newDungeon } from '../../src/v04/engine/dungeon';
import { legacyThemeFor, themeFor } from '../../src/v04/engine/data05';
import { DIRECTORS, type DirectorSpec } from '../../src/v04/engine/directors';
import { grantManagerGear, openChest } from '../../src/v04/engine/treasury';
import { REAL_PLAYER, arrange, playRaid, simulatePacing, type SimOptions } from '../../src/v04/engine/simulate';
import { midFrontier, trial } from './balance';
import { ORIGINAL_THEME_IDS, type ThemeId } from '../../src/v04/engine/types';
import { decodeSave, encodeSave } from '../../src/v04/engine/save';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';

/** FNV-1a over the JSON of a value (the battle-replay corpus's fingerprint). */
export function fingerprint(x: unknown): string {
  const s = JSON.stringify(x);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `${(h >>> 0).toString(16)}:${s.length}`;
}

export const CORPUS_SEEDS = ['lords-a', 'lords-b', 'lords-c'];
/** The company a corpus seed plays from: 1.5 h of the realistic player (no new theme is reached that early). */
const baseOf = new Map<string, CompanyState>();
const base = (seed: string) => { let c = baseOf.get(seed); if (!c) { c = simulatePacing(seed, 1.5, REAL_PLAYER).company; baseOf.set(seed, c); } return c; };

/** The company `seed` raiding dungeon n (D1..n−1 cleared), its boards on `mode`'s themes, with `director` seated. */
export function corpusCompany(seed: string, k: number, n: number, mode: 'current' | 'legacy', director: ThemeId | null): CompanyState {
  const c0 = base(seed);
  const themeOf = (m: number): ThemeId => (mode === 'legacy' ? legacyThemeFor(m) : themeFor(m));
  const dungeons = Array.from({ length: n }, (_, i) => {
    const m = i + 1;
    const d = c0.dungeons.find(x => x.n === m) ?? newDungeon(`${c0.seed}:d${m}`, m, 0);
    const { director: _seat, ...rest } = d;
    return { ...rest, theme: themeOf(m), cleared: m < n, ...(m === n && director ? { director } : {}) };
  });
  const c: CompanyState = { ...c0, raid: null, lastOutcome: null, shares: (c0.shares ?? 0) + 25 * k, dungeons,
    directors: director ? ORIGINAL_THEME_IDS.map(id => ({ id, level: 1 + 4 * k, tenure: k })) : [] };
  return arrange(c, n);
}

export interface CorpusEntry { key: string; battles: string[]; outcome: string; chest: string; gear: string }
/** Every case of the raid corpus (see the file comment). */
export function raidCorpus(seeds = CORPUS_SEEDS): CorpusEntry[] {
  const out: CorpusEntry[] = [];
  seeds.forEach((seed, k) => {
    for (let n = 2; n <= 14; n++) for (const mode of ['current', 'legacy'] as const) {
      if (mode === 'current' && !(ORIGINAL_THEME_IDS as readonly string[]).includes(themeFor(n))) continue;
      for (const director of [null, ...ORIGINAL_THEME_IDS]) {
        const c = corpusCompany(seed, k, n, mode, director);
        const battles: string[] = [];
        const played = playRaid(c, n, undefined, 'random', 'off', b => battles.push(fingerprint(b))).company;
        const chest = openChest({ ...c, gold: 1e12 }, 'supply', { free: true }).items.map(i => [i.defId, i.rarity, i.level, i.affix ?? null]);
        const gear = grantManagerGear({ ...c, inventory: [] }, n, 4, 'corpus').inventory.map(i => [i.defId, i.rarity, i.level, i.affix ?? null]);
        out.push({ key: `${seed}:${n}:${mode}:${director ?? '-'}`, battles, outcome: fingerprint({ o: played.lastOutcome, inv: played.inventory, gold: played.gold }), chest: fingerprint(chest), gear: fingerprint(gear) });
      }
    }
  });
  return out;
}

/**
 * The golden saves (tests/fixtures/saves, `files` as [name, text]): each decoded and re-encoded; its raid in progress
 * played to the end (or a raid started at its frontier and played), then a Supply Crate and a supervisor's gear from
 * its frontier. Fingerprinted, to compare the engine before and after the change.
 */
export function goldenProof(files: [string, string][]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, text] of files) {
    const c0 = decodeSave(text);
    let c = c0;
    if (!c.raid) { const n = (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n; try { c = playRaid(arrange(c, n), n).company; } catch (e) { out[`${name}:start`] = String(e); } }
    for (let g = 0; g < 600 && c.raid; g++) {
      const r = c.raid;
      if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
      else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0);
      else if (r.stage === 'memo') c = chooseMemo(c, 0); else if (r.stage === 'battle') c = resolveRaidBattle(c);
    }
    const front = Math.max(...c0.dungeons.map(d => d.n));
    const chest = openChest({ ...c0, gold: 1e12 }, 'supply', { free: true }).items.map(i => [i.defId, i.rarity, i.level]);
    const gear = grantManagerGear({ ...c0, inventory: [] }, front, 6, 'golden').inventory.map(i => [i.defId, i.rarity, i.level]);
    out[name] = fingerprint({ save: encodeSave(c0).length, themes: c0.dungeons.map(d => d.theme), outcome: c.lastOutcome, inv: c.inventory, gold: c.gold, chest, gear });
  }
  return out;
}

/**
 * A save for screenshots: the golden company `text` with `theme`'s Lord joined (level 10) and seated in its frontier,
 * that dungeon on the Lord's own theme, and a raid stopped at a final-boss battle in which the Lord uses its ability (the first of
 * 40 raid counters that gets there; `shares` lifts the crew so the fight lasts). Returns the save text, or null.
 */
export function lordBattleSave(text: string, theme: ThemeId, shares = 0): string | null {
  const c0 = decodeSave(text);
  const n = (c0.dungeons.filter(d => !d.cleared).at(-1) ?? c0.dungeons.at(-1)!).n;
  const joined = [...(c0.directors ?? []).filter(d => d.id !== theme), { id: theme, level: 10, tenure: 0 }];
  const base: CompanyState = { ...c0, raid: null, shares: (c0.shares ?? 0) + shares, directors: joined, dungeons: c0.dungeons.map(d => { const { director: _seat, ...rest } = d; return d.n === n ? { ...rest, theme, director: theme } : rest; }) };
  for (let k = 0; k < 40; k++) {
    let c = startRaid(arrange({ ...base, counters: { ...base.counters, raids: base.counters.raids + k } }, n), n);
    for (let g = 0; g < 600 && c.raid; g++) {
      const r = c.raid;
      if (r.stage === 'battle' && r.context?.kind === 'boss' && r.context.gate === 'final' && r.battle?.events.some(e => e.kind === 'action' && e.actor === `dir:${theme}` && e.special === DIRECTORS[theme].ability)) return encodeSave(c);
      if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
      else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0);
      else if (r.stage === 'memo') c = chooseMemo(c, 0); else if (r.stage === 'battle') c = resolveRaidBattle(c);
    }
  }
  return null;
}

// ---------- the balance study ----------
/** The mechanics the seven Lords borrowed from v0.16.0 to this change (directors.ts before it), for the comparison. */
export const BORROWED: Partial<Record<ThemeId, Pick<DirectorSpec, 'aura' | 'ability'>>> = {
  parking: { aura: 'trap_damage', ability: 'bureaucracy' }, callcentre: { aura: 'freeze_chance', ability: 'mob_rule' },
  servers: { aura: 'start_poison', ability: 'overtime' }, hr: { aura: 'dot_boost', ability: 'bureaucracy' },
  marketing: { aura: 'pot_bonus', ability: 'backflow' }, legal: { aura: 'dot_boost', ability: 'late_fees' },
  executive: { aura: 'pot_bonus', ability: 'compound_interest' },
};
/** Run `fn` with the new Lords' mechanics swapped for the borrowed ones (restored afterwards). */
export function withBorrowed<T>(fn: () => T): T {
  const saved = Object.fromEntries(Object.keys(BORROWED).map(id => [id, { ...DIRECTORS[id as ThemeId] }]));
  for (const [id, m] of Object.entries(BORROWED)) Object.assign(DIRECTORS[id as ThemeId], m);
  try { return fn(); } finally { for (const [id, spec] of Object.entries(saved)) Object.assign(DIRECTORS[id as ThemeId], spec); }
}

export interface LordsRun { seed: string; variant: string; trace: Record<string, [number, number]>; seats: Record<string, Record<string, number>>; deepest: number; hours: number }
/**
 * One realistic run: frontier attempts and wins per dungeon (`trace`), and which Director sat in each raid of each
 * dungeon (`seats`: dungeon → Director → raids), read by a no-op `afterRaid` hook (it returns the company unchanged).
 */
export function lordsRun(seed: string, hours: number, variant: 'own' | 'borrowed', sim: SimOptions = REAL_PLAYER): LordsRun {
  const go = () => {
    const seats: Record<string, Record<string, number>> = {};
    const afterRaid = (c: CompanyState, ctx: { n: number }) => { const seat = dungeonOf(c, ctx.n).director ?? '-'; const row = seats[ctx.n] ??= {}; row[seat] = (row[seat] ?? 0) + 1; return c; };
    const r = simulatePacing(seed, hours, { ...sim, policy: { ...sim.policy, afterRaid } });
    return { seed, variant, trace: r.trace, seats, deepest: Math.max(0, ...r.company.dungeons.filter(d => d.cleared).map(d => d.n)), hours: r.hours };
  };
  return variant === 'borrowed' ? withBorrowed(go) : go();
}
/** Frontier win % per dungeon (first visits and later, never replays) over runs. */
export function winByDungeon(runs: LordsRun[]): Record<number, { raids: number; wins: number; pct: number }> {
  const acc: Record<number, { raids: number; wins: number; pct: number }> = {};
  for (const run of runs) for (const [key, [a, w]] of Object.entries(run.trace)) {
    const [n, slot] = key.split(':');
    if (slot === 'R') continue;
    const row = acc[Number(n)] ??= { raids: 0, wins: 0, pct: 0 };
    row.raids += a; row.wins += w;
  }
  for (const row of Object.values(acc)) row.pct = Math.round((1000 * row.wins) / Math.max(1, row.raids)) / 10;
  return acc;
}

/**
 * Paired raids (tools/sim/balance.ts `trial`: the same arranged company and raid counters, so every variant meets the
 * same parties and dice): the company 3 wins into dungeon n with each new Lord seated in n at the level of the
 * company's best Director, its own mechanics against the borrowed ones; plus nobody seated and the simulator's own pick.
 */
export interface PairedRow { seed: string; n: number; level: number; none: number; pick: number; lords: Record<string, { own: number; borrowed: number }> }
export function pairedStudy(seeds: string[], depths: number[], raids = 24): PairedRow[] {
  const out: PairedRow[] = [];
  for (const seed of seeds) for (const n of depths) {
    const c0 = midFrontier(seed, n);
    if (!c0) continue;
    const level = Math.max(1, ...(c0.directors ?? []).map(d => d.level));
    const seat = (id: ThemeId | null) => (c: CompanyState): CompanyState => {
      const directors = id ? [...(c.directors ?? []).filter(d => d.id !== id), { id, level, tenure: 0 }] : c.directors ?? [];
      return { ...c, directors, dungeons: c.dungeons.map(d => { const { director: _s, ...rest } = d; return d.n === n && id ? { ...rest, director: id } : rest; }) };
    };
    const row: PairedRow = { seed, n, level, none: trial(c0, raids, n, seat(null)), pick: trial(c0, raids, n), lords: {} };
    for (const id of Object.keys(BORROWED) as ThemeId[]) row.lords[id] = { own: trial(c0, raids, n, seat(id)), borrowed: withBorrowed(() => trial(c0, raids, n, seat(id))) };
    out.push(row);
  }
  return out;
}
