/**
 * The road for K1's Expedition shell (drop-in for the placeholder RoadView: `{ state: TripState }`). It is the road
 * scene on today's trip engine: one stop a day (./trip). The section keeps the shell's hooks (`data-road`, `data-day`)
 * and has no live region of its own (the shell's one live line says each day). Optional:
 * - `onDone('walk')`: today's die and step have played (the shell resolves the day on it, with its own safety net);
 * - `onDone('skirmish')`: a routine fight's road skirmish has played;
 * - `skirmish`: that fight's stage (`expeditionCombat.fight(...).stage`); elites and bosses are S5's stage;
 * - `speed`, `look` (the traveler's appearance).
 */
import { useMemo } from 'react';
import type { TripState } from '../../../expedition/engine/types';
import type { StageBattle } from '../stage/types';
import type { SkirmishPlay } from '../board/Skirmish';
import { Road } from './Road';
import { fixedKind, roadStateOf } from './trip';

export type TripRoadDone = 'walk' | 'skirmish';
export interface TripRoadProps {
  state: TripState;
  onDone?: (what: TripRoadDone) => void;
  speed?: number;
  skirmish?: StageBattle | SkirmishPlay | null;
  look?: string;
}

export function TripRoad({ state, onDone, speed = 1, skirmish = null, look }: TripRoadProps) {
  const road = useMemo(() => roadStateOf(state, look), [state, look]);
  const next = Array.from({ length: state.days - state.day }, (_, i) => state.day + 1 + i).find(d => fixedKind(state.destination, d) === 'boss');
  return <section className="rd-section" aria-label={`Day ${state.day} of ${state.days}${next ? `, guardian on day ${next}` : ''}`} data-road data-day={state.day}>
    <Road state={road} speed={speed} skirmish={skirmish} onDone={what => onDone?.(what === 'move' ? 'walk' : 'skirmish')} />
  </section>;
}
