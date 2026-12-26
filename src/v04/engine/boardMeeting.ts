// v1.0 "make it special" #3, R-061 (Decision 10; PRIYA-08; docs/50_RIVALS_AND_BOARD_MEETINGS.md): Board Meeting
// envelopes. Twice a day the Infernal Board leaves a sealed envelope on the HQ desk; it holds a choice of directives for
// your next few raids, each an upside with a downside. Priya's ethics rules are standing policy: an envelope never
// expires (it waits; at most 2 are held), nothing is for sale, nothing is lost for being away, and nothing pauses
// Auto-continue. Opens with the rollout's `board_meetings` department (the Dungeon 3 clear). Optional save field
// `boardMeeting`, repaired on load (absent = no envelope yet).
import { createRng } from '../../engine/rng';
import type { CompanyState } from './company';
import { isEarned } from './unlocks';

export const BOARD_MEETING = {
  /** An envelope every 12 hours (twice a day), the first the moment the department opens. */
  everyMs: 12 * 3_600_000,
  /** Envelopes held at most; the clock stops while the tray is full (nothing is lost: the next comes 12 h after you open one). */
  hold: 2,
  /** Directives on offer in an envelope, and the raids (played to the end) a directive lasts. */
  offer: 3, raids: 3,
} as const;

export const DIRECTIVE_IDS = ['hostile_audit', 'lean_quarter', 'training_seminar', 'safety_inspection', 'soul_audit', 'paperwork_amnesty', 'overtime'] as const;
export type DirectiveId = typeof DIRECTIVE_IDS[number];
export const isDirectiveId = (x: unknown): x is DirectiveId => typeof x === 'string' && (DIRECTIVE_IDS as readonly string[]).includes(x);
/** What a directive does to a raid it covers (percent changes; `redTape` extra tokens at the start). */
export interface DirectiveMods { heroHpPct?: number; heroAtkPct?: number; goldPct?: number; xpPct?: number; soulsPct?: number; trapPct?: number; redTape?: number }
export interface Directive { id: DirectiveId; name: string; up: string; down: string; mods: DirectiveMods }
/** The tuned set (docs/50 §4.3: each trades one thing for another; none beats "no directive" on both win rate and pay). */
export const DIRECTIVES: Readonly<Record<DirectiveId, Directive>> = {
  hostile_audit: { id: 'hostile_audit', name: 'Hostile Audit', up: 'Raid gold +60%', down: 'Heroes +15% HP', mods: { goldPct: 60, heroHpPct: 15 } },
  lean_quarter: { id: 'lean_quarter', name: 'Lean Quarter', up: 'Heroes −12% HP', down: 'Raid gold −35%', mods: { heroHpPct: -12, goldPct: -35 } },
  training_seminar: { id: 'training_seminar', name: 'Field Training', up: 'Staff XP +60%', down: 'Heroes +15% HP', mods: { xpPct: 60, heroHpPct: 15 } },
  safety_inspection: { id: 'safety_inspection', name: 'Trap Inspection', up: 'Traps +40% damage', down: 'Raid gold −30%', mods: { trapPct: 40, goldPct: -30 } },
  soul_audit: { id: 'soul_audit', name: 'Soul Recount', up: 'Souls +80%', down: 'Staff XP −40%', mods: { soulsPct: 80, xpPct: -40 } },
  paperwork_amnesty: { id: 'paperwork_amnesty', name: 'Red Tape Amnesty', up: '+2 Red Tape tokens a raid', down: 'Heroes +5% HP', mods: { redTape: 2, heroHpPct: 5 } },
  overtime: { id: 'overtime', name: 'Overtime Order', up: 'Raid gold and staff XP +25%', down: 'Heroes +15% HP, +10% attack', mods: { goldPct: 25, xpPct: 25, heroHpPct: 15, heroAtkPct: 10 } },
};
export const directive = (id: DirectiveId): Directive => DIRECTIVES[id];

