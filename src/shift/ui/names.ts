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
