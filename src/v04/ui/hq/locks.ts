// S5: one lock wording for HQ and the Boardroom (doc 70's form, "Opens at Dungeon 3"), from the rollout's own rules.
import { featureUnlock, type FeatureId } from '../../engine/unlocks';

/** One lock wording on the hub (doc 70's form: "Opens at Dungeon 3"); the dungeon is the one whose clear opens it. */
export function lockText(id: FeatureId): string {
  const r = featureUnlock(id).rule;
  switch (r.kind) {
    case 'cleared': return `Opens at Dungeon ${r.dungeon}`;
    case 'wins': return `Opens at Dungeon ${r.dungeon} · ${r.wins} wins`;
    case 'raids': return `Opens after ${r.raids} raids`;
    case 'buyouts': return r.buyouts === 1 ? 'Opens after your first sale' : `Opens after ${r.buyouts} sales`;
    default: return 'Opens as you go deeper';
  }
}

