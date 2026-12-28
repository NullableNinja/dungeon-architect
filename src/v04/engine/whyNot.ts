/**
 * v1.0 W4 (R-018, JUN-09 §3.5): "why can't I?" One plain reason for each disabled button, in the Treasury's "Need 11
 * more gems" voice. Pure copy over the company: it reads the same checks the buttons use and changes none of them.
 */
import type { CompanyState } from './company';
import { CONTENT } from './content';
import { themeText } from './content05';
import { MAX_RANK } from './data';
import { dungeonName, partiesToClear, reviewRaids } from './data05';
import type { DungeonState } from './dungeon';
import { canPromote, rankCap } from './economy';
import { abbreviate } from './format';
import type { RaidStage } from './raid';
import { CORES } from './types';

/** "Need 1.2K more gold" (null when it is affordable). */
export function needMore(have: number, cost: number, unit: string): string | null {
  return have >= cost ? null : `Need ${abbreviate(Math.ceil(cost - have))} more ${unit}`;
}

/** Why Promotion is greyed out: the training still to do, else the review's wins, else nothing. */
export function promotionReason(c: CompanyState): string | null {
  if (c.rank >= MAX_RANK) return null;
  const cap = rankCap(c.rank);
  if (!canPromote(c.attributes, c.rank)) {
    const short = CORES.filter(k => c.attributes[k] < cap);
    const first = short[0]!;
    const name = CONTENT.company.attributes.find(a => a.id === first)?.name ?? first;
    return `Train every attribute to ${cap} (${short.length} to go: ${name} ${c.attributes[first]}/${cap}${short.length > 1 ? '…' : ''})`;
  }
  const need = reviewRaids(c.rank) - c.counters.raidsWon;
  return need > 0 ? `Win ${need} more raid${need === 1 ? '' : 's'} for your review` : null;
}

/** A boss room or minion room drawer's "Fill with best available", when nobody can be added. */
export const FILL_BEST_REASON = 'Nobody idle. Hire for this room, or show monsters on other posts.';
/** The Staffing plan's "Fill this dungeon" for one dungeon (null: it can fill). */
export function fillDungeonReason(idle: number, filled: number, total: number, fight: boolean): string | null {
  if (filled >= total) return null; // the button reads "Full"
  if (fight) return 'Fight in progress: after the battle';
  return idle > 0 ? null : 'Nobody idle';
}
/** The Staffing plan's "Fill every empty desk" (null: there is a move to make). */
export function fillAllReason(idle: number, moves: number): string | null {
  if (moves > 0) return null;
  return idle > 0 ? 'Every desk is taken. Upgrade rooms for more desks.' : 'Everyone is posted. Hire at the Monster Mixer.';
}

/** The raid's Roll button while the raid waits on something else (short: it sits under "Roll dice" on a phone). */
export function rollReason(stage: RaidStage): string | null {
  switch (stage) {
    case 'fork': return 'Choose a corridor';
    case 'pick': return 'Pick a card';
    case 'build': return 'Sign off the build';
    case 'memo': return 'Answer the memo';
    case 'battle': return 'Fight on';
    default: return null;
  }
}

/** Home's "Next dungeon ›" at the newest dungeon: what opens the next one. */
export function nextDungeonReason(d: DungeonState): string {
  if (d.cleared) return `Dungeon ${d.n + 1} opens with your next clear`;
  return `Clear ${dungeonName(d.n, themeText(d.theme).name)} (${d.raidsWon}/${partiesToClear(d.n)}) to open Dungeon ${d.n + 1}`;
}

/** Remodel's Review button before any change. */
export const REMODEL_REVIEW_REASON = 'Make a change first: move, add or remove a room';
