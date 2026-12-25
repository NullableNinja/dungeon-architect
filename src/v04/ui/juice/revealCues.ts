/**
 * v1 juice R-008 sound pass (PRIYA-03): the shared reward reveal was silent. Each moment kind gets a short cue plan
 * timed to its own beats: a seal crack on a contract, the merger slam, a card flip per card (rarest last), the stamp,
 * coin ticks during the tally (at most 8) and a coin shower when a supervisor's haul is collected.
 */
import type { SfxOptions, SfxRarity } from '../../audio/paperSfx';
import type { RewardMoment } from '../reward/moments';
import type { Sfx } from '../sound';
import type { CuePlan } from './sfx';

type Beats = { itemsAt: number; step: number; tallyAt: number; tallyStep: number; tallyRun: number; done: number };

export function revealCues(m: RewardMoment, t: Beats, reduced: boolean): CuePlan {
  const rarity: SfxRarity = m.rarity ?? 'common';
  const gold = (m.amounts ?? []).some(a => a.id === 'gold' && a.value > 0);
  if (reduced) {
    // One cue for the finished card: no sequence to follow.
    if (m.kind === 'merger') return [[0, 'merger_slam']];
    if (m.kind === 'contract') return [[0, 'seal_crack', { rarity }]];
    if (m.kind === 'collect' && gold) return [[0, 'coin_shower']];
    return [[0, m.kind === 'chest' ? 'chest_open' : m.cue ?? 'stamp', { rarity }]]; // v1.0 B8: a moment may name its stamp cue
  }
  const plan: [number, Sfx, SfxOptions?][] = [];
  switch (m.kind) {
    case 'contract': plan.push([0, 'paper_rustle'], [650, 'seal_crack', { rarity }], [1150, 'foil_flash', { rarity }]); break;
    case 'merger': plan.push([380, 'merger_slam'], [700, 'foil_flash', { rarity }], [820, 'stamp']); break;
    case 'chest': plan.push([0, 'chest_open', { rarity }]); break;
    default: plan.push([200, m.cue ?? 'stamp']); break; // v1.0 B8
  }
  (m.items ?? []).forEach((item, i) => plan.push([t.itemsAt + i * t.step + 120, 'card_flip', { rarity: item.rarity }]));
  const amounts = m.amounts ?? [];
  if (amounts.length) {
    const ticks = Math.min(8, Math.max(2, amounts.length * 3));
    for (let k = 0; k < ticks; k++) plan.push([t.tallyAt + Math.round((k / ticks) * (amounts.length * t.tallyStep + t.tallyRun)), 'coin_tick', { pitch: Math.min(7, k) }]);
    if (m.kind === 'collect' && gold) plan.push([t.tallyAt + 80, 'coin_shower']);
  }
  return plan;
}
