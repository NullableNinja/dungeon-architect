/**
 * The Petty Cash move (doc 72 §5.4). Petty Cash envelopes stay a raid-win surprise with their odds and pity unchanged
 * (`engine/pettyCash.ts`, stream E5's file). Two things move into events:
 *  - the ceremony: the events' envelope reveal language (`ui/liveEvents/games/EnvelopeReveal.tsx`) with
 *    `envelope_flip`, `jackpot` and `jam`;
 *  - during an event one of the three envelopes also holds one ticket stub. Which one is seeded from the envelope
 *    set's key, so it never touches the envelopes' own draw or the raid's stream.
 */
import { createRng } from '../../../../engine/rng';
import type { PrizeGrant } from './contract';

/** The envelope (0–2) that holds the stub for set `key`. */
export const stubEnvelope = (key: string): number => Math.floor(createRng(key, 'ev-petty-stub').nextFloat() * 3);
/** What the event adds when envelope `pick` of set `key` opens: one stub, if an event runs and it is the stub's. */
export function pettyCashEventGrant(key: string, pick: number, eventOn: boolean): PrizeGrant[] {
  return eventOn && stubEnvelope(key) === pick ? [{ source: 'petty_cash:stub', stubs: 1 }] : [];
}
/** The sound each envelope tier plays on reveal (pack 2). */
export const ENVELOPE_SFX = { blank: 'jam', small: 'envelope_flip', medium: 'envelope_flip', large: 'jackpot' } as const;
