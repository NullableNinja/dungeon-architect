// H1 h1-035: what the rollout says about every golden save (used to prove `buildingLevels` off changes nothing).
// @ts-ignore -- Node built-ins
import { readdirSync, readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import { FEATURE_UNLOCKS, isEarned, isUnlocked, nextLocked, opensAtLabel, pendingAnnouncements, previewOnly, newlyUnlocked, FEATURE_IDS } from '../src/v04/engine/unlocks';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
export function unlockSnapshot(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const files = (readdirSync('tests/fixtures/saves') as string[]).filter(f => f.endsWith('.json')).sort();
  const fresh = newPlayerCompany('h1-035', 0);
  for (const f of files) {
    const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8'));
    if (!c) continue;
    out[f] = {
      earned: FEATURE_UNLOCKS.map(x => isEarned(c, x.id)), unlocked: FEATURE_UNLOCKS.map(x => isUnlocked(c, x.id)),
      preview: FEATURE_UNLOCKS.map(x => previewOnly(c, x.id)), pending: pendingAnnouncements(c),
      next: nextLocked(c, FEATURE_IDS), fromFresh: newlyUnlocked(fresh, c),
    };
  }
  out['labels'] = FEATURE_UNLOCKS.map(x => opensAtLabel(x.id));
  out['fresh'] = { keys: Object.keys(fresh).sort(), earned: FEATURE_UNLOCKS.map(x => isEarned(fresh, x.id)) };
  return out;
}
