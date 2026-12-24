/**
 * v1.0 W4 (R-019, JUN-16, MARCUS-13): choice cues. Each fork corridor and memo option gets a good/bad tone (good for
 * your dungeon, or helps the heroes), damage as a share of the heroes' HP, and which option the autopilot would take.
 * Pure reads of the same scoring Auto-path uses (forkChoice.ts) and the same quotes the buttons print (quotes.ts).
 */
import type { CompanyState } from './company';
import { dungeonOf } from './dungeon';
import { bestFork, forkLandings } from './forkChoice';
import { trapPct, type MemoQuote } from './quotes';
import type { RaidState } from './raid';
import type { MemoEffect } from './types';

export type CueTone = 'good' | 'bad' | 'none';
export interface ChoiceCue {
  tone: CueTone;
  /** "~9% of their HP" when the choice hurts every hero by a share of their HP. */
  share?: string;
  /** The option the autopilot would take here (Auto-path at a fork, Auto-continue on a memo). */
  autoPick: boolean;
}
const share = (pct: number) => `~${Math.max(1, Math.round(pct))}% of their HP`;

/** One cue per fork option, in `r.fork.options` order (empty when the raid is not at a fork). */
export function forkCues(c: CompanyState, r: RaidState): ChoiceCue[] {
  if (!r.fork) return [];
  const pick = bestFork(c, r), d = dungeonOf(c, r.dungeon);
  return forkLandings(c, r).map(o => {
    const tile = o.landing === null ? undefined : d.tiles[o.landing];
    const hurt = tile?.kind === 'trap' ? trapPct(c, r.dungeon, tile.trap ?? 'spikes', tile.level) : 0;
    let tone: CueTone = 'none';
    if (tile?.kind === 'trap' || tile?.kind === 'card_shrine' || tile?.kind === 'build' || tile?.kind === 'start') tone = 'good';
    if (tile?.kind === 'furnace' || (tile?.kind === 'records' && Object.values(r.buffs).some(value => value > 0))) tone = 'good';
    if (tile?.kind === 'vault' || tile?.kind === 'shrine') tone = 'bad';
    if (tile?.kind === 'campfire' && o.landing !== null && !r.burnt?.includes(o.landing) && r.heroes.some(hero => hero.hp < hero.maxHp)) tone = 'bad';
    return { tone, ...(hurt > 0 ? { share: share(hurt) } : {}), autoPick: o.option === pick };
  });
}

/** Memo index Auto-continue signs (raid view: `chooseMemo(c, 0)`). */
export const AUTO_MEMO_PICK = 0;
/** One cue per memo option: the quote's own tone, the hero-damage share, and Auto-continue's pick. */
export function memoCues(choices: readonly { effect: MemoEffect; value: number }[], quotes: readonly MemoQuote[]): ChoiceCue[] {
  return choices.map((ch, i) => ({
    tone: quotes[i]?.disabled ? 'none' : quotes[i]?.tone ?? 'none',
    ...(ch.effect === 'party_damage' ? { share: share(ch.value) } : {}),
    autoPick: i === AUTO_MEMO_PICK,
  }));
}
