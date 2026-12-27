// @vitest-environment jsdom
// S5 (the lead's ruling): the raid lines that become the speaker pop-up: the party's intro and mid-boss line (so the
// Champion and Nemesis intros), spoken by the party's leader, once per speaker per raid. Others stay in the ticker.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type Landing } from '../src/v04/engine/raid';
import { firstSighting, partyVoice, raidSpeakerLine, speakEntry, speakerDismissMs } from '../src/v04/ui/events/raidSpeakers';
import { RaidTicker } from '../src/v04/ui/system/RaidTicker';
import { speakers } from '../src/v04/ui/system/speakerCore';
import type { CompanyState } from '../src/v04/engine/company';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => { speakers.reset(); localStorage.clear(); });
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
  it('a bare description (the intro is the goal) is not a line; the Champion speaks for a Champion party (after S2)', () => {
    const r = raid();
    const bare = { ...r, info: { ...r.info, intro: r.info.goal } };
    expect(raidSpeakerLine(bare, { ...r.log[0]!, text: '' })).toBeNull();
    const champ = { ...r, info: { ...r.info, champion: true } };
    expect(partyVoice(champ)).toBeTruthy();
    expect(partyVoice({ ...r, heroes: [] })).toBeUndefined();
  });
  it('auto-dismiss on Autopilot or at 4×', () => {
    expect(speakerDismissMs(false, 1)).toBeNull();
    expect(speakerDismissMs(true, 1)).toBe(5000);
    expect(speakerDismissMs(false, 4)).toBe(5000);
  });
});

const settle = () => rAct(async () => { for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0)); });
const vet = (seed: string): CompanyState => { const c = newCompany(seed); return { ...c, intro: undefined, counters: { ...c.counters, raids: 3 } } as CompanyState; };

describe('the lead\u2019s interruption rules', () => {
  it('a pool-party leader gets the card only the first time they are ever seen', async () => {
    const c = vet('pool-1'); const r = startRaid(c, 1).raid!;
    const pool = { ...r, info: { ...r.info, story: null, champion: false } };
    expect(firstSighting('Someone New')).toBe(true);
    expect(firstSighting('Someone New')).toBe(false);
    speakEntry(c, pool, pool.log[0]!, { autopilot: false, speed: 1 }); await settle();
    expect(speakers.current()?.name).toBe(r.heroes[0]!.name);
    speakers.reset();
    speakEntry(c, { ...pool, seed: 'another-raid' }, pool.log[0]!, { autopilot: false, speed: 1 }); await settle();
    expect(speakers.current()).toBeNull(); // seen before: the ticker has the line
  });
  it('a story party always gets the card (once per raid)', async () => {
    const c = vet('story-1'); const r = startRaid(c, 1).raid!;
    const story = { ...r, info: { ...r.info, story: 'first' as const } };
    speakEntry(c, story, story.log[0]!, { autopilot: false, speed: 1 }); await settle();
    expect(speakers.current()).not.toBeNull();
    speakers.reset();
    speakEntry(c, { ...story, seed: 'next-raid' }, story.log[0]!, { autopilot: false, speed: 1 }); await settle();
    expect(speakers.current()).not.toBeNull(); // unlike a pool leader, a story party speaks every raid
  });
  it('the walkthrough\u2019s first raid has no party card (Pip owns it)', async () => {
    const live = startRaid(newCompany('walk-1'), 1); const r = live.raid!; // the live company: startRaid counted this raid
    expect(live.counters.raids).toBe(1);
    speakEntry(live, r, r.log[0]!, { autopilot: false, speed: 1 }); await settle();
    expect(speakers.current()).toBeNull();
  });
});

describe('the ticker queues the speaker line once per raid', () => {
  it('a fresh raid (a story party) queues the leader\u2019s opening line once; a re-render does not repeat it', async () => {
    const c = vet('spk-2'); const r0 = startRaid(c, 1).raid!; const r = { ...r0, info: { ...r0.info, story: 'first' as const } };
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = () => rAct(async () => root.render(<RaidTicker company={c} raid={r} speed={1} autopilot={false} ready blocked={false}><p>N</p></RaidTicker>));
    await draw(); await draw(); await settle();
    expect(speakers.current()?.speakerId).toBe(`hero:${r.heroes[0]!.id}`);
    expect(speakers.current()?.autoDismissMs).toBeNull();
    await rAct(async () => root.unmount());
  });
});
