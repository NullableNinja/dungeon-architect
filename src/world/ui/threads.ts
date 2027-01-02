/**
 * S7, M6 (DA-056: the story guides without forcing): the journal's typed contract and a stub. A thread is a person, place
 * or problem the player has met, and what they have learned about it so far: facts only. No thread tells the player what
 * to do next, ranks itself or counts down; a thread can wait forever. H1's world engine provides the real threads
 * (`threadsOf`); `stubJournal` is the dev page's and tests' stand-in. Text is role-only placeholder.
 */
import type { JournalEntry, StoryThread } from '../engine/world';

/** The engine's thread (src/world/engine: `threadsOf`, `markJournalRead`); this file keeps the stand-in for the dev page. */
export type { StoryThread };

export function stubJournal(): StoryThread[] {
  return [
    { id: 'gate', title: 'The shut gate', place: 'gate', fresh: true, facts: ['The monsters called for help.', 'Someone shut the gate from the outside.'] },
    { id: 'boots', title: 'The boots overhead', place: 'road', facts: ['A traveler passed above the dungeon on the old road.', 'Their boots were new, and made in the district.'] },
    { id: 'ledger', title: 'The missing ledger', place: 'district', facts: ['The district office keeps two sets of books.'] },
    { id: 'first-shift', title: 'The first shift', place: 'gate', closed: true, facts: ['The crew held the gate for five laps.'] },
  ];
}

/**
 * The engine's journal entries (one per open beat, in thread order) grouped into threads: kept for S5's JournalPaper
 * test and preview, which build their threads this way. The map itself uses the engine's `threadsOf(facts, world)`.
 */
export function threadsOf(entries: JournalEntry[]): StoryThread[] {
  const out: StoryThread[] = [];
  for (const e of entries) {
    let t = out.find(x => x.id === e.thread);
    if (!t) { t = { id: e.thread, title: e.title, facts: [] }; out.push(t); }
    t.facts.push(e.text);
    if (e.place) t.place = e.place;
    if (e.new) t.fresh = true;
  }
  return out;
}
