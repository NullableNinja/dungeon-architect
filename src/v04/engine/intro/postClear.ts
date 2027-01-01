// v1.0 E6 (I1/the lead, entry budget): the post-clear sequence's marks and copy, which run about ten minutes in.
// Only the lazy IntroLayer imports this module (never the entry, never engine/intro/index.ts); importing it appends
// the marks to COACH_MARKS. Their gates stay in progress.ts `markApplies`, their ids in beats.ts `POST_CLEAR_IDS`.
import type { CompanyState } from '../company';
import { featureOn } from '../features';
import { emptyDesksIn } from '../refill'; // S3: Dungeon 2's empty desks
import { actsAllows } from '../acts/state'; // C3: the Tavern's act gate
import { isInterim } from '../firstSession'; // Pip's Interim post made permanent
import { buildingLevel, buildingsOn, buildingsTable } from '../buildingsCore'; // docs/92: the first expansion (H1 h1-043: the table stays lazy)
import { addCoachMarks, type CoachMark } from './beats';
import { introActive, introSave, setLateGate } from './progress';

export const POST_CLEAR_MARKS: readonly CoachMark[] = [
  // The lead (Tommy after the D1 clear: "I had to FIGHT to hire a supervisor"): the post-clear sequence is one calm script.
  // Pip takes the Basement (free, one tap; it stays fully staffed), then "Bring your stars" (S3: the best monsters move to
  // Dungeon 2, the Basement's desks refill free), then the Crew lesson (free commons fill the rest, S3's flatHires); only
  // then GO offers Dungeon 2's raid, and only on the player's tap. The lead dropped the five-hire grant (2026-12-28). Each step reads the save (progress.ts `markApplies`), so Town-and-back resumes it.
  { id: 'b9.pipsup', beat: 'b11', target: 'screen', kind: 'popup', button: 'Make Pip supervisor', closeOn: 'target', waits: true, line: "The Basement's in good hands. Mine. I'll keep it staffed; take your stars to the new site." },
  { id: 'b11.stars', beat: 'b11', target: 'bring-stars', line: 'Bring your stars: your best monsters open Dungeon 2, and the Basement refills for free.', closeOn: 'target', waits: true },
  { id: 'b11.crew', beat: 'b11', target: 'screen', kind: 'popup', button: "Let's hire", closeOn: 'target', waits: true, line: 'Basic staff are on the house now. The Board finally read my memo.' },
  { id: 'b11.refill', beat: 'b11', target: 'refill-d2', line: "Refill desks fills Dungeon 2's empty posts with free staff.", closeOn: 'target', waits: true },
  { id: 'b11.gostaff', beat: 'b11', target: 'go-staff', line: 'The Mixer has applicants for Dungeon 2. Tap GO.', closeOn: 'target', waits: true },
  { id: 'b11.recruit', beat: 'b11', target: 'mixer-recruit', line: 'Hire for Dungeon 2, then post them on its board.', closeOn: 'target', waits: true },
  { id: 'b9.supervisor', beat: 'b9', target: 'supervisor', line: "I'll run the Basement while you're out. Collect what I earn when you're back.", closeOn: 'target', waits: true },
  // docs/92 (building levels, `buildingLevels`): the first expansion, Blacksmith Lv 2 at the Dungeon 1 clear. GO's top
  // row is "Expand the Blacksmith → Lv 2" (H1's nextTask), which upgrades it in one tap (Lv 2 is instant). Shown only
  // while the switch is on, the Blacksmith is still Lv 1 and the expansion is affordable (progress.ts `markApplies`).
  { id: 'b11.forge', beat: 'b11', target: 'go-bar', line: 'The Forge is open. Tap GO to expand the Blacksmith.', closeOn: 'target', waits: true },
  // Tommy's framing (doc 43, "Two sides"). Held while the acts keep the Tavern closed (Act 1): never a locked door.
  { id: 'b11.heroes', beat: 'b11', target: 'town-heroes', line: 'The Tavern hires heroes, the other half of the business. Yes, we profit from both sides.', closeOn: 'target', waits: true },
  { id: 'b11.go', beat: 'b11', target: 'go-defend', line: 'Dungeon 2 is open for business. Tap GO.', closeOn: 'target', waits: true },
];
addCoachMarks(POST_CLEAR_MARKS);

