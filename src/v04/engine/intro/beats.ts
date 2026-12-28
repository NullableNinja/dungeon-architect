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
  'screen', // a pop-up that may show on any screen (docs/95): the page itself
  'battle-speed', // battle panel: its own Speed button (S2's battleSpeed; the board keeps its pace)
  'win-banner', // S5's quiet-win banner above GO (later walkthrough wins)
  'go-staff', // GO while its task is H1's "Staff Dungeon 2" (the post-clear Crew lesson)
  'bring-stars', // S3's "Bring your stars" (best monsters to the new dungeon; the old one refills free)
  'refill-d2', // S3's "Refill desks · Free" for Dungeon 2 ([data-refill-desks="2"])
] as const;
export type CoachTarget = typeof COACH_TARGETS[number];

/**
 * One coach mark: a ringed target and one line (≤ 60 characters, R3). `{name}` is filled in by the caller. `closeOn`:
 * 'target' = tapping the real control closes it (R2); 'any' = any tap (a watch-this moment: the trap, the fight, the
 * alarm). `waits`: it stays due after its beat has passed, until shown (the supervisor's first Collect).
 */
export interface CoachMark {
  id: string; beat: BeatId; target: CoachTarget; line: string; closeOn: 'target' | 'any'; waits?: true;
  /** docs/95: a pop-up is Pip's speaker card (centred, modal, one button) instead of a ring; `button` is its label. */
  kind?: 'popup'; button?: string;
}
/** A line's longest length (docs/95: at most two sentences; the bubble wraps to three lines at 360 px). */
export const COACH_LINE_MAX = 110;
/** A pop-up's longest line (Pip's card shows the whole line). */
export const POPUP_LINE_MAX = 170;
/** docs/95 `raid.open-doors` and `b3.next`: Pip's line on the walkthrough's centred "Open the doors" pop-up (raid 1, then later raids). */
export const DOORS_COPY = {
  first: "They're at the front door. Our three monsters are at their desks. Open up and let the dungeon do its job.",
  next: 'Here comes the next party. Same drill: open up, roll, hold the rooms.',
} as const;
/** docs/95: the narrator of the whole walkthrough. */
export const PIP = { speakerId: 'pip', name: 'Pip Ledgerworth', role: 'Floor Manager' } as const;

/**
 * Every coach mark, in the order they show: the first one due whose target is on screen shows (one at a time, R4).
 * Copy: docs/95 (Pip Ledgerworth, Claude's script, Tommy's canon) plus the lead's no-dead-ends GO lines. Ids are stable
 * (saved in `intro.marks`; a later punch-up rewrites lines only).
 */
