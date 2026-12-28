// S7 · docs/96 (the lead's ruling on Q3's early finding): under `raidCalm` a card choice (the Card Shrine's pick, a memo, a
// build site) never covers the board. It takes the action zone as 2–3 compact cards side by side (art chip, title, one
// line); a tap opens a card's detail in place, and a second tap or Pick takes it. The board stays visible above, with
// the build site's tile spotlit. Part of the lazy Calm chunk; the words come from the same engine reads as the sheets.
import { useEffect, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { CONTENT05, skillText } from '../../engine/content05';
import { dungeonOf } from '../../engine/dungeon';
import { chooseMemo, isSkillOffer, memoChoices, offerSkill, pickOffer, shrineEffect, type RaidState } from '../../engine/raid';
import { memoQuotes, partyResists, skillNumbers, skillResisted } from '../../engine/quotes';
import { SKILL_MAX_LEVEL } from '../../engine/skills';
import { CARDS_FIRST_USE, hasSeen, markSeen } from '../help/seen';
import { BoardTileIcon, EffectSprite, TrapIcon } from '../art05';
import { RedTapeIcon } from '../RedTape';
import { cardText } from '../describe';
import { buildCopy } from '../RaidView';
import { play } from '../sound';
import type { Act } from '../act';

/** One compact card: its art chip, title and one-line effect; `detail` shows when it is opened. */
export interface CalmCard { key: string; art: ReactNode; title: string; line: string; detail?: string; tag?: string; disabled?: string; rarity?: string }
export interface CalmChoice { heading: string; sub?: string; cards: CalmCard[]; take: (i: number) => void; pickLabel: string; onLook?: (i: number) => void }

const className = (id: string) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id;

/** The Card Shrine: a trick for the monsters (a skill, or a card). */
export function shrineChoice(company: CompanyState, r: RaidState, act: Act): CalmChoice {
  const firstUse = !hasSeen(company, CARDS_FIRST_USE);
  const ids = r.offer ?? [];
  const cards: CalmCard[] = ids.flatMap((id): CalmCard[] => {
    if (isSkillOffer(id)) {
      const skill = offerSkill(id), have = r.skills[skill] ?? 0, text = skillText(skill), evolve = have + 1 >= SKILL_MAX_LEVEL;
      const resisted = skillResisted(r, skill, className);
      return [{ key: id, art: <EffectSprite skill={skill} />, title: evolve ? text.evolvedName : text.name, line: skillNumbers(skill, have + 1),
        tag: have ? (evolve ? 'Evolve!' : `Lv ${have} → ${have + 1}`) : 'New skill',
        detail: [evolve ? text.evolvedFlavor : text.flavor, resisted.length ? `Resisted: ${resisted.join(', ')}` : ''].filter(Boolean).join(' · ') }];
    }
    const card = CONTENT.cards.find(c => c.id === id);
    return card ? [{ key: id, art: <BoardTileIcon id="card_shrine" />, title: card.name, line: cardText(shrineEffect(card.effect)), tag: card.rarity, rarity: card.rarity, detail: card.flavor }] : [];
  });
  return { heading: 'Card shrine: teach your monsters a trick', sub: `Party resists: ${partyResists(r, className).join(' · ')}`, cards, pickLabel: 'Teach',
    take: i => { const id = ids.filter(x => isSkillOffer(x) || CONTENT.cards.some(c => c.id === x))[i]; if (id) act(c => { const next = pickOffer(c, id); return firstUse ? markSeen(next, CARDS_FIRST_USE) : next; }, 'card'); } };
}

/** A memo: two or three ways to answer it, each in gold or HP (a heal with no one hurt is greyed out). */
export function memoChoice(company: CompanyState, r: RaidState, act: Act): CalmChoice {
  const memo = CONTENT05.memos.find(m => m.id === r.memo) ?? CONTENT05.memos[0]!;
  const choices = memoChoices(r, memo), quotes = memoQuotes(company, r, choices);
  return { heading: memo.title, sub: memo.text, pickLabel: 'Sign',
    cards: choices.map((ch, i) => ({ key: `${i}`, art: <BoardTileIcon id="memo" />, title: ch.label, line: quotes[i]!.disabled ?? quotes[i]!.text, disabled: quotes[i]!.disabled })),
    take: i => act(c => chooseMemo(c, i), 'card') };
}

/** A build site: one free job; looking at an option spotlights its tile on the board. */
export function buildChoice(company: CompanyState, r: RaidState, onTake: (i: number) => void, onLook: (i: number) => void): CalmChoice {
  const tiles = dungeonOf(company, r.dungeon).tiles;
  return { heading: 'Build site: one free job', pickLabel: 'Sign off', take: onTake, onLook,
    cards: (r.build ?? []).map((o, i) => { const copy = buildCopy(company, r.dungeon, o, r.pos);
      const art = o.kind === 'paperwork' ? <RedTapeIcon /> : o.kind === 'add_trap' ? <TrapIcon trap={o.trap} /> : o.kind === 'fortify' ? <BoardTileIcon id={o.gate} /> : <BoardTileIcon id={tiles[o.tile]?.kind ?? 'build'} />;
      return { key: `${i}`, art, title: copy.title, line: copy.where, detail: copy.detail }; }) };
}

/**
 * The action zone during a card choice: a heading, then the cards side by side. A tap opens a card (its detail shows in
 * place, and the others shrink to their art and title); a second tap on it, or Pick, takes it. A greyed card says why.
 */
export function CalmCards({ choice, choiceKey }: { choice: CalmChoice; choiceKey: string }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => { setOpen(null); play('paper_rustle'); }, [choiceKey]);
  const look = (i: number) => { if (open === i) { choice.take(i); return; } setOpen(i); choice.onLook?.(i); play('tap'); };
  return <section className="v5-raid-controls rc-dock rc-cards" aria-label={choice.heading} data-calm-cards>
    <header className="rc-cards-head"><b>{choice.heading}</b>{choice.sub && <small>{choice.sub}</small>}</header>
    <div className="rc-cards-row" role="radiogroup" aria-label={choice.heading}>
      {choice.cards.map((c, i) => <button key={c.key} type="button" role="radio" aria-checked={open === i} aria-disabled={c.disabled ? true : undefined}
        className={`rc-card${open === i ? ' is-open' : ''}${open !== null && open !== i ? ' is-folded' : ''}${c.rarity ? ` rarity-card-${c.rarity}` : ''}`} data-calm-card={i}
        onClick={() => { if (c.disabled) return; look(i); }}>
        <span className="rc-card-art" aria-hidden="true">{c.art}</span>
        <span className="rc-card-copy"><b>{c.title}</b>{c.tag && <small className="rc-card-tag">{c.tag}</small>}<small className="rc-card-line">{c.line}</small>
          {open === i && c.detail && <small className="rc-card-detail">{c.detail}</small>}</span>
      </button>)}
    </div>
    {open !== null && <button type="button" className="k-btn k-btn--primary rc-card-take" data-calm-take onClick={() => choice.take(open)}>{choice.pickLabel}: {choice.cards[open]!.title}</button>}
  </section>;
}
