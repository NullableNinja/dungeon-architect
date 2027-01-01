// @vitest-environment jsdom
// S7 (docs/96, Tommy 2026-12-27: "cramped and chaotic… what am I supposed to do with all that information?"): the raid
// screen in three zones behind `raidCalm`. The status band (the raid and its chips; the party and the objective merged
// with the progress), the board, and one action zone (Roll with a small Autopilot chip, or one prompt line during a
// decision). Gold, the odds pill, the legend dots, the quote strip, the event strip and the speed chip leave the screen.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { RaidView } from '../src/v04/ui/RaidView';
import { CalmEventChip, calmGoal, calmPrompt } from '../src/v04/ui/raid/Calm';
import { RAID_COACH, coachTarget } from '../src/v04/ui/raid/hooks';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
// The band and the action zone are their own chunk (React.lazy): resolve it once, so every render below draws them at once.
beforeAll(async () => {
  setFeature('raidCalm', true);
  const h = document.createElement('div'); document.body.appendChild(h); const r = createRoot(h);
  await reactAct(async () => { r.render(<RaidView company={mid()} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />); await import('../src/v04/ui/raid/Calm'); await new Promise(res => setTimeout(res, 0)); });
  reactAct(() => r.unmount()); h.remove(); setFeature('raidCalm', null); overlays.reset();
});
beforeEach(() => { overlays.reset(); localStorage.clear(); setFeature('raidCalm', true); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setFeature('raidCalm', null); });
const mount = (c: CompanyState, speed = 1, onSpeed: (s: number) => void = () => {}) =>
  reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={speed} onSpeed={onSpeed} autopilot="off" onAutopilot={() => {}} />));
const mid = () => { const c = startRaid(newCompany('calm-hud'), 1); return { ...c, raid: { ...c.raid!, turn: 3 } } as CompanyState; };
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const q = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

describe('docs/96: the status band (two lines)', () => {
  it('line 1: the raid and its chips and the menu; line 2: the party and the objective with the progress. No gold, odds or legend dots', () => {
    const c = mid(); const r = c.raid!;
    mount(c);
    expect(q('.v5-raid.is-calm')).toBeTruthy();
    expect(document.documentElement.dataset.raidCalm).toBe('on'); // the GO bar slims to Back and Town (calm.css)
    const band = q('section.rc-band[aria-label="Raid status"]')!;
    expect(band.querySelector('h1.rc-title [aria-hidden]')!.textContent).toBe(`${r.info.name} · D${r.dungeon}`);
    expect(band.querySelector('.rc-goal')!.textContent).toMatch(/^Down (both heroes|all \d heroes|\S+) before the (Final boss|Heart) · /);
    expect(band.querySelectorAll('.rc-hero')).toHaveLength(r.heroes.length);
    expect(q('[data-currency="gold"]')).toBeNull(); // gold hides during a raid
    expect(q('.s2-odds')).toBeNull(); // the odds belong to the briefing
    expect(q('.v8b-legend-btn')).toBeNull(); // the three dots
    expect(q('.s2-hud-alarm')).toBeNull();
    expect(q('.s2-top')).toBeNull();
  });
  it('the party line opens the party file; the coach ids E6 uses stay on screen (all but the speed chip, now in the menu)', () => {
    mount(mid());
    for (const id of [RAID_COACH.menu, RAID_COACH.party, RAID_COACH.alarm, RAID_COACH.board, RAID_COACH.roll, RAID_COACH.autopilot]) expect(coachTarget(id), id).toBeTruthy();
    expect(coachTarget(RAID_COACH.speed)).toBeFalsy();
    reactAct(() => { q<HTMLButtonElement>('.rc-party')!.click(); });
    expect(document.querySelector('[role="dialog"]')).toBeTruthy();
  });
  it('the objective merges with the progress, in words', () => {
    const r = mid().raid!;
    const h0 = { ...r.heroes[0]!, hp: r.heroes[0]!.maxHp };
    const two = { ...r, heroes: [h0, { ...h0, id: `${h0.id}-b` }] };
    expect(calmGoal(two, false, 'Mini-boss in 12 rolls')).toBe('Down both heroes before the Final boss · Mini-boss in 12 rolls');
    expect(calmGoal({ ...two, heroes: [{ ...two.heroes[0]!, name: 'Dana Smith' }] }, true, 'The Heart\'s door opens in 3 rolls')).toBe('Down Dana before the Heart · The Heart\'s door opens in 3 rolls');
    expect(calmGoal({ ...two, heroes: two.heroes.map(h => ({ ...h, hp: 0 })) }, false, 'x')).toBe('Every hero is down');
  });
});

