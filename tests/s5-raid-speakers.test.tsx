// @vitest-environment jsdom
// S5 (the lead's ruling): the raid lines that become the speaker pop-up: the party's intro and mid-boss line (so the
// Champion and Nemesis intros), spoken by the party's leader, once per speaker per raid. Others stay in the ticker.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type Landing } from '../src/v04/engine/raid';
import { raidSpeakerLine, speakerDismissMs } from '../src/v04/ui/events/raidSpeakers';
import { RaidTicker } from '../src/v04/ui/system/RaidTicker';
import { speakers } from '../src/v04/ui/system/speakerQueue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => speakers.reset());
afterEach(() => { document.body.innerHTML = ''; speakers.reset(); });
const raid = (seed = 'spk') => startRaid(newCompany(seed), 1).raid!;

describe('raidSpeakerLine', () => {
  it('the opening line is the party leader\u2019s, with their class and portrait', () => {
    const r = raid();
    const intro = r.log[0]!;
    expect(intro.kind).toBe('start'); expect(intro.turn).toBe(0);
    const l = raidSpeakerLine(r, intro)!;
    expect(l.speakerId).toBe(`hero:${r.heroes[0]!.id}`);
    expect(l.name).toBe(r.heroes[0]!.name);
    expect(l.line).toBe(intro.text || r.info.intro);
    expect(l.art).toBeTruthy();
  });
  it('the mid-boss line speaks; ambient landings do not', () => {
    const r = raid();
    const mid = { turn: 5, roll: null, tile: 3, kind: 'boss', gate: 'mid', text: r.info.midLine, ev: { step: 'past' } } as unknown as Landing;
    expect(raidSpeakerLine(r, mid)!.line).toBe(r.info.midLine);
    const trap = { turn: 2, roll: 3, tile: 2, kind: 'trap', text: 'Spike Pit fires.' } as unknown as Landing;
    expect(raidSpeakerLine(r, trap)).toBeNull();
    expect(raidSpeakerLine(r, { ...mid, gate: 'mini' } as Landing)).toBeNull();
  });
  it('a Champion\u2019s and a Nemesis\u2019s role say so; the Champion\u2019s intro is not repeated', () => {
    const r = raid();
    const champ = { ...r, info: { ...r.info, champion: true } };
    expect(raidSpeakerLine(champ, r.log[0]!)).toBeNull(); // its intro has the Champion ceremony already
    const mid = { turn: 5, roll: null, tile: 3, kind: 'boss', gate: 'mid', text: r.info.midLine, ev: { step: 'past' } } as unknown as Landing;
    expect(raidSpeakerLine(champ, mid)!.role).toMatch(/^Champion · /);
    expect(raidSpeakerLine({ ...r, nemesis: {} as never }, r.log[0]!)!.role).toMatch(/^Nemesis · /);
  });
  it('auto-dismiss on Autopilot or at 4×', () => {
    expect(speakerDismissMs(false, 1)).toBeNull();
    expect(speakerDismissMs(true, 1)).toBe(5000);
    expect(speakerDismissMs(false, 4)).toBe(5000);
  });
});

describe('the ticker queues the speaker line once per raid', () => {
  it('a fresh raid queues the leader\u2019s opening line once; a re-render does not repeat it', async () => {
    const r = raid('spk-2');
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = () => rAct(async () => root.render(<RaidTicker raid={r} speed={1} autopilot={false} ready blocked={false}><p>N</p></RaidTicker>));
    await draw(); await draw();
    expect(speakers.current()?.speakerId).toBe(`hero:${r.heroes[0]!.id}`);
    expect(speakers.current()?.autoDismissMs).toBeNull();
    await rAct(async () => root.unmount());
  });
});
