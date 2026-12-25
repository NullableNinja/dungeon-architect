import { useEffect, useState } from 'react';
import { VAULT_DOOR_STATES, type LootSackState, type VaultDoorState } from '../engine/fx';
import { FxSprite, LootSack, VaultDoor } from './art05';
import { ladderMs, type Tier } from './system/ladder'; // Package D §7: the reward ladder
import { reducedMotion } from './system/feel';

/**
 * Art wire (fx-library batch 2): the loot ceremony on the Quarterly Statement. The vault door and the loot sack stand on
 * one ground line (their manifest ground anchors, see FxState) and step through their named states; the coin shower,
 * gear pour, soul gain and thief dash play over them. Art only: the figures come from the outcome as it already is.
 */
export interface LootCeremonyProps { won: boolean; abandoned?: boolean; gold: number; souls: number; items: number; stolen: boolean }

/**
 * Package D §7: the statement's loot is on the ladder. A loss (or a raid called off) is an S beat (0.7 s); a win is M
 * (1.2 s; M-short 0.8 s when it carried no gear). The door walks its states over the first 60% of the tier.
 */
export const lootTier = (won: boolean, items: number): { tier: Tier; short: boolean } => (won ? { tier: 'M', short: items === 0 } : { tier: 'S', short: false });
export const lootStepMs = (won: boolean, items: number, steps: number) => { const t = lootTier(won, items); return Math.round((ladderMs(t.tier, t) * 0.6) / Math.max(1, steps - 1)); };
const reduced = () => reducedMotion();

/** Door states this outcome walks through, in order (a win swings it all the way open; a loss leaves it forced ajar). */
export function doorSequence(won: boolean, abandoned = false): VaultDoorState[] {
  if (won) return [...VAULT_DOOR_STATES];
  return abandoned ? ['closed'] : ['closed', 'ajar'];
}
/** The sack: returned full on a win, carried off bursting when the heroes got away, half-full when the raid was called off. */
export const sackFor = (won: boolean, abandoned = false, gold = 0): LootSackState => (won ? (gold > 0 ? 'full' : 'empty') : abandoned ? 'half' : 'bursting');

export function LootCeremony({ won, abandoned = false, gold, souls, items, stolen }: LootCeremonyProps) {
  const doors = doorSequence(won, abandoned);
  const [step, setStep] = useState(() => (reduced() ? doors.length - 1 : 0));
  const lad = lootTier(won, items), stepMs = lootStepMs(won, items, doors.length);
  // (the statement's own cues, StatementJuice, already sound the loot: the ladder sets only its pace here)
  useEffect(() => {
    if (step >= doors.length - 1) return;
    const t = window.setTimeout(() => setStep(s => s + 1), stepMs);
    return () => window.clearTimeout(t);
  }, [step, doors.length, stepMs]);
  const door = doors[Math.min(step, doors.length - 1)]!;
  const settled = step >= doors.length - 1;
  return <div className="v8-loot" data-won={won ? 'true' : 'false'} data-tier={lad.tier} aria-hidden="true">
    <span className="v8-loot-item" data-role="vault">
      <VaultDoor state={door} />
      {won && settled && gold > 0 && <FxSprite id="coin_shower" play="loop" />}
      {won && settled && souls > 0 && <FxSprite id="soul_gain" play="once" />}
    </span>
    <span className="v8-loot-item" data-role="sack">
      <LootSack state={sackFor(won, abandoned, gold)} />
      {won && items > 0 && <FxSprite id="gear_pour" play="once" />}
      {!won && stolen && <FxSprite id="thief_dash" play="once" />}
    </span>
  </div>;
}
