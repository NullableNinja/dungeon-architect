/**
 * S7, M6 (DA-056: the story guides without forcing): the journal's typed contract and a stub. A thread is a person, place
 * or problem the player has met, and what they have learned about it so far: facts only. No thread tells the player what
 * to do next, ranks itself or counts down; a thread can wait forever. H1's world engine will provide the real threads
 * (the story journal); until then the map is built and tested on `stubJournal`. Text is role-only placeholder.
 */
import type { PlaceId } from './places';

export interface StoryThread {
  id: string;
  /** Who or what it is about, by role ("The shut gate", "The hero with the boots"). */
  title: string;
  /** What the player has learned, oldest first. Statements, never instructions. */
  facts: string[];
  /** The place the thread belongs to, if any (shown as a plain label, not a link that sends the player there). */
  place?: PlaceId;
  /** Learned something since the journal was last opened (a plain "New" label in the list). */
  fresh?: boolean;
  /** Settled: listed under Closed, facts kept. */
  closed?: boolean;
}

export function stubJournal(): StoryThread[] {
  return [
    { id: 'gate', title: 'The shut gate', place: 'gate', fresh: true, facts: ['The monsters called for help.', 'Someone shut the gate from the outside.'] },
    { id: 'boots', title: 'The boots overhead', place: 'road', facts: ['A traveler passed above the dungeon on the old road.', 'Their boots were new, and made in the district.'] },
    { id: 'ledger', title: 'The missing ledger', place: 'district', facts: ['The district office keeps two sets of books.'] },
    { id: 'first-shift', title: 'The first shift', place: 'gate', closed: true, facts: ['The crew held the gate for five laps.'] },
  ];
}
