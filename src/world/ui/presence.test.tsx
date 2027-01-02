// @vitest-environment jsdom
// S7: when the map shows the Welcome-back card: after an hour or more away from the game (hidden or closed, not time in
// another mode), once per return; in the map's flow, never over it.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import type { KV } from '../../shift/ui/store';
import { LEGACY_PRESENCE_KEY, WELCOME_AFTER_MS, awayText, installPresence, markLeft, markWelcomed, migratePresence, resetPresenceForTests, welcomeDue } from './presence';
import { WORLD_KEY, markVisited, newWorld, readWorld, serializeWorld } from '../engine/world';
import { World } from './WorldMap';
import { saveProfile } from '../../shift/ui/store';
import { newProfile } from '../../shift/engine/save';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const memory = (): KV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: k => void map.delete(k) }; };
const H = 60 * 60 * 1000;

describe('welcomeDue', () => {
  it('none on a first run or after under an hour; due at an hour; once per return; due again after the next time away', () => {
    const kv = memory(), t = 1_000_000_000;
    expect(welcomeDue(kv, t)).toBeNull();
    markLeft(kv, t);
    expect(welcomeDue(kv, t + WELCOME_AFTER_MS - 1)).toBeNull();
    expect(welcomeDue(kv, t + WELCOME_AFTER_MS)).toBe(WELCOME_AFTER_MS);
    markWelcomed(kv);
    expect(welcomeDue(kv, t + 5 * H)).toBeNull(); // this return was welcomed; time in a mode adds nothing
    markLeft(kv, t + 6 * H);
    expect(welcomeDue(kv, t + 8 * H)).toBe(2 * H);
  });
  it('a broken world save reads as a first run', () => {
    const kv = memory(); kv.setItem(WORLD_KEY, '{nope');
    expect(welcomeDue(kv, Date.now())).toBeNull();
  });
  it('the record lives in da:world:1 and a write keeps what else is there (re-read, never a stale copy)', () => {
    const kv = memory();
    kv.setItem(WORLD_KEY, serializeWorld(markVisited(newWorld(), 'gate')));
    markLeft(kv, 123);
    const w = readWorld(kv.getItem(WORLD_KEY)).state!;
    expect(w.presence).toEqual({ left: 123, welcomed: null });
    expect(w.visited).toEqual(['gate']);
  });
  it('the older key is folded into the world save once, then removed; an existing world presence wins', () => {
    const kv = memory(), t = 5_000_000;
    kv.setItem(LEGACY_PRESENCE_KEY, JSON.stringify({ left: t, welcomed: null }));
    migratePresence(kv);
    expect(kv.getItem(LEGACY_PRESENCE_KEY)).toBeNull();
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.presence).toEqual({ left: t, welcomed: null });
    expect(welcomeDue(kv, t + 2 * H)).toBe(2 * H);
    kv.setItem(LEGACY_PRESENCE_KEY, JSON.stringify({ left: 1, welcomed: null }));
    migratePresence(kv);
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.presence!.left).toBe(t);
  });
  it('the page going away is recorded (pagehide), by a listener that outlives the map', () => {
    resetPresenceForTests();
    const kv = memory(); installPresence(kv, () => 42);
    window.dispatchEvent(new Event('pagehide'));
    expect(readWorld(kv.getItem(WORLD_KEY)).state!.presence!.left).toBe(42);
  });
  it('awayText', () => {
    expect(awayText(H)).toBe('1 h'); expect(awayText(3 * H + 12 * 60_000)).toBe('3 h 12 min'); expect(awayText(52 * H)).toBe('2 days 4 h');
  });
});

describe('on the map', () => {
  let root: Root | null = null, host: HTMLElement | null = null;
  afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); root = null; host = null; });
  const render = (kv: KV) => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); reactAct(() => root!.render(<World kv={kv} open={{ defense: () => {} }} />)); return host; };

  it('after two hours away: S5\'s card at the top of the map, in its flow; Close removes it; not again this return', () => {
    const kv = memory(); saveProfile(kv, newProfile()); markLeft(kv, Date.now() - 2 * H);
    const el = render(kv);
    const slot = el.querySelector('[data-welcome]')!;
    expect(slot).not.toBeNull();
    expect(slot.parentElement!.classList.contains('wm-map')).toBe(true); // in the map's flow, before the places
    expect(slot.nextElementSibling!.classList.contains('wm-places')).toBe(true);
    expect(slot.querySelector('[data-away-card]')).not.toBeNull(); // S5's AwayCard
    expect(slot.querySelector('[data-away-line="defense"]')!.textContent).toContain('nothing running');
    expect(el.querySelector('[role="dialog"], [aria-modal]')).toBeNull();
    reactAct(() => slot.querySelector<HTMLButtonElement>('button')!.click());
    expect(el.querySelector('[data-welcome]')).toBeNull();
    reactAct(() => root?.unmount()); host?.remove();
    expect(render(kv).querySelector('[data-welcome]')).toBeNull();
  });
  it('with no mode saves the card still says how long the player was away (S5\'s content); the return is settled once', () => {
    const kv = memory(); markLeft(kv, Date.now() - 2 * H);
    const el = render(kv);
    expect(el.querySelector('[data-welcome] [data-away-time]')!.textContent).toMatch(/away/);
    expect(welcomeDue(kv, Date.now())).toBeNull();
  });
  it('after half an hour away: no card', () => {
    const kv = memory(); markLeft(kv, Date.now() - H / 2);
    expect(render(kv).querySelector('[data-welcome]')).toBeNull();
  });
});
