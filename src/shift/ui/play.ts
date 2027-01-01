/**
 * K1 (Q3 M1-4): Auto and speed survive a reload and a trip to Modes. Each mode keeps them under its own key (beside its
 * save), and a finished shift or trip turns Auto off again (the next one starts with the player's roll).
 */
import { useCallback, useState } from 'react';
import type { KV, Speed } from './store';

export interface Play { auto: boolean; speed: Speed }
export const PLAY_KEYS = { defense: 'da:shift:play:1', expedition: 'da:expedition:play:1' } as const;

export function loadPlay(kv: KV, key: string): Play {
  try { const p = JSON.parse(kv.getItem(key) ?? 'null'); return { auto: p?.auto === true, speed: p?.speed === 2 || p?.speed === 4 ? p.speed : 1 }; } catch { return { auto: false, speed: 1 }; }
}
export const savePlay = (kv: KV, key: string, p: Play): void => kv.setItem(key, JSON.stringify(p));

/** [auto, setAuto, speed, setSpeed], each change saved at once. */
export function usePlay(kv: KV, key: string): [boolean, (v: boolean | ((a: boolean) => boolean)) => void, Speed, (v: Speed | ((s: Speed) => Speed)) => void] {
  const [play, setPlay] = useState<Play>(() => loadPlay(kv, key));
  const update = useCallback((f: (p: Play) => Play) => setPlay(p => { const n = f(p); savePlay(kv, key, n); return n; }), [kv, key]);
  const setAuto = useCallback((v: boolean | ((a: boolean) => boolean)) => update(p => ({ ...p, auto: typeof v === 'function' ? v(p.auto) : v })), [update]);
  const setSpeed = useCallback((v: Speed | ((s: Speed) => Speed)) => update(p => ({ ...p, speed: typeof v === 'function' ? v(p.speed) : v })), [update]);
  return [play.auto, setAuto, play.speed, setSpeed];
}
/** The speed button's cycle in every mode: 1× → 2× → 4× → 1× (S5's stage chip cycles the same). */
export const nextSpeed = (v: Speed): Speed => (v === 1 ? 2 : v === 2 ? 4 : 1);
