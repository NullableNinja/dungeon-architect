/**
 * S5, M1: the words on offer cards. Each card says what the pick does *for this crew* (the PoC Hero gifts' strength).
 * The rule and its number come from the engine's MUTATION_RULES (engine/mutations.ts: the same table the combat adapter
 * maps into BattleMods), so a card never quotes a number the fight does not use.
 */
import { classText, monsterText } from '../../../v04/engine/content';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../../v04/engine/types';
import type { CrewMember, MutationId, Offer } from '../../engine/types';
import { MUTATION_RULES } from '../../engine/mutations';
import { TUNING, recruitLevel, recruitMaxHp } from '../../engine/shift';

export { MUTATION_RULES };

const isMonster = (k: string): k is MonsterId => (MONSTER_IDS as readonly string[]).includes(k);
const isClass = (k: string): k is ClassId => (CLASS_IDS as readonly string[]).includes(k);
/** Display name of a crew or hero kind (production content), falling back to the id in words. */
export function kindName(kind: string): string {
  try { if (isMonster(kind)) return monsterText(kind).name; if (isClass(kind)) return classText(kind).name; } catch { /* fall through */ }
  return kind.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
}

export interface OfferCardText { key: string; title: string; rule: string; forCrew: string; tag?: string }
const fighting = (crew: CrewMember[]) => crew.filter(c => !c.down);
const pctOf = (n: number, pct: number) => Math.max(1, Math.round((n * pct) / 100));

/** One card's words for a mutation, against the crew as it stands (the rule's text, then what its value means here). */
export function mutationCard(id: MutationId, crew: CrewMember[]): OfferCardText {
  const r = MUTATION_RULES[id], v = r.value, cmd = crew[0], live = fighting(crew), n = live.length;
  const cmdName = cmd ? kindName(cmd.kind) : 'commander', cmdMax = cmd?.maxHp ?? 0;
  const forCrew: Record<typeof r.mod, () => string> = {
    lifesteal: () => `Your ${cmdName} (${cmd?.hp ?? 0}/${cmdMax} HP) heals ${v}% of every hit it lands${cmd && cmd.hp < cmdMax ? ', starting now' : ''}.`,
    thorns: () => `${n} of your crew hit back for ${v}% of what they take; your ${cmdName} (${cmdMax} HP) soaks the most.`,
    startEnergy: () => `${n} monster${n === 1 ? '' : 's'} open${n === 1 ? 's' : ''} every fight with +${v} energy.`,
    shieldStart: () => `Your ${cmdName} starts each fight behind a ${pctOf(cmdMax, v)} HP shield; ${live.reduce((t, c) => t + pctOf(c.maxHp, v), 0)} across the crew.`,
    doubleStrike: () => `About 1 in ${Math.max(1, Math.round(100 / Math.max(1, v)))} of your crew's attacks lands twice.`,
    regenPct: () => `Your ${cmdName} regrows ~${pctOf(cmdMax, v)} HP a round.`,
  };
  return { key: id, title: r.name, rule: r.text, forCrew: forCrew[r.mod](), tag: 'Lasts this shift' };
}

/** The camp's cards: a temporary ally, or rest (heal and revive). */
export function campCards(offer: Extract<Offer, { kind: 'camp' }>, crew: CrewMember[]): OfferCardText[] {
  // H1 (one HP scale): the recruit's level and max HP are fixed on the offer; an older offer falls back exactly as pick does.
  const lvl = offer.recruitLevel ?? recruitLevel({ crew }), maxHp = offer.recruitMaxHp ?? recruitMaxHp(lvl);
  const pct = Math.round(TUNING.restPct * 100), down = crew.filter(c => c.down).length;
  const hurt = fighting(crew).reduce((t, c) => t + Math.min(c.maxHp - c.hp, Math.round(c.maxHp * TUNING.restPct)), 0);
  return offer.options.map(o => o === 'recruit'
    ? { key: 'recruit', title: `Recruit ${kindName(offer.recruit)}`, rule: `Lv ${lvl} · ${maxHp} HP joins the crew.`, forCrew: `Your crew fights ${fighting(crew).length + 1} strong until the shift ends.`, tag: 'Temporary ally' }
    : { key: 'rest', title: 'Rest at camp', rule: `Everyone heals ${pct}% of max HP${down ? ' and the fallen get back up' : ''}.`, forCrew: down ? `Revives ${down} and restores about ${hurt} HP.` : hurt ? `Restores about ${hurt} HP across the crew.` : 'Your crew is already at full HP.', tag: 'Now' });
}
export function offerCards(offer: Offer, crew: CrewMember[]): OfferCardText[] {
  return offer.kind === 'mutation' ? offer.options.map(id => mutationCard(id, crew)) : campCards(offer, crew);
}
