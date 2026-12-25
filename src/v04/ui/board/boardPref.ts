import { useSyncExternalStore } from 'react';

/**
 * v0.12 Settings › Board (docs/53 §7.1 decision 5): the Diorama board (default for everyone) or the Classic flat floor
 * plan. A tiny store so BoardStage can read it anywhere; V04App saves it with the other settings.
 */
export type BoardPref = 'diorama' | 'classic';
export const BOARD_PREFS: { id: BoardPref; label: string; hint: string }[] = [
  { id: 'diorama', label: 'Diorama', hint: 'A tilted papercraft board: loops as a model, long runs as a road the camera follows.' },
  { id: 'classic', label: 'Classic', hint: 'The flat floor plan: every slot at once, no camera moves.' },
];
export const cleanBoardPref = (v: unknown): BoardPref => (v === 'classic' ? 'classic' : 'diorama');
let current: BoardPref = 'diorama';
const listeners = new Set<() => void>();
export function setBoardPref(next: BoardPref): void {
  if (next === current) return;
  current = next;
  listeners.forEach(l => l());
}
export const getBoardPref = (): BoardPref => current;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useBoardPref = (): BoardPref => useSyncExternalStore(subscribe, getBoardPref, getBoardPref);
