import { BOARDS, nodeMap } from './boards';
import { int, seedFrom } from './rng';
import type { BoardDef, CombatPort, CrewMember, MutationId, Offer, Phase, ShiftState, TileType } from './types';

/** Tunables (examples, handoff: "adjustable"). */
export const TUNING = {
  gateStops: true,            // Q-02 recommendation: a roll that reaches the gate stops there; unused steps are lost.
  maxTemps: 3,
  sanctuaryPct: 0.38, restPct: 0.26,
  treasureGold: (lap: number) => 12 + lap * 6, treasureOre: 1,
  raidGold: (lap: number) => 18 + lap * 8,
  xpRaid: 1, xpInvasion: (lap: number) => 3 + lap, // H1 fh-h1-008 (the lead): halved, so the first clear takes about two shifts
  thirdRaiderFromLap: 3, thirdRaiderPct: 25, // H1 (the lead): raids with a third raider from lap 3 (1-based)
  clearGold: 150, clearOre: 3,
  // H1 fh-h1-012 (the lead, docs/103 L-01): each threat adds a level to invaders and raiders and 20% to treasure and the clear.
  threatLevels: 1, threatRewardPct: 20,
};

/** L-01: the reward multiplier at a threat (treasure and the clear; raid Gold and XP are unchanged). */
export const threatMult = (threat: number): number => 1 + (TUNING.threatRewardPct / 100) * Math.max(0, threat);
const scaled = (n: number, threat: number) => Math.round(n * threatMult(threat));
/** L-01: the threats prep may pick: every threat reached so far (0 is the base shift). */
export const threatChoices = (p: { threat: number }): number[] => Array.from({ length: Math.max(0, Math.floor(p.threat)) + 1 }, (_, i) => i);
/** L-01: a requested threat clamped to the ones reached. */
export const withThreat = (p: { threat: number }, want: number): number => Math.min(Math.max(0, Math.floor(p.threat)), Math.max(0, Math.floor(want)));
/** The threat a state plays at (saves from before L-01 have none: 0). */
const threatOf = (s: Pick<ShiftState, 'threat'>): number => s.threat ?? 0;
const levelUp = (s: Pick<ShiftState, 'threat'>) => threatOf(s) * TUNING.threatLevels;
/** The lap's invading party at the shift's threat. */
export function invasionAt(s: Pick<ShiftState, 'boardId' | 'threat'>, lap: number) {
  const inv = board(s).invasions[Math.min(lap, board(s).laps - 1)]!; const up = levelUp(s);
  return up ? { ...inv, enemies: inv.enemies.map(e => ({ ...e, level: e.level + up })) } : inv;
}

const MUTATIONS: MutationId[] = ['siphon', 'retaliate', 'livewire', 'thickhide', 'frenzy', 'regrow'];
/** Camp recruits a shift can offer (exported so the art list covers them). */
export const TEMP_POOL = ['imp_marketing', 'skeleton_clerk', 'slime_intern', 'goblin_shaman'];
/** Raid classes (exported so the art list covers them). */
export const RAIDERS = ['rogue', 'ranger', 'barbarian'];

export function board(s: Pick<ShiftState, 'boardId'>): BoardDef { return BOARDS[s.boardId]!; }
export function tileAt(s: ShiftState, id: string): TileType { return s.tiles[id] ?? nodeMap(board(s)).get(id)!.type; }

export function newShift(opts: { boardId: string; crew: Omit<CrewMember, 'hp' | 'energy'>[]; seed: string; shiftId?: string; threat?: number }): ShiftState {
  const b = BOARDS[opts.boardId]!;
  return {
    v: 1, threat: Math.max(0, Math.floor(opts.threat ?? 0)), shiftId: opts.shiftId ?? `shift-${opts.seed}`, boardId: b.id, rng: seedFrom(opts.seed), at: b.gate, lap: 0, rolls: 0,
    crew: opts.crew.map(c => ({ ...c, hp: c.maxHp, energy: 0 })), mutations: [], trapCharges: 0, tiles: {},
    phase: { t: 'ready' }, earned: { gold: 0, ore: 0, xp: {} }, seq: 0, log: [],
  };
}

