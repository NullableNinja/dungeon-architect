/**
 * K1: the shell's one store. The browser's localStorage behind H1's `guardedKV` (the lead's ruling, 2 January): a save
 * from a newer build of the game is never overwritten or removed, whichever mode would write it. Every mode and the map
 * use this store; a page without window (tests, the server) gets an empty one.
 */
import { guardedKV } from '../../saves/guard';
import type { KV } from './store';

const none: KV = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
export const kv: KV = guardedKV(typeof window !== 'undefined' && window.localStorage ? window.localStorage : none);
