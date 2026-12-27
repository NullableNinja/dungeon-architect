import type { CompanyState } from '../engine/company';
import { rankTitle } from '../engine/content';
import { abbreviate } from '../engine/format';
import { decodeSave, encodeSave, retirePreEpochSave, V04_SAVE_KEY } from '../engine/save';

/**
 * v0.9.2 Team A, "saves and safety": the one place the app touches the company save in localStorage.
 *
 * R-001 (REX-01, VERA-04), two tabs: each tab holds a writer that remembers the save revision (`rev`, in the save
 * envelope) it last read or wrote. Before writing, it reads the stored revision; if another tab wrote since, it
 * refuses and the tab goes stale. A `storage` event from another tab also makes it stale. Where the browser has Web
 * Locks, one tab holds the company lock and any other tab is read-only from the start ("open in another tab"); the
 * revision check stays as the backstop (old builds, outside writes, browsers without locks).
 *
 * R-004 (REX-09, VERA-09), storage: crash and reset backups are kept to the newest BACKUP_KEEP, can be restored from
 * Settings, and a failed write is reported to the caller (the app shows a banner, not a brief toast).
 */
type Slot = Pick<Storage, 'getItem' | 'setItem'>;
type Listable = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

/** The save revision in an encoded save's envelope; 0 when absent (older builds, no save yet). */
export function readRev(text: string | null): number {
  if (!text) return 0;
  // encodeSave writes rev before the company, so it sits in the first few dozen characters.
  const head = /^\{"format":"[^"]*","version":\d+,"rev":(\d+),/.exec(text.slice(0, 120));
  return head ? Number(head[1]) : 0;
}

export type WriteResult = { ok: true } | { ok: false; reason: 'stale' } | { ok: false; reason: 'failed'; error: string };
export interface CompanyWriter {
  /** The revision this tab last read or wrote. */
  readonly rev: number;
  /** True once another tab owns the save: writes are refused until `adopt`. */
  readonly stale: boolean;
  write(company: CompanyState): WriteResult;
  /** Feed a `storage` event; returns true if it made this tab stale. */
  noteStorage(key: string | null, newValue: string | null): boolean;
  markStale(): void;
  /**
   * Take the save over in this tab: read the newest stored company and its revision. `company` is null when nothing
   * is stored (the caller keeps its own company, which the next write saves).
   */
  adopt(): { company: CompanyState | null } | { error: string };
}

export function createCompanyWriter(storage: Slot & Partial<Pick<Storage, 'removeItem'>>, key = V04_SAVE_KEY): CompanyWriter {
  if (key === V04_SAVE_KEY) retirePreEpochSave(storage); // the v1 fresh start, before the revision is read (else the first write reads as another tab's)
  const stored = () => storage.getItem(key);
  let rev = (() => { try { return readRev(stored()); } catch { return 0; } })();
  let stale = false;
  return {
    get rev() { return rev; },
    get stale() { return stale; },
    write(company) {
      if (stale) return { ok: false, reason: 'stale' };
      try {
        if (readRev(stored()) !== rev) { stale = true; return { ok: false, reason: 'stale' }; }
        storage.setItem(key, encodeSave(company, rev + 1));
        rev += 1;
        return { ok: true };
      } catch (e) {
        return { ok: false, reason: 'failed', error: (e as Error)?.name === 'QuotaExceededError' ? 'storage is full' : String((e as Error)?.message ?? e) };
      }
    },
    noteStorage(changed, newValue) {
      if (stale || (changed !== null && changed !== key)) return false;
      // Another tab saved (or the save was removed or cleared): its revision is not the one this tab wrote.
      if (newValue !== null && readRev(newValue) === rev) return false;
      stale = true;
      return true;
    },
    markStale() { stale = true; },
    adopt() {
      try {
        const text = stored();
        const company = text === null ? null : decodeSave(text);
        rev = readRev(text);
        stale = false;
        return { company };
      } catch (e) { return { error: (e as Error).message }; }
    },
  };
}

// ---------- the single-writer lock (Web Locks) ----------
export const COMPANY_LOCK = 'dungeon-architect:company';
/** The part of `navigator.locks` this uses. */
export interface LockLike {
  request(name: string, options: { ifAvailable?: boolean; steal?: boolean; signal?: AbortSignal }, callback: (lock: object | null) => Promise<unknown> | unknown): Promise<unknown>;
}
export interface LockHandlers {
  /** This tab holds the lock. `afterWait`: it waited or stole, so another tab may have saved since this one loaded. */
  onGranted(afterWait: boolean): void;
  /** Another tab holds the lock at start-up; this tab is read-only (and queued, so it takes over when that tab closes). */
  onBlocked(): void;
  /** Another tab took the lock ("Use it here" there); this tab is read-only now (and queued again). */
  onLost(): void;
}
/**
 * Hold the company lock for the life of the page. Without Web Locks the tab is granted at once (the revision check
 * and the storage event guard it). `steal()` is the "Use it here" button; `release()` lets the lock go.
 * v1.0 QA V1-07: `reclaim` (this tab ran the company until it reloaded a moment ago) takes the lock back from a tab
 * that was queued behind it, instead of queueing behind that tab.
 */
