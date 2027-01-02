/**
 * S5, M8: a convenience for S7's slot (its `WelcomeProps` { awayMs, facts, onClose }): the same `AwayCard`, its lines
 * from `awayFromSaves(kv, now, facts)` with `kv` defaulting to localStorage. One card, one contract: S7 may equally
 * render `<AwayCard awayMs lines={awayFromSaves(kv, now, facts)} onClose />` itself. No timing here: the map owns when.
 */
import { AwayCard } from './AwayCard';
import { awayFromSaves, awayLines, type AwayInput } from './awaySummary';
import type { Reader, WorldFacts } from '../world/engine/world';

export interface WelcomeBackCardProps { awayMs: number; facts: WorldFacts; onClose: () => void; kv?: Reader; input?: AwayInput }
const storage = (): Reader | null => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; } };

export function WelcomeBackCard({ awayMs, facts, onClose, kv, input }: WelcomeBackCardProps) {
  const store = kv ?? storage(), now = facts.now ?? Date.now();
  const lines = input ? awayLines(input) : store ? awayFromSaves(store, now, facts)
    : awayLines({ defense: facts.defense.exists ? { inProgress: facts.defense.inProgress } : null, expedition: facts.expedition.exists ? { inProgress: facts.expedition.inProgress } : null, guild: null, enterprise: null });
  return <AwayCard awayMs={awayMs} lines={lines} onClose={onClose} />;
}
