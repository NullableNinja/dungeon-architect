// Building levels on the Town (docs/92, Tommy approved 2026-12-27; S7's part): each card's sign carries "Lv N" and one
// line from H1's engine (`buildingCardLine`: the next level's unlock and cost, the missing requirement, or the time left).
// A ready level-up becomes the card's one-tap action ("Expand · 90K"), except on Dungeons, where Defend or Resume leads. Off while the
// `buildingLevels` switch is off (engine/buildings.ts `buildingsOn`): the cards are untouched.
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { BUILDING_IDS, buildingLevel, buildingsOn, buildingsTable, type BuildingId } from '../../engine/buildingsCore'; // H1 h1-043: the table loads lazily (main.tsx), read through its registry
import type { HubAction, HubCard } from './hub';

const isBuilding = (id: string): id is BuildingId => (BUILDING_IDS as readonly string[]).includes(id);

/** Each building card with its level and line; a ready level-up takes the card's action (Dungeons keeps Resume). */
export function withLevels(cards: readonly HubCard[], c: CompanyState, now: number): HubCard[] {
  const bt = buildingsTable();
  if (!buildingsOn() || !bt) return cards as HubCard[];
  return cards.map(h => {
    if (!isBuilding(h.id) || h.locked || h.hidden) return h;
    try {
      const level = buildingLevel(c, h.id);
      // The engine's line starts "Lv 2 → …" / "Lv 2 · …"; the sign already says "Lv 2", so the card shows the rest.
      const line = bt.cardLine(c, h.id, now).replace(/^Lv \d+ (?:→|·) /, '');
      // H1 h1-054 (the lead): the level's name leads the line from Lv 2 ("Talent Agency · Lv 5 opens …"); Lv 1 is the building's own name
      const named = level > 1 && bt.title ? `${bt.title(h.id, level)} · ${line}` : line;
      const next = bt.next(c, h.id);
      const ready = !!next && bt.can(c, h.id, now).ok;
      const id = h.id;
      const expand: HubAction | null = ready ? { kind: 'run', label: 'Expand', price: abbreviate(next!.cost), run: (x, t) => bt.start(x, id, t), sound: 'rankup' } : null;
      // The lead: Defend or Resume always leads on the Dungeons card, so its Expand stays on its page and in the line.
      const keep = h.action?.kind === 'defend';
      const shows = !!expand && !keep;
      // When the card's button already says "Expand · price", the line names the unlock without repeating the price.
      // docs/93: a ready level-up counts as waiting (the tab's badge, the arrows' counts, the head's "N waiting").
      return { ...h, badge: h.badge + (ready ? 1 : 0), lv: { level, line: shows ? named.replace(/ · [^·]+ gold$/, '') : named }, action: shows ? expand : h.action };
    } catch { return h; }
  });
}
