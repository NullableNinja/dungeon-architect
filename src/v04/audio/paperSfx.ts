/** Small procedural cues for cardstock, desk tools and raid rewards. */
export const PAPER_SFX_IDS = [
  'dice_shake', 'dice_land', 'stamp', 'coin_tick', 'coin_shower', 'chest_open',
  'seal_crack', 'foil_flash', 'card_flip', 'merger_slam', 'page_turn', 'paper_rustle',
  'trap_spring', 'campfire', 'alarm_bell', 'xp_tick', 'claim', 'door_slam',
] as const;

export type PaperSfxId = typeof PAPER_SFX_IDS[number];
export type SfxRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'absurd';
export interface SfxOptions {
  volume?: number;
  rarity?: SfxRarity;
  pitch?: number;
  seed?: number;
}

/** Upper bound, in seconds, of each cue's scheduled sound. */
export const SFX_LENGTH: Readonly<Record<PaperSfxId, number>> = {
  dice_shake: .32, dice_land: .18, stamp: .17, coin_tick: .11, coin_shower: .70, chest_open: 1.88,
  seal_crack: .45, foil_flash: .90, card_flip: .20, merger_slam: .39, page_turn: .40, paper_rustle: .33,
  trap_spring: .28, campfire: .72, alarm_bell: 1.40, xp_tick: .10, claim: .46, door_slam: .33,
};

/** Recommended same-cue playback gap for the caller. The scheduler holds no clock state. */
export const SFX_MIN_GAP_MS: Readonly<Record<PaperSfxId, number>> = {
  dice_shake: 170, dice_land: 100, stamp: 100, coin_tick: 55, coin_shower: 420, chest_open: 680,
  seal_crack: 180, foil_flash: 230, card_flip: 80, merger_slam: 210, page_turn: 160, paper_rustle: 130,
  trap_spring: 160, campfire: 400, alarm_bell: 880, xp_tick: 48, claim: 200, door_slam: 170,
};

