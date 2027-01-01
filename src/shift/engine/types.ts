/**
 * Dungeon Defense shift (M1, docs/99): engine contract. Pure data, no DOM/storage/time.
 * Display text lives in content; ids are stable. Roles, not canon names (handoff §7).
 */
export type TileType = 'gate' | 'path' | 'treasure' | 'raid' | 'sanctuary' | 'mutation' | 'camp' | 'trap';

export interface BoardNode {
  id: string;
  type: TileType;
  /** Layout position in board units (the UI scales; 1 unit ≈ one tile). */
  x: number; y: number;
  /** Next nodes in travel order. Two or more entries make a fork (DA-067). */
  next: string[];
}

export interface BoardDef {
  id: string;
  /** The gate node: laps start and end here; reaching it triggers the lap's invasion. */
  gate: string;
  nodes: BoardNode[];
  /** Per-lap tile changes applied after a won invasion (doc §4.1.1 "the board changes visibly"). Index = lap just won (0-based). */
  lapChanges: { id: string; set: TileType; note: string }[][];
  /** Invading party per lap (index 0..laps-1): enemy ids + level, data-driven. */
  invasions: InvasionDef[];
  laps: number;
}

export interface InvasionDef { id: string; enemies: { kind: string; level: number; boss?: boolean }[] }

/** A crew member's run state: stable monster id + carried HP and energy (DA-039). */
export interface CrewMember { id: string; kind: string; level: number; hp: number; maxHp: number; energy: number; temp?: boolean; down?: boolean }

export type MutationId = 'siphon' | 'retaliate' | 'livewire' | 'thickhide' | 'frenzy' | 'regrow';

export type Offer =
  | { kind: 'mutation'; options: MutationId[] }
  | { kind: 'camp'; options: ('recruit' | 'rest')[]; recruit: string;
      /** H1 (one HP scale): the recruit's level and max HP, fixed when the offer is made (the card shows them; pick uses
       *  them). Absent on offers saved before: pick falls back to `recruitMaxHp`. */
      recruitLevel?: number; recruitMaxHp?: number };

export type Phase =
  | { t: 'ready' }                                                        // waiting for Roll
  | { t: 'fork'; roll: number; stepsLeft: number; at: string; landings: string[]; pathA: string[][] } // DA-067 pause
  | { t: 'landed'; roll: number; at: string; path: string[] }             // moved; landing not yet resolved (UI animates path)
  | { t: 'offer'; at: string; offer: Offer }                              // a choice on the landing
  | { t: 'battle'; at: string; kind: 'raid' | 'invasion'; enemies: InvasionDef['enemies']; seed: string }
  | { t: 'report'; won: boolean };

export interface ShiftState {
  v: 1;
  /** L-01 (docs/103): the threat this shift plays at (0 = base). Optional only so saves from before it still read. */
  threat?: number;
  shiftId: string;
  boardId: string;
  /** Seeded RNG state (mulberry32 counter). */
  rng: number;
  at: string;
  lap: number;            // 0-based, < board.laps
  rolls: number;
  crew: CrewMember[];     // [0] = commander
  mutations: MutationId[];
  trapCharges: number;
  /** Tile overrides from lap changes (board mutates visibly). */
  tiles: Record<string, import('./types').TileType>;
  phase: Phase;
  /** Earned this shift; banked once at settlement (permanent) — gold, ore, xp per crew id. */
  earned: { gold: number; ore: number; xp: Record<string, number> };
  /** Monotonic action counter; every transition increments it (idempotency + resume checks). */
  seq: number;
  log: string[];
}

/** Outcome the combat port returns; the engine applies it. */
export interface FightOutcome { won: boolean; crew: { id: string; hp: number; energy: number }[]; log: string[] }

/** Combat is injected (production simulateBattle adapter in ui/combat; a stub in tests). */
export interface CombatPort { fight(crew: CrewMember[], enemies: InvasionDef['enemies'], seed: string, mutations: MutationId[], trapCharges: number): FightOutcome }
