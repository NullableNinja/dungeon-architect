// v0.10 navigation (docs/42_NAVIGATION.md): the always-visible Defend button. Presentation only: every action it takes
// is an engine action the game already had (startRaid, dismissOutcome, collectAll, relocateTeam, autoStaff); it adds
// no rule and writes nothing new to a save.
import type { CompanyState } from '../engine/company';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf, emptyDesks, raidsToClear, stationedIn, tempCount, type DungeonState } from '../engine/dungeon';
import { collectAll } from '../engine/away';
import { dismissOutcome, startRaid } from '../engine/raid';
import { autoStaff, breakRoom, relocateSource, relocateTeam } from '../engine/staffing';
import { threatRead, type ThreatLevel } from '../engine/threat';
import { nextRaidOdds, oddsLevel, ODDS_WORD } from '../engine/odds'; // H1 (h1-016): one odds read everywhere
import { BOSS_GATES, type BossGate } from '../engine/types';

/** What tapping the Defend button does. */
export type DefendMode =
  /** A raid is in progress (raid mode was left for HQ): open it again. */
  | 'resume'
  /** The frontier is staffed: open for raids (the Incident Report comes first). */
  | 'start'
  /** The "While you were away" haul is pending: collect it, then open for raids. */
  | 'collect'
  /** Nobody can defend the frontier yet: the button is disabled and `fix` is the one-tap way out. */
  | 'blocked';

/** The one-tap fix offered beside a disabled Defend button. */
export type DefendFix =
  | { kind: 'relocate'; from: number; to: number; label: string }
  | { kind: 'fill'; n: number; label: string }
  | { kind: 'hire'; label: string };

export interface DefendState {
  mode: DefendMode;
  /** The big word on the button. */
  label: string;
  /** The tiny status line under it ("The One-Man Committee · Even", "Raid in progress · turn 9", "Collect first"). */
  status: string;
  /** The dungeon Defend opens (the frontier; the raid's dungeon while one runs). */
  target: number;
  /** The party name the next raid brings, when known. */
  party?: string;
  /** The threat read for that party against the posts as they stand (worst gate), when one was computed. */
  threat?: ThreatLevel | 'unstaffed';
  /** Only while `mode` is 'blocked'. */
  fix?: DefendFix;
}

const nameOf = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };

/** The frontier: the deepest dungeon not yet cleared, or the deepest one once every dungeon is cleared (a replay). */
export function frontierOf(c: CompanyState): DungeonState {
  return c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
}

/** Whether `startRaid` would accept dungeon `n` (someone real or a temp is posted there). */
export function canDefend(c: CompanyState, n: number): boolean {
  const d = dungeonOf(c, n);
  return stationedIn(d).some(uid => c.monsters.some(m => m.uid === uid)) || tempCount(d, c) > 0;
}

/**
 * The next raid at dungeon `n` as Defend would open it: the party's name and the worst gate of its threat read against
 * the posts as they stand (an unstaffed gate counts as the worst). Null when no raid could open there. It runs the
 * same battle previews as the Incident Report's threat read, so callers memoise it.
 */
export function previewRaid(c: CompanyState, n: number): { party: string; threat: ThreatLevel | 'unstaffed' | null } | null {
  let raid: CompanyState;
  try { raid = startRaid(c.lastOutcome ? dismissOutcome(c) : c, n); } catch { return null; }
  const reads = threatRead(raid);
  // Q1-003: "empty" is the board's read (the gate's posts), so Defend and the board cannot disagree. A gate the preview
  // could not simulate while the board shows someone on duty counts as the worst staffed read, Risky.
  // H1 (20261226-claude-h1-016, the lead's ruling "one odds read everywhere"): otherwise the whole-raid read (scratch
  // raids, engine/odds.ts), the band the statement's forecast and the HUD show; the gate reads only when it can't run.
  const odds = !reads.length || emptyBossGate(c, n) ? null : nextRaidOdds(c, n);
  const threat = !reads.length ? null : emptyBossGate(c, n) ? 'unstaffed' : odds ? oddsLevel(odds.win) : reads.some(t => !t.staffed) ? 'risky'
    : reads.some(t => t.level === 'risky') ? 'risky' : reads.some(t => t.level === 'even') ? 'even' : 'favoured';
  return { party: raid.raid!.info.name, threat };
}

