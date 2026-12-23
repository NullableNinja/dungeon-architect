import type { CompanyState } from '../engine/company';
import type { play } from './sound';

/** Apply an engine action to the company; errors become a toast. */
export type Act = (fn: (c: CompanyState) => CompanyState, sfx?: Parameters<typeof play>[0]) => void;

/**
 * v0.9.2 R-098 (REX-13): what a failed action shows the player. A double activation (two clicks in one task, a key
 * repeat, switch access) runs the same action against a state the first one already moved on; the engine refuses it
 * with a message meant for code ("The raid is not waiting for that (roll)."). The state is correct, so those are
 * silent (null). Rule messages written for players pass through; anything internal gets one friendly line.
 */
const STALE: readonly RegExp[] = [
  /^The raid is not waiting for that/, /^A raid is already in progress\./, /^No raid in progress\./, /^No battle to resolve\./,
  /^There is no fork to choose\./, /^The audit is not waiting for that\./, /^No audit in progress\./, /^Already claimed\./,
  /^That page reward was already claimed\./, /^That card is not on offer\./, /^No such (choice|build option|item|monster|objective)\./,
  /^No candidate in that spot\./, /^Finish the fight first\./,
];
/** Engine messages that name code-level things (an id, a stage) rather than something the player can act on. */
const INTERNAL: readonly RegExp[] = [/^Unknown /, /^Invalid /, /\((roll|battle|pick|build|memo|fork)\)/];
export const ACT_FALLBACK_TEXT = 'That didn’t work. Nothing was changed.';
export function actErrorText(cause: unknown): string | null {
  const message = cause instanceof Error && cause.constructor === Error ? cause.message : null;
  if (message !== null && STALE.some(re => re.test(message))) return null;
  if (!message || INTERNAL.some(re => re.test(message))) return ACT_FALLBACK_TEXT;
  return message;
}