const bump = (s: ShiftState, patch: Partial<ShiftState>, line?: string): ShiftState =>
  ({ ...s, ...patch, seq: s.seq + 1, log: line ? [...s.log, line].slice(-30) : s.log });

/** Walk `steps` from `from` taking next[0] except at forks; stops early at the gate (gateStops) or at a fork with steps left. */
function walk(b: BoardDef, from: string, steps: number, firstBranch?: string): { path: string[]; at: string; left: number; fork: boolean } {
  const m = nodeMap(b); const path: string[] = []; let cur = from; let left = steps; let branch = firstBranch;
  while (left > 0) {
    const n = m.get(cur)!;
    let nx: string;
    if (n.next.length > 1) { if (branch === undefined) return { path, at: cur, left, fork: true }; nx = branch; branch = undefined; }
    else nx = n.next[0]!;
    cur = nx; path.push(cur); left--;
    if (TUNING.gateStops && cur === b.gate) return { path, at: cur, left: 0, fork: false };
  }
  return { path, at: cur, left: 0, fork: false };
}

/** Roll the die (1–6). `forced` is for tests and the Test Lab only. */
export function roll(s: ShiftState, forced?: number): ShiftState {
  if (s.phase.t !== 'ready') return s;
  let rng = s.rng; let die = forced ?? 0;
  if (!forced) { const [v, r] = int(rng, 6); die = v + 1; rng = r; }
  const b = board(s); const w = walk(b, s.at, die);
  if (w.fork) {
    const n = nodeMap(b).get(w.at)!;
    const previews = n.next.map(br => walk(b, w.at, w.left, br));
    // Every path lands on the same tile (the roll carries past the branches): nothing to choose, so no pause.
    // Passing tiles never resolve, so any branch gives the same outcome; take the first.
    if (previews.every(p => p.at === previews[0]!.at)) {
      const land = previews[0]!;
      return bump(s, { rng, at: land.at, rolls: s.rolls + 1, phase: { t: 'landed', roll: die, at: land.at, path: [...w.path, ...land.path] } }, `Rolled ${die}`);
    }
    const phase: Phase = { t: 'fork', roll: die, stepsLeft: w.left, at: w.at, landings: previews.map(p => p.at), pathA: [w.path, ...previews.map(p => p.path)] };
    return bump(s, { rng, at: w.at, rolls: s.rolls + 1, phase }, `Rolled ${die} · fork with ${w.left} left`);
  }
  return bump(s, { rng, at: w.at, rolls: s.rolls + 1, phase: { t: 'landed', roll: die, at: w.at, path: w.path } }, `Rolled ${die}`);
}

/** DA-067: choose a branch at a fork; spend exactly the remaining steps on it. */
export function choose(s: ShiftState, branch: number): ShiftState {
  if (s.phase.t !== 'fork') return s;
  const b = board(s); const n = nodeMap(b).get(s.phase.at)!; const br = n.next[branch];
  if (br === undefined) return s;
  const w = walk(b, s.phase.at, s.phase.stepsLeft, br);
  return bump(s, { at: w.at, phase: { t: 'landed', roll: s.phase.roll, at: w.at, path: w.path } }, `Took path ${'AB'[branch]}`);
}

const heal = (crew: CrewMember[], pct: number, revive: boolean) => crew.map(c =>
  c.down ? (revive ? { ...c, down: false, hp: Math.max(1, Math.round(c.maxHp * pct)) } : c) : { ...c, hp: Math.min(c.maxHp, c.hp + Math.round(c.maxHp * pct)) });

/**
 * H1 (the lead: one HP scale, production HP): how the engine learns a monster's max HP without importing production.
 * The shell passes the combat adapter's `crewMaxHp`; without it, the old rule `recruitMaxHp` stands.
 */