describe('docs/96: one action zone', () => {
  it('normally: Roll and a small Autopilot chip; no speed chip, no quote strip, no event strip', () => {
    mount(mid());
    const dock = q('.rc-dock')!;
    expect(dock.querySelector('.v5-roll')).toBeTruthy();
    expect(dock.querySelector('[data-raid-mode-chip]')).toBeTruthy();
    expect(q('[data-raid-speed-chip]')).toBeNull();
    expect(q('.w7-strip:not([data-ticker-card])')).toBeNull(); // the narration (quote) strip
    expect(q('.le-strip')).toBeNull();
    expect(q('[data-raid-prompt]')).toBeNull();
  });
  it('the board speed moves to the raid menu, 1× or 2× only; a saved 4× steps down to 2×', () => {
    const asked: number[] = [];
    mount(mid(), 4, s => asked.push(s));
    expect(asked).toContain(2);
    mount(mid(), 1);
    reactAct(() => { q<HTMLButtonElement>('.rc-menu')!.click(); });
    expect(q('[data-raid-menu-item="speed"]')!.textContent).toMatch(/^Board speed · 1×/);
    expect(q('[data-raid-menu-item="legend"]')).toBeTruthy();
    reactAct(() => { q<HTMLButtonElement>('[data-raid-menu-item="speed"]')!.click(); });
    expect([...document.querySelectorAll('[data-raid-speed-sheet] .rr-seg button')].map(b => b.textContent).filter(t => t === '4×')).toEqual([]);
  });
  it('a fork: one prompt line; Roll and Autopilot hidden; no panel over the board; the corridor tiles are the buttons', () => {
    const f = load('raid-fork');
    const c = { ...f, raid: { ...f.raid!, replay: true } } as CompanyState; // a replay: no Big Call card
    mount(c);
    expect(q('[data-raid-prompt]')!.textContent).toBe('Pick their corridor. Tap a highlighted path.');
    expect(q('.v5-roll')).toBeNull();
    expect(q('[data-raid-mode-chip]')).toBeNull();
    expect(q('.v5-fork-bar')).toBeNull();
    expect([...document.querySelectorAll('.bs-tap.fork-option')].length).toBe(c.raid!.fork!.options.length);
  });
  it('the prompt: Red Tape, a fork, a card sheet (its own action zone), or none', () => {
    expect(calmPrompt({ nudge: true, fork: false, cards: false })).toMatch(/^Spend Red Tape\? (Tap|Choose) where they land\.$/);
    expect(calmPrompt({ nudge: false, fork: true, cards: false })).toBe('Pick their corridor. Tap a highlighted path.');
    expect(calmPrompt({ nudge: false, fork: false, cards: true })).toBe('');
    expect(calmPrompt({ nudge: false, fork: false, cards: false })).toBeNull();
  });
});

describe('docs/96: the live event is a chip', () => {
  it('names the event (and its armed Multiplier); a tap opens its dice in a sheet', () => {
    const c = { ...mid(), liveEvents: { instance: 'shred_week@2026-12-21', mult: 2 } } as unknown as CompanyState;
    reactAct(() => root.render(<CalmEventChip company={c} act={() => {}} />));
    const chip = q<HTMLButtonElement>('[data-raid-event-chip]')!;
    expect(chip.textContent).toBe('Shred Week ×2');
    reactAct(() => { chip.click(); });
    expect(document.querySelector('[role="dialog"]')).toBeTruthy();
  });
});

