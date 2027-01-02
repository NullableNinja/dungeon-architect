/**
 * M4 Adventurer's Guild scene groundwork (docs/foldhaven DESIGN §7; DA-006, DA-042, DA-044, DA-045, DA-046, DA-064):
 * the typed stub of what the Guild views read, until H1's Guild engine lands. Ids are stable roles; display copy lives
 * in ./stub. One four-person party (DA-044) in two rows; each adventurer has an ordered rule list (DA-045); a dispatch
 * takes a departure snapshot (DA-046) to a regional route or the endless descent (DA-042).
 */
import type { ClassId } from '../../v04/engine/types';

export interface Adventurer { id: string; classId: ClassId; level: number; /** Production character look (appearance id). */ look?: string; /** A generated role title (no names, docs/103 q11). */ title: string }

/** The four places: two in front, two behind. A place holds an adventurer id or null. */
export interface Party { front: [string | null, string | null]; back: [string | null, string | null] }
export type Row = 'front' | 'back';
export interface Slot { row: Row; i: 0 | 1 }

export interface Destination {
  id: string;
  kind: 'regional' | 'endless';
  /** The production board kit drawn for it (art only; names come from engine data). */
  kit: string;
  /** Engine-provided name, if any (no invented canon; the card shows the kit's plain role otherwise). */
  name?: string;
  floors: [number, number];
  /** The power a party should bring. */
  power: number;
  /** Minutes a floor takes (the return time). */
  minutesPerFloor: number;
  /** Likely drops shown before departure (DESIGN §7.4). */
  drops: string[];
}

/** What the party can expect (the engine's estimate). */
export interface Odds { clearPct: number; risk: 'low' | 'medium' | 'high'; returnMin: number; /** How far the party likely gets (H1's sorties): the main line, so a first sortie reads as progress, not hopeless. */ reach?: { floor: number; of: number } }

/** Repeat and recovery (DESIGN §7.4). */
export type RepeatPolicy = 'once' | 'until_target' | 'retreat_on_knockout' | 'push';

/** One tactics rule (DA-045): when `condition`, do `action` to `target`. Scanned top to bottom; the first that applies fires. */
export interface TacticRule { id: string; condition: string; target: string; action: string; enabled: boolean }

/** A sample encounter for the rules preview (DESIGN §7.5's test). */
export interface SampleFight { allyDown: boolean; lowestAllyPct: number; alliesBelow60: number; allyInk: boolean; /** Harmful statuses on allies: 'poison', 'burn', 'bleed', 'shock', 'freeze', 'ink_blot'. */ allyStatuses?: string[]; boss: boolean; foeHealer: boolean; weakestFoePct: number; selfPct: number; cooling: string[] }

/** The stats the formation compares on a swap (the engine's per-adventurer numbers). */
export interface Stats { hp: number; atk: number; mag: number; def: number }

/** A party back from a sortie (DESIGN §7.7's return report): what it did, why it stopped, what it brought. */
export interface GuildReturn {
  destination: string;
  floorsCleared: number;
  /** The deepest floor reached (the endless descent's record line). */
  deepest?: number;
  timeAwayMin: number;
  stop: 'done' | 'target' | 'knockout' | 'wipe' | 'two_wipes' | 'recalled';
  loot: { id: string; name: string; count: number }[];
  gold: number;
  xp: number;
  levelUps: { id: string; from: number; to: number }[];
  /** One useful observation from the fights (DESIGN §7.7). */
  note?: string;
}