export const COACH_MARKS: readonly CoachMark[] = [
  { id: 'b0.pip', beat: 'b1', target: 'screen', kind: 'popup', button: 'Defend the Basement', closeOn: 'target', line: 'Pip Ledgerworth, Floor Manager. Uh oh: a party of adventurers just found the Basement. One map, three torches, no appointment.' },
  { id: 'b1.levers', beat: 'b1', target: 'roll', kind: 'popup', button: 'Got it', closeOn: 'target', waits: true, line: "Here's the job: you don't control the heroes' dice. You build the dungeon they roll through: crew in the rooms, traps on the path, and later the route itself." },
  { id: 'b1b.after', beat: 'b1', target: 'roll', kind: 'popup', button: 'Roll again', closeOn: 'target', waits: true, line: "One room held. They won't leave on their own: roll again." },
  { id: 'b1.roll', beat: 'b1', target: 'roll', line: 'Heroes move by dice. Tap Roll and watch where they land.', closeOn: 'target' },
  { id: 'b1a.trap', beat: 'b1a', target: 'trap-tile', line: 'That was a trap. It bills every hero who walks past.', closeOn: 'any' },
  { id: 'b1b.crew', beat: 'b1b', target: 'battle', line: 'Room fight. Your crew handles it; you handle the paperwork.', closeOn: 'any' },
  { id: 'b1b.speed', beat: 'b1b', target: 'battle-speed', line: 'Fights too slow? Tap Speed. The board keeps its own pace.', closeOn: 'target' },
  { id: 'b1c.alarm', beat: 'b1c', target: 'boss-room', line: "They tripped the alarm. Now they're heading for the Heart, which is where it gets expensive.", closeOn: 'any' },
  { id: 'b3.between', beat: 'b2', target: 'screen', kind: 'popup', button: "Let's staff up", closeOn: 'target', line: 'Between raids is where you win: hire, post, upgrade. During raids, you watch it pay off, or find out why it didn\'t.' },
  // No dead ends (the lead, 2026-12-27): wherever the player must act and the screen does not say how, one line rings
  // GO, whose task follows the walkthrough (go.ts). docs/95 b2.go.
  { id: 'b2.go', beat: 'b2', target: 'go-hire', line: 'Spend it before Finance finds it. Tap GO.', closeOn: 'target' },
  // Hiring moved to the Monster Mixer (lead, 2026-12-27); the id stays `b4.tavern` so saved progress keeps it.
  { id: 'b4.tavern', beat: 'b4', target: 'town-mixer', line: "More parties are coming and we're understaffed. The Monster Mixer is where monsters apply.", closeOn: 'target' },
  { id: 'b4.hire', beat: 'b4', target: 'mixer-recruit', kind: 'popup', button: 'Got it', closeOn: 'target', line: 'Pick a candidate. References are optional; teeth are not.' },
  { id: 'b4.recruit', beat: 'b4', target: 'mixer-recruit', line: 'This one. The first hire is free.', closeOn: 'target' },
  { id: 'b4.post', beat: 'b4', target: 'empty-room', line: 'Tap the empty room to post {name}. First day on the job: be gentle.', closeOn: 'target' },
  // The room's staff picker (two steps: pick, then save). Each line shows only while its button is live.
  { id: 'b4.fill', beat: 'b4', target: 'room-fill', line: 'Fill with best available puts {name} on shift.', closeOn: 'target' },
  { id: 'b4.save', beat: 'b4', target: 'room-save', line: 'Save assignments to make it official.', closeOn: 'target' },
  { id: 'b4.go', beat: 'b4', target: 'go-hire', line: 'Spend it before Finance finds it. Tap GO.', closeOn: 'target' },
  { id: 'b4.gopost', beat: 'b4', target: 'go-post', line: '{name} needs a desk. Tap GO.', closeOn: 'target' },
  { id: 'b5.career', beat: 'b5', target: 'hq-career', line: 'Might makes every monster hit harder. HR calls it "professional development".', closeOn: 'target' },
  { id: 'b5.might', beat: 'b5', target: 'hq-might', line: 'Upgrade Might. The first level is free, which Finance has asked me never to say again.', closeOn: 'target' },
  { id: 'b5.go', beat: 'b5', target: 'go-might', line: 'Head Office has a free Might course. Tap GO.', closeOn: 'target' },
  { id: 'b3.go', beat: 'b3', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b6.auto', beat: 'b6', target: 'auto', line: 'Auto rolls for you. Tap it and take a coffee break.', closeOn: 'target' },
  { id: 'b6.card', beat: 'b6', target: 'card-offer', line: 'Pick one card. It lasts this raid, like most of our policies.', closeOn: 'target' },
  { id: 'b6.banner', beat: 'b6', target: 'win-banner', line: "From now on, wins don't wait for you. Tap the banner if you want the receipt.", closeOn: 'any' },
  { id: 'b6.go', beat: 'b6', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b7.fork', beat: 'b7', target: 'fork', line: 'A fork in the corridor. You choose their path; choose the painful one.', closeOn: 'target' },
  { id: 'b7.go', beat: 'b7', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  { id: 'b8.boss', beat: 'b8', target: 'boss-post', line: 'Your strongest monster belongs in the boss room. Seniority has its perks.', closeOn: 'target' },
  { id: 'b8.go', beat: 'b8', target: 'go-defend', line: 'Another party is booked in. Tap GO to defend.', closeOn: 'target' },
  // The lead (Tommy after the D1 clear: "I had to FIGHT to hire a supervisor"): the post-clear sequence is one calm script.
  // Pip takes the Basement (free, one tap; it stays fully staffed), then "Bring your stars" (S3: the best monsters move to
  // Dungeon 2, the Basement's desks refill free), then the Crew lesson (free commons fill the rest, S3's flatHires); only
  // then GO offers Dungeon 2's raid, and only on the player's tap. The lead dropped the five-hire grant (2026-12-28). Each step reads the save (progress.ts `markApplies`), so Town-and-back resumes it.
  { id: 'b9.pipsup', beat: 'b11', target: 'screen', kind: 'popup', button: 'Make Pip supervisor', closeOn: 'target', waits: true, line: "The Basement's in good hands. Mine. I'll keep it staffed; take your stars to the new site." },
  { id: 'b11.stars', beat: 'b11', target: 'bring-stars', line: 'Bring your stars: your best monsters open Dungeon 2, and the Basement refills for free.', closeOn: 'target', waits: true },
  { id: 'b11.crew', beat: 'b11', target: 'screen', kind: 'popup', button: "Let's hire", closeOn: 'target', waits: true, line: 'Basic staff are on the house now. The Board finally read my memo.' },
  { id: 'b11.refill', beat: 'b11', target: 'refill-d2', line: "Refill desks fills Dungeon 2's empty posts with free staff.", closeOn: 'target', waits: true },
  { id: 'b11.gostaff', beat: 'b11', target: 'go-staff', line: 'The Mixer has applicants for Dungeon 2. Tap GO.', closeOn: 'target', waits: true },
  { id: 'b11.recruit', beat: 'b11', target: 'mixer-recruit', line: 'Hire for Dungeon 2, then post them on its board. Commons are free; uncommon and up cost gold.', closeOn: 'target', waits: true },
  { id: 'b9.supervisor', beat: 'b9', target: 'supervisor', line: "I'll run the Basement while you're out. Collect what I earn when you're back.", closeOn: 'target', waits: true },
  // docs/92 (building levels, `buildingLevels`): the first expansion, Blacksmith Lv 2 at the Dungeon 1 clear. GO's top
  // row is "Expand the Blacksmith → Lv 2" (H1's nextTask), which upgrades it in one tap (Lv 2 is instant). Shown only
  // while the switch is on, the Blacksmith is still Lv 1 and the expansion is affordable (progress.ts `markApplies`).
  { id: 'b11.forge', beat: 'b11', target: 'go-bar', line: 'The Forge is open. Tap GO to expand the Blacksmith.', closeOn: 'target', waits: true },
  // Tommy's framing (doc 43, "Two sides"). Held while the acts keep the Tavern closed (Act 1): never a locked door.
  { id: 'b11.heroes', beat: 'b11', target: 'town-heroes', line: 'The Tavern hires heroes, the other half of the business. Yes, we profit from both sides.', closeOn: 'target', waits: true },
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
  action: 'Continue', // docs/95: Pip's first pop-up (b0.pip) carries "Defend the Basement"
  skip: "I've played before · skip the tour",
} as const;
/** The Skip tour confirm sheet (§7). */
export const SKIP_COPY = { chip: 'Skip tour', confirm: 'Skip the tour? Everything it would show opens now.', yes: 'Skip tour', no: 'Keep going' } as const;
/** "Tour n of 12" for the walkthrough's top chip (the prototype's numbering: one step per main beat). */
export const TOUR_STEPS = 12;
export const TOUR_STEP: Record<BeatId, number> = { b0: 1, b1: 2, b1a: 2, b1b: 2, b1c: 2, b2: 3, b4: 4, b5: 5, b3: 6, b6: 7, b7: 8, b8: 9, b9: 10, b9c: 10, b10: 11, b11: 12 };
