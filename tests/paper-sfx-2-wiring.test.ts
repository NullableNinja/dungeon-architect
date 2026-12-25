// @vitest-environment jsdom
// Doc 62 §2 (queue item 23, PR #75): sound pack 2 plays through sound.ts behind the Sound setting with its repeat gaps;
// the prize hooks are its cues; the Town's street bed loops only while asked for and stops with the Sound setting.
import { afterEach, describe, expect, it } from 'vitest';
import { ambiencePlaying, onSfx, play, setSoundEnabled, setTownAmbience, type Sfx } from '../src/v04/ui/sound';
import { playPrize, PRIZE_SFX_IDS } from '../src/v04/ui/siteVisit/prizeSound';
import type { SfxOptions } from '../src/v04/audio/paperSfx';

/** A permissive Web Audio stand-in: every node has params and connects; enough for both packs to schedule. */
class Param { value = 1; setValueAtTime() { return this; } linearRampToValueAtTime() { return this; } exponentialRampToValueAtTime() { return this; } setTargetAtTime() { return this; } }
class Node { gain = new Param(); frequency = new Param(); Q = new Param(); detune = new Param(); playbackRate = new Param(); type = 'sine'; buffer: unknown = null; loop = false; context: Ctx;
  constructor(c: Ctx) { this.context = c; } connect(n: Node) { return n; } disconnect() {} start() {} stop() {} }
class Ctx { currentTime = 0; sampleRate = 8000; state = 'running'; destination = new Node(this); resume() { return Promise.resolve(); }
  createGain() { return new Node(this); } createOscillator() { return new Node(this); } createBiquadFilter() { return new Node(this); } createBufferSource() { return new Node(this); }
  createBuffer(_c: number, n: number) { const d = new Float32Array(n); return { getChannelData: () => d, length: n }; } }
(window as unknown as { AudioContext: typeof Ctx }).AudioContext = Ctx;

const heard: [Sfx, SfxOptions | undefined][] = [];
const off = onSfx((s, o) => heard.push([s, o]));
afterEach(() => { heard.length = 0; setTownAmbience(false); setSoundEnabled(true); });

describe('sound pack 2 wiring', () => {
  it('a pack 2 cue plays through sound.ts and keeps its repeat gap', () => {
    play('town_bell'); play('town_bell');
    expect(heard.filter(([s]) => s === 'town_bell')).toHaveLength(1); // the second is inside the 310 ms gap
  });
  it('nothing plays with Sound off', () => {
    setSoundEnabled(false); play('building_open'); playPrize('jam');
    expect(heard).toEqual([]);
  });
  it('the five prize hooks are pack 2 cues; the jackpot is the large prize (epic)', () => {
    for (const id of PRIZE_SFX_IDS) playPrize(id);
    expect(heard.map(([s]) => s)).toEqual([...PRIZE_SFX_IDS]);
    expect(heard.find(([s]) => s === 'jackpot')![1]).toMatchObject({ rarity: 'epic' });
  });
  it('the Town bed plays while the Town asks for it and stops with the Sound setting', () => {
    setTownAmbience(true);
    expect(ambiencePlaying()).toBe(true);
    setSoundEnabled(false);
    expect(ambiencePlaying()).toBe(false);
    setSoundEnabled(true); // the Town is still on screen: the bed comes back
    expect(ambiencePlaying()).toBe(true);
    setTownAmbience(false);
    expect(ambiencePlaying()).toBe(false);
  });
});
afterEach(() => void off);
