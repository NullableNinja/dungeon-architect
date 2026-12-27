import type { CompanyState } from './company';
import { decodeSave, encodeSave, epochOf, PRE_EPOCH_SAVE, SAVE_EPOCH } from './save';

/**
 * v1.0 W8 (docs/46_PLATFORM.md): the save code a player can copy out of Settings and paste back in, on this device or
 * another. The code IS the ordinary save envelope (encodeSave, the same text localStorage holds), plus one optional
 * `exported` note (when, which build, how long the player had played). decodeSave ignores the note, so a code also
 * loads anywhere a save does, and a stored save pasted in works as a code.
 *
 * Reading a code goes through the normal load path (decodeSave → sanitizeCompany → repair), so a damaged code is
 * repaired exactly as a damaged save would be, and refused only where a save would be.
 */
export const SAVE_FORMAT = 'dungeon-architect-v04';
/** The newest envelope version this build reads (encodeSave writes 2; decodeSave also migrates 1). */
export const SAVE_VERSION = 2;

export interface ExportNote { at: number; build?: string; playMs?: number }
export interface CodeSummary { rank: number; dungeon: number; raids: number; gold: number; crew: number; playMs: number | null; exportedAt: number | null }
export type ImportResult =
  | { ok: true; company: CompanyState; summary: CodeSummary }
  | { ok: false; reason: 'empty' | 'not-a-save' | 'newer' | 'damaged' | 'pre-epoch'; message: string };

/** The code for a company: its save envelope with an `exported` note. */
export function exportCode(company: CompanyState, note: ExportNote): string {
  const envelope = JSON.parse(encodeSave(company)) as Record<string, unknown>;
  const exported: ExportNote = { at: note.at, ...(note.build ? { build: note.build } : {}), ...(note.playMs !== undefined && Number.isFinite(note.playMs) ? { playMs: Math.max(0, Math.round(note.playMs)) } : {}) };
  return JSON.stringify({ ...envelope, exported });
}

/** File name for a downloaded code, e.g. dungeon-architect-rank-7-2026-12-24.txt. */
export function codeFileName(company: Pick<CompanyState, 'rank'>, at: number): string {
  return `dungeon-architect-rank-${company.rank}-${new Date(at).toISOString().slice(0, 10)}.txt`;
}

/**
 * Read a pasted or uploaded code. Text around the code (a chat app's "Sent from…", quotes, line breaks) is ignored:
 * only the outermost {...} is read. Codes from a newer build are refused with their own message, so a player on an
 * old cached build is told to update rather than that the code is broken.
 */
export function readCode(text: string): ImportResult {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return { ok: false, reason: 'empty', message: 'Paste a save code first.' };
  const start = trimmed.indexOf('{'), end = trimmed.lastIndexOf('}');
  if (start < 0 || end <= start) return { ok: false, reason: 'not-a-save', message: 'That isn’t a Dungeon Architect save code.' };
  // V1-03: mail apps hard-wrap long codes; JSON never holds a raw line break, so every one can go.
  const body = trimmed.slice(start, end + 1).replace(/[\u200b-\u200d\ufeff]/g, '').replace(/[\r\n]+/g, '');
  let envelope: { format?: unknown; version?: unknown; exported?: unknown };
  try { envelope = JSON.parse(body); } catch { return { ok: false, reason: 'damaged', message: 'That save code is incomplete or damaged. Copy the whole code and try again.' }; }
  if (!envelope || typeof envelope !== 'object' || envelope.format !== SAVE_FORMAT) return { ok: false, reason: 'not-a-save', message: 'That isn’t a Dungeon Architect save code.' };
  const version = typeof envelope.version === 'string' && envelope.version.trim() !== '' ? Number(envelope.version) : envelope.version; // V1-10
  if (typeof version === 'number' && version > SAVE_VERSION) {
    return { ok: false, reason: 'newer', message: 'That code comes from a newer version of the game. Update this one first (Settings shows when a new version is ready), then import it.' };
  }
  if (epochOf(envelope) < SAVE_EPOCH) return { ok: false, reason: 'pre-epoch', message: 'That code is from before the v1 fresh start, so it can’t be imported. Every company starts new in this version.' };
  let company: CompanyState;
  try { company = decodeSave(body); } catch (e) { return { ok: false, reason: 'damaged', message: `That save code can’t be loaded (${(e as Error).message})` }; }
  const note = readNote(envelope.exported);
  return { ok: true, company, summary: summarizeCompany(company, note) };
}

function readNote(x: unknown): ExportNote | null {
  if (!x || typeof x !== 'object') return null;
  const n = x as Record<string, unknown>;
  const ok = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  return ok(n.at) ? { at: n.at as number, ...(ok(n.playMs) ? { playMs: n.playMs as number } : {}) } : null;
}

export function summarizeCompany(c: CompanyState, note: ExportNote | null = null): CodeSummary {
  return {
    rank: c.rank, dungeon: Math.max(1, c.dungeons.length), raids: c.counters.raids, gold: c.gold, crew: c.monsters.length,
    playMs: note?.playMs ?? null, exportedAt: note?.at ?? null,
  };
}