export interface ResolveOptions { maxHpOf?: (kind: string, level: number) => number }
/** The level a camp recruit joins at: the commander's. */
export const recruitLevel = (s: Pick<ShiftState, 'crew'>): number => Math.max(1, s.crew[0]?.level ?? 1);
/** The fallback recruit max HP (the rule before one HP scale), for offers without `recruitMaxHp`. */
export const recruitMaxHp = (level: number): number => 60 + Math.max(1, level) * 12;

/** Resolve the landing tile exactly once. */
export function resolve(s: ShiftState, opts: ResolveOptions = {}): ShiftState {
  if (s.phase.t !== 'landed') return s;
  const at = s.phase.at; const t = tileAt(s, at); let rng = s.rng;
  const ready: Phase = { t: 'ready' };
  switch (t) {
    case 'gate': {
      const inv = invasionAt(s, s.lap);
      return bump(s, { phase: { t: 'battle', at, kind: 'invasion', enemies: inv.enemies, seed: `${s.shiftId}:inv:${s.lap}:${s.seq}` } }, `Invasion: ${inv.id}`);
    }
    case 'treasure': {
      const g = scaled(TUNING.treasureGold(s.lap), threatOf(s));
      return bump(s, { phase: ready, earned: { ...s.earned, gold: s.earned.gold + g, ore: s.earned.ore + TUNING.treasureOre } }, `Treasure · +${g} Gold · +${TUNING.treasureOre} ore`);
    }
    case 'raid': {
      const [k, r1] = int(rng, RAIDERS.length); const [two, r2] = int(r1, 2); rng = r2;
      // H1 (the lead, M1 tuning): raids bite a little: from lap 3 a third raider joins TUNING.thirdRaiderPct% of the time.
      let three = false;
      if (s.lap >= TUNING.thirdRaiderFromLap - 1) { const [p, r3] = int(rng, 100); three = p < TUNING.thirdRaiderPct; rng = r3; }
      const lvl = s.lap + 1 + levelUp(s);
      const enemies = [{ kind: RAIDERS[k]!, level: lvl }, ...(two || three ? [{ kind: RAIDERS[(k + 1) % RAIDERS.length]!, level: lvl }] : []), ...(three ? [{ kind: RAIDERS[(k + 2) % RAIDERS.length]!, level: lvl }] : [])];
      return bump(s, { rng, phase: { t: 'battle', at, kind: 'raid', enemies, seed: `${s.shiftId}:raid:${s.seq}` } }, 'Raid!');
    }
    case 'sanctuary':
      return bump(s, { phase: ready, crew: heal(s.crew, TUNING.sanctuaryPct, true) }, `Sanctuary · revive · +${Math.round(TUNING.sanctuaryPct * 100)}% HP`);
    case 'trap':
      return bump(s, { phase: ready, trapCharges: s.trapCharges + 1 }, 'Trap armed for the next fight');
    case 'mutation': {
      const pool = MUTATIONS.filter(m => !s.mutations.includes(m));
      if (pool.length < 1) return bump(s, { phase: ready }, 'No new mutations');
      const [i, r1] = int(rng, pool.length); const a = pool[i]!; const rest = pool.filter(m => m !== a);
      let opts: MutationId[] = [a]; rng = r1;
      if (rest.length) { const [j, r2] = int(rng, rest.length); opts = [a, rest[j]!]; rng = r2; }
      return bump(s, { rng, phase: { t: 'offer', at, offer: { kind: 'mutation', options: opts } } }, 'Mutation offered');
    }
    case 'camp': {
      const [i, r1] = int(rng, TEMP_POOL.length); rng = r1;
      const temps = s.crew.filter(c => c.temp).length;
      const recruit = TEMP_POOL[i]!, level = recruitLevel(s);
      const offer: Offer = { kind: 'camp', options: temps < TUNING.maxTemps ? ['recruit', 'rest'] : ['rest'], recruit, recruitLevel: level, recruitMaxHp: opts.maxHpOf ? opts.maxHpOf(recruit, level) : recruitMaxHp(level) };
      return bump(s, { rng, phase: { t: 'offer', at, offer } }, 'Camp');
    }
    default: return bump(s, { phase: ready });
  }
}

