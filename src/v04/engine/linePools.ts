import { CONTENT, parseContentFile } from './content';
import { rotationPick } from './lineBag';
import type { CompanyState } from './company';
import type { PartyInfo } from './heroes';
import { INCIDENT_IDS, INCIDENT_TEXT, type IncidentId } from './battleControls';
import type { LineBag } from './lineBag';
import type { ClassId } from './types';

/**
 * v1.0 W7 (R-020, R-089, DANA-05): the flavour line pools of `src/v04/content/lines.json`.
 *
 * Engine pools (`winQuote`, `lossQuote`, `midTaunt`) replace the one generic line every generated party used to share;
 * they are picked at raid start by `partyQuotes`, in a rotation counted by the company's own lifetime counters, so the
 * pick is deterministic and touches no engine rng stream. Every other pool is presentation only (the raid's narration
 * strip, `src/v04/ui/narration.ts`) and is read through the session bag.
 *
 * Each pool falls back on its own to the single line the code shipped with when the file is absent or that pool fails
 * validation, so a bad delivery can only make the game quieter, never break it.
 */
export const LINE_POOL_IDS = ['trapHit', 'winQuote', 'lossQuote', 'midTaunt', 'cardShrine', 'memoArrival', 'ambush', 'emptyRoom',
  'corridor', 'ticketBooth', 'bossAlarm', 'buildSite', 'heroShrine', 'ashes', 'netted'] as const;
export type LinePoolId = typeof LINE_POOL_IDS[number];
/** The lines that shipped before the pools (also the fallback for a pool that is missing or rejected). */
export const GENERIC_LINES = {
  midTaunt: 'Is it just me, or are these rooms getting meaner?',
  lossQuote: 'Thanks for the loot! Five stars, would raid again.',
  winQuote: 'We demand a refund…',
} as const;
const PLACEHOLDER: Record<LinePoolId, string[]> = {
  trapHit: ['Facilities confirms: {trap}, working as designed.'],
  winQuote: [GENERIC_LINES.winQuote], lossQuote: [GENERIC_LINES.lossQuote], midTaunt: [GENERIC_LINES.midTaunt],
  cardShrine: ['Card shrine! Your monsters learn a new trick.'], memoArrival: ['A memo arrives for management.'],
  ambush: ['Your minions spring out of the room!'], emptyRoom: ['An empty minion room. Nobody was on shift.'],
  corridor: ['An empty corridor. The party walks on, nervously.'], ticketBooth: ['The party lands on the ticket booth and pays full price.'],
  bossAlarm: ['The boss alarm rings!'], buildSite: ['Build site! Pick an upgrade for your dungeon.'],
  heroShrine: ['The heroes receive a blessing.'], ashes: ['Cold ashes. Nothing happens.'], netted: ['The party is still untangling itself from the net.'],
};
/** Longest line (characters, after filling `{trap}` with the longest trap name for trapHit). Quotes match the story party limit. */
export const LINE_LIMITS: Record<LinePoolId, number> = {
  trapHit: 90, winQuote: 120, lossQuote: 120, midTaunt: 120, cardShrine: 90, memoArrival: 90, ambush: 90, emptyRoom: 90,
  corridor: 90, ticketBooth: 90, bossAlarm: 90, buildSite: 90, heroShrine: 90, ashes: 90, netted: 90,
};
/** The smallest pool a delivery may bring (docs/43 W7: 12, and 24 for the pools drawn most often). */
export const LINE_MIN: Record<LinePoolId, number> = {
  trapHit: 24, winQuote: 24, lossQuote: 12, midTaunt: 24, cardShrine: 12, memoArrival: 12, ambush: 12, emptyRoom: 12,
  corridor: 12, ticketBooth: 12, bossAlarm: 12, buildSite: 12, heroShrine: 12, ashes: 12, netted: 12,
};
const VARS: Partial<Record<LinePoolId, readonly string[]>> = { trapHit: ['trap'] };
/** The longest trap name the strip fills in (Questionable Air Vent and Surprise Floor Spikes are 21). */
const TRAP_NAME_ROOM = 24;
// Emoji and pictographs are off-voice (docs/43 W7: no emoji); ordinary typography (’ “ ” … −) is fine.
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

