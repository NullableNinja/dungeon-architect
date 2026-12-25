// Competitor Analysis v2, P6 (Tommy's Petty Cash prize games): the sound hooks the games call, now sound pack 2's cues
// (doc 62 §2, src/v04/audio/paperSfx2.ts) through src/v04/ui/sound.ts, so the Sound setting and the repeat gaps apply.
// Ids are stable. The envelope's pitch varies by flip; the jackpot plays for the large prize (rarity epic, doc 62).
import { play } from '../sound';
import type { SfxOptions } from '../../audio/paperSfx';

export const PRIZE_SFX_IDS = ['envelope_flip', 'reel_spin', 'reel_stop', 'jackpot', 'jam'] as const;
export type PrizeSfx = typeof PRIZE_SFX_IDS[number];
let flips = 0;
/** The hook table: each id plays its pack 2 cue. */
export const PRIZE_SFX: Record<PrizeSfx, (opts?: SfxOptions) => void> = {
  envelope_flip: opts => play('envelope_flip', { seed: flips++, ...opts }),
  reel_spin: opts => play('reel_spin', opts),
  reel_stop: opts => play('reel_stop', opts),
  jackpot: opts => play('jackpot', { rarity: 'epic', ...opts }),
  jam: opts => play('jam', opts),
};
export const playPrize = (id: PrizeSfx, opts?: SfxOptions) => { PRIZE_SFX[id](opts); };