describe('switch off: the raid as before', () => {
  it('the old HUD and dock, no band', () => {
    setFeature('raidCalm', false);
    mount(mid());
    expect(q('.rc-band')).toBeNull();
    expect(q('.s2-top')).toBeTruthy();
    expect(q('[data-raid-speed-chip]')).toBeTruthy();
    expect(document.documentElement.dataset.raidCalm).toBeUndefined();
  });
});

describe('docs/96 with S2: the Red Tape choices on the board', () => {
  it('one choice per way the roll can go, on its landing tile, tagged; a bend says it costs one Red Tape', async () => {
    const { redTapeChoices } = await import('../src/v04/ui/raid/boardChoices');
    const { nudgeLandings } = await import('../src/v04/engine/forkChoice');
    const base = load('raid-roll');
    const c = { ...base, raid: { ...base.raid!, redTape: 3, turn: 1, pendingRoll: 3 } } as unknown as CompanyState;
    const landings = nudgeLandings(c);
    const choices = redTapeChoices(c);
    expect(landings.length).toBeGreaterThan(1); // the seeded die: keep plus at least one bend
    expect(choices.length).toBeGreaterThan(0);
    expect(new Set(choices.map(x => x.tile)).size).toBe(choices.length); // one tap per tile
    for (const ch of choices) {
      expect(ch.tag.length).toBeGreaterThan(0);
      if (ch.nudge !== 0) expect(ch.tag).toMatch(/^Spend 1 tape · /); else { expect(ch.tag).toMatch(/^Keep · /); expect(ch.tag).not.toMatch(/1 tape/); } // S2 s2-066 (the lead): each tag leads with its choice
      expect(ch.label).toMatch(/lands on /);
    }
  });
  it('no raid: no choices', async () => {
    const { redTapeChoices } = await import('../src/v04/ui/raid/boardChoices');
    expect(redTapeChoices({ ...mid(), raid: undefined } as unknown as CompanyState)).toEqual([]);
  });
});

describe('docs/96 with S5: gold hides, a change floats from the band', () => {
  it('"+N gold" rises from the status band when gold changes (S5\'s GoldFloat, placed in the band)', () => {
    vi.useFakeTimers();
    try {
      const c = mid();
      mount(c);
      expect(q('[data-gold-float]')).toBeNull();
      mount({ ...c, gold: c.gold + 500 } as CompanyState);
      reactAct(() => { vi.advanceTimersByTime(700); });
      const f = q('.rc-band [data-gold-float]')!;
      expect(f.getAttribute('data-gold-float')).toBe('500');
      expect(f.getAttribute('aria-hidden')).toBe('true');
    } finally { vi.useRealTimers(); }
  });
});

