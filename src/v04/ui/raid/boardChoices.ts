// S7 × S2 · docs/96: decisions are made on the board (one file, one API). During the Red Tape pause each landing tile
// is a choice: S7's side is the list and its spoken label (`redTapeChoices`, RaidView maps the tapped tile back to its
// nudge); S2's side is the tile: one short tag drawn on it (`landingTag`: "Trap · −57.9K each", "Fight · 2 crew · 1 tape")
// and the tap (BoardStage `choices` / `onChoice(tile)`), plus a fork's corridor tags (`forkTags`). Presentation only: the
// engine's own numbers (nudgeLandings, landingQuote, walk) say where and what.
import type { CompanyState } from '../../engine/company';
import { dungeonOf, layoutOf } from '../../engine/dungeon';
import { walk } from '../../engine/board';
import { abbreviate } from '../../engine/format';
import { nudgeLandings, type NudgeLanding } from '../../engine/forkChoice';
import { landingQuote } from '../../engine/quotes';
import type { RaidState } from '../../engine/raid';
import type { Nudge } from '../../engine/redTape';
import { nudgePreview } from '../RedTape';

export interface BoardChoice { tile: number; tag: string; label: string; nudge: Nudge }

const KIND_WORD: Record<string, string> = {
  trap: 'Trap', campfire: 'Campfire', vault: 'Vault', shrine: 'Shrine', card_shrine: 'Card shrine', build: 'Build site',
  memo: 'Memo', start: 'Lobby', corridor: 'Corridor',
};
/** Long numbers in a quote, the kit's way ("−57917 HP each" → "−57.9K HP each"). */
const compact = (s: string) => s.replace(/(\d{4,})/g, m => abbreviate(Number(m)));

/** The short tag for landing on `tile`: the kind, then the first part of its effect. */
export function landingTag(c: CompanyState, r: RaidState, tile: number): string {
  const t = dungeonOf(c, r.dungeon).tiles[tile];
  if (!t) return '';
  const quote = landingQuote(c, r, tile);
  if (t.kind === 'minion_room') {
    const crew = /^(\d+) of your crew fight/.exec(quote)?.[1];
    return crew ? `Fight · ${crew} crew` : 'Empty room';
  }
  if (t.kind === 'trap') return `Trap · ${compact(quote.split(',')[0]!.replace(' HP each', ' each'))}`;
  if (t.kind === 'campfire' && !quote) return 'Cold ashes';
  const first = compact(quote.split(',')[0] ?? '');
  const word = KIND_WORD[t.kind] ?? '';
  return [word, first].filter(Boolean).join(' · ');
}

/**
 * S7: one choice per way the roll can go (−1, keep, +1), on the tile it lands on. A move that stops at a fork on the way
 * has no single tile: it sits on the fork's first corridor tile, tagged "A fork". A bend costs one Red Tape; its tag says
 * so. Two moves never share a tile (Keep first, so it wins a shared tile), so every tile is one tap.
 */
export function redTapeChoices(c: CompanyState, options: NudgeLanding[] = nudgeLandings(c)): BoardChoice[] {
  const r = c.raid; if (!r) return [];
  const out: BoardChoice[] = [];
  for (const o of [...options].sort((a, b) => Math.abs(a.nudge) - Math.abs(b.nudge))) {
    const tile = o.landing ?? o.forks[0]?.option ?? null;
    if (tile === null || out.some(x => x.tile === tile)) continue;
    const p = nudgePreview(c, r, o);
    const what = o.landing !== null ? landingTag(c, r, o.landing) : 'A fork'; // S2: the tile's short tag
    const move = o.nudge === 0 ? `Keep the roll: move ${o.steps}` : `${o.nudge > 0 ? 'One more' : 'One less'}, for one Red Tape: move ${o.steps}`;
    // The lead (Q3's calm gate): each tag leads with its choice, so Keep and a bend never read alike.
    out.push({ tile, nudge: o.nudge, tag: o.nudge === 0 ? `Keep · ${what}` : `Spend 1 tape · ${what}`, label: `${move}, lands on ${p.where}${p.effect ? `, ${p.effect}` : ''}` });
  }
  // Q3: two bends can land on alike tiles ("Spend 1 tape · Fight · 1 crew" twice): say which way each goes.
  const alike = out.filter(x => x.nudge && out.some(y => y !== x && y.tag === x.tag));
  for (const x of alike) x.tag += x.nudge > 0 ? ' · one more' : ' · one less';
  return out;
}

/** A fork's corridors, each tagged with where it lands ("Fight · 2 crew", "Trap · −47 each"; "Another fork"). */
export function forkTags(c: CompanyState, r: RaidState): Record<number, string> {
  if (!r.fork) return {};
  const layout = layoutOf(dungeonOf(c, r.dungeon));
  const out: Record<number, string> = {};
  for (const option of r.fork.options) {
    const w = walk(layout, r.fork.at, r.fork.steps, option);
    out[option] = w.stop ? 'Another fork' : landingTag(c, r, w.path.at(-1) ?? option);
  }
  return out;
}
