import { staffFor } from '../engine/monsterLooks';
import { StaffSprite } from './art05';

/**
 * A member of the company's support staff appearing where their job happens (recruiting, the forge, payroll, memos…).
 * Purely presentational: the same keywords + key always show the same employee. Lines are Claude placeholders until
 * ChatGPT's staff catalogue lands (docs/22_ART_PRODUCTION_BRIEF.md, text requests).
 */
export function StaffCameo({ roles, staffKey, line, className = '' }: { roles: string[]; staffKey: string; line?: string; className?: string }) {
  const who = staffFor(roles, staffKey);
  return <div className={`v5-staffcam ${className}`}>
    <span className="v5-staff-art"><StaffSprite look={who.id} /></span>
    <span className="v5-staff-copy"><small>{who.role}</small>{line && <q>{line}</q>}</span>
  </div>;
}
