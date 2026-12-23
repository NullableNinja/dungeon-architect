/**
 * v0.8 WP-08: the threat read. Before each boss gate the player sees how the posted crew is likely to do against the
 * party as it stands now: Favoured / Even / Risky, plus the party HP projected after the fight.
 *
 * It is an estimate on purpose (designer brief, M7): a few battles on scratch seeds through the real battle path
 * (`previewGateBattle` -> raid.ts `fight` -> battle.ts `simulateBattle`), never the raid's own seed, so the read
 * follows every rule change (WP-01's Winded, healing, Directors, cards, temps) without knowing about any of them,
 * and it never spoils the real roll. Results are cached per raid state, so a re-render costs nothing.
 */
import type { CompanyState } from './company';
import { dungeonOf, gatesFor } from './dungeon';
import { previewGateBattle, type RaidState } from './raid';
import { BOSS_GATES, type BossGate } from './types';

export type ThreatLevel = 'favoured' | 'even' | 'risky';
export const THREAT_LABEL: Record<ThreatLevel, string> = { favoured: 'Favoured', even: 'Even', risky: 'Risky' };
export const THREAT_HINT: Record<ThreatLevel, string> = {
  favoured: 'Your crew should hold here.',
  even: 'Could go either way.',
  risky: 'The party is likely to push through.',
};
/** Battles simulated per gate. Four keeps a typical read of three gates well under 30 ms on a laptop. */
export const THREAT_SIMS = 4;
/**
 * Cut-offs. Final gate: the crew must win the battle, so the read is its win share in the sims. Earlier gates: the
 * crew only has to wear the party down, so the read is the share of the party's current HP it takes (a wipe counts 1).
 */
export const THREAT_CUTS = { finalFavoured: 0.75, finalEven: 0.5, drainFavoured: 0.5, drainEven: 0.25 };

export interface GateThreat {
  gate: BossGate;
  /** Alarm turn the gate rings on. */
  turn: number;
  level: ThreatLevel;
  /** False when nobody is posted there (the party walks through: always Risky). */
  staffed: boolean;
  sims: number;
  /** Sims the crew won outright. */
  crewWins: number;
  /** Mean share (0-1) of the party's current HP the fight removes (a wipe counts as 1). */
  drain: number;
  /** Party HP now and projected after the fight, as a percent of the party's full HP. */
  partyHpPct: number;
  partyHpAfterPct: number;
}

const partyMax = (r: RaidState) => r.heroes.reduce((t, h) => t + h.maxHp, 0) || 1;
const partyNow = (r: RaidState) => r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);

/** Classify one gate from its sims (exported for tests and tuning). */
export function threatLevel(gate: BossGate, crewWins: number, sims: number, drain: number): ThreatLevel {
  if (!sims) return 'risky';
  if (gate === 'final') {
    const share = crewWins / sims;
    return share >= THREAT_CUTS.finalFavoured ? 'favoured' : share >= THREAT_CUTS.finalEven ? 'even' : 'risky';
  }
  if (crewWins / sims >= 0.5) return 'favoured';
  return drain >= THREAT_CUTS.drainFavoured ? 'favoured' : drain >= THREAT_CUTS.drainEven ? 'even' : 'risky';
}

/** Read one gate against the party as it stands now. */
export function gateThreat(c: CompanyState, gate: BossGate, sims = THREAT_SIMS): GateThreat {
  const r = c.raid!;
  const d = dungeonOf(c, r.dungeon);
  const turn = gatesFor(d)[BOSS_GATES.indexOf(gate)]!;
  const max = partyMax(r), now = partyNow(r);
  const base = { gate, turn, partyHpPct: Math.round((now / max) * 100) };
  let crewWins = 0, drained = 0, after = 0, ran = 0;
  for (let i = 0; i < sims; i++) {
    const battle = previewGateBattle(c, gate, `${r.seed}:v08-threat:${gate}:${r.turn}:${i}`);
    if (!battle) break;
    ran += 1;
    const left = r.heroes.reduce((t, h) => t + Math.max(0, battle.finalHp[h.id] ?? h.hp), 0);
    if (battle.winner === 'crew') crewWins += 1;
    drained += now > 0 ? Math.min(1, Math.max(0, (now - left) / now)) : 1;
    after += left;
  }
  if (!ran) return { ...base, level: 'risky', staffed: false, sims: 0, crewWins: 0, drain: 0, partyHpAfterPct: base.partyHpPct };
  const drain = drained / ran;
  return { ...base, level: threatLevel(gate, crewWins, ran, drain), staffed: true, sims: ran, crewWins, drain, partyHpAfterPct: Math.round((after / ran / max) * 100) };
}

// ---------- cache: one read per raid state (a new turn, landing or restaffing makes a new key) ----------
type Entry = { keys: unknown[]; reads: GateThreat[] };
const cache = new WeakMap<RaidState, Entry>();
/** Everything outside the raid that changes the crew's strength. */
const keysOf = (c: CompanyState): unknown[] => [c.dungeons, c.monsters, c.inventory, c.attributes, c.soulLevels, c.talents, c.rank, c.directors];

/** The read for every gate still ahead in the current raid (empty with no raid, or once the party is down). */
export function threatRead(c: CompanyState, sims = THREAT_SIMS): GateThreat[] {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0)) return [];
  const keys = keysOf(c);
  const hit = cache.get(r);
  if (hit && hit.keys.length === keys.length && hit.keys.every((k, i) => k === keys[i])) return hit.reads;
  const reads = BOSS_GATES.slice(r.gatesDone).map(gate => gateThreat(c, gate, sims));
  cache.set(r, { keys, reads });
  return reads;
}
/** The read for the next gate only. */
export const nextGateThreat = (c: CompanyState): GateThreat | null => threatRead(c)[0] ?? null;