/**
 * The post-clear sequence (the lead, 2026-12-28), read from the save so Town-and-back resumes it: 'supervisor' while Pip
 * is still the Interim; 'stars' while Dungeon 2 has nobody posted; 'crew' until the player hires for it or refills its
 * desks (the Crew lesson's own marks); then null. Starting Dungeon 2's raid ends the walkthrough, and the sequence with it.
 */
export function postClearStep(c: CompanyState): 'supervisor' | 'stars' | 'crew' | null {
  if (!introActive(c)) return null;
  const { hqTrack, marked, postedUids } = introSave;
  const track = hqTrack(c);
  const d1 = track.find(d => d.n === 1);
  if (!d1?.cleared) return null;
  if (!d1.manager || isInterim(d1)) return 'supervisor';
  const d2 = track.find(d => d.n === 2);
  if (!d2) return null; // no Dungeon 2 on the track: nothing to staff
  if (postedUids(d2).length === 0) return 'stars';
  // Bring your stars can leave Dungeon 2 full (round-77 check): then the Crew lesson is Pip's news alone (free basic
  // staff), with nothing to point at, and it ends when that pop-up closes. Never a step that waits on a desk to fill.
  if (featureOn('flatHires') && emptyDesksIn(c, 2) === 0) return marked(c.intro, 'b11.crew') ? null : 'crew';
  return marked(c.intro, 'b11.recruit') || marked(c.intro, 'b11.refill') ? null : 'crew';
}
/** The post-clear marks' gates (progress.ts `markApplies` asks here first; undefined = not one of these). */
function postClearGate(c: CompanyState, id: string): boolean | undefined {
  const post = postClearStep(c);
  switch (id) {
    case 'b9.pipsup': return post === 'supervisor';
    // S3's Bring your stars, Refill desks and free commons exist only with `flatHires` (H1 h1-051: live, GO's post-clear
    // rows are supervisor, then Staff Dungeon 2). Without it the step is plain staffing: GO, then the Mixer's Hire.
    case 'b11.stars': return post === 'stars' && featureOn('flatHires');
    case 'b11.gostaff': return post === 'stars' || post === 'crew'; // GO's "Staff Dungeon 2" guides both
    case 'b11.crew': return post === 'crew' && featureOn('flatHires');
    case 'b11.refill': return post === 'crew' && featureOn('flatHires') && emptyDesksIn(c, 2) > 0; // a desk to fill
    case 'b11.recruit': return (post === 'crew' && (!featureOn('flatHires') || emptyDesksIn(c, 2) > 0)) || (post === 'stars' && !featureOn('flatHires'));
    case 'b9.supervisor': return post !== 'supervisor'; // Collect: once Pip runs the Basement
    // nothing else talks in the sequence
    case 'b11.forge': return !post && buildingsOn() && buildingLevel(c, 'blacksmith') < 2 && (buildingsTable()?.can(c, 'blacksmith', Date.now()).ok ?? false);
    case 'b11.heroes': return !post && actsAllows(c, 'tavern');
    case 'b11.go': return !post;
    default: return undefined;
  }
}
setLateGate(postClearGate);

/** b9c's memo (doc 75 §6 owns the final copy; placeholder lines from doc 74 §3). */
export const STORY_MEMO = {
  from: 'Office of the Chairman',
  lines: ['This message was scheduled in advance.', 'The Basement is yours. Baron Grundel sends his regards, loudly.', 'I am back in five minutes.'],
  action: 'Continue',
} as const;
