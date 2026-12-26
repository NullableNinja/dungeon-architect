/**
 * E2 · Overtime tickets (doc 71 §2.4): hold up to 3, one refills every 8 h. Never sold, never lost, never a retry (the
 * Special Projects ethics carry over). A clock wound back adds nothing and takes nothing away.
 */
import type { CompanyState } from '../company';
import { ENDLESS, type EndlessTickets } from './state';

const time = (now: number) => (Number.isFinite(now) ? Math.max(0, now) : 0);
/** Tickets now. `at` is when the next refill started counting (moved on by whole refills; reset when full). */
export function ticketsNow(c: CompanyState, now: number): EndlessTickets {
  const t = c.endless?.tickets ?? { count: ENDLESS.tickets.start, at: time(now) };
  const { cap, refillMs } = ENDLESS.tickets;
  const at = t.at; // a clock wound back (now < at) gains nothing until it passes `at` again
  if (t.count >= cap) return { count: cap, at: Math.max(at, time(now)) };
  const gained = Math.max(0, Math.floor((time(now) - at) / refillMs));
  const count = Math.min(cap, t.count + gained);
  return { count, at: count >= cap ? time(now) : at + gained * refillMs };
}
/** Hours until the next ticket (0 when full). */
export function nextTicketHours(c: CompanyState, now: number): number {
  const t = ticketsNow(c, now);
  if (t.count >= ENDLESS.tickets.cap) return 0;
  return Math.max(0, (t.at + ENDLESS.tickets.refillMs - time(now)) / 3_600_000);
}
export const noTicketLine = (c: CompanyState, now: number) => `No Overtime ticket left. The next one comes in ${Math.max(1, Math.ceil(nextTicketHours(c, now)))} h.`;
/** Spend one ticket (throws when none is left). */
export function spendTicket(c: CompanyState, now: number): CompanyState {
  if (!c.endless) throw new Error('The Endless Dungeon is not open yet.');
  const t = ticketsNow(c, now);
  if (t.count <= 0) throw new Error(noTicketLine(c, now));
  // Spending from full starts the refill clock now.
  const at = t.count >= ENDLESS.tickets.cap ? time(now) : t.at;
  return { ...c, endless: { ...c.endless, tickets: { count: t.count - 1, at } } };
}
