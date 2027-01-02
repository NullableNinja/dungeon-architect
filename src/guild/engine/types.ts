/**
 * Adventurer's Guild (M4; DA-041, 042, 044, 046, 064): the engine contract. Pure data, no DOM, storage or time. One
 * four-person party, presets plus ordered tactics rules, dispatch with a departure snapshot, regional and endless routes,
 * repeat / retreat / push policies, floors settled by game time the same online and away. Ids name roles, not canon.
 */
export type Role = 'tank' | 'bruiser' | 'caster' | 'support';
export type PresetId = 'balanced' | 'aggressive' | 'defensive' | 'boss_hunter' | 'treasure' | 'experience' | 'survival';

// ---------------------------------------------------------------- tactics (DA register §7.5)
export type Condition =
  | { t: 'always' }
  | { t: 'allyDown' }
  | { t: 'allyHpBelow'; pct: number }
  | { t: 'alliesBelow'; count: number; pct: number }
  | { t: 'allyHasStatus'; status: string }
  | { t: 'selfHpBelow'; pct: number }
  | { t: 'bossPresent'; lacking?: string }
  | { t: 'enemyHpBelow'; pct: number }
  | { t: 'enemyRole'; role: 'healer' | 'caster' };
export type TargetRule = 'self' | 'party' | 'downAlly' | 'lowestAlly' | 'statusAlly' | 'frontEnemy' | 'weakestEnemy' | 'boss' | 'healerEnemy' | 'allEnemies';
export type ActionId = 'attack' | 'pass' | 'guard' | 'revive' | 'greater_heal' | 'group_heal' | 'cleanse' | 'blessing' | 'execute' | 'strike' | 'ultimate';
/** One row: if `when` holds, do `action` to `target`. `off` disables the row (the editor's switch). */
export interface Rule { when: Condition; target: TargetRule; action: ActionId; off?: boolean }
/** A hero's plan: a preset, or the player's edited copy of one (`rules` present). */
export interface Plan { preset: PresetId; rules?: Rule[] }

// ---------------------------------------------------------------- roster, routes, sorties
export interface Adventurer { id: string; classId: string; role: Role; level: number; xp: number; plan: Plan }
/** Combat values captured at departure (DA-046): a later roster change applies to the next dispatch. */
/** The roster's stat mods (M5: training, forms, gear, rarity), structurally src/roster's StatMods. */
export interface SnapshotMods { hpPct: number; atkPct: number; defPct: number; magPct: number; resPct: number; flat: Partial<Record<'hp' | 'atk' | 'def' | 'mag' | 'res', number>> }
/** A party member as dispatched (DA-046): the sortie fights as this, whatever the roster becomes while it is away.
 *  `mods`: the roster's stat mods at dispatch (absent in a save from before they were kept: the port's mods apply). */
export interface Snapshot { id: string; classId: string; role: Role; level: number; maxHp: number; stance: string; rules: Rule[]; mods?: SnapshotMods }
export interface Foe { kind: string; level: number; boss?: boolean; role?: 'healer' | 'caster' }
export type RouteRef = { kind: 'regional'; id: string } | { kind: 'endless'; start: number };
/** Repeat and recovery (DESIGN §7.4), S2's names: `once` runs the route once (the endless descent: until defeat);
 *  `until_target` repeats, recovering after a wipe, until the target count (two wipes on one floor stop it);
 *  `retreat_on_knockout` comes home after any knockout; `push` repeats a regional route until a wipe (endless: until defeat). */
export type Policy = 'once' | 'until_target' | 'retreat_on_knockout' | 'push';
export type StopReason = 'done' | 'target' | 'knockout' | 'wipe' | 'two_wipes' | 'recalled';

export interface Sortie {
  id: string;
  route: RouteRef;
  policy: Policy;
  /** Repeat until the banked count of this material reaches `count` (the Blacksmith pin). */
  target?: { material: string; count: number };
  snapshot: Snapshot[];
  /** The next floor to fight, and game time into it (ms). */
  floor: number; clockMs: number;
  /** Carried between floors within a sortie (DA-039); recovered at the Guild on a redeploy. */
  hp: number[]; energy: number[];
  /** Consecutive wipes on `wipeFloor` (two stop a repeat). */
  wipes: number; wipeFloor: number | null;
  /** Redeploys so far (seeds differ per run). */
  runs: number;
  floorsCleared: number; deepest: number;
  /** Floors fought and route clears this sortie (L-03, L-07). */
  fought: number; clears: number;
  loot: { gold: number; materials: Record<string, number> };
  note?: string;
  log: string[];
  /** Game time of the departure (ms). */
  dispatchedAt: number;
}
export interface Report { route: RouteRef; stop: StopReason; floor: number; floorsCleared: number; deepest: number; loot: Sortie['loot']; note?: string; text: string;
  /** Game time from dispatch to return (ms), XP each member earned, and who levelled up. */
  awayMs: number; xp: number; levelUps: { id: string; from: number; to: number }[] }

export interface GuildState {
  v: 1;
  /** Seeds every fight (with the sortie and floor), so two Guilds differ and one replays exactly. */
  seed: string;
  roster: Adventurer[];
  /** The one party: four roster ids, front row then back row: [front0, front1, back0, back1] (DA-044, DA-064). */
  party: string[];
  sortie: Sortie | null;
  /** DA-042 endless: the highest floor cleared, the floor a new sortie may start from, first-clear prizes taken. */
  records: { endlessBest: number; endlessCheckpoint: number; firstClears: string[] };
  /** Adventure Gold and materials banked when the party comes home (never Enterprise Revenue). */
  gold: number; materials: Record<string, number>;
  lastReport: Report | null;
  /** The game time (ms) everything is settled to. Never moves back. */
  lastSettled: number;
  seq: number;
  sorties: number;
}

/** A party member in a fight: its snapshot plus carried HP and energy. */
export interface Fighter extends Snapshot { hp: number; energy: number }
export interface GuildFightOutcome { won: boolean; party: { id: string; hp: number; energy: number }[]; log: string[]; /** One useful observation for the report. */ note?: string }
/** Combat is injected: production simulateBattle through src/guild/combat.ts, or a stub in tests. */
/** `quiet`: the engine settling (no one watching): the port may skip the stage (M8 performance); the outcome is the same. */
export interface GuildCombatPort { fight(party: Fighter[], foes: Foe[], seed: string, opts?: { quiet?: boolean }): GuildFightOutcome }
