import { staffFor } from '../engine/monsterLooks';
import { StaffSprite } from './art05';
import { staffQuip } from '../engine/names';

/**
 * A member of the company's support staff appearing where their job happens (recruiting, the forge, payroll, memos…).
 * Purely presentational: the same keywords + key always show the same employee. Lines are Claude placeholders until
 * ChatGPT's staff catalogue lands (docs/22_ART_PRODUCTION_BRIEF.md, text requests).
 */
export function StaffCameo({ roles, staffKey, line, fallbackLine, className = '' }: { roles: string[]; staffKey: string; line?: string; fallbackLine?: string; className?: string }) {
  const who = staffFor(roles, staffKey);
  // A contextual `line` (e.g. a count) wins; otherwise the staff member's own catalogue quip, then the placeholder.
  line = line ?? staffQuip(who.id, staffKey) ?? fallbackLine;
  return <div className={`v5-staffcam ${className}`}>
    <span className="v5-staff-art"><StaffSprite look={who.id} /></span>
    <span className="v5-staff-copy"><small>{who.role}</small>{line && <q>{line}</q>}</span>
  </div>;
}
