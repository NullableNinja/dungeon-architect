/**
 * The world's data (M6): the places, their provisional unlock rules, and the story threads. All provisional: the unlocks
 * are the lead's examples, and every line of story text is a role-only placeholder until the narrative author is approved
 * (docs/10, DA-018). Nothing here ranks the places or recommends one (DA-055).
 */
export type PlaceId = 'gate' | 'road' | 'district' | 'guild' | 'forge';
export type WorldMode = 'defense' | 'expedition' | 'enterprise' | 'guild' | 'roster';

/** A condition on the world's facts (unlocks and story beats share it). */
export type Condition =
  | { t: 'always' }
  | { t: 'defenseClears'; n: number } | { t: 'defenseThreat'; n: number }
  | { t: 'heroLevel'; n: number }
  /** L-18: any unit on the roster, a hero or a monster. */
  | { t: 'unitLevel'; n: number }
  /** L-18: the Guild has cleared this route once. */
  | { t: 'guildCleared'; route: string }
  | { t: 'tripClears'; n: number } | { t: 'tripBestDay'; n: number }
  | { t: 'guildSorties'; n: number } | { t: 'guildDeepest'; n: number }
  | { t: 'enterpriseOpen'; n: number } | { t: 'enterpriseRestarts'; n: number }
  | { t: 'seen'; beat: string }
  | { t: 'all'; of: Condition[] } | { t: 'any'; of: Condition[] };

/** Map order, top to bottom (S7's map): roles, not canon names. */
export const PLACES: { id: PlaceId; mode: WorldMode; name: string; idle: string }[] = [
  { id: 'guild', mode: 'guild', name: 'Guild Hall', idle: 'Party at the hall' },
  { id: 'district', mode: 'enterprise', name: 'The District', idle: 'Empty lots' },
  { id: 'forge', mode: 'roster', name: 'Blacksmith', idle: 'Roster and gear' },
  { id: 'road', mode: 'expedition', name: 'The Road', idle: 'No one on the road' },
  { id: 'gate', mode: 'defense', name: 'The Gate', idle: 'Crew at rest' },
];

/** Provisional unlocks (the lead, 2027-01-02): the Guild after the first Defense clear, the district after a level-5 hero. */
export const UNLOCKS: Record<PlaceId, { when: Condition; why: string }> = {
  gate: { when: { t: 'always' }, why: '' },
  road: { when: { t: 'always' }, why: '' },
  forge: { when: { t: 'always' }, why: '' },
  guild: { when: { t: 'defenseClears', n: 1 }, why: 'Opens after your first Defense clear.' },
  // L-18 (the lead, 2 January, with its addendum): any unit at level 5, or the Guild's first grotto clear.
  district: { when: { t: 'any', of: [{ t: 'unitLevel', n: 5 }, { t: 'guildCleared', route: 'mushroom_grotto' }] }, why: 'Opens when any unit reaches level 5 or the Guild first clears the grotto.' },
};

/** DA-056: a beat gives a reason to care about a person, place or problem; it never gates a mode or spends a turn. */
export interface Beat { id: string; when: Condition; place: PlaceId | null; text: string; /** Never set: beats don't lock anything. */ gates?: never }
export interface Thread { id: string; title: string; beats: Beat[] }
const P = (s: string) => `[Placeholder] ${s}`;
export const THREADS: Thread[] = [
  { id: 'opening', title: P('The monster side'), beats: [
    { id: 'opening.call', when: { t: 'always' }, place: 'gate', text: P('The crew at the Gate calls for help: raiders keep coming.') },
    { id: 'opening.shut', when: { t: 'defenseClears', n: 1 }, place: 'guild', text: P('Someone shut the gate behind the raiders. The Guild Hall may know why.') },
    { id: 'opening.deeper', when: { t: 'defenseThreat', n: 3 }, place: 'gate', text: P('The raiders are getting bolder. Something is sending them.') },
  ] },
  { id: 'road', title: P('The hero side'), beats: [
    { id: 'road.boots', when: { t: 'any', of: [{ t: 'defenseClears', n: 1 }, { t: 'tripClears', n: 1 }] }, place: 'road', text: P('Boots on the road overhead. A traveler is heading the same way.') },
    { id: 'road.end', when: { t: 'tripBestDay', n: 30 }, place: 'road', text: P('At the end of the road, a sign points back toward the Gate.') },
  ] },
  { id: 'guild', title: P('The party'), beats: [
    { id: 'guild.first', when: { t: 'guildSorties', n: 1 }, place: 'guild', text: P('The party is back with thread and a story about the grotto.') },
    { id: 'guild.depths', when: { t: 'guildDeepest', n: 10 }, place: 'guild', text: P('Below floor ten the walls are covered in the same mark as the Gate.') },
  ] },
  { id: 'district', title: P('The business'), beats: [
    { id: 'district.lots', when: { t: 'heroLevel', n: 5 }, place: 'district', text: P('Empty lots in the district, and a notice about investors.') },
    { id: 'district.investors', when: { t: 'enterpriseRestarts', n: 1 }, place: 'district', text: P('The investors ask about the Gate. Everyone seems to.') },
  ] },
];
