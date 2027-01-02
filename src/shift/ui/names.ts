/**
 * K1, M1: the one source of display names for crew, recruit and hero kinds, shared by the shell (roster, strip, fork)
 * and S5's stage (plates, cards, report). Names come from production content (`monsterText` / `classText`); a kind the
 * content does not know falls back to its id in words.
 */
import { classText, monsterText } from '../../v04/engine/content';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../v04/engine/types';

const isMonster = (k: string): k is MonsterId => (MONSTER_IDS as readonly string[]).includes(k);
const isClass = (k: string): k is ClassId => (CLASS_IDS as readonly string[]).includes(k);
/** Display name of a crew or hero kind (production content), falling back to the id in words. */
export function kindName(kind: string): string {
  try { if (isMonster(kind)) return monsterText(kind).name; if (isClass(kind)) return classText(kind).name; } catch { /* fall through */ }
  return kind.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
}

// ---------------------------------------------------------------- the crew's roster titles (M8, the lead's ruling)
/** Each crew member's roster title, by unit id, and by kind for callers that only know the kind (the first of it). */
const titleById = new Map<string, string>(), titleByKind = new Map<string, string>();
/** The Defense shell sets this from the shared roster whenever it changes. */
export function setCrewTitles(units: readonly { id: string; kind: string; title: string }[]): void {
  titleById.clear(); titleByKind.clear();
  for (const u of units) { titleById.set(u.id, u.title); if (!titleByKind.has(u.kind)) titleByKind.set(u.kind, u.title); }
}
/** By id when the caller knows it (a camp recruit has none, so keeps its kind name); by kind otherwise. */
const titleOf = (kind: string, id?: string): string | undefined => (id !== undefined ? titleById.get(id) : titleByKind.get(kind));
/** The ruling's form: the kind first, then the title ("Goblin Grunt · Night porter"); a unit with no title: the kind. */
export function crewName(kind: string, id?: string): string { const t = titleOf(kind, id); return t ? `${kindName(kind)} · ${t}` : kindName(kind); }
/** Where space is short: the title alone ("Night porter"); a unit with no title: the kind. */
export function crewShort(kind: string, id?: string): string { return titleOf(kind, id) ?? kindName(kind); }
