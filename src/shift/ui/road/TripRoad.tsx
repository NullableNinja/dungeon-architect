/**
 * M2 Expedition road (docs/103 §M2): `<Road state={TripState} onChoose onDone speed />`, the road scene on the trip
 * engine (H1 fh-h1-014: a rolled day's road walk with forks; a fixed day one step to its landmark). `TripRoad` is the
 * same component under the name K1's shell imports. The section keeps the shell's hooks (`data-road`, `data-day`) and
 * has no live region of its own (the shell's one live line says each day).
 * - `onChoose(i)`: a fork's branch was tapped (0 = A, 1 = B); the shell calls the engine's `choose(s, i)`.
 * - `onDone('walk')`: today's die and hops have played (the shell resolves the day, with its own safety net).
 * - `onDone('skirmish')`: a routine fight's road skirmish has played (`skirmish`: `expeditionCombat.fight(...).stage`);
 *   elites and bosses are S5's stage, so the road plays nothing for them.
 * - `speed`, `look` (the traveler's appearance).
 */
import { useMemo, useRef } from 'react';
import type { TripState } from '../../../expedition/engine/types';
import type { StageBattle } from '../stage/types';
import type { SkirmishPlay } from '../board/Skirmish';
import { RoadScene } from './Road';
import { roadSceneOf } from './trip';

export type TripRoadDone = 'walk' | 'skirmish';
export interface TripRoadProps {
  state: TripState;
  onChoose?: (i: number) => void;
  onDone?: (what: TripRoadDone) => void;
  speed?: number;
  skirmish?: StageBattle | SkirmishPlay | null;
  look?: string;
}

export function Road({ state, onChoose, onDone, speed = 1, skirmish = null, look }: TripRoadProps) {
  // Where today's walk ended: the travel phase says, the offer or fight after it doesn't.
  const landing = useRef<{ day: number; at: string } | null>(null);
  const scene = useMemo(() => {
    const sc = roadSceneOf(state, { look, landing: landing.current?.day === state.day ? landing.current.at : undefined });
    if (state.phase.t === 'travel') landing.current = { day: state.day, at: sc.at };
    return sc;
  }, [state, look]);
  const next = state.days > state.day ? Array.from({ length: state.days - state.day }, (_, i) => state.day + 1 + i).find(d => scene.road.posts?.includes(d)) : undefined;
  return <section className="rd-section" aria-label={`Day ${state.day} of ${state.days}${next ? `, guardian on day ${next}` : ''}`} data-road data-day={state.day}>
    <RoadScene state={scene} speed={speed} skirmish={skirmish} onChoose={i => onChoose?.(i)} onDone={what => onDone?.(what === 'move' ? 'walk' : 'skirmish')} />
  </section>;
}
/** K1's shell imports the road by this name. */
export const TripRoad = Road;
