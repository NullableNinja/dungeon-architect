// S5, M5: a mid-game roster for the screens' tests and preview, built only through H1's engine actions.
import { bankGear } from '../engine/blacksmith';
import { buyTraining } from '../engine/training';
import { deposit, grantMastery, grantXp, newRoster, xpFor } from '../engine/roster';
import type { RosterState } from '../engine/types';

export function sampleRoster(goldLeft = 2600): RosterState {
  let r = newRoster('preview');
  r = deposit(r, { source: 'expedition', id: 'trip-1', gold: 20000, materials: { thread: 2 } });
  r = bankGear(r, [
    { id: 'audit_gloves', day: 10, from: 'guardian', trip: 'trip-1' }, { id: 'audit_gloves', day: 20, from: 'guardian', trip: 'trip-1' },
    { id: 'golden_parachute', day: 30, from: 'guardian', trip: 'trip-1' },
  ]);
  r = grantXp(r, 'h2', xpFor(7) + 20, 7);                 // the rogue: level 7, part way to 8
  r = grantMastery(r, 'h2', 'duelist', 30);
  r = grantMastery(r, 'h2', 'vanguard', 12);
  r = grantXp(r, 'm2', xpFor(10) + 5, 10);                // the slime: level 10, both branches open
  r = grantXp(r, 'm1', xpFor(6), 6);                      // the goblin: level 6, branches locked
  for (let i = 0; i < 4; i++) r = buyTraining(r, 'hero', 'atk');
  for (let i = 0; i < 2; i++) r = buyTraining(r, 'hero', 'hp');
  return { ...r, gold: goldLeft };
}
