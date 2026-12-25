/**
 * Petty Cash sound hooks (docs/62 §2, queue item 23: `envelope_flip` and `jackpot`). No-op stubs until the sound pack
 * ships the files; then this is the one place to route them to `play()`. `heard` lets tests see which cue was asked.
 */
export type PettyCue = 'envelope_flip' | 'jackpot';
export const heardPetty: { cue: PettyCue; tier: string }[] = [];
export function pettySound(cue: PettyCue, tier: string): void {
  heardPetty.push({ cue, tier });
  if (heardPetty.length > 20) heardPetty.shift();
}
