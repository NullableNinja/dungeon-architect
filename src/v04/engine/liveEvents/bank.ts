/**
 * Live events · where the events' Red Tape lives: E9's "E9 × E3" API in engine/redTape.ts (one set of rules). With
 * `currencyMerge` and `liveEvents` both on, the wallet is the only Red Tape; otherwise the slice's own tray, capped at 60.
 */
export { eventRedTape, earnEventRedTape, fillEventTray, spendEventRedTape } from '../redTape';
