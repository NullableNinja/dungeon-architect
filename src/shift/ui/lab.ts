/**
 * K1, M1 shell: the Test Lab's scenarios (dev only, `shift.html?lab`). Each builds a real shift state through the engine
 * (plus plain field edits where a scenario needs a lap or HP the engine would take minutes to reach), so what the lab
 * shows is what play reaches.
 * - Fork · 38% HP and Fork · full HP: a roll of 5 from the gate reaches the first fork with 3 steps left (the board's
 *   acceptance example), the crew at 38% or full HP;
 * - Final invasion: the last lap, one step before the gate (any roll reaches it: the gate stops the roll);
 * - Lap change: the first lap, one step before the gate, so the lap's tile changes preview before the invasion.
 */
import { nodeMap } from '../engine/boards';
import { board, roll } from '../engine/shift';
import type { CrewMember, ShiftState } from '../engine/types';
import { startShift } from './store';
import { crewMaxHp } from '../combat';

const LAB_CREW: Omit<CrewMember, 'hp' | 'energy'>[] = [
  { id: 'c0', kind: 'goblin_grunt', level: 3, maxHp: crewMaxHp('goblin_grunt', 3) },
  { id: 'c1', kind: 'slime_intern', level: 3, maxHp: crewMaxHp('slime_intern', 3) },
  { id: 'c2', kind: 'goblin_shaman', level: 3, maxHp: crewMaxHp('goblin_shaman', 3) },
];
const base = (name: string) => startShift(LAB_CREW, `lab-${name}-${Date.now().toString(36)}`);
/** The node whose only next is the gate (one step before it). */
const beforeGate = (s: ShiftState): string => { const b = board(s); return b.nodes.find(n => n.next.length === 1 && n.next[0] === b.gate)?.id ?? b.gate; };
const atHp = (s: ShiftState, pct: number): ShiftState => ({ ...s, crew: s.crew.map(c => ({ ...c, hp: Math.max(1, Math.round(c.maxHp * pct)) })) });

export interface LabScenario { id: string; name: string; build: () => ShiftState }
export const SCENARIOS: readonly LabScenario[] = [
  { id: 'fork-38', name: 'Fork · 38% HP', build: () => atHp(roll(base('fork38'), 5), 0.38) },
  { id: 'fork-full', name: 'Fork · full HP', build: () => roll(base('forkfull'), 5) },
  { id: 'final', name: 'Final invasion', build: () => { const s = base('final'); return { ...s, lap: board(s).laps - 1, at: beforeGate(s) }; } },
  { id: 'lap', name: 'Lap change', build: () => { const s = base('lap'); return { ...s, lap: 0, at: beforeGate(s) }; } },
];
/** Sanity for the lab's own test: the fork scenarios stop at a fork with steps left. */
export const isFork = (s: ShiftState) => s.phase.t === 'fork' && s.phase.stepsLeft > 0 && (nodeMap(board(s)).get(s.phase.at)?.next.length ?? 0) > 1;
