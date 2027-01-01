// K1 (Q3 M1-4): Auto and speed are kept per mode across a reload and Modes.
import { describe, expect, it } from 'vitest';
import { PLAY_KEYS, loadPlay, savePlay } from './play';
import type { KV } from './store';

const memKV = (): KV => { const m = new Map<string, string>(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } }; };
describe('play settings', () => {
  it('default off at 1×; saved per mode; anything unreadable is the default', () => {
    const kv = memKV();
    expect(loadPlay(kv, PLAY_KEYS.defense)).toEqual({ auto: false, speed: 1 });
    savePlay(kv, PLAY_KEYS.defense, { auto: true, speed: 2 });
    expect(loadPlay(kv, PLAY_KEYS.defense)).toEqual({ auto: true, speed: 2 });
    expect(loadPlay(kv, PLAY_KEYS.expedition)).toEqual({ auto: false, speed: 1 });
    kv.setItem(PLAY_KEYS.expedition, '{bad'); expect(loadPlay(kv, PLAY_KEYS.expedition)).toEqual({ auto: false, speed: 1 });
    kv.setItem(PLAY_KEYS.expedition, JSON.stringify({ auto: 'yes', speed: 7 })); expect(loadPlay(kv, PLAY_KEYS.expedition)).toEqual({ auto: false, speed: 1 });
  });
});
