/**
 * Live events · where the events' Red Tape lives. These four functions have the exact signatures and semantics of E9's
 * "E9 × E3" section in engine/redTape.ts (claude/v1-e9 @ 84cd2ec), with either switch off: the slice's own tray, capped
 * at 60. Every E3 read and write of event Red Tape goes through them. When E9 reaches claude/v1-build, this file becomes
 *   export { eventRedTape, earnEventRedTape, fillEventTray, spendEventRedTape } from '../redTape';
 * and with `currencyMerge` and `liveEvents` both on, the wallet becomes the only Red Tape. They take and return the company.
 */
import { HOOKS } from './config';

type TrayHolder = { redTape?: number; liveEvents?: { redTape: number } };
const trayOf = (c: TrayHolder): number => (Number.isFinite(c.liveEvents?.redTape) ? Math.max(0, Math.floor(c.liveEvents!.redTape)) : 0);
const withTray = <C extends TrayHolder>(c: C, n: number): C => (c.liveEvents ? { ...c, liveEvents: { ...c.liveEvents, redTape: n } } : c);

/** Red Tape the Multiplier can spend. */
export const eventRedTape = (c: TrayHolder): number => trayOf(c);
/** Pay `n` event Red Tape; returns the company and how much landed (the tray stops at the cap). */
export function earnEventRedTape<C extends TrayHolder>(c: C, n: number, trayCap: number = HOOKS.redTapeCap): { company: C; added: number } {
  const want = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  if (!want || !c.liveEvents) return { company: c, added: 0 };
  const added = Math.max(0, Math.min(trayCap - trayOf(c), want));
  return { company: withTray(c, trayOf(c) + added), added };
}
/** The daily fill: +`n`, up to `cap`. */
export function fillEventTray<C extends TrayHolder>(c: C, n: number, cap: number = HOOKS.redTapeCap): C {
  const add = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  return c.liveEvents ? withTray(c, Math.min(cap, trayOf(c) + add)) : c;
}
/** Spend `n` (the Multiplier). Null when there is not enough; nothing is spent. */
export function spendEventRedTape<C extends TrayHolder>(c: C, n: number): C | null {
  const cost = Number.isFinite(n) ? Math.floor(Math.max(0, n)) : 0;
  const have = trayOf(c);
  return have >= cost ? withTray(c, have - cost) : null;
}
