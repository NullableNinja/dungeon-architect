/**
 * S5, M1: the words on offer cards. Each card says what the pick does *for this crew* (the PoC Hero gifts' strength).
 * MUTATION_RULES is PROVISIONAL: replace it with the numbers the engine maps into BattleMods (H1 / the lead) when they
 * are exported; until then these are the values the copy quotes.
 */
import { classText, monsterText } from '../../../v04/engine/content';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../../v04/engine/types';
import type { CrewMember, MutationId, Offer } from '../../engine/types';
import { TUNING } from '../../engine/shift';

export const MUTATION_RULES: Record<MutationId, { name: string; pct: number }> = {
  siphon: { name: 'Siphon', pct: 15 },        // the attacker heals pct% of the damage it deals
  retaliate: { name: 'Retaliate', pct: 20 },  // pct% of damage taken is dealt back to the attacker
  livewire: { name: 'Live wire', pct: 10 },   // attacks shock; pct% chance to stun
  thickhide: { name: 'Thick hide', pct: 20 }, // +pct% max HP for the shift
  frenzy: { name: 'Frenzy', pct: 25 },        // +pct% speed while under half HP
  regrow: { name: 'Regrow', pct: 5 },         // heal pct% max HP at the start of each turn
};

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

/** One card's words for a mutation, against the crew as it stands. */
export function mutationCard(id: MutationId, crew: CrewMember[]): OfferCardText {
  const r = MUTATION_RULES[id], cmd = crew[0], live = fighting(crew), n = live.length;
  const cmdName = cmd ? kindName(cmd.kind) : 'commander';
  const lines: Record<MutationId, () => [string, string]> = {
    siphon: () => [`Every hit heals the attacker ${r.pct}% of the damage.`, `Your ${cmdName} (${cmd?.hp ?? 0}/${cmd?.maxHp ?? 0} HP) heals a share of every hit it lands${cmd && cmd.hp < cmd.maxHp ? ', starting now' : ''}.`],
    retaliate: () => [`${r.pct}% of damage taken hits back at the attacker.`, `${n} of your crew reflect hits; your ${cmdName} soaks the most.`],
    livewire: () => [`Attacks shock; ${r.pct}% chance to stun.`, `${n} attacker${n === 1 ? '' : 's'} on your side: about one stun every ${Math.max(1, Math.round(100 / r.pct / Math.max(1, n)))} rounds.`],
    thickhide: () => [`+${r.pct}% max HP for this shift.`, `Your ${cmdName}: ${cmd?.maxHp ?? 0} → ${Math.round((cmd?.maxHp ?? 0) * (1 + r.pct / 100))} max HP; the whole crew gains ${live.reduce((t, c) => t + pctOf(c.maxHp, r.pct), 0)} HP.`],
    frenzy: () => [`+${r.pct}% speed while under half HP.`, (() => { const low = live.filter(c => c.hp < c.maxHp / 2).length; return low ? `${low} of your crew ${low === 1 ? 'is' : 'are'} under half HP right now.` : 'Nobody is under half HP yet: it kicks in as fights wear on.'; })()],
    regrow: () => [`Heal ${r.pct}% max HP at the start of each turn.`, `Your ${cmdName} regrows ~${pctOf(cmd?.maxHp ?? 0, r.pct)} HP a turn.`],
  };
  const [rule, forCrew] = lines[id]();
  return { key: id, title: r.name, rule, forCrew, tag: 'Lasts this shift' };
}

/** The camp's cards: a temporary ally, or rest (heal and revive). */
export function campCards(offer: Extract<Offer, { kind: 'camp' }>, crew: CrewMember[]): OfferCardText[] {
  const lvl = Math.max(1, crew[0]?.level ?? 1), maxHp = 60 + lvl * 12; // the engine's recruit (shift.ts pick)
  const pct = Math.round(TUNING.restPct * 100), down = crew.filter(c => c.down).length;
  const hurt = fighting(crew).reduce((t, c) => t + Math.min(c.maxHp - c.hp, Math.round(c.maxHp * TUNING.restPct)), 0);
  return offer.options.map(o => o === 'recruit'
    ? { key: 'recruit', title: `Recruit ${kindName(offer.recruit)}`, rule: `Lv ${lvl} · ${maxHp} HP joins the crew.`, forCrew: `Your crew fights ${fighting(crew).length + 1} strong until the shift ends.`, tag: 'Temporary ally' }
    : { key: 'rest', title: 'Rest at camp', rule: `Everyone heals ${pct}% of max HP${down ? ' and the fallen get back up' : ''}.`, forCrew: down ? `Revives ${down} and restores about ${hurt} HP.` : hurt ? `Restores about ${hurt} HP across the crew.` : 'Your crew is already at full HP.', tag: 'Now' });
}
export function offerCards(offer: Offer, crew: CrewMember[]): OfferCardText[] {
  return offer.kind === 'mutation' ? offer.options.map(id => mutationCard(id, crew)) : campCards(offer, crew);
}
