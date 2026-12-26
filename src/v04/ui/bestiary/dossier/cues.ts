// E4b: the Bestiary's sound hooks, by moment. Stream E7 (music and sound) owns the mix: it may remap any cue here to a
// new sound without touching the screens. Every cue goes through sound.ts `play`, so Settings › Sound and the
// pack's same-cue gap apply.
import { buzz, play, type Sfx } from '../../sound';
import type { SfxOptions } from '../../../audio/paperSfx';
import { cue as musicCue } from '../../music';

export type BestiaryCue =
  | 'file_open' // a dossier, poster, biography or site report opens
  | 'file_close'
  | 'read_open' // a reading sheet (backstory, review, incidents…) slides up
  | 'tab' // a section or a grade chip is picked
  | 'ink_lift' // the redacted secret is lifted
  | 'stamp' // a layer opens (the stamp lands on the file)
  | 'memo_open' // the story memo arrives
  | 'memo_line' // each memo line types in
  | 'ceremony' // the page-complete ceremony opens
  | 'claim'; // gems paid

/**
 * E7's mix (doc 77 §6). `ceremony` and `ink_lift` keep their sound here and add E7's music stinger after it
 * (page_complete or records_complete, ST-04; secret, ST-05) through the music cue API, music only, so nothing doubles.
 */
export const BESTIARY_CUES: Record<BestiaryCue, Sfx | null> = {
  file_open: 'page_turn',
  file_close: 'page_turn',
  read_open: 'paper_rustle',
  tab: 'card_flip',
  ink_lift: 'foil_flash',
  stamp: 'review_stamp',
  memo_open: 'envelope_flip',
  memo_line: 'odometer_tick', // the typewriter tick, under the music
  ceremony: 'page_turn', // E7: takeover_hit is too loud for a reading room
  claim: 'coin_shower',
};

const OPTS: Partial<Record<BestiaryCue, SfxOptions>> = { memo_line: { volume: 0.35 } };
/** Play a Bestiary moment's cue (silent when the cue is null or sound is off). `page`: the ceremony's page id. */
export function cue(id: BestiaryCue, page?: string): void {
  const sfx = BESTIARY_CUES[id];
  if (sfx) play(sfx, OPTS[id]);
  if (id === 'ink_lift' || id === 'claim' || id === 'stamp') buzz(id === 'claim' ? 18 : 10);
  // E7: the music stingers (silent when music is off or not yet started)
  if (id === 'ceremony') musicCue(page === 'complete' ? 'records_complete' : 'page_complete', { musicOnly: true });
  else if (id === 'ink_lift') musicCue('secret', { musicOnly: true });
}
