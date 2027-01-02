/**
 * Shared progression (M5): one roster across the modes. Pure data. Heroes travel (Expeditions) and adventure (the
 * Guild); monsters defend (Defense). One adventure Gold wallet (L-05), one level curve (L-06), faction training, jobs and
 * mastery, evolution forms, one inheritance slot, the Blacksmith's gear instances and a hiring board. Enterprise Revenue
 * is not here (DA-013). Ids name roles, never canon (docs/103 q11).
 */
export type Faction = 'hero' | 'monster';
export type Track = 'atk' | 'def' | 'hp';

export interface Hero {
  id: string; classId: string; title: string; level: number; xp: number;
  /** The Expedition job it travels as; mastery XP per job (DA-027). */
  job: string; mastery: Record<string, number>;
  /** DA-031: one inherited trait, named by the mastered job it comes from (its signature), or null. */
  inherit: string | null;
  /** docs/103 L-11: the recruit's rarity (the starting roster is common). */
  rarity: string;
}
export interface Monster {
  id: string; kind: string; title: string; level: number; xp: number;
  /** DA-030: the current evolution form (null = base), and every form unlocked. */
  form: string | null; forms: string[];
  inherit: string | null;
  rarity: string;
}

/** DESIGN §6.4: a faction's shared training (DA-029): this cycle's counts, cumulative totals, rank, cycles done at this rank. */
export interface TrainingState { rank: number; cycle: number; counts: Record<Track, number>; totals: Record<Track, number>; boosts: number }

/** A gear instance (DESIGN §9.2: definitions apart from instances). No durability (DA-040). */
export interface GearItem { uid: string; id: string; level: number; grade: number; owner: string | null; locked: boolean; from: string }

export interface RosterState {
  v: 1;
  seed: string;
  /** L-05: the one adventure Gold wallet and shared materials. */
  gold: number; materials: Record<string, number>;
  heroes: Hero[]; monsters: Monster[];
  training: Record<Faction, TrainingState>;
  gear: GearItem[];
  /** The hiring board's state: refreshes so far, and each slot's draw count (a hire redraws that slot). */
  /** `freeDay`: the UTC day number (ms / 86 400 000) of the last free refresh (L-15). */
  board: { refreshes: number; slots: number[]; hires: number; freeDay?: number };
  /** Settlements and gear drops already banked (idempotency), newest last. */
  settled: string[];
  seq: number;
}
