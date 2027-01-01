import type { MutationId } from './types';

/**
 * Shift mutations: one table for the engine, the combat adapter (BattleMods mapping) and the offer cards' text.
 * Values are examples (tunable). `mod` names the production BattleMods field the adapter sets; `value` is its amount.
 */
export interface MutationRule { id: MutationId; name: string; mod: 'lifesteal' | 'thorns' | 'startEnergy' | 'shieldStart' | 'doubleStrike' | 'regenPct'; value: number; text: string }
export const MUTATION_RULES: Record<MutationId, MutationRule> = {
  siphon:    { id: 'siphon',    name: 'Siphon',     mod: 'lifesteal',    value: 22, text: 'Each hit heals the attacker for 22% of the damage dealt.' },
  retaliate: { id: 'retaliate', name: 'Retaliate',  mod: 'thorns',       value: 30, text: 'Attackers take 30% of the damage they deal back.' },
  livewire:  { id: 'livewire',  name: 'Live wire',  mod: 'startEnergy',  value: 40, text: 'Begin every fight with 40 extra energy (ultimates come sooner).' },
  thickhide: { id: 'thickhide', name: 'Thick hide', mod: 'shieldStart',  value: 20, text: 'Begin every fight with a shield worth 20% of max HP.' },
  frenzy:    { id: 'frenzy',    name: 'Frenzy',     mod: 'doubleStrike', value: 25, text: '25% chance to strike twice.' },
  regrow:    { id: 'regrow',    name: 'Regrow',     mod: 'regenPct',     value: 6,  text: 'Heal 6% of max HP at the end of every round.' },
};
