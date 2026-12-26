// S5: one lock wording for HQ and the Boardroom, from the rollout's own rules. It names the real condition ("Opens when
// you clear Dungeon 3"), so it never reads oddly while the player is already in that dungeon (E8 via I1).
import { featureUnlock, type FeatureId } from '../../engine/unlocks';

/** One lock wording on the hub: the unlock rule in words ("Opens when you clear Dungeon 3"). */
export function lockText(id: FeatureId): string {
  const r = featureUnlock(id).rule;
  switch (r.kind) {
    case 'cleared': return `Opens when you clear Dungeon ${r.dungeon}`;
    case 'wins': return `Opens after ${r.wins} wins in Dungeon ${r.dungeon}`;
    case 'raids': return `Opens after ${r.raids} raids`;
    case 'buyouts': return r.buyouts === 1 ? 'Opens after your first sale' : `Opens after ${r.buyouts} sales`;
    default: return 'Opens as you go deeper';
  }
}

