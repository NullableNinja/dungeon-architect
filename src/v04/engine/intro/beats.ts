// v1.0 E6 (docs/74 §3–§4): the Dungeon 1 walkthrough as data. Twelve beats over five raids; each beat brings one new
// thing (R1), taught by a highlighted target and one line (R2, R3). Copy is functional prototype copy for the
// narrative owner (DEC-026) to replace; ids are stable (`intro.b0` … are the keys of the tip list).

/**
 * Beat ids in play order. The sub-beats of raid 1 (b1a–b1c) and the story beat (b9c) keep the doc's ids. Lead decision
 * 2026-12-26 (Q1-019): the hire (b4) and Might (b5) come before raid 2 (b3), so b3 is listed after them.
 */
export const BEAT_IDS = ['b0', 'b1', 'b1a', 'b1b', 'b1c', 'b2', 'b4', 'b5', 'b3', 'b6', 'b7', 'b8', 'b9', 'b9c', 'b10', 'b11'] as const;
export type BeatId = typeof BEAT_IDS[number];
export const isBeatId = (x: unknown): x is BeatId => typeof x === 'string' && (BEAT_IDS as readonly string[]).includes(x);
/** Position of a beat in play order (b0 = 0). */
export const beatIndex = (b: BeatId): number => BEAT_IDS.indexOf(b);
export const laterBeat = (a: BeatId, b: BeatId): BeatId => (beatIndex(a) >= beatIndex(b) ? a : b);

/**
 * Where a coach mark points. Rooms put `data-intro="<target>"` on the real control; the coach layer rings the first
 * visible match. The list is the contract with the room streams (S2–S7): add a target here before a room uses it.
 */
export const COACH_TARGETS = [
  'defend', // the premise card's button and the bar's Defend
  'doors', // raid board: the first raid's "Open the doors" card (S2 raid.open-doors)
  'roll', // raid HUD: Roll
  'trap-tile', // board: the tile whose trap just fired
  'battle', // battle view: the crew line
  'speed', // battle: the speed chip (2×)
  'boss-room', // board: the Dungeon Heart
  'town-mixer', // Town: the Monster Mixer card, where monsters are hired (S7; S3's Mixer page, room 'crew' #mx-recruit)
  'mixer-recruit', // the Mixer page: a candidate card in its Recruit section ([data-mixer] #mx-recruit [data-candidate])
  'mixer-hire', // the Mixer page: the bulk hire control (×1 / ×10 / Max) in its Recruit section (S3; Dungeon 2 needs its own crew)
  'town-heroes', // Town: the adventurers' Tavern card, the hero side of the firm (opens at b11)
  'go-hire', // GO while its task is the walkthrough's free hire (go.ts `intro-hire`)
  'go-post', // GO while its task is posting the new hire (go.ts `intro-post`)
  'go-might', // GO while its task is the walkthrough's Might course (go.ts `intro-might`)
  'go-defend', // GO while its task is Defend (the next raid)
  'go-bar', // the GO bar's GO button (K1) while its top row is the Blacksmith expansion (docs/92: the first expansion)
  'town-tavern', // deprecated alias of 'town-mixer' (hiring left the Tavern, 2026-12-27); the layer matches both
  'empty-room', // Dungeons board: the empty minion room
  'room-fill', // a room's staff picker: Fill with best available (ManageDrawer)
  'room-save', // a room's staff picker: Save assignments (ManageDrawer)
  'hq-career', // HQ: the control that opens the Career sheet (where the attributes live)
  'hq-might', // Career sheet: the Might row's Upgrade
  'auto', // raid HUD: the Auto chip
  'card-offer', // card shrine: the three cards
  'fork', // fork card
  'boss-post', // Dungeons board: the boss room post
  'supervisor', // Dungeons: the Acting supervisor's Collect
  'menu', // HUD: the menu button that opens the help hub (S6)
  'next-step', // help hub: the Go on "What should I do next?" (S6; opens at b11)
] as const;
export type CoachTarget = typeof COACH_TARGETS[number];

