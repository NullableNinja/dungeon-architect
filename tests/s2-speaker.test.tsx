// @vitest-environment jsdom
// S2, the lead (Tommy kept missing the strip's "I am a committee of one…"): a line with a named speaker is a dialogue card
// (portrait, name and role, the whole line, Continue), queued as a popup in the modal lane: it never stacks with the
// Incident Report or the Champion intro, by hand it waits for Continue, on Autopilot (or ×4) it closes after 5 s, and each
// speaker speaks once per raid. Lines with no speaker stay in the strip.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid, type Landing } from '../src/v04/engine/raid';
import { RaidView, type Autopilot } from '../src/v04/ui/RaidView';
import { SPEECH_AUTO_MS, introSpeech, landingSpeech, resetSpeech, spokenLines } from '../src/v04/ui/raid/SpeakerCard';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); resetSpeech(); localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); vi.useRealTimers(); });

const LINE = 'I am a committee of one. I voted unanimously to kick your door in, and the minutes will reflect a very long and detailed account of it.';
const raid = (champion = false, seed = 's2-speaker'): CompanyState => {
  const c = startRaid(newCompany(seed), 1);
  return { ...c, raid: { ...c.raid!, seed: `${c.raid!.seed}:${seed}`, info: { ...c.raid!.info, champion, intro: LINE } } } as CompanyState;
};
const mount = (c: CompanyState, autopilot: Autopilot = 'off') => reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot={autopilot} onAutopilot={() => {}} />));
const card = () => document.querySelector<HTMLElement>('[data-speech]');
const report = () => document.querySelector('.v5-intro[aria-label^="Incident report"]');
const tick = async (ms = 30) => { await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
const openDoors = () => reactAct(() => [...document.querySelectorAll<HTMLButtonElement>('.v5-intro button')].find(b => b.textContent === 'Open the doors')!.click());
const visibleModals = () => document.querySelectorAll('[aria-modal="true"]').length;

describe('the speaker card', () => {
  it('a champion raid: the Champion intro, then the Incident Report, then the card; never two at once; it waits for Continue', async () => {
    mount(raid(true));
    for (let i = 0; i < 6; i++) await tick(20);
    expect(document.querySelector('[data-champion-intro]')).toBeTruthy();
    expect(card()).toBeNull();
    expect(visibleModals()).toBe(1);
    reactAct(() => (document.querySelector('[data-champion-go]') as HTMLButtonElement).click());
    await tick();
    expect(report()).toBeTruthy();
    expect(card()).toBeNull(); // never stacked with the report
    expect(visibleModals()).toBe(1);
    openDoors();
    await tick();
    const c = card()!;
    expect(c).toBeTruthy();
    expect(c.getAttribute('role')).toBe('dialog');
    expect(c.getAttribute('aria-modal')).toBe('true');
    expect(visibleModals()).toBe(1);
    expect(c.querySelector('.s2-speech-line')!.textContent).toBe(`“${LINE}”`); // the whole line
    expect(c.querySelector('small')!.textContent).toMatch(/^Champion · /);
    expect(document.activeElement).toBe(c.querySelector('[data-speech-go]')); // focus on Continue
    expect(overlays.snapshot().modal.map(m => m.id)).toContain('raid:speaker'); // a popup in the modal lane
    expect(document.querySelector<HTMLButtonElement>('.v5-roll')!.disabled).toBe(true); // the dice wait
    await tick(200);
    expect(card()).toBeTruthy(); // by hand it waits for the tap
    reactAct(() => (c.querySelector('[data-speech-go]') as HTMLButtonElement).click());
    expect(card()).toBeNull();
    expect(spokenLines(raid(true).raid!.seed).map(s => s.line)).toEqual([LINE]);
  });
  it('on Autopilot it closes itself after 5 s', async () => {
    vi.useFakeTimers();
    mount(raid(false, 's2-speaker-auto'), 'roll');
    await reactAct(async () => { vi.advanceTimersByTime(50); });
    openDoors();
    await reactAct(async () => { vi.advanceTimersByTime(50); });
    expect(card()).toBeTruthy();
    expect(card()!.querySelector('.s2-speech-timer')).toBeTruthy();
    await reactAct(async () => { vi.advanceTimersByTime(SPEECH_AUTO_MS - 200); });
    expect(card()).toBeTruthy();
    await reactAct(async () => { vi.advanceTimersByTime(400); });
    expect(card()).toBeNull();
  });
  it('once per speaker per raid: back in the same raid, the leader does not speak again', async () => {
    const c = raid(false, 's2-speaker-once');
    mount(c);
    await tick();
    openDoors();
    await tick();
    reactAct(() => (card()!.querySelector('[data-speech-go]') as HTMLButtonElement).click());
    reactAct(() => root.unmount()); root = createRoot(host);
    mount(c);
    await tick();
    openDoors();
    await tick();
    expect(card()).toBeNull();
  });
});

describe('who speaks', () => {
  it('the bare description of who came is no speaker line (it stays in the strip)', () => {
    const c = raid(false, 's2-speaker-desc');
    const r = { ...c.raid!, info: { ...c.raid!.info, intro: c.raid!.info.goal } };
    expect(introSpeech(c, r)).toBeNull();
    expect(introSpeech(c, c.raid!)!.name).toBe(c.raid!.heroes[0]!.name);
  });
  it('past the Mid-boss, the leader\'s line (the log\'s midLine) is a speaker line; other landings are not', () => {
    const c = raid(false, 's2-speaker-mid'), r = c.raid!;
    const past = { turn: 9, roll: null, tile: 3, kind: 'boss', gate: 'mid', text: 'You call that a mid-boss?', ev: { step: 'past' } } as unknown as Landing;
    expect(landingSpeech(c, r, past)!.line).toBe('You call that a mid-boss?');
    expect(landingSpeech(c, r, { ...past, gate: 'mini' } as Landing)).toBeNull();
    expect(landingSpeech(c, r, { ...past, kind: 'trap' } as Landing)).toBeNull();
  });
});
