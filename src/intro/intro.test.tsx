// @vitest-environment jsdom
// S5: the first-time explainer per mode: once per mode, dismissible, every number from the engines' rules.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { board } from '../shift/engine/shift';
import { DESTINATIONS } from '../expedition/engine/content';
import { ENTERPRISE } from '../enterprise/sim/economy';
import { GUILD } from '../guild/engine/content';
import { INTRO_KEY, LEGACY_INTRO_KEY, ModeIntroOnce, introCopy, introSeen, markIntroSeen, type IntroKV, type ModeId } from './ModeIntro';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; });
const mem = (): IntroKV & { map: Map<string, string> } => { const map = new Map<string, string>(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, v); }, removeItem: k => { map.delete(k); } }; };
const MODES: ModeId[] = ['defense', 'expedition', 'enterprise', 'guild'];

describe('the words come from the rules', () => {
  it('Defense: the board\'s laps', () => {
    const c = introCopy('defense'), laps = board({ boardId: 'hollows' }).laps;
    expect(c.lines[0]).toContain(`for ${laps} laps`);
    expect(c.pays).toBe(`Pays adventure Gold, ore and XP when the shift ends, with a bonus for holding all ${laps} laps.`);
  });
  it('Expedition: the road\'s days, elite and guardian days', () => {
    const c = introCopy('expedition'), road = DESTINATIONS.road!;
    expect(c.lines[0]).toContain(`for ${road.days} days`);
    expect(c.lines[1]).toBe(`Fights come on the way: an elite on day ${road.eliteDays.join(', ')} and guardians on days ${road.bossDays.slice(0, -1).join(', ')} and ${road.bossDays.at(-1)}.`);
  });
  it('Enterprise: Revenue never becomes Gold; the away cap and the investor percent', () => {
    const c = introCopy('enterprise');
    expect(c.lines[1]).toContain(`up to ${ENTERPRISE.offlineCapHours} hours`);
    expect(c.pays).toContain('it never becomes Gold');
    expect(c.pays).toContain(`${ENTERPRISE.investorPct}% to profits`);
  });
  it('Guild: a party of four, the floor time, the away cap, XP a floor', () => {
    const c = introCopy('guild');
    expect(c.lines[0]).toMatch(/^Send a party of four/);
    expect(c.lines[1]).toBe(`A floor takes ${GUILD.floorMs / 1000} s of game time, and the party keeps going while you are away (up to ${GUILD.awayCapHours} hours counted).`);
    expect(c.pays).toContain(`${GUILD.xpPerFloor} XP per floor cleared`);
  });
  it('short: two lines and a pay line per mode; no "next step" push', () => {
    for (const m of MODES) {
      const c = introCopy(m);
      expect(c.lines).toHaveLength(2);
      expect([...c.lines, c.pays].join(' ').length).toBeLessThan(320);
      expect([...c.lines, c.pays].join(' ')).not.toMatch(/next step|tap here|you must/i);
    }
  });
});

describe('once per mode', () => {
  it('shows on first entry, "Got it" dismisses it and remembers; other modes still show theirs', () => {
    const kv = mem();
    reactAct(() => { root = createRoot(host); root.render(<ModeIntroOnce mode="guild" storage={kv} />); });
    expect(host.querySelector('[data-mode-intro="guild"] h2')!.textContent).toBe("Adventurer's Guild");
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-intro-ok]')!.click(); });
    expect(host.querySelector('[data-mode-intro]')).toBeNull();
    expect(introSeen(kv, 'guild')).toBe(true);
    expect(introSeen(kv, 'defense')).toBe(false);
    reactAct(() => { root!.render(<ModeIntroOnce key="again" mode="guild" storage={kv} />); });
    expect(host.querySelector('[data-mode-intro]')).toBeNull(); // the second entry: nothing
    reactAct(() => { root!.render(<ModeIntroOnce mode="defense" storage={kv} />); });
    expect(host.querySelector('[data-mode-intro="defense"]')).not.toBeNull();
  });
  it('the key is da:intro:1; the first build\'s key is read once, moved and removed, so dismissed cards stay dismissed', () => {
    expect(INTRO_KEY).toBe('da:intro:1');
    const kv = mem(); kv.setItem(LEGACY_INTRO_KEY, JSON.stringify(['defense', 'guild']));
    expect(introSeen(kv, 'guild')).toBe(true);
    expect(introSeen(kv, 'expedition')).toBe(false);
    expect(kv.map.has(LEGACY_INTRO_KEY)).toBe(false);
    expect(JSON.parse(kv.map.get(INTRO_KEY)!)).toEqual(['defense', 'guild']);
    markIntroSeen(kv, 'expedition');
    expect(JSON.parse(kv.map.get(INTRO_KEY)!)).toEqual(['defense', 'guild', 'expedition']);
    // Both present (an old tab wrote the old key later): the new key wins.
    kv.setItem(LEGACY_INTRO_KEY, JSON.stringify(['enterprise']));
    expect(introSeen(kv, 'enterprise')).toBe(false);
  });
  it('a broken flag reads as nothing seen; marking twice stores once', () => {
    const kv = mem(); kv.setItem(INTRO_KEY, '{oops');
    expect(introSeen(kv, 'guild')).toBe(false);
    markIntroSeen(kv, 'guild'); markIntroSeen(kv, 'guild');
    expect(JSON.parse(kv.map.get(INTRO_KEY)!)).toEqual(['guild']);
  });
});