/**
 * One coach mark: a ringed target and one line (≤ 60 characters, R3). `{name}` is filled in by the caller. `closeOn`:
 * 'target' = tapping the real control closes it (R2); 'any' = any tap (a watch-this moment: the trap, the fight, the
 * alarm). `waits`: it stays due after its beat has passed, until shown (the supervisor's first Collect).
 */
export interface CoachMark { id: string; beat: BeatId; target: CoachTarget; line: string; closeOn: 'target' | 'any'; waits?: true }
export const COACH_LINE_MAX = 60;

/** Every coach mark, in the order they show. A beat's marks show one at a time (R4), each after the one before. */
export const COACH_MARKS: readonly CoachMark[] = [
  { id: 'b1.roll', beat: 'b1', target: 'roll', line: 'Tap Roll to move the heroes.', closeOn: 'target' },
  { id: 'b1a.trap', beat: 'b1a', target: 'trap-tile', line: 'Traps hit every hero who walks past.', closeOn: 'any' },
  { id: 'b1b.crew', beat: 'b1b', target: 'battle', line: 'Your crew fights by itself.', closeOn: 'any' },
  // The lead (2026-12-27): walkthrough raids run at 1× with Speed hidden, so the old "Tap 2×" mark is gone.
  { id: 'b1c.alarm', beat: 'b1c', target: 'boss-room', line: 'The alarm pulls them to your boss room.', closeOn: 'any' },
  // Hiring moved to the Monster Mixer (lead, 2026-12-27); the id stays `b4.tavern` so saved progress keeps it.
  { id: 'b4.tavern', beat: 'b4', target: 'town-mixer', line: 'The Monster Mixer is where monsters apply.', closeOn: 'target' },
  { id: 'b4.recruit', beat: 'b4', target: 'mixer-recruit', line: 'Pick a candidate. The first hire is free.', closeOn: 'target' },
  { id: 'b4.post', beat: 'b4', target: 'empty-room', line: 'Tap the empty room to post {name}.', closeOn: 'target' },
  // The room's staff picker (two steps: pick, then save). Each line shows only while its button is live.
  { id: 'b4.fill', beat: 'b4', target: 'room-fill', line: 'Fill with best available puts {name} on shift.', closeOn: 'target' },
  { id: 'b4.save', beat: 'b4', target: 'room-save', line: 'Save assignments to make it official.', closeOn: 'target' },
  // No dead ends (the lead, 2026-12-27, Tommy: "after the first battle, nothing tells him what to do"): wherever the
  // player must act and the screen does not say how, one line rings GO, whose task follows the walkthrough (go.ts).
  { id: 'b2.go', beat: 'b2', target: 'go-hire', line: 'Your first hire is on the house. Tap GO.', closeOn: 'target' },
  { id: 'b4.go', beat: 'b4', target: 'go-hire', line: 'Your first hire is on the house. Tap GO.', closeOn: 'target' },
  { id: 'b4.gopost', beat: 'b4', target: 'go-post', line: '{name} needs a desk. Tap GO.', closeOn: 'target' },
  { id: 'b5.career', beat: 'b5', target: 'hq-career', line: 'Might makes every monster hit harder.', closeOn: 'target' },
  { id: 'b5.might', beat: 'b5', target: 'hq-might', line: 'Upgrade Might: the first level is free.', closeOn: 'target' },
  { id: 'b5.go', beat: 'b5', target: 'go-might', line: 'Head Office has a free Might course. Tap GO.', closeOn: 'target' },
  { id: 'b3.go', beat: 'b3', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b6.auto', beat: 'b6', target: 'auto', line: 'New: Auto rolls for you. Tap to try.', closeOn: 'target' },
  { id: 'b6.card', beat: 'b6', target: 'card-offer', line: 'Pick one. It lasts this raid.', closeOn: 'target' },
  { id: 'b6.go', beat: 'b6', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b7.fork', beat: 'b7', target: 'fork', line: 'You choose their path. Pick the painful one.', closeOn: 'target' },
  { id: 'b7.go', beat: 'b7', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b8.boss', beat: 'b8', target: 'boss-post', line: 'Your strongest monster belongs here.', closeOn: 'target' },
  { id: 'b8.go', beat: 'b8', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b9.supervisor', beat: 'b9', target: 'supervisor', line: "I'll run the Basement while you're out.", closeOn: 'target', waits: true },
  // Tommy's framing (doc 43, "Two sides"): the corporation runs both sides and bills both. The hero side arrives here.
  // docs/92 (building levels, `buildingLevels`): the first expansion, Blacksmith Lv 2 at the Dungeon 1 clear. GO's top
  // row is "Expand the Blacksmith → Lv 2" (H1's nextTask), which upgrades it in one tap (Lv 2 is instant). Shown only
  // while the switch is on, the Blacksmith is still Lv 1 and the expansion is affordable (progress.ts `markApplies`).
  { id: 'b11.forge', beat: 'b11', target: 'go-bar', line: 'The Forge is open: tap GO to expand the Blacksmith.', closeOn: 'target', waits: true },
  // Held while the acts keep the Tavern closed (Act 1, until the HQ Dungeon 3 clear): it never rings a locked door.
  { id: 'b11.heroes', beat: 'b11', target: 'town-heroes', line: 'The Tavern hires heroes: the other half of the business.', closeOn: 'target', waits: true },
  { id: 'b11.go', beat: 'b11', target: 'go-defend', line: 'Dungeon 2 is open for business. Tap GO.', closeOn: 'target', waits: true },
];
export const coachMark = (id: string): CoachMark | undefined => COACH_MARKS.find(m => m.id === id);

/**
 * The beat screens that are not coach marks: a full card or a ceremony the player closes. Each is a mark id too
 * (closing it records the mark), so progress through them is saved the same way.
 */
export const BEAT_CARDS = {
  premise: 'b0.premise', // b0: "Welcome to middle management" → Defend the Basement
  results: 'b2.results', // b2: the first results ceremony
  clear: 'b9.clear', // b9: the CLEARED ceremony
  story: 'b9c.story', // b9c: the Office of the Chairman memo (doc 75 §6)
  softwall: 'b10.softwall', // b10: the soft-wall line on HQ
} as const;
/** b9c's memo (doc 75 §6 owns the final copy; placeholder lines from doc 74 §3). */
export const STORY_MEMO = {
  from: 'Office of the Chairman',
  lines: ['This message was scheduled in advance.', 'The Basement is yours. Baron Grundel sends his regards, loudly.', 'I am back in five minutes.'],
  action: 'Continue',
} as const;
export type BeatCard = keyof typeof BEAT_CARDS;

/** Premise copy (b0). */
export const PREMISE = {
  title: 'Welcome to middle management',
  line: 'Heroes want your gold. Your monsters disagree. We bill both.',
  action: 'Defend the Basement',
  skip: "I've played before · skip the tour",
} as const;
/** The Skip tour confirm sheet (§7). */
export const SKIP_COPY = { chip: 'Skip tour', confirm: 'Skip the tour? Everything it would show opens now.', yes: 'Skip tour', no: 'Keep going' } as const;
/** "Tour n of 12" for the walkthrough's top chip (the prototype's numbering: one step per main beat). */
export const TOUR_STEPS = 12;
export const TOUR_STEP: Record<BeatId, number> = { b0: 1, b1: 2, b1a: 2, b1b: 2, b1c: 2, b2: 3, b4: 4, b5: 5, b3: 6, b6: 7, b7: 8, b8: 9, b9: 10, b9c: 10, b10: 11, b11: 12 };