export function holdCompanyLock(locks: LockLike | null | undefined, on: LockHandlers, opts: { reclaim?: boolean } = {}): { steal(): void; release(): void } {
  if (!locks) { queueMicrotask(() => on.onGranted(false)); return { steal: () => on.onGranted(true), release: () => {} }; }
  let releaseHeld: (() => void) | null = null;
  let queued: AbortController | null = null;
  let disposed = false;
  const hold = (afterWait: boolean) => () => new Promise<void>(resolve => {
    releaseHeld = resolve;
    if (!disposed) on.onGranted(afterWait); else resolve();
  });
  const lost = (e: unknown) => {
    releaseHeld = null;
    if (disposed || (e as Error)?.name !== 'AbortError') return;
    on.onLost();
    wait();
  };
  /** Queue behind the holder; granted when it closes. */
  const wait = () => {
    queued?.abort();
    const ctl = new AbortController();
    queued = ctl;
    locks.request(COMPANY_LOCK, { signal: ctl.signal }, lock => (lock ? hold(true)() : undefined)).catch(e => { if (queued !== ctl) return; lost(e); });
  };
  locks.request(COMPANY_LOCK, { ifAvailable: true }, lock => {
    if (lock) return hold(false)();
    if (disposed) return undefined;
    // v1.0 QA V1-07: the lock went to a tab queued behind this one while it reloaded: take it back.
    if (opts.reclaim) { locks.request(COMPANY_LOCK, { steal: true }, hold(true)).catch(lost); return undefined; }
    on.onBlocked(); wait();
    return undefined;
  }).catch(lost);
  return {
    steal() {
      if (disposed) return;
      const old = queued; queued = null; old?.abort();
      locks.request(COMPANY_LOCK, { steal: true }, hold(true)).catch(lost);
    },
    release() { disposed = true; queued?.abort(); queued = null; releaseHeld?.(); },
  };
}

/**
 * v1.0 QA V1-07: the handover note. The tab that runs the company writes it to its own sessionStorage when the page is
 * unloaded (a reload, the update toast's Reload); sessionStorage survives a reload of the same tab and is not shared
 * with other tabs. The reloaded page reads it once: within HANDOVER_MS it reclaims the company from whichever tab was
 * queued behind it (the lock passed to that tab while this one reloaded). A tab reopened later queues as usual.
 */
export const HANDOVER_KEY = 'dungeon-architect:v04:handover';
export const HANDOVER_MS = 15_000;
type SessionLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export function noteHandover(storage: SessionLike | undefined, now: number): void {
  try { storage?.setItem(HANDOVER_KEY, String(now)); } catch { /* storage unavailable: the reload queues as before */ }
}
/** Read (and clear) the handover note: true when this tab held the company less than HANDOVER_MS ago. */
export function takeHandover(storage: SessionLike | undefined, now: number): boolean {
  try {
    const raw = storage?.getItem(HANDOVER_KEY) ?? null;
    if (raw === null) return false;
    storage!.removeItem(HANDOVER_KEY);
    const at = Number(raw);
    return Number.isFinite(at) && at <= now && now - at < HANDOVER_MS;
  } catch { return false; }
}

// ---------- backups ----------
/** v0.9.2 R-004: crash and reset backups kept on the device (each one is a whole save, ~150-400 KB). */
export const BACKUP_KEEP = 3;
const BACKUP_PREFIX = `${V04_SAVE_KEY}:backup`;
export interface BackupEntry { key: string; at: number; summary: string | null }
/** Backups on the device, newest first. The pre-v0.9.2 single `:backup` slot counts as the oldest. */
export function backupList(storage: Listable, withSummary = true): BackupEntry[] {
  const out: BackupEntry[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !(key === BACKUP_PREFIX || key.startsWith(`${BACKUP_PREFIX}-`))) continue;
    const at = key === BACKUP_PREFIX ? 0 : Number(key.slice(BACKUP_PREFIX.length + 1));
    out.push({ key, at: Number.isFinite(at) ? at : 0, summary: null });
  }
  out.sort((a, b) => b.at - a.at);
  if (withSummary) for (const b of out) b.summary = summarize(storage.getItem(b.key));
  return out;
}
function summarize(text: string | null): string | null {
  try { const c = decodeSave(text ?? ''); return `Rank ${c.rank} ${rankTitle(c.rank)} · ${abbreviate(c.gold)} gold · ${c.counters.raids} raids`; } catch { return null; }
}
/** Delete all but the newest `keep` backups; returns how many were removed. */
export function pruneBackups(storage: Listable, keep = BACKUP_KEEP): number {
  const old = backupList(storage, false).slice(keep);
  for (const b of old) { try { storage.removeItem(b.key); } catch { /* best effort */ } }
  return old.length;
}
/** Back up a raw save (newest wins a slot; older ones past BACKUP_KEEP are pruned first, so the write has room). */
export function writeBackup(storage: Listable, raw: string, now = Date.now()): boolean {
  pruneBackups(storage, BACKUP_KEEP - 1);
  try { storage.setItem(`${BACKUP_PREFIX}-${now}`, raw); return true; } catch { return false; }
}
/** Storage full: remove every backup but the newest, then that one too if `all`. Returns how many were removed. */
export function freeSaveSpace(storage: Listable, all = false): number {
  return pruneBackups(storage, all ? 0 : 1) || (all ? 0 : pruneBackups(storage, 0));
}

// ---------- persistence ----------
/** The part of `navigator.storage` this uses. */
export interface PersistLike { persisted?: () => Promise<boolean>; persist?: () => Promise<boolean> }
/** Ask the browser not to evict the save under storage pressure (once; a no-op where unsupported). */
export async function requestPersistence(storage: PersistLike | undefined): Promise<void> {
  try {
    if (!storage?.persist) return;
    if (storage.persisted && await storage.persisted()) return;
    await storage.persist();
  } catch { /* not allowed here: the save still works */ }
}
