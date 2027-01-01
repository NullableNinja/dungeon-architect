// The lead (2026-12-27, Tommy: "after the first battle, nothing tells him what to do"): while the Dungeon 1 walkthrough
// runs, GO's task follows the walkthrough. GO's own list (H1's nextTask) opens only at b11, so without this GO showed
// Defend after raid 1 and the player skipped the free hire (b4) and the Might course (b5) straight into raid 2.
// b2/b4: the free hire at the Monster Mixer, then posting it. b5: the Might course at Head Office. Otherwise null: GO is Defend, as before.
import type { CompanyState } from '../company';
import type { Task } from '../nextTask';
import { hireToPost, introActive, introBeat } from './progress';

export function introGoTask(c: CompanyState): Task | null {
  if (!introActive(c) || c.raid) return null;
  const beat = introBeat(c);
  const hire = hireToPost(c); // hired, not yet at a desk: post them (b4's second half)
  if ((beat === 'b2' || beat === 'b4') && hire) return { id: 'intro-post', text: `Post ${hire.name}`, title: `Post ${hire.name}`, sub: 'An empty room on the Dungeons board', why: 'A new hire earns nothing in the break room.', cost: 'Free', free: true, go: { tile: 0, n: 1 }, tier: 'upgrade' }; // a board link: opens Dungeons, no tour (b4.post rings the empty room)
  if (beat === 'b2' || beat === 'b4') return { id: 'intro-hire', text: 'Hire your first monster', title: 'Hire your first monster', sub: 'Free at the Monster Mixer', why: 'Your first hire is on the house.', cost: 'Free', free: true, go: { place: 'hire' } /* the Mixer's Recruit section (V04App: { room: 'hire' }); a tab link opened the Mixer at its top, under the preview's Expand panel, and the hire's coach mark had nothing on screen */, tier: 'upgrade' };
  if (beat === 'b5') return { id: 'intro-might', text: 'Train Might', title: 'Train Might', sub: 'Free at Head Office', why: 'Might makes every monster hit harder. The first level is free.', cost: 'Free', free: true, go: { place: 'hq' }, tier: 'upgrade' }; // Head Office: the career button, then Might (b5's marks)
  return null;
}
