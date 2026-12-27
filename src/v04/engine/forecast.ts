/**
 * Package A 06 (docs/proposals/pkg-A §06): the "Next up" forecast on the one-screen statement.
 *
 * It is the game's own threat read (threat.ts) taken at the doors: the next raid is started on a scratch copy of the
 * company (startRaid is pure), and the read rates each boss room on scratch seeds. Nothing is saved and no rng stream
 * of the real raid moves. The statement reads the final gate: Favoured is "Likely win", Even is "Even odds", Risky is
 * "Long odds".
 */
import type { CompanyState } from './company';
import { dismissOutcome, startRaid, type RaidState } from './raid';
import { threatRead, type GateThreat, type ThreatLevel } from './threat';
import { nextRaidOdds, oddsLevel, ODDS_WORD } from './odds';
import type { ClassId } from './types';

export const FORECAST_LABEL: Readonly<Record<ThreatLevel, string>> = ODDS_WORD; // H1 h1-033: the one odds word (engine/odds.ts)

export interface NextForecast {
  dungeon: number; raidNo: number; partyName: string; replay: boolean;
  /** The party's members as they walk in (looks for the faces). */
  heroes: { id: string; name: string; classId: ClassId; look: string }[];
  /** The read for every gate, mini to final, at turn 0. */
  gates: GateThreat[];
  level: ThreatLevel;
  label: string;
}

/** The raid `n` would start now, on a scratch copy (null when it can't start: nobody posted, or a raid is on). */
export function scratchRaid(c: CompanyState, n: number): CompanyState | null {
  try {
    const base = c.lastOutcome ? dismissOutcome(c) : c;
    return base.raid ? null : startRaid(base, n);
  } catch { return null; }
}

/** The forecast for the next raid at dungeon `n` (null when it can't start). */
export function nextForecast(c: CompanyState, n: number): NextForecast | null {
  const started = scratchRaid(c, n);
  const r: RaidState | null | undefined = started?.raid;
  if (!started || !r) return null;
  const gates = threatRead(started);
  const final = gates.find(g => g.gate === 'final') ?? gates.at(-1);
  // H1 (20261226-claude-h1-016, the lead's ruling "one odds read everywhere"): the label is the whole-raid read (scratch
  // raids, engine/odds.ts), the same band Defend and the HUD show; the Heart's read at the doors only when it can't run.
  const odds = nextRaidOdds(c, n);
  const level: ThreatLevel = odds ? oddsLevel(odds.win) : final?.level ?? 'risky';
  return {
    dungeon: n, raidNo: r.raidNo, partyName: r.info.name, replay: r.replay,
    heroes: r.heroes.map(h => ({ id: h.id, name: h.name, classId: h.classId, look: h.look })),
    gates, level, label: FORECAST_LABEL[level],
  };
}