export interface BoardMeetingState {
  /** Sealed envelopes waiting on the desk (0–hold). */
  held: number;
  /** When the next envelope arrives (ms); null while the tray is full (the clock restarts when one is opened). */
  nextAt: number | null;
  /** Envelopes opened so far: seeds each envelope's directives, so a reload never re-deals one. */
  opened: number;
  /** An opened envelope's directives, waiting for a choice (it waits as long as you like). */
  offer: DirectiveId[] | null;
  /** The directive in force and the raids it still covers. */
  active: { id: DirectiveId; raidsLeft: number } | null;
}

const fail = (message: string): never => { throw new Error(message); };
/** Whether Board Meetings are open for this company (the rollout's real schedule, not "Show all features"). */
export const boardMeetingsOpen = (c: CompanyState) => isEarned(c, 'board_meetings');

/** The desk at `now`: arrivals since the last look are added (pure; nothing is written until an action needs it). */
export function boardAt(c: CompanyState, now: number): BoardMeetingState | null {
  if (!boardMeetingsOpen(c)) return c.boardMeeting ?? null;
  const t = Number.isFinite(now) && now >= 0 ? now : 0;
  const s = c.boardMeeting;
  if (!s) return { held: 1, nextAt: t + BOARD_MEETING.everyMs, opened: 0, offer: null, active: null };
  let { held, nextAt } = s;
  // A clock set back (or a save from the future): the next envelope is never more than one interval away.
  if (nextAt !== null && nextAt > t + BOARD_MEETING.everyMs) nextAt = t + BOARD_MEETING.everyMs;
  if (nextAt === null && held < BOARD_MEETING.hold) nextAt = t + BOARD_MEETING.everyMs;
  if (nextAt !== null && t >= nextAt && held < BOARD_MEETING.hold) {
    const arrived = 1 + Math.floor((t - nextAt) / BOARD_MEETING.everyMs);
    held = Math.min(BOARD_MEETING.hold, held + arrived);
    nextAt = held >= BOARD_MEETING.hold ? null : nextAt + arrived * BOARD_MEETING.everyMs;
  }
  return held === s.held && nextAt === s.nextAt ? s : { ...s, held, nextAt };
}
/** Write the desk's arrivals to the company (the same object when nothing changed, so it never churns the save). */
export function boardTick(c: CompanyState, now: number): CompanyState {
  const s = boardAt(c, now);
  return !s || s === c.boardMeeting ? c : { ...c, boardMeeting: s };
}
/** Sealed envelopes on the desk now. */
export const envelopesHeld = (c: CompanyState, now: number) => boardAt(c, now)?.held ?? 0;
/** An opened letter waits for its answer (a directive chosen, or all declined); it stays pending across a reload. */
export const letterAwaiting = (c: CompanyState, now: number) => !!boardAt(c, now)?.offer;
/** Everything on the desk still waiting for the player: the sealed envelopes and an opened, unanswered letter. */
export const envelopesPending = (c: CompanyState, now: number) => envelopesHeld(c, now) + (letterAwaiting(c, now) ? 1 : 0);
/** Ms until the next envelope (null while the tray is full or Board Meetings are closed). */
export function nextEnvelopeIn(c: CompanyState, now: number): number | null {
  const s = boardAt(c, now);
  return s && s.nextAt !== null ? Math.max(0, s.nextAt - now) : null;
}
/** The directive in force, with the raids it still covers. */
export function activeDirective(c: Pick<CompanyState, 'boardMeeting'>): { directive: Directive; raidsLeft: number } | null {
  const a = c.boardMeeting?.active;
  return a && isDirectiveId(a.id) && a.raidsLeft > 0 ? { directive: DIRECTIVES[a.id], raidsLeft: a.raidsLeft } : null;
}
/** Why an envelope can't be opened right now (null: it can). */
export function openBlock(c: CompanyState, now: number): string | null {
  const s = boardAt(c, now);
  if (!s) return 'Board Meetings open after Dungeon 3.';
  if (s.offer) return null; // already open: the letter is waiting
  if (s.held < 1) return 'No envelope on the desk yet.';
  const a = activeDirective(c);
  if (a) return `${a.directive.name} is still in force (${a.raidsLeft} raid${a.raidsLeft === 1 ? '' : 's'} left). The envelope waits for you.`;
  return null;
}
/** The directives an envelope holds: `offer` distinct ones from the company seed and the envelope's number. */
export function dealDirectives(seed: string, opened: number): DirectiveId[] {
  const rng = createRng(seed, `v1-board-meeting:${opened}`);
  const pool = [...DIRECTIVE_IDS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  return pool.slice(0, BOARD_MEETING.offer);
}
/** Break the seal: one envelope off the desk, its directives on the table (opening an open one changes nothing). */
export function openEnvelope(c: CompanyState, now: number): CompanyState {
  const block = openBlock(c, now);
  if (block) fail(block);
  const s = boardAt(c, now)!;
  if (s.offer) return { ...c, boardMeeting: s };
  const held = s.held - 1;
  return { ...c, boardMeeting: { ...s, held, nextAt: s.nextAt ?? now + BOARD_MEETING.everyMs, opened: s.opened + 1, offer: dealDirectives(c.seed, s.opened) } };
}
/** Adopt directive `index` of the open letter for the next `BOARD_MEETING.raids` raids; `null` tables the motion (none). */
export function chooseDirective(c: CompanyState, index: number | null): CompanyState {
  const s = c.boardMeeting;
  if (!s?.offer) fail('No envelope is open.');
  if (index === null) return { ...c, boardMeeting: { ...s!, offer: null } };
  const id = s!.offer![index] ?? fail('That directive is not in the envelope.');
  return { ...c, boardMeeting: { ...s!, offer: null, active: { id: id as DirectiveId, raidsLeft: BOARD_MEETING.raids } } };
}
/** After a raid played to the end (never a Leave): one raid off the directive; it lapses at 0. */
export function spendDirective(c: CompanyState): CompanyState {
  const s = c.boardMeeting, a = s?.active;
  if (!s || !a) return c;
  const left = a.raidsLeft - 1;
  return { ...c, boardMeeting: { ...s, active: left > 0 ? { ...a, raidsLeft: left } : null } };
}
/** The mods a raid started now carries (none without a directive in force). */
export const directiveMods = (c: Pick<CompanyState, 'boardMeeting'>): { id: DirectiveId; mods: DirectiveMods } | null => {
  const a = activeDirective(c);
  return a ? { id: a.directive.id, mods: a.directive.mods } : null;
};
/** The raid-side mods of a raid that carries directive `id` (absent = none). */
export const raidDirectiveMods = (id: unknown): DirectiveMods => (isDirectiveId(id) ? DIRECTIVES[id].mods : {});
/** "+60%" from 60, "−40%" from −40. */
export const pctMult = (pct: number | undefined) => 1 + (pct ?? 0) / 100;

/** Save repair: whole counts in range, known directives; anything unreadable means "no envelope yet" (absent). */
export function repairBoardMeeting(raw: unknown): BoardMeetingState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
  const held = Math.min(BOARD_MEETING.hold, Math.floor(num(o.held) ?? 0));
  const nextAt = num(o.nextAt);
  const offer = Array.isArray(o.offer) ? [...new Set(o.offer.filter(isDirectiveId))].slice(0, BOARD_MEETING.offer) : [];
  const a = o.active && typeof o.active === 'object' ? o.active as Record<string, unknown> : null;
  const left = a ? Math.min(BOARD_MEETING.raids, Math.floor(num(a.raidsLeft) ?? 0)) : 0;
  return {
    held, nextAt: held >= BOARD_MEETING.hold ? null : nextAt, opened: Math.min(1e9, Math.floor(num(o.opened) ?? 0)),
    offer: offer.length ? offer : null, active: a && isDirectiveId(a.id) && left > 0 ? { id: a.id, raidsLeft: left } : null,
  };
}