describe('docs/96 (the lead): a card choice takes the action zone, never a sheet over the board', () => {
  const mountWith = async (c: CompanyState, act: (fn: (x: CompanyState) => CompanyState) => void) => {
    await reactAct(async () => { root.render(<RaidView company={c} act={act as never} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />); await new Promise(res => setTimeout(res, 0)); });
  };
  for (const [fixture, stage] of [['raid-pick', 'pick'], ['raid-memo', 'memo'], ['raid-build', 'build']] as const) {
    it(`${stage}: compact cards in the zone; a tap opens one in place, a second tap takes it; the board stays visible`, async () => {
      const c = load(fixture);
      expect(c.raid!.stage).toBe(stage);
      const taken: ((x: CompanyState) => CompanyState)[] = [];
      await mountWith(c, fn => { taken.push(fn); });
      expect(q('.v5-sheet-overlay')).toBeNull(); // no sheet over the board
      expect(q('.v61-build')).toBeNull();
      expect(q('.v5-board-wrap')).toBeTruthy();
      const zone = q('[data-calm-cards]')!;
      expect(zone).toBeTruthy();
      expect(q('.v5-roll')).toBeNull(); // the cards are the action zone
      const cards = [...zone.querySelectorAll<HTMLButtonElement>('[data-calm-card]')];
      expect(cards.length).toBeGreaterThanOrEqual(2); expect(cards.length).toBeLessThanOrEqual(3);
      const i = cards.findIndex(b => b.getAttribute('aria-disabled') !== 'true');
      reactAct(() => { cards[i]!.click(); });
      expect(cards[i]!.getAttribute('aria-checked')).toBe('true');
      expect(q('[data-calm-take]')!.textContent).toMatch(/^(Teach|Sign|Sign off): /);
      const before = taken.length;
      reactAct(() => { cards[i]!.click(); });
      expect(taken.length).toBe(before + 1); // the second tap takes it
      expect(taken.at(-1)!(c).raid?.stage ?? 'done').not.toBe(stage);
    });
  }
});

describe('docs/96 (the lead): the Big Call is chosen on the board; the ticker stays on the band', () => {
  const mountF = async (c: CompanyState, act: (fn: (x: CompanyState) => CompanyState) => void, autopilot: 'off' | 'path' = 'off') => {
    await reactAct(async () => { root.render(<RaidView company={c} act={act as never} speed={1} onSpeed={() => {}} autopilot={autopilot} onAutopilot={() => {}} />); await new Promise(res => setTimeout(res, 0)); });
  };
  it('the fork that decides the raid: no card over the board, its prompt line, the corridor tiles take it', async () => {
    const c = load('raid-fork');
    const acts: ((x: CompanyState) => CompanyState)[] = [];
    await mountF(c, fn => { acts.push(fn); });
    expect(q('[data-big-call]')).toBeNull();
    const prompt = q('[data-raid-prompt]')!.textContent!;
    expect(prompt).toBe('This fork decides the raid. Tap a highlighted path.'); // raid-fork's fork is a Big Call (its corridors' spread is wide)
    expect(q('.s2-board-host')!.hasAttribute('inert')).toBe(false);
    const tile = q<HTMLButtonElement>('.bs-tap.fork-option')!;
    reactAct(() => { tile.click(); });
    expect(acts.at(-1)!(c).raid!.stage).not.toBe('fork');
  });
  it('under autopilot the Big Call counts down on its prompt line, then takes the recommended corridor', () => {
    const f = load('raid-fork');
    const c = { ...f, raid: { ...f.raid!, seed: `${f.raid!.seed}-auto` } } as CompanyState; // the Big Call is once per raid (keyed by seed): a raid of its own
    const acts: ((x: CompanyState) => CompanyState)[] = [];
    vi.useFakeTimers(); // the chunk is already loaded (beforeAll), so the render is synchronous and every countdown timer is fake
    try {
      reactAct(() => root.render(<RaidView company={c} act={((fn: (x: CompanyState) => CompanyState) => { acts.push(fn); }) as never} speed={1} onSpeed={() => {}} autopilot="path" onAutopilot={() => {}} />));
      expect(q('[data-big-call-calm]')!.textContent).toMatch(/Autopilot takes its pick in 8 s\./);
      for (let i = 0; i < 9; i++) reactAct(() => { vi.advanceTimersByTime(1000); });
    } finally { vi.useRealTimers(); }
    expect(acts.some(fn => fn(c).raid?.stage !== 'fork')).toBe(true);
  });
  it('the ticker never sits over the board: under calm it has no place in the raid column, only the band\'s slot', () => {
    mount(mid());
    expect(document.querySelector('.v5-raid.is-calm > .rr-ticker')).toBeNull();
    expect(document.querySelector('.v5-raid.is-calm > .w7-strip')).toBeNull();
  });
});