/** Problems with one pool's lines; empty means the pool is safe to use. */
export function validatePool(id: LinePoolId, list: unknown): string[] {
  const out: string[] = [];
  if (!Array.isArray(list)) return [`${id}: must be a list of lines`];
  if (list.length < LINE_MIN[id]) out.push(`${id}: needs at least ${LINE_MIN[id]} lines (has ${list.length})`);
  const seen = new Set<string>();
  for (const line of list) {
    if (typeof line !== 'string' || !line.trim()) { out.push(`${id}: every line must be non-empty text`); continue; }
    if (seen.has(line)) out.push(`${id}: "${line}" appears twice`);
    seen.add(line);
    const filled = line.replace(/\{trap\}/g, 'x'.repeat(TRAP_NAME_ROOM));
    if (filled.length > LINE_LIMITS[id]) out.push(`${id}: "${line}" is over ${LINE_LIMITS[id]} characters`);
    const vars = [...line.matchAll(/\{([a-z]+)\}/g)].map(m => m[1]!);
    for (const v of vars) if (!(VARS[id] ?? []).includes(v)) out.push(`${id}: "${line}" uses an unknown placeholder {${v}}`);
    if (/[{}]/.test(line.replace(/\{[a-z]+\}/g, ''))) out.push(`${id}: "${line}" has a stray brace`);
    if (EMOJI.test(line)) out.push(`${id}: "${line}" contains an emoji`);
  }
  return out;
}
/** Validate a whole lines.json: one problem list per pool (missing pools are a problem too). */
export function validateLines(data: unknown): string[] {
  const pools = (data as { pools?: unknown } | undefined)?.pools;
  if (!pools || typeof pools !== 'object') return ['lines: needs a "pools" object'];
  return LINE_POOL_IDS.flatMap(id => validatePool(id, (pools as Record<string, unknown>)[id]));
}

