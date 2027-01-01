// S5, dev only (not a Vite build input): a Guild fight with a rule tag on every party action, for the 320/390/430 captures.
import { guildCombat, heroMaxHp } from '../../combat';
import { ENDLESS } from '../../engine/content';
import type { Fighter, Rule } from '../../engine/types';
import { createRoot } from 'react-dom/client';
import { GuildBattle, type GuildStageBattle, type GuildStageEvent, type TacticTag } from './index';

const units: GuildStageBattle['units'] = [
  { id: 'a1', side: 'crew', name: 'Knight', kind: 'knight', look: 'knight_a_01', maxHp: 300, slot: 0 },
  { id: 'a2', side: 'crew', name: 'Cleric', kind: 'cleric', look: 'cleric_a_01', maxHp: 200, slot: 1 },
  { id: 'a6', side: 'crew', name: 'Barbarian', kind: 'barbarian', look: 'barbarian_a_01', maxHp: 320, slot: 2 },
  { id: 'a3', side: 'crew', name: 'Mage', kind: 'mage', look: 'mage_a_01', maxHp: 180, slot: 3 },
  { id: 'm1', side: 'enemy', name: 'Skeleton', kind: 'skeleton_clerk', look: 'skeleton_clerk_a_01', maxHp: 260, slot: 0 },
  { id: 'm2', side: 'enemy', name: 'Spider', kind: 'spider_hr', look: 'spider_hr_a_01', maxHp: 220, slot: 1 },
  { id: 'm3', side: 'enemy', name: 'Ogre', kind: 'ogre_bouncer', look: 'ogre_bouncer_a_01', maxHp: 420, slot: 2 },
];
const hp = units.map(u => u.maxHp), ev: GuildStageEvent[] = []; let i = 0;
const push = (e: Omit<GuildStageEvent, 'i' | 'hp'>) => ev.push({ ...e, i: i++, hp: [...hp] });
const at = (id: string) => units.findIndex(u => u.id === id);
push({ kind: 'start', text: '' });
const plan: [string, string, number, TacticTag | null, 'damage' | 'heal'][] = [
  ['m3', 'a1', 180, null, 'damage'], ['a2', 'a1', 110, { index: 2, action: 'heal', target: 'ally_low' }, 'heal'],
  ['a1', 'm3', 60, { index: 0, action: 'attack', target: 'foe_any' }, 'damage'], ['m2', 'a3', 90, null, 'damage'],
  ['a3', 'm2', 80, { index: 1, action: 'strike', target: 'foe_weak' }, 'damage'], ['a6', 'm1', 120, { index: 3, action: 'strike', target: 'foe_healer' }, 'damage'],
  ['m1', 'a6', 70, null, 'damage'], ['a2', 'a3', 60, { index: 3, action: 'group_heal', target: 'party' }, 'heal'],
  ['a1', 'm3', 70, { index: 0, action: 'attack', target: 'foe_any' }, 'damage'], ['a3', 'm2', 140, { index: 1, action: 'strike', target: 'foe_weak' }, 'damage'],
];
for (const [a, t, n, tag, kind] of plan) {
  push({ kind: 'action', actor: a, target: t, text: '', ...(tag ? { tactic: tag } : {}) });
  const k = at(t); hp[k] = kind === 'heal' ? Math.min(units[k]!.maxHp, hp[k]! + n) : Math.max(0, hp[k]! - n);
  push({ kind, actor: a, target: t, amount: n, text: '' });
}
push({ kind: 'end', text: '' });
// `?view=real`: H1's Guild combat (a cleric with Greater Heal on a hurt party against endless floor 5).
const real = () => {
  const m = (id: string, classId: string, role: Fighter['role'], rules: Rule[]): Fighter => { const maxHp = heroMaxHp(classId, 3); return { id, classId, role, level: 3, maxHp, stance: 'balanced', rules, hp: Math.round(maxHp * 0.5), energy: 100 }; };
  const atk: Rule = { when: { t: 'always' }, target: 'frontEnemy', action: 'attack' };
  return guildCombat.fight([m('k', 'knight', 'tank', [atk]), m('r', 'rogue', 'bruiser', [atk]), m('m', 'mage', 'caster', [atk]),
    m('c', 'cleric', 'support', [{ when: { t: 'allyHpBelow', pct: 90 }, target: 'lowestAlly', action: 'greater_heal' }, atk])], ENDLESS.foes(5), 'heal').stage;
};
const isReal = new URLSearchParams(location.search).get('view') === 'real';
createRoot(document.getElementById('root')!).render(<GuildBattle battle={isReal ? real() : { units, events: ev, winner: 'crew' }} floor={isReal ? 5 : 43} route="Endless descent" onDone={() => {}} />);
