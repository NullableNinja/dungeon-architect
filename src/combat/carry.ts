/**
 * M8 (docs/99; docs/100 and docs/106's caveat): statuses carried across a combat adapter's cut. The Guild's rule
 * abilities and the Expedition's ultimates stop a production battle, act, and run the rest as a new production battle.
 * Before this, every status started afresh at a cut. Now the adapter reads, from the events it kept, which statuses each
 * unit still has at the cut, and hands them to the next stretch as production's carried-in `statuses` ("arrives with
 * burn"). Production code is unchanged.
 *
 * The rules, from production's own (src/v04/engine/battle.ts):
 * - Applied: a `status` event whose `special` is a status id, on its target; and a monster's `poison` special (its
 *   action, then its strike), which poisons for 3 ticks without a status event.
 * - Burn, poison and bleed end after their ticks (a `damage` event with that `special`, on the unit).
 * - Shock ends after its ticks of the unit's own turns; freeze after the unit's frozen turn (the `frozen` event).
 * - A knockout, a cleanse (`cleanse` event) or a shatter (it ends a burn or a freeze) clears the target's statuses.
 *
 * A carried status comes back re-armed at production's full length and board strength (a percent of max HP): the same
 * status, not the same remaining ticks. That is production's carried-in rule, the one traps use.
 */
import type { BattleEvent } from '../v04/engine/battle';
import { STATUS_IDS, type StatusId } from '../v04/engine/types';
import { STATUS } from '../v04/engine/skills';

const DOTS = ['burn', 'poison', 'bleed'] as const;
type Dot = (typeof DOTS)[number];
const isStatus = (x: unknown): x is StatusId => (STATUS_IDS as readonly string[]).includes(x as string);
const isDot = (x: unknown): x is Dot => (DOTS as readonly string[]).includes(x as string);
/** Production's own turn markers: the unit acted, or lost its turn. */
const TURN_LOST = new Set(['frozen', 'stunned', 'drill']);

/** Each unit's statuses, as remaining counts (ticks or turns). */
export type Carry = Record<string, Partial<Record<StatusId, number>>>;

/** Production's monster `poison` special: 3 ticks (src/v04/engine/battle.ts). */
const POISON_SPECIAL_TICKS = 3;
const fresh = (s: StatusId): number => (s === 'freeze' ? STATUS.freeze.skips : STATUS[s].ticks);

type Ev = Pick<BattleEvent, 'kind' | 'actor' | 'target' | 'special'>;
/**
 * The statuses each unit has, event by event (the adapters feed it every event they keep, in order). `carry()` is a
 * snapshot; a cleanse between stretches is `clear(id)`.
 */
export class StatusTracker {
  private out: Carry;
  // A monster's `poison` special (production's action special) strikes, then poisons the target for 3 ticks without a
  // status event of its own: its strike (a damage or miss event) is not a tick.
  private strikeNext: string | null = null;
  constructor(from: Carry = {}) { this.out = Object.fromEntries(Object.entries(from).map(([id, s]) => [id, { ...s }])); }
  private on(id: string) { return (this.out[id] ??= {}); }
  private drop(id: string, s: StatusId) { const u = this.out[id]; if (u) delete u[s]; }
  private spend(id: string, s: StatusId) { const u = this.out[id]; if (!u || u[s] === undefined) return; u[s]! -= 1; if (u[s]! <= 0) delete u[s]; }
  push(e: Ev): void {
    const sp = e.special;
    if (this.strikeNext && (e.kind === 'damage' || e.kind === 'miss') && sp === 'poison' && e.target === this.strikeNext) { this.on(e.target).poison = POISON_SPECIAL_TICKS; this.strikeNext = null; return; }
    this.strikeNext = e.kind === 'action' && sp === 'poison' && e.target ? e.target : null;
    if (e.kind === 'status' && e.target && isStatus(sp)) { const u = this.on(e.target); u[sp] = Math.max(u[sp] ?? 0, fresh(sp)); return; }
    if (e.kind === 'damage' && e.target && isDot(sp)) { this.spend(e.target, sp); return; }
    if (e.kind === 'ko' && e.target) { delete this.out[e.target]; return; }
    if (e.kind === 'status' && e.target && sp === 'cleanse') { delete this.out[e.target]; return; }
    if (e.kind === 'status' && e.target && sp === 'shatter') { this.drop(e.target, 'burn'); this.drop(e.target, 'freeze'); return; }
    // A turn of the unit's own: shock wears off; a frozen turn spends the freeze.
    const self = e.actor && (e.kind === 'action' || (e.kind === 'status' && TURN_LOST.has(sp ?? '') && e.target === e.actor)) ? e.actor : null;
    if (self) { this.spend(self, 'shock'); if (sp === 'frozen') this.drop(self, 'freeze'); }
  }
  /** A unit's statuses for production's carried-in `statuses` (STATUS_IDS order), or undefined when it has none. */
  statusesOf(id: string): StatusId[] | undefined { return statusesOf(this.out, id); }
  carry(): Carry {
    return Object.fromEntries(Object.entries(this.out).filter(([, s]) => Object.keys(s).length).map(([id, s]) => [id, { ...s }]));
  }
}

/** Fold a stretch's kept events into the statuses carried in (`from`): what each unit still has at the cut. Pure. */
export function carryAfter(events: readonly Ev[], from: Carry = {}): Carry {
  const t = new StatusTracker(from);
  for (const e of events) t.push(e);
  return t.carry();
}

/** A unit's statuses for production's carried-in `statuses` (in STATUS_IDS order), or undefined when it has none. */
export const statusesOf = (c: Carry, id: string): StatusId[] | undefined => {
  const s = c[id];
  const list = s ? STATUS_IDS.filter(k => (s[k] ?? 0) > 0) : [];
  return list.length ? [...list] : undefined;
};
/** A cleanse between stretches: the unit carries nothing further. */
export const cleansed = (c: Carry, id: string): Carry => { if (!c[id]) return c; const { [id]: _gone, ...rest } = c; return rest; };