const file = import.meta.glob('../content/lines.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
function load(): { pools: Record<LinePoolId, string[]>; source: Record<LinePoolId, 'delivered' | 'placeholder'>; problems: string[] } {
  const data = parseContentFile(file['../content/lines.json']) as { pools?: Record<string, unknown> } | undefined;
  const pools = {} as Record<LinePoolId, string[]>, source = {} as Record<LinePoolId, 'delivered' | 'placeholder'>, problems: string[] = [];
  for (const id of LINE_POOL_IDS) {
    const list = data?.pools?.[id];
    const bad = list === undefined ? [`${id}: missing`] : validatePool(id, list);
    if (bad.length) { problems.push(...bad); pools[id] = PLACEHOLDER[id]; source[id] = 'placeholder'; } else { pools[id] = [...(list as string[])]; source[id] = 'delivered'; }
  }
  if (problems.length && import.meta.env?.DEV) console.warn('[v1 lines] some pools fell back to placeholders:', problems);
  return { pools, source, problems };
}
const LOADED = load();
export const LINES: Readonly<Record<LinePoolId, readonly string[]>> = LOADED.pools;
export const LINES_SOURCE = { source: LOADED.source, problems: LOADED.problems };

// ---------- v1.0 W7 second pass: Workplace Incidents and story parties on a retried slot ----------
/** Limits for the second-pass lists: an incident's fire line (the battle caption) and a story party's retry lines. */
export const INCIDENT_LINE_LIMIT = 100, INCIDENT_LINE_MIN = 4, STORY_RETRY_LIMIT = 120;
const STORY_RETRY_KEYS = ['intro', 'midLine'] as const;
export type StoryRetryLines = Partial<Record<typeof STORY_RETRY_KEYS[number], string[]>>;
/** Problems with a list of plain lines (non-empty, unique, within `max`, no placeholders, no emoji). */
function plainLines(path: string, list: unknown, max: number, min: number): string[] {
  if (!Array.isArray(list)) return [`${path}: must be a list of lines`];
  const out: string[] = [];
  if (list.length < min) out.push(`${path}: needs at least ${min} lines (has ${list.length})`);
  const seen = new Set<string>();
  for (const line of list) {
    if (typeof line !== 'string' || !line.trim()) { out.push(`${path}: every line must be non-empty text`); continue; }
    if (seen.has(line)) out.push(`${path}: "${line}" appears twice`);
    seen.add(line);
    if (line.length > max) out.push(`${path}: "${line}" is over ${max} characters`);
    if (/[{}]/.test(line)) out.push(`${path}: "${line}" has a brace (no placeholders here)`);
    if (EMOJI.test(line)) out.push(`${path}: "${line}" contains an emoji`);
  }
  return out;
}
/** Validate the second-pass sections of a lines.json (both optional): one problem list. */
export function validateSecondPass(data: unknown): string[] {
  const d = (data ?? {}) as { incidents?: unknown; storyRetry?: unknown };
  const out: string[] = [];
  if (d.incidents !== undefined) {
    if (!d.incidents || typeof d.incidents !== 'object') out.push('incidents: must be an object');
    else for (const [id, list] of Object.entries(d.incidents)) {
      if (!(INCIDENT_IDS as readonly string[]).includes(id)) out.push(`incidents: unknown incident "${id}"`);
      else out.push(...plainLines(`incidents.${id}`, list, INCIDENT_LINE_LIMIT, INCIDENT_LINE_MIN));
    }
  }
  if (d.storyRetry !== undefined) {
    if (!d.storyRetry || typeof d.storyRetry !== 'object') out.push('storyRetry: must be an object');
    else for (const [name, v] of Object.entries(d.storyRetry)) {
      if (!v || typeof v !== 'object') { out.push(`storyRetry.${name}: must be an object`); continue; }
      for (const [k, list] of Object.entries(v)) {
        if (!(STORY_RETRY_KEYS as readonly string[]).includes(k)) out.push(`storyRetry.${name}: unknown key "${k}"`);
        else out.push(...plainLines(`storyRetry.${name}.${k}`, list, STORY_RETRY_LIMIT, 1));
      }
    }
  }
  return out;
}
function loadSecondPass(): { incidents: Partial<Record<IncidentId, string[]>>; storyRetry: Record<string, StoryRetryLines>; problems: string[] } {
  const data = parseContentFile(file['../content/lines.json']) as { incidents?: Record<string, unknown>; storyRetry?: Record<string, Record<string, unknown>> } | undefined;
  const incidents: Partial<Record<IncidentId, string[]>> = {}, storyRetry: Record<string, StoryRetryLines> = {}, problems: string[] = [];
  // Each list is checked on its own: a bad one falls back (the engine's line, or the authored story line) without the rest.
  for (const id of INCIDENT_IDS) {
    const list = data?.incidents?.[id];
    if (list === undefined) continue;
    const bad = plainLines(`incidents.${id}`, list, INCIDENT_LINE_LIMIT, INCIDENT_LINE_MIN);
    if (bad.length) problems.push(...bad); else incidents[id] = [...(list as string[])];
  }
  for (const [name, v] of Object.entries(data?.storyRetry ?? {})) for (const k of STORY_RETRY_KEYS) {
    const list = (v as Record<string, unknown> | undefined)?.[k];
    if (list === undefined) continue;
    const bad = plainLines(`storyRetry.${name}.${k}`, list, STORY_RETRY_LIMIT, 1);
    if (bad.length) problems.push(...bad); else (storyRetry[name] ??= {})[k] = [...(list as string[])];
  }
  return { incidents, storyRetry, problems };
}
const SECOND = loadSecondPass();
/** A Workplace Incident's fire lines (the engine's own line first); the engine's line alone when none were delivered. */
export const INCIDENT_LINES: Readonly<Record<IncidentId, readonly string[]>> = Object.fromEntries(INCIDENT_IDS.map(id => [id, SECOND.incidents[id] ?? [INCIDENT_TEXT[id].fire]])) as Record<IncidentId, string[]>;
/** A story party's lines for a retried slot, keyed by party name. */
export const STORY_RETRY_LINES: Readonly<Record<string, StoryRetryLines>> = SECOND.storyRetry;
export const SECOND_PASS_SOURCE = { problems: SECOND.problems };

/**
 * The battle caption for an incident firing: the next line of that incident's rotation for this occasion (a battle and
 * its event index), the same line on every render. Presentation only; the engine's log keeps its own text.
 */
export const incidentLine = (bag: LineBag, id: IncidentId, occasion: string): string => bag.pick(`incident:${id}`, INCIDENT_LINES[id], occasion) ?? INCIDENT_TEXT[id].fire;

/**
 * The generated party's three generic lines, from the pools (R-020: "We demand a refund…" was every win's quote).
 * Authored lines stay: story parties keep all three, and a champion keeps their own defeat line. The index is a
 * lifetime counter read at raid start (`raidsWon` for the win quote, `raidsLost` for the loss quote, `raids` for the
 * mid-boss taunt), so consecutive wins never share a quote until the whole pool has been used, a retry of the same
 * raid slot still gets a fresh line, and no engine rng stream is drawn from.
 */
export function partyQuotes(c: Pick<CompanyState, 'seed' | 'counters'>, info: PartyInfo, lead?: ClassId, retry = 0): PartyInfo {
  if (info.story !== null) return retry > 0 ? storyRetryQuotes(c, info, retry) : info; // v1.0 W7 second pass: a retried story slot
  const seed = c.seed, k = c.counters;
  // R-089 (doc 55): every other occasion speaks in the lead hero's class voice, from that class's own rotation (indexed
  // by half the counter); the rest keep the generic pool on its own unchanged rotation. Two separate rotations of
  // distinct lines, so a session never repeats a line from either until that rotation has gone round.
  const voice = lead ? CONTENT.adventurers.classes.find(x => x.id === lead)?.dialogue : undefined;
  const pick = (cls: readonly string[] | undefined, generic: readonly string[], key: string, n: number) =>
    (cls?.length && n % 2 === 1 ? rotationPick(cls, `${seed}:${key}:${lead}`, Math.floor(n / 2)) : rotationPick(generic, `${seed}:${key}`, n));
  // a generated party's intro is its goal line; a class voice opens instead (a champion and a cast keep their own)
  const intro = voice?.intro?.length && !info.champion && info.intro === info.goal ? rotationPick(voice.intro, `${seed}:intro:${lead}`, k.raids) ?? info.intro : info.intro;
  return {
    ...info,
    intro,
    midLine: info.midLine === GENERIC_LINES.midTaunt ? pick(voice?.midLine, LINES.midTaunt, 'mid-taunt', k.raids) ?? info.midLine : info.midLine,
    heroesWin: info.heroesWin === GENERIC_LINES.lossQuote ? pick(voice?.heroesWin, LINES.lossQuote, 'loss-quote', k.raidsLost) ?? info.heroesWin : info.heroesWin,
    heroesLose: info.heroesLose === GENERIC_LINES.winQuote ? pick(voice?.heroesLose, LINES.winQuote, 'win-quote', k.raidsWon) ?? info.heroesLose : info.heroesLose,
  };
}
/** Fill a trap-hit line's `{trap}`; other placeholders are left alone (the validator refuses them). */
export const fillTrap = (line: string, trap: string) => line.replace(/\{trap\}/g, trap);
/**
 * v1.0 W7 second pass: a story party back for retry `retry` (the slot's losses since the last win, from 1) opens and
 * taunts with its retry lines in rotation, so a retried slot no longer repeats its own words. Its win and loss lines
 * stay authored. Text only: no rng stream is drawn (the rotation has its own seed).
 */
export function storyRetryQuotes(c: Pick<CompanyState, 'seed'>, info: PartyInfo, retry: number): PartyInfo {
  const lines = STORY_RETRY_LINES[info.name];
  if (!lines) return info;
  const k = Math.max(0, Math.trunc(retry) - 1);
  return {
    ...info,
    intro: (lines.intro && rotationPick(lines.intro, `${c.seed}:story-retry:${info.name}:intro`, k)) ?? info.intro,
    midLine: (lines.midLine && rotationPick(lines.midLine, `${c.seed}:story-retry:${info.name}:mid`, k)) ?? info.midLine,
  };
}

