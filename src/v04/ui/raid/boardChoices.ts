// S7 · docs/96 (with S2): the Red Tape decision made on the board. During the nudge pause each landing tile is a choice:
// a short tag drawn on the tile ("Networking Trap · −57.9K HP each · 1 tape") and a spoken label. S2's BoardStage draws
// them (`choices`, `onChoice(tile)`); RaidView passes this list and maps the tapped tile back to its nudge.
import type { CompanyState } from '../../engine/company';
import { nudgeLandings } from '../../engine/forkChoice';
import type { Nudge } from '../../engine/redTape';
import { nudgePreview } from '../RedTape';

export interface BoardChoice { tile: number; tag: string; label: string; nudge: Nudge }

/**
 * One choice per way the roll can go (−1, keep, +1), on the tile it lands on. A move that stops at a fork on the way has
 * no single tile: it sits on the fork's first corridor tile, tagged "A fork" (agreed with S2). A bend costs one Red Tape;
 * its tag says so. Two moves never share a tile (the first wins), so every tile is one tap.
 */
export function redTapeChoices(c: CompanyState): BoardChoice[] {
  const r = c.raid; if (!r) return [];
  const out: BoardChoice[] = [];
  for (const o of nudgeLandings(c)) {
    const tile = o.landing ?? o.forks[0]?.option ?? null;
    if (tile === null || out.some(x => x.tile === tile)) continue;
    const p = nudgePreview(c, r, o);
    const base = o.landing !== null ? [p.where, p.effect].filter(Boolean).join(' · ') : 'A fork';
    const move = o.nudge === 0 ? `Keep the roll: move ${o.steps}` : `${o.nudge > 0 ? 'One more' : 'One less'}, for one Red Tape: move ${o.steps}`;
    out.push({ tile, nudge: o.nudge, tag: o.nudge === 0 ? base : `${base} · 1 tape`, label: `${move}, lands on ${p.where}${p.effect ? `, ${p.effect}` : ''}` });
  }
  return out;
}
