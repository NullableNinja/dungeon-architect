// S5, dev only (not a Vite build input): the Expedition stage, cards and report for screenshots at 320/390/430.
// `?view=fight|beats|intro|build|gift|upgrade|event|clear|home|fell`.
import { createRoot } from 'react-dom/client';
import { expeditionCombat, travelerMaxHp } from '../../combat';
import { fight, leave, newTrip, pick, resolve, roll } from '../../engine/trip';
import { newExpeditionProfile } from '../../engine/save';
import type { TripState } from '../../engine/types';
import { BattleStage, BuildChip, EventCards, GiftCards, TripReport } from './index';

const start = (job: string, seed: string) => newTrip({ destination: 'road', traveler: { id: 'trav-1', classId: 'mage', level: 1 }, job, seed, maxHpOf: travelerMaxHp });
function play(s: TripState, stopAt = 99) {
  let stage = null as ReturnType<typeof expeditionCombat.fight>['stage'] | null;
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    const p = s.phase;
    if (p.t === 'ready' && s.day >= stopAt) { s = leave(s); break; }
    if (p.t === 'battle') { const f = expeditionCombat.fight(s.traveler, p.foes, p.seed, s.gifts, s.rescues); if (p.foes.length > 1 || !stage) stage = f.stage; s = fight(s, { fight: () => f }); continue; }
    s = p.t === 'ready' ? roll(s) : p.t === 'travel' ? resolve(s) : p.t === 'offer' ? pick(s, 0, { maxHpOf: travelerMaxHp }) : s;
  }
  return { s, stage };
}
const beats = {
  units: [{ id: 't', side: 'crew' as const, name: 'Mage', kind: 'mage', look: 'mage_a_01', maxHp: 200, slot: 0 }, { id: 'm', side: 'enemy' as const, name: 'Ogre', kind: 'ogre_bouncer', look: 'ogre_bouncer_a_01', maxHp: 300, slot: 0, boss: true }],
  winner: 'crew' as const,
  events: [
    { i: 0, kind: 'start' as const, text: '', hp: [200, 300], energy: [60, 0] },
    { i: 1, kind: 'action' as const, actor: 'm', target: 't', text: '', hp: [200, 300] },
    { i: 2, kind: 'damage' as const, actor: 'm', target: 't', amount: 200, text: '', hp: [0, 300] },
    { i: 3, kind: 'heal' as const, target: 't', amount: 60, special: 'revive', text: '', hp: [60, 300], energy: [0, 0], gift: { id: 'rescue', text: 'Back on your feet · 60 HP' } },
    ...Array.from({ length: 6 }, (_, k) => [
      { i: 4 + k * 2, kind: 'action' as const, actor: 't', target: 'm', text: '', hp: [60, 300 - k * 20], energy: [k * 20, 0] },
      { i: 5 + k * 2, kind: 'damage' as const, actor: 't', target: 'm', amount: 20, text: '', hp: [60, 280 - k * 20], gift: { id: 'opening_thunder', text: 'Opening Thunder −20' } },
    ]).flat(),
    { i: 20, kind: 'damage' as const, actor: 't', target: 'm', amount: 180, text: '', hp: [60, 0], energy: [0, 0], ultimate: { job: 'stormcaller', name: 'Thunderhead', text: 'Thunderhead −180' } },
    { i: 21, kind: 'end' as const, text: '', hp: [60, 0] },
  ],
};
const view = new URLSearchParams(location.search).get('view') ?? 'fight';
const before = { ...newExpeditionProfile(), mastery: { 'trav-1:stormcaller': 30, 'trav-1:warden': 30 } };
let el;
if (view === 'fight') el = <BattleStage battle={play(start('stormcaller', 'pv'), 9).stage!} kind="battle" title="Day 7 · Ambush" onDone={() => {}} />;
else if (view === 'beats') el = <BattleStage battle={beats} kind="boss" title="Day 10 · Guardian" onDone={() => {}} />;
else if (view === 'intro') el = <BattleStage battle={beats} kind="boss" title="Day 10 · Guardian" intro={{ kicker: 'Day 10 · Guardian', title: 'The first guardian of the road', sub: 'Ogre Bouncer' }} onDone={() => {}} />;
else if (view === 'build') { const { s } = play(start('stormcaller', 'pv-build'), 16); el = <div style={{ display: 'grid', gap: 8 }}><BuildChip trip={s} /></div>; }
else if (view === 'gift') el = <GiftCards options={['vampiric_grip', 'blade_rhythm']} owned={['opening_thunder', 'four_leaves']} onPick={() => {}} rerollsLeft={1} onReroll={() => {}} />;
else if (view === 'upgrade') el = <GiftCards options={['arc_jump', 'vampiric_grip']} owned={['opening_thunder']} onPick={() => {}} rerollsLeft={0} onReroll={() => {}} />;
else if (view === 'event') el = <EventCards id="lunch" traveler={{ hp: 140, maxHp: 380, energy: 30 }} onPick={() => {}} />;
else {
  const seed = view === 'clear' ? 'pv-clear' : view === 'fell' ? 'pv-fell' : 'pv-home';
  let { s } = play(start(view === 'home' ? 'stormcaller' : 'warden', seed), view === 'home' ? 11 : 99);
  if (view === 'clear' && s.phase.t === 'report' && s.phase.result !== 'clear') s = { ...s, phase: { t: 'report', result: 'clear' }, day: 30 };
  if (view === 'fell' && s.phase.t === 'report' && s.phase.result !== 'loss') s = { ...s, phase: { t: 'report', result: 'loss' }, day: 20 };
  el = <TripReport state={s} before={before} onAnother={() => {}} onPrep={() => {}} onInspect={() => {}} />;
}
createRoot(document.getElementById('root')!).render(el);
