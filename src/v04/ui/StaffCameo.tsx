import { staffFor } from '../engine/monsterLooks';
import { StaffSprite } from './art05';
import { staffQuip } from '../engine/names';
import { useState } from 'react';

let visits = 0;

/**
 * A member of the company's support staff appearing where their job happens (recruiting, the forge, payroll, memos…).
 * Purely presentational: the same keywords + key always show the same employee. Lines are Claude placeholders until
 * ChatGPT's staff catalogue lands (docs/22_ART_PRODUCTION_BRIEF.md, text requests).
 */
export function StaffCameo({ roles, staffKey, line, fallbackLine, className = '' }: { roles: string[]; staffKey: string; line?: string; fallbackLine?: string; className?: string }) {
  // v1.0 W7 second pass: a key that ends in "#" ("smith#") is a spot whose every visit is a new occasion: each mount
  // takes the next line of that staff member's rotation and keeps it while mounted. The person is picked by the spot.
  const [visit] = useState(() => ++visits);
  const who = staffFor(roles, staffKey);
  // A contextual `line` (e.g. a count) wins; otherwise the staff member's own catalogue quip, then the placeholder.
  line = line ?? staffQuip(who.id, staffKey.endsWith('#') ? `${staffKey}${visit}` : staffKey) ?? fallbackLine;
  return <div className={`v5-staffcam ${className}`}>
    <span className="v5-staff-art"><StaffSprite look={who.id} /></span>
    <span className="v5-staff-copy"><small>{who.role}</small>{line && <q>{line}</q>}</span>
  </div>;
}
