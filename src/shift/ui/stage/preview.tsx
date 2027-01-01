// S5, dev only (not a Vite build input): the stage, the offer cards and the report for screenshots at 320/390/430.
// `?view=stage|stage-end|long|offer|camp|report|fell` (long: the longest of a few real seeded invasions, paced).
import { createRoot } from 'react-dom/client';
import { newShift } from '../../engine/shift';
import { newProfile } from '../../engine/save';
import type { CrewMember, ShiftState } from '../../engine/types';
import { shiftCombat, shiftCombatPort } from '../../combat';
import { newProfile as profile0 } from '../../engine/save';
import { crewFor } from '../roster';
import { apply, gameStep, startShift, type Action } from '../store';
import { BattleStage, OfferCards, ShiftReport, type StageBattle, type StageEvent } from './index';

const units: StageBattle['units'] = [
  { id: 'c1', side: 'crew', name: 'Imp', kind: 'imp_marketing', look: 'imp_marketing_a_01', maxHp: 140, slot: 0 },
  { id: 'c2', side: 'crew', name: 'Skeleton', kind: 'skeleton_clerk', look: 'skeleton_clerk_a_01', maxHp: 110, slot: 1 },
  { id: 'c3', side: 'crew', name: 'Slime', kind: 'slime_intern', look: 'slime_intern_a_01', maxHp: 95, slot: 2 },
  { id: 'e1', side: 'enemy', name: 'Knight', kind: 'knight', look: 'knight_a_01', maxHp: 160, slot: 0 },
  { id: 'e2', side: 'enemy', name: 'Rogue', kind: 'rogue', look: 'rogue_a_01', maxHp: 90, slot: 1 },
  { id: 'e3', side: 'enemy', name: 'Cleric', kind: 'cleric', look: 'cleric_a_01', maxHp: 80, slot: 2 },
];
function battle(): StageBattle {
  const hp = units.map(u => u.maxHp), en = units.map(() => 0); const ev: StageEvent[] = []; let i = 0;
  const push = (e: Omit<StageEvent, 'i' | 'hp'>) => ev.push({ ...e, i: i++, hp: [...hp], energy: [...en] });
  push({ kind: 'start', text: 'Fight' });
  const order: [number, number][] = [[0, 3], [3, 0], [1, 4], [4, 1], [2, 5], [5, 0], [0, 4], [3, 1], [1, 3], [4, 0], [0, 3], [2, 4], [1, 3], [0, 5]];
  order.forEach(([a, t], k) => {
    const ua = units[a]!, ut = units[t]!;
    if (hp[a]! <= 0 || hp[t]! <= 0) return;
    push({ kind: 'action', actor: ua.id, target: ut.id, text: `${ua.name} attacks` });
    const dmg = 18 + ((k * 7) % 23), crit = k % 5 === 4;
    hp[t] = Math.max(0, hp[t]! - dmg * (crit ? 2 : 1)); en[a] = Math.min(100, en[a]! + 34);
    push({ kind: 'damage', actor: ua.id, target: ut.id, amount: dmg * (crit ? 2 : 1), crit, text: '' });
    if (ua.side === 'enemy' && k % 2 === 1) { const r = 12; hp[a] = Math.max(0, hp[a]! - r); push({ kind: 'damage', actor: ut.id, target: ua.id, amount: r, text: '', mutation: { id: 'retaliate', text: `Retaliate −${r}` } }); }
    if (hp[t] === 0) push({ kind: 'ko', target: ut.id, text: `${ut.name} is down` });
  });
  push({ kind: 'end', text: 'End' });
  return { units, events: ev, winner: 'crew' };
}
const crew: CrewMember[] = [
  { id: 'c1', kind: 'imp_marketing', level: 3, maxHp: 140, hp: 61, energy: 0 },
  { id: 'c2', kind: 'skeleton_clerk', level: 2, maxHp: 110, hp: 110, energy: 0 },
  { id: 'c3', kind: 'slime_intern', level: 2, maxHp: 95, hp: 0, energy: 0, down: true },
];
function shift(won: boolean): ShiftState {
  const s = newShift({ boardId: 'hollows', crew: crew.map(({ hp: _h, energy: _e, down: _d, ...c }) => c), seed: 'preview' });
  return { ...s, rolls: 31, lap: won ? 5 : 3, mutations: ['retaliate', 'regrow'], crew: [...s.crew, { id: 'temp-9', kind: 'goblin_shaman', level: 3, maxHp: 96, hp: 40, energy: 0, temp: true }],
    phase: { t: 'report', won }, earned: { gold: won ? 362 : 141, ore: won ? 8 : 3, xp: { imp_marketing: 27, skeleton_clerk: 27, slime_intern: 20 } } };
}
/** The longest invasion the real combat fights over a few seeded shifts (it ran over a minute at 1× before pacing). */
function longest(): StageBattle {
  let best: StageBattle | null = null;
  const c = crewFor(profile0(), 'goblin_grunt', ['slime_intern', 'goblin_shaman']);
  for (let k = 0; k < 8; k++) {
    let s: ShiftState = startShift(c, `pace-${k}`);
    for (let i = 0; i < 3000 && s.phase.t !== 'report'; i++) {
      if (s.phase.t === 'battle' && s.phase.kind === 'invasion') {
        const b = shiftCombat.fight(s.crew.filter(x => !x.down), s.phase.enemies, s.phase.seed, s.mutations, s.trapCharges).stage;
        if (!best || b.events.length > best.events.length) best = b;
      }
      const a: Action = gameStep(s, true) ?? (s.phase.t === 'fork' ? { t: 'choose', branch: i % 2 } : { t: 'pick', option: 0 });
      s = apply(s, a, shiftCombatPort);
    }
  }
  return best!;
}
const view = new URLSearchParams(location.search).get('view') ?? 'stage';
const before = { ...newProfile(), xp: { imp_marketing: 40, skeleton_clerk: 8 } };
const el = view === 'long' ? <BattleStage battle={longest()} kind="invasion" title="Invasion · lap 5 of 5" onDone={() => {}} />
  : view.startsWith('stage') ? <BattleStage battle={battle()} kind="invasion" title="Invasion · lap 2 of 5 · Organized" onDone={() => {}} />
  : view === 'offer' ? <OfferCards offer={{ kind: 'mutation', options: ['siphon', 'regrow'] }} crew={crew} onPick={() => {}} />
  : view === 'camp' ? <OfferCards offer={{ kind: 'camp', options: ['recruit', 'rest'], recruit: 'goblin_shaman', recruitLevel: 3, recruitMaxHp: 117 }} crew={crew} onPick={() => {}} />
  : <ShiftReport state={shift(view !== 'fell')} before={before} onAnother={() => {}} onPrep={() => {}} onInspect={() => {}} />;
createRoot(document.getElementById('root')!).render(el);