/** Pick an option from the current offer. */
export function pick(s: ShiftState, i: number): ShiftState {
  if (s.phase.t !== 'offer') return s; const o = s.phase.offer; const ready: Phase = { t: 'ready' };
  if (o.kind === 'mutation') { const m = o.options[i]; if (!m) return s; return bump(s, { phase: ready, mutations: [...s.mutations, m] }, `Mutation: ${m}`); }
  const c = o.options[i]; if (!c) return s;
  if (c === 'rest') return bump(s, { phase: ready, crew: heal(s.crew, TUNING.restPct, true) }, 'Rested');
  const lvl = o.recruitLevel ?? recruitLevel(s); const maxHp = o.recruitMaxHp ?? recruitMaxHp(lvl); // H1: fixed at the offer
  return bump(s, { phase: ready, crew: [...s.crew, { id: `temp-${s.seq}`, kind: o.recruit, level: lvl, maxHp, hp: maxHp, energy: 0, temp: true }] }, `Recruited ${o.recruit} for this shift`);
}

/** Run the pending battle through the combat port and apply the outcome. */
export function fight(s: ShiftState, combat: CombatPort): ShiftState {
  if (s.phase.t !== 'battle') return s;
  const p = s.phase; const alive = s.crew.filter(c => !c.down);
  const out = combat.fight(alive, p.enemies, p.seed, s.mutations, s.trapCharges);
  const byId = new Map(out.crew.map(c => [c.id, c]));
  const crew = s.crew.map(c => { const o = byId.get(c.id); return o ? { ...c, hp: Math.max(0, o.hp), energy: o.energy, down: o.hp <= 0 } : c; });
  const xpGain = p.kind === 'raid' ? TUNING.xpRaid : TUNING.xpInvasion(s.lap);
  const xp = { ...s.earned.xp };
  if (out.won) for (const c of crew) if (!c.temp) xp[c.kind] = (xp[c.kind] ?? 0) + xpGain;
  const base = { crew, trapCharges: 0, log: [...s.log, ...out.log.slice(-6)].slice(-30) };
  const wiped = crew.every(c => c.down);
  if (p.kind === 'raid') {
    if (wiped) return bump(s, { ...base, phase: { t: 'report', won: false } }, 'The crew fell in a raid');
    const g = out.won ? TUNING.raidGold(s.lap) : 0;
    return bump(s, { ...base, phase: { t: 'ready' }, earned: { ...s.earned, gold: s.earned.gold + g, xp } }, out.won ? `Raid repelled · +${g} Gold` : 'The raiders got away');
  }
  if (!out.won) return bump(s, { ...base, phase: { t: 'report', won: false }, earned: { ...s.earned, xp } }, 'The gate fell');
  const lap = s.lap + 1; const b = board(s);
  if (lap >= b.laps) return bump(s, { ...base, lap, phase: { t: 'report', won: true }, earned: { gold: s.earned.gold + scaled(TUNING.clearGold, threatOf(s)), ore: s.earned.ore + scaled(TUNING.clearOre, threatOf(s)), xp } }, 'The gate held · stage cleared');
  const tiles = { ...s.tiles }; for (const ch of b.lapChanges[s.lap] ?? []) tiles[ch.id] = ch.set;
  return bump(s, { ...base, lap, tiles, phase: { t: 'ready' }, earned: { ...s.earned, xp } }, `Invasion repelled · lap ${lap + 1}`);
}

/** What changes after the current lap's invasion (UI previews this before the roll that reaches the gate). */
export function nextLapChanges(s: ShiftState) { return board(s).lapChanges[s.lap] ?? []; }
export function nextInvasion(s: ShiftState) { return invasionAt(s, s.lap); }
/** Steps from the current node to the gate along first branches (for "N to gate"). */
export function stepsToGate(s: ShiftState): number { const b = board(s); const m = nodeMap(b); let cur = s.at, n = 0; do { cur = m.get(cur)!.next[0]!; n++; } while (cur !== b.gate && n < 200); return n; }