const ids: ReadonlySet<string> = new Set(PAPER_SFX_IDS);
const rarityRank: Readonly<Record<SfxRarity, number>> = {
  common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5, absurd: 6,
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finiteOr = (value: number | undefined, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

export const isPaperSfx = (id: string): id is PaperSfxId => ids.has(id);

function seededRandom(initial: number): () => number {
  let seed = initial >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 0x100000000;
  };
}

/** Schedule a cue after a nonnegative offset and return its duration, including when muted. */
export function scheduleSfx(ctx: BaseAudioContext, out: AudioNode, id: PaperSfxId, at = 0, opts: SfxOptions = {}): number {
  const start = finiteOr(ctx.currentTime + Math.max(0, finiteOr(at, 0)), ctx.currentTime);
  const volume = clamp(finiteOr(opts.volume, 1), 0, 1);
  const pitch = 2 ** (clamp(finiteOr(opts.pitch, 0), -12, 12) / 12);
  const rarity = rarityRank[opts.rarity ?? 'common'] ?? 0;
  const pitchHz = (hz: number) => clamp(hz * pitch, 18, ctx.sampleRate * .48);
  const seed = finiteOr(opts.seed, 0x70617065);
  // Changes to sample rate and volume leave the timing of wood, paper and metal hits alone.
  const random = seededRandom(seed);
  const texture = seededRandom(seed ^ 0x9e3779b9);
  let duration = 0;

  function endOf(offset: number, length: number): number {
    const end = Math.min(SFX_LENGTH[id], offset + length);
    duration = Math.max(duration, end);
    return end;
  }

  function envelope(offset: number, end: number, gain: number, rise: number): GainNode {
    const amp = ctx.createGain();
    const peak = Math.min(.25, gain) * volume;
    const attack = Math.min(rise, (end - offset) / 4);
    amp.gain.setValueAtTime(0, start + offset);
    amp.gain.linearRampToValueAtTime(peak, start + offset + attack);
    amp.gain.linearRampToValueAtTime(peak * .18, start + offset + (end - offset) * .57);
    amp.gain.linearRampToValueAtTime(0, start + end);
    amp.connect(out);
    return amp;
  }

  function tone(offset: number, length: number, hz: number, gain: number, shape: OscillatorType = 'triangle', to = hz): void {
    const end = endOf(offset, length);
    if (!volume) return;
    const source = ctx.createOscillator();
    source.type = shape;
    source.frequency.setValueAtTime(pitchHz(hz), start + offset);
    if (to !== hz) source.frequency.exponentialRampToValueAtTime(pitchHz(to), start + end);
    source.connect(envelope(offset, end, gain, .005));
    source.start(start + offset);
    source.stop(start + end);
  }

  function grain(offset: number, length: number, hz: number, gain: number, type: BiquadFilterType = 'bandpass', q = .8): void {
    const end = endOf(offset, length);
    if (!volume) return;
    const buffer = ctx.createBuffer(1, Math.max(1, Math.ceil(ctx.sampleRate * (end - offset))), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = texture() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(pitchHz(hz), start + offset);
    filter.Q.setValueAtTime(q, start + offset);
    source.connect(filter);
    filter.connect(envelope(offset, end, gain, .003));
    source.start(start + offset);
    source.stop(start + end);
  }

  function coin(offset: number, hz: number, level: number): void {
    tone(offset, .087, hz, level, 'sine');
    tone(offset, .051, hz * 2.23, level * .38, 'sine');
  }

  switch (id) {
    case 'dice_shake': {
      for (let i = 0; i < 6; i++) {
        const tick = i === 0 ? 0 : i * .042 + random() * .013;
        tone(tick, .047, 390 + random() * 145, .045, 'triangle', 220);
        grain(tick, .031, 1150, .071, 'lowpass');
      }
      break;
    }
    case 'dice_land':
      tone(0, .125, 260, .097, 'triangle', 110);
      grain(0, .048, 820, .102, 'lowpass');
      tone(.046, .059, 400, .041, 'triangle', 205);
      grain(.070, .041, 1500, .058);
      break;
    case 'stamp':
      tone(0, .128, 133, .108, 'sine', 55);
      grain(0, .070, 520, .108, 'lowpass');
      grain(.065, .080, 2200, .040);
      break;
    case 'coin_tick':
      coin(0, 1320, .075);
      break;
    case 'coin_shower': {
      for (let i = 0; i < 7; i++) {
        const tick = i === 0 ? 0 : i * .072 + random() * .024;
        coin(tick, 1060 + random() * 585, .072 - i * .004);
      }
      grain(.137, .30, 1980, .029);
      break;
    }
    case 'chest_open': {
      grain(0, .165, 780, .084, 'lowpass');
      tone(.018, .156, 153, .068, 'triangle', 93);
      grain(.097, .147, 1210, .077);
      tone(.177, .13, 334, .047, 'triangle', 242);
      const steps = rarity === 0 ? 2 : rarity < 4 ? 3 : rarity - 1;
      const notes = [392, 494, 587, 784, 988];
      for (let i = 0; i < steps; i++) {
        const offset = .245 + i * (.125 + rarity * .012);
        tone(offset, .222 + rarity * .052, notes[i]!, .064 - i * .007, 'sine');
        if (rarity >= 4) tone(offset + .018, .275 + rarity * .042, notes[i]! * 2, .021, 'sine');
      }
      if (rarity >= 4) tone(.445, .65 + rarity * .11, 196, .034, 'sine');
      break;
    }
    case 'seal_crack':
      grain(0, .047, 2990, .121, 'highpass');
      tone(.003, .099, 510, .061, 'triangle', 200);
      grain(.043, .114 + rarity * .022, 1870 + rarity * 185, .048);
      if (rarity >= 4) grain(.143, .138, 3420, .044);
      if (rarity >= 5) tone(.159, .210, 975, .031, 'sine', 1170);
      break;
    case 'foil_flash': {
      const steps = rarity < 2 ? 2 : rarity < 4 ? 3 : 4;
      const notes = [1047, 1568, 1976, 2670];
      for (let i = 0; i < steps; i++) {
        tone(i * (.055 + rarity * .009), .127 + rarity * .052, notes[i]!, .075 - i * .013, 'sine');
      }
      grain(.025, .139 + rarity * .027, 3590, .034);
      break;
    }
    case 'card_flip':
      grain(0, .088, 2840, .109, 'highpass');
      tone(.051, .079, 566, .048, 'triangle', 315);
      grain(.060, .050, 1450, .062);
      break;
    case 'merger_slam':
      for (const offset of [0, .044, .093]) grain(offset, .083, 1940, .084);
      tone(.090, .210, 170, .094, 'sine', 54);
      grain(.102, .170, 520, .081, 'lowpass');
      break;
    case 'page_turn':
      grain(0, .154, 2050, .084, 'bandpass', .55);
      grain(.067, .240, 3300, .082, 'bandpass', .67);
      grain(.214, .104, 1650, .045);
      break;
    case 'paper_rustle':
      grain(0, .090, 2500, .076);
      grain(.075, .141, 2140, .084, 'bandpass', .6);
      grain(.172, .111, 2870, .063);
      break;
    case 'trap_spring':
      grain(0, .047, 3400, .091, 'highpass');
      tone(.007, .185, 937, .082, 'triangle', 415);
      tone(.052, .139, 1235, .048, 'sine', 610);
      grain(.103, .103, 1120, .052);
      break;
    case 'campfire': {
      grain(0, .65, 445, .038, 'lowpass');
      for (let i = 0; i < 9; i++) {
        const offset = i * .068 + random() * .034;
        grain(offset, .018 + random() * .043, 930 + random() * 2010, .021 + random() * .03);
      }
      break;
    }
    case 'alarm_bell':
      tone(0, .80, 683, .098, 'sine');
      tone(0, .38, 1894, .055, 'sine');
      tone(.018, .219, 2676, .025, 'sine');
      tone(.392, .81, 683, .088, 'sine');
      tone(.392, .415, 1894, .049, 'sine');
      grain(0, .043, 1570, .047);
      grain(.393, .046, 1530, .042);
      break;
    case 'xp_tick':
      tone(0, .065, 710, .068, 'sine', 990);
      tone(.021, .036, 1340, .021, 'sine');
      break;
    case 'claim':
      tone(0, .139, 129, .077, 'sine', 63);
      grain(0, .072, 920, .078, 'lowpass');
      coin(.088, 1108, .065);
      coin(.181, 1479, .062);
      tone(.183, .21, 739, .041, 'sine');
      break;
    case 'door_slam':
      tone(0, .245, 145, .105, 'sine', 35);
      grain(0, .150, 730, .128, 'lowpass');
      tone(.057, .084, 344, .036, 'triangle', 246);
      grain(.070, .115, 1200, .054);
      break;
  }
  return duration;
}
