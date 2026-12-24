import { scopedStorageName } from '../../storageScope';

/**
 * v1 juice R-067 (PRIYA §8): private, local play counters, so Tommy can tell whether a release changed how people play.
 * Kept in this browser's localStorage only. Nothing is ever sent anywhere; Settings shows them ("Your stats") and can
 * reset them. Not part of the company save.
 */
export const PLAY_STATS_KEY = scopedStorageName('v04:play-stats');
/** A session ends after this long hidden or idle; coming back after it starts a new one. */
export const SESSION_GAP_MS = 30 * 60_000;
/** Sessions remembered for the raids-per-session average. */
export const SESSION_HISTORY = 20;

export interface PlayStats {
  v: 1;
  sessions: number;
  /** When the current session started and when it was last seen active (ms since epoch). */
  sessionStart: number; lastSeen: number;
  /** Raids finished in the current session, and in recent earlier sessions (newest last). */
  raidsThisSession: number; history: number[];
  raids: number;
  /** Foreground play time, all sessions (ms). */
  playMs: number;
  /** Foreground play time when the first dungeon clear was seen (ms), or null. */
  firstClearPlayMs: number | null;
  longestSessionMs: number;
  /** The last statement counted, so a reload showing the same statement does not count it twice. */
  lastRaidKey?: string;
}
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const emptyStats = (now: number): PlayStats => ({ v: 1, sessions: 0, sessionStart: now, lastSeen: now, raidsThisSession: 0, history: [], raids: 0, playMs: 0, firstClearPlayMs: null, longestSessionMs: 0 });
export function readStats(store: Store | undefined, now: number): PlayStats {
  try {
    const raw = store?.getItem(PLAY_STATS_KEY);
    const s = raw ? JSON.parse(raw) as Partial<PlayStats> : null;
    if (!s || s.v !== 1 || typeof s.sessions !== 'number') return emptyStats(now);
    return { ...emptyStats(now), ...s, history: Array.isArray(s.history) ? s.history.filter(n => typeof n === 'number').slice(-SESSION_HISTORY) : [] };
  } catch { return emptyStats(now); }
}
export function writeStats(store: Store | undefined, s: PlayStats): void {
  try { store?.setItem(PLAY_STATS_KEY, JSON.stringify(s)); } catch { /* storage full: counters are best effort */ }
}

/** Count active time since the last mark (a gap longer than a session counts as nothing). */
function tick(s: PlayStats, now: number): PlayStats {
  const gap = now - s.lastSeen;
  const add = gap > 0 && gap < SESSION_GAP_MS ? gap : 0;
  return { ...s, lastSeen: Math.max(s.lastSeen, now), playMs: s.playMs + add, longestSessionMs: Math.max(s.longestSessionMs, Math.max(s.lastSeen, now) - s.sessionStart) };
}
/** The app opened or came back to the foreground: a new session if the last one went quiet long ago (or never ran). */
export function noteActive(s: PlayStats, now: number): PlayStats {
  if (s.sessions === 0 || now - s.lastSeen >= SESSION_GAP_MS || now < s.lastSeen) {
    const history = s.sessions ? [...s.history, s.raidsThisSession].slice(-SESSION_HISTORY) : s.history;
    return { ...s, sessions: s.sessions + 1, sessionStart: now, lastSeen: now, raidsThisSession: 0, history };
  }
  return tick(s, now);
}
/** The app went to the background: bank the active time so far. */
export const noteHidden = (s: PlayStats, now: number): PlayStats => tick(s, now);
/** A raid statement was shown (once per raid, by `key`); `cleared` = it was a first dungeon clear. */
export function noteRaid(s: PlayStats, now: number, cleared: boolean, key?: string): PlayStats {
  if (key !== undefined && s.lastRaidKey === key) return s;
  const t = noteActive(s, now); // the statement can render before the session counter starts
  return { ...t, raids: t.raids + 1, raidsThisSession: t.raidsThisSession + 1, firstClearPlayMs: t.firstClearPlayMs ?? (cleared ? t.playMs : null), ...(key !== undefined ? { lastRaidKey: key } : {}) };
}
/** Raids per session over the remembered sessions (the current one included), or 0. */
export function raidsPerSession(s: PlayStats): number {
  const all = s.sessions ? [...s.history, s.raidsThisSession] : [];
  return all.length ? Math.round((all.reduce((t, n) => t + n, 0) / all.length) * 10) / 10 : 0;
}
/** "1 h 12 min", "8 min", "under a minute". */
export function durationText(ms: number): string {
  const min = Math.floor(ms / 60_000);
  if (min < 1) return 'under a minute';
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

// ---------- the live tracker (browser only) ----------
const storage = (): Store | undefined => { try { return typeof window === 'undefined' ? undefined : window.localStorage; } catch { return undefined; } };
const counted = new Set<string>();
let started = false;
/** Start counting this session (idempotent): on open, on resume, and a heartbeat while visible. */
export function startPlayStats(): () => void {
  if (started || typeof window === 'undefined') return () => {};
  started = true;
  const update = (fn: (s: PlayStats, now: number) => PlayStats) => { const now = Date.now(); writeStats(storage(), fn(readStats(storage(), now), now)); };
  update(noteActive);
  const vis = () => update(document.visibilityState === 'visible' ? noteActive : noteHidden);
  document.addEventListener('visibilitychange', vis);
  const beat = window.setInterval(() => { if (document.visibilityState === 'visible') update(noteActive); }, 60_000);
  return () => { document.removeEventListener('visibilitychange', vis); window.clearInterval(beat); started = false; };
}
/** Count one finished raid (statement key, so a re-render or StrictMode counts it once). */
export function countRaid(key: string, cleared: boolean): void {
  if (counted.has(key)) return;
  counted.add(key);
  const now = Date.now();
  writeStats(storage(), noteRaid(readStats(storage(), now), now, cleared, key));
}
export const currentStats = (): PlayStats => readStats(storage(), Date.now());
/** Settings' Reset: forget every counter and start a fresh session now. */
export function resetPlayStats(): PlayStats {
  const now = Date.now();
  try { storage()?.removeItem(PLAY_STATS_KEY); } catch { /* best effort */ }
  const s = noteActive(emptyStats(now), now);
  writeStats(storage(), s);
  return s;
}