/** The first boss room ahead with nobody posted, read exactly as the board reads it (`d.bosses[gate]`); null if all are posted. */
export function emptyBossGate(c: CompanyState, n: number): BossGate | null {
  const d = dungeonOf(c, n);
  return BOSS_GATES.find(g => !(d.bosses[g] ?? []).length) ?? null;
}
/** The Defend status for an empty boss room names it (Q1-003): "Mini-boss room empty". */
export const GATE_ROOM: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };

/** v1.0 UX pass 2 (C3): characters the Defend status shows in full at 360–390 px (two lines). */
export const STATUS_FIT = 26;
// H1 h1-033 (the lead's ruling with S2): the raid's odds in the one word every surface uses (engine/odds.ts ODDS_WORD).
export const THREAT_WORD: Record<ThreatLevel | 'unstaffed', string> = { ...ODDS_WORD, unstaffed: 'Boss room empty' };

/**
 * The Defend button's state. `awayPending` is the app's "While you were away" sheet being up; `threat` is the caller's
 * (memoised) `previewThreat`, so a render never runs battle previews by itself.
 */
export function defendState(c: CompanyState, opts: { awayPending?: boolean; threat?: ThreatLevel | 'unstaffed' | null; party?: string | null } = {}): DefendState {
  const r = c.raid;
  if (r) return { mode: 'resume', label: 'Resume', status: `Raid in progress · turn ${r.turn}`, target: r.dungeon };
  // A statement still on screen does not block: Defend files it and opens the next raid at the frontier.
  const base = c.lastOutcome ? dismissOutcome(c) : c;
  const d = frontierOf(base);
  if (!canDefend(base, d.n)) {
    // H1 h1-045 (the lead): never suggest moving a cleared dungeon's crew out (it stays with its supervisor); the fix is
    // posting anyone idle, else a hire. Relocation stays manual.
    const src = relocateSource(base, d.n);
    const from = src !== null && !base.dungeons.find(x => x.n === src)?.cleared ? src : null;
    const idle = breakRoom(base).length;
    const fix: DefendFix = from !== null ? { kind: 'relocate', from, to: d.n, label: `Relocate the D${from} team` }
      : idle > 0 && emptyDesks(d, base) > 0 ? { kind: 'fill', n: d.n, label: `Post ${idle} idle here` }
      : { kind: 'hire', label: 'Hire a monster' };
    return { mode: 'blocked', label: 'Defend', status: `Staff ${nameOf(base, d.n)} first`, target: d.n, fix };
  }
  const threat = opts.threat ?? undefined;
  const party = opts.party ?? undefined;
  // The threat leads (it is the decision), then the party: "Risky · The One-Man Committee".
  // v1.0 UX pass 2 (C3): the status line must fit (it was cut off: "Boss room empty · The…"). An empty boss room says
  // only that (the fix is the point); a long party name drops out of the line (it stays on the Incident Report).
  const empty = threat === 'unstaffed' ? emptyBossGate(base, d.n) : null;
  const word = threat ? (empty ? `${GATE_ROOM[empty]} room empty` : THREAT_WORD[threat]) : null;
  const full = [word, d.cleared ? 'Replay' : null, threat === 'unstaffed' ? null : party ?? null].filter(Boolean).join(' · ');
  const detail = full.length <= STATUS_FIT ? full : [word, d.cleared ? 'Replay' : null].filter(Boolean).join(' · ') || (party ?? '');
  if (opts.awayPending) return { mode: 'collect', label: 'Defend', status: 'Collect first', target: d.n, party, threat };
  return { mode: 'start', label: 'Defend', status: detail || `Dungeon ${d.n} · raid ${d.cleared ? 'replay' : Math.min(raidsToClear(c, d.n), d.raidsWon + 1)}`, target: d.n, party, threat };
}

/**
 * The company after a Defend tap (pure). 'resume' changes nothing (the app only opens raid mode); 'blocked' changes
 * nothing (the fix chip does that). 'collect' banks the away haul first. A statement on screen is filed first.
 */
export function runDefend(c: CompanyState, state: DefendState, now: number): CompanyState {
  if (state.mode === 'resume' || state.mode === 'blocked' || c.raid) return c;
  let next = state.mode === 'collect' ? collectAll(c, now) : c;
  if (next.lastOutcome) next = dismissOutcome(next);
  return startRaid(next, frontierOf(next).n);
}

/** The company after the one-tap fix (pure). 'hire' changes nothing here: the app opens the Hire room instead. */
export function runFix(c: CompanyState, fix: DefendFix, now: number): CompanyState {
  if (fix.kind === 'relocate') return relocateTeam(c, fix.from, fix.to, now);
  if (fix.kind === 'fill') return autoStaff(c, fix.n);
  return c;
}
