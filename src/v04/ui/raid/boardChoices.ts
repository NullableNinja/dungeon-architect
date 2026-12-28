// S2 × S7 (docs/96, the calm raid): decisions are made on the board. A Red Tape choice is a tap on the tile the party would
// land on, and a fork is a tap on a corridor; each candidate tile carries one short tag ("Trap · −58K each", "Fight · 2 crew
// · 1 tape"), the tile is the button, and its name says the whole choice. Presentation only: the engine's own numbers
// (nudgeLandings, landingQuote, walk) say where and what.
import type { CompanyState } from '../../engine/company';
import { dungeonOf, layoutOf } from '../../engine/dungeon';
import { walk } from '../../engine/board';
import { abbreviate } from '../../engine/format';
import { nudgeLandings, type NudgeLanding } from '../../engine/forkChoice';
import { landingQuote } from '../../engine/quotes';
import type { RaidState } from '../../engine/raid';
import type { Nudge } from '../../engine/redTape';
import { nudgePreview } from '../RedTape';

export interface BoardChoice { tile: number; tag: string; label: string }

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

const NUDGE_LABEL: Record<Nudge, string> = { [-1]: '−1', 0: 'Keep', 1: '+1' };

/**
 * The Red Tape choices on the board while a roll is paused: one per reachable landing (a landing behind a fork is the
 * fork's tile, tagged "A fork"). A bend costs a token ("· 1 tape"). Two choices never share a tile (the first one wins).
 */
export function nudgeChoices(c: CompanyState, die: number, options: NudgeLanding[] = nudgeLandings(c)): (BoardChoice & { nudge: Nudge })[] {
  const r = c.raid;
  if (!r) return [];
  const out: (BoardChoice & { nudge: Nudge })[] = [];
  for (const o of [...options].sort((a, b) => Math.abs(a.nudge) - Math.abs(b.nudge))) { // Keep first: it wins a shared tile
    const tile = o.landing ?? o.path.at(-1) ?? r.pos;
    if (out.some(x => x.tile === tile)) continue;
    const p = nudgePreview(c, r, o);
    const what = o.landing !== null ? landingTag(c, r, o.landing) : 'A fork';
    const tag = `${what}${o.nudge !== 0 ? ' · 1 tape' : ''}`;
    const label = `${o.nudge === 0 ? `Keep the ${die}` : `${NUDGE_LABEL[o.nudge]}: move ${o.steps}, spends 1 Red Tape`}, lands on ${p.where}${p.effect ? `, ${p.effect}` : ''}`;
    out.push({ tile, tag, label, nudge: o.nudge });
  }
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
