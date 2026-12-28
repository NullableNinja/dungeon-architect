// v1.0 E6 (docs/74 §3, §4, §9): where the walkthrough is, what it lets the player see, and how it moves on.
// Beats are driven by state, not a clock (R7): the beat is the later of the one saved and the one the company's own
// state implies (raids played in Dungeon 1, a hire posted, Might trained, the clear, Dungeon 2 entered), so a player
// who does things out of order, reloads or closes the app mid-beat lands on the right beat. The UI records only what
// the company cannot show by itself: a coach mark or a beat card closed (`markIntro`).
import type { CompanyState } from '../company';
import type { DungeonState } from '../dungeon';
import { featureOn } from '../features';
import { STARTER_MONSTERS } from '../data';
import { BEAT_CARDS, BEAT_IDS, COACH_MARKS, beatIndex, coachMark, laterBeat, type BeatCard, type BeatId, type CoachMark, type CoachTarget } from './beats';
import type { IntroState } from './state';
import { actsAllows } from '../acts/state'; // C3: the Tavern's act gate
import { isInterim } from '../firstSession'; // the post-clear sequence: Pip's Interim post made permanent
import { buildingLevel, buildingsOn, buildingsTable } from '../buildingsCore'; // docs/92: the first expansion's marks (H1 h1-043: the table stays lazy)

// ---------- is the walkthrough running ----------

/** The walkthrough is running for this company: the switch is on, the slice exists, and it is neither done nor skipped. */
export function introActive(c: Pick<CompanyState, 'intro'>): boolean {
  const s = c.intro;
  return featureOn('intro') && !!s && !s.done && !s.skipped;
}

const hqTrack = (c: CompanyState): DungeonState[] => (!c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? []);
const playedIn = (d: DungeonState | undefined) => (d ? d.raidsWon + d.raidsLost : 0);
const marked = (s: IntroState | undefined, id: string) => !!s?.marks?.includes(id);
const starterUids = new Set(STARTER_MONSTERS.map((_, i) => `m:${i + 1}`));
const postedUids = (d: DungeonState) => [...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final];

/** Dungeon 2 (or deeper) has been entered: a raid there started or finished, or a deeper dungeon cleared. */
export function enteredDungeon2(c: CompanyState): boolean {
  if (c.raid && !c.raid.replay && c.raid.dungeon >= 2) return true;
  return hqTrack(c).some(d => d.n >= 2 && (playedIn(d) > 0 || d.cleared));
}
/** A hire (not one of the three starters) stands at a post in Dungeon 1 (b4 is done). */
export function hirePosted(c: CompanyState): boolean {
  const d1 = hqTrack(c).find(d => d.n === 1);
  return !!d1 && postedUids(d1).some(uid => !starterUids.has(uid) && c.monsters.some(m => m.uid === uid));
}
/** The first hire still waiting for a post, for b4's "Tap the empty room to post {name}". */
export function hireToPost(c: CompanyState): CompanyState['monsters'][number] | null {
  const d1 = hqTrack(c).find(d => d.n === 1);
  if (!d1) return null;
  const posted = new Set(postedUids(d1));
  return c.monsters.find(m => !starterUids.has(m.uid) && !posted.has(m.uid)) ?? null;
}

/**
 * The beat this company's state implies (ignoring the saved one), or 'done' once Dungeon 2 is entered. Pure; the
 * table follows docs/74 §3 as amended by the lead (Q1-019): raid 1 is b1–b1c, its results b2, then the hire (b4) and
 * Might (b5), then raid 2 and its retries (b3); raid 3 (b6, two raids won), raid 4 the first fork (b7), raid 5 onward the boss room (b8), the clear b9, its story memo b9c and
 * the Ready prompt b11. b10 (the soft-wall line) is a side beat: its line waits for the first HQ visit after the
 * clear without holding up b11.
 */
export function impliedBeat(c: CompanyState): BeatId | 'done' {
  if (enteredDungeon2(c)) return 'done';
  const s = c.intro;
  const d1 = hqTrack(c).find(d => d.n === 1);
  if (!d1) return 'b0';
  // The results ceremony (b2) and the clear ceremony (b9) count as closed when the room dismisses the outcome card, so
  // the results room needs no walkthrough call of its own (it may still `markIntro` the card).
  const outcomeClosed = !c.lastOutcome;
  if (d1.cleared) {
    if (marked(s, BEAT_CARDS.story)) return 'b11';
    return marked(s, BEAT_CARDS.clear) || outcomeClosed ? 'b9c' : 'b9';
  }
  const played = playedIn(d1);
  const raid = c.raid && !c.raid.replay && c.raid.dungeon === 1 ? c.raid : null;
  if (played === 0) {
    if (!raid) return marked(s, BEAT_CARDS.premise) ? 'b1' : 'b0';
    if (raid.stage === 'battle' && raid.context?.kind === 'boss') return 'b1c';
    if (raid.stage === 'battle' && raid.context?.kind === 'room') return 'b1b';
    return (c.stats?.trapHits ?? 0) > 0 ? 'b1a' : 'b1';
  }
  const won = d1.raidsWon;
  if (won >= 4) return 'b8';
  if (won === 3) return 'b7';
  if (won >= 2) return 'b6';
  // Lead decision 2026-12-26 (Q1-019): after raid 1's results the hire (b4) and Might (b5) come BEFORE raid 2, so the
  // second party never meets a lone crew. Raid 2 and its retries are b3; starting raid 2 early skips ahead (R7).
  if (played === 1 && !raid && !outcomeClosed && !marked(s, BEAT_CARDS.results)) return 'b2';
  if (raid) return 'b3';
  if (!hirePosted(c)) return 'b4';
  return c.attributes.might >= 2 ? 'b3' : 'b5';
}

/** The beat the walkthrough is on: the later of the saved beat and the implied one (beats never move back). */
export function introBeat(c: CompanyState): BeatId | 'done' {
  const s = c.intro;
  if (!s) return 'done';
  if (s.done) return 'done';
  const implied = impliedBeat(c);
  return implied === 'done' ? 'done' : laterBeat(s.beat, implied);
}

/**
 * Bring the saved slice up to date with the company (idempotent; the app runs it after every action, as it does
 * `stampInterim`). Writes the later beat, and `done` once Dungeon 2 is entered. A company without a slice, or with the
 * walkthrough off, is returned unchanged.
 */
export function introSync(c0: CompanyState): CompanyState {
  const c = quietVeterans(c0);
  const s = c.intro;
  if (!s || s.done || s.skipped || !featureOn('intro')) return c;
  const beat = introBeat(c);
  if (beat === 'done') return { ...c, intro: { ...s, beat: BEAT_IDS[BEAT_IDS.length - 1]!, done: true } };
  // The lead (Tommy: "the alarm notice stays up well into the first battle"): a board line whose beat has come closes
  // for good when a battle opens (closeOn 'any' lines otherwise wait for a tap, and a fight has none).
  const shut = c.raid?.stage === 'battle' ? CLOSED_BY_BATTLE.filter(id => !marked(s, id) && beatIndex(beat) >= beatIndex(coachMark(id)!.beat)) : [];
  const next = shut.length ? { ...s, marks: [...(s.marks ?? []), ...shut] } : s;
  return beat === s.beat && next === s ? c : { ...c, intro: { ...next, beat } };
}

/**
 * An established company: it has cleared a dungeon (ever, buyouts included) or reached rank 2. It never gets the
 * walkthrough or any first-raid tour (Q1, the 20 h save: "Orientation · a two-minute guided raid" on a rank-7 company).
 */
export function establishedCompany(c: CompanyState): boolean {
  return (c.rank ?? 1) >= 2 || (c.buyouts ?? 0) > 0 || hqTrack(c).some(d => d.cleared);
}
/** `seen` marks that switch the first-raid offers off: the v0.8 orientation offer and its guided raid. */
export const VETERAN_QUIET = ['orientation-offer', 'orientation'] as const;
/**
 * With the `intro` switch on, an established company is filed as having seen the orientation offer, so it is never
 * offered (idempotent; runs inside `introSync`, so after every action, and the integrator may also run it on load).
 * Switch off: unchanged.
 */
export function quietVeterans(c: CompanyState): CompanyState {
  if (!featureOn('intro') || !establishedCompany(c)) return c;
  const seen = Array.isArray(c.seen) ? c.seen : [];
  const add = VETERAN_QUIET.filter(id => !seen.includes(id));
  return add.length ? { ...c, seen: [...seen, ...add] } : c;
}

/** Record a coach mark or beat card as shown and closed (idempotent), then sync. Unknown ids are ignored. */
export function markIntro(c: CompanyState, id: string): CompanyState {
  const s = c.intro;
  if (!introActive(c) || !s || (!coachMark(id) && !(Object.values(BEAT_CARDS) as string[]).includes(id)) || marked(s, id)) return c;
  return introSync({ ...c, intro: { ...s, marks: [...(s.marks ?? []), id] } });
}

/** Skip the tour (§7): everything Dungeon 1 would have shown opens now; nothing earned is lost. */
export function skipIntro(c: CompanyState): CompanyState {
  const s = c.intro;
  if (!s || s.done || s.skipped) return c;
  return { ...c, intro: { ...s, skipped: true } };
}

// ---------- what the walkthrough lets the player see (docs/74 §4) ----------

/**
 * Everything the walkthrough hides, with the beat it opens at. `'end'` = absent for the whole of Dungeon 1 (it opens
 * with its own moment in Dungeon 2, §5). The list is the contract with the room streams: a room asks
 * `introAllows(c, id)` before it draws the thing, and draws it as usual when that is true.
 */
export const INTRO_OPENS = {
  // The bar (Defend is always there).
  tab_town: 'b4', tab_dungeons: 'b4', tab_hq: 'b5', tab_crew: 'b7',
  // Raid HUD and battle.
  // The lead (2026-12-27, Tommy: "1× looks just about perfect for the intro"): walkthrough raids run at 1×, Speed hidden
  // until the end; the player's own speed setting applies after (it is never overwritten).
  roll: 'b1', speed_2x: 'end', odds_chip: 'b3', auto_roll: 'b6', fork_card: 'b7',
  speed_4x: 'end', auto_path: 'end', auto_continue: 'end', souls_stub: 'end', mini_mid_boss: 'end', red_tape: 'end',
  // Results.
  stars: 'end', loot_toast: 'b7',
  // Town: only the Tavern is lit until Dungeon 2; Tavern bulk hiring waits.
  // Hiring lives in the Monster Mixer from 2026-12-27: `town_mixer` lights its Town card at b4. `town_tavern` is kept for
  // the old Tavern card until the Town ships the Mixer; the adventurers' Tavern itself waits with `town_others`.
  town_mixer: 'b4', town_tavern: 'b4', town_others: 'end', tavern_bulk: 'end',
  // The adventurers' Tavern (the hero side, Tommy's "two sides") opens with the Ready prompt, introduced by `b11.heroes`.
  town_heroes: 'b11',
  // HQ: rank and Might only.
  hq_might: 'b5', hq_rank: 'b5', hq_other_attributes: 'end', hq_other_rows: 'end',
  // Dungeons: the boss-room post and the supervisor.
  post: 'b4', boss_post: 'b8', supervisor: 'b9', collect: 'b9', ready_d2: 'b11',
  // Gear and the other guide voices (the walkthrough is the only voice in Dungeon 1, R4).
  gear_screen: 'end', unlock_memos: 'end', next_step: 'b11', goals_strip: 'b11', good_stop: 'b11', coach_chips: 'end',
} as const satisfies Record<string, BeatId | 'end'>;
export type IntroFeature = keyof typeof INTRO_OPENS;
export const INTRO_FEATURES = Object.keys(INTRO_OPENS) as IntroFeature[];

/**
 * Whether the walkthrough lets the player see `feature` now. True whenever the walkthrough is not running (switch
 * off, no slice, done or skipped), so every other company is unaffected. Rooms consult this before `isUnlocked`.
 */
export function introAllows(c: CompanyState, feature: IntroFeature): boolean {
  if (feature === 'town_heroes' && !actsAllows(c, 'tavern')) return false; // C3 (Tommy 2026-12-27): with `acts` on, the Tavern waits for Act 2 (the HQ D3 clear)
  if (!introActive(c)) return true;
  const opens = INTRO_OPENS[feature];
  if (opens === 'end') return false;
  const beat = introBeat(c);
  return beat === 'done' || beatIndex(beat) >= beatIndex(opens);
}

export type IntroTab = 'town' | 'dungeons' | 'crew' | 'hq';
/** The bottom bar's tabs the walkthrough shows (Defend is always shown). */
export const introTabVisible = (c: CompanyState, tab: IntroTab): boolean => introAllows(c, `tab_${tab}` as IntroFeature);

// ---------- coach marks and beat cards ----------

/**
 * The coach mark due on `target` now, or null. A mark is due during its own beat, once every earlier mark of that
 * beat is closed (one at a time, R4); a mark whose beat has passed is not shown (the player has moved on), unless it
 * `waits`.
 */
export function coachDue(c: CompanyState, target: CoachTarget): CoachMark | null {
  const due = dueCoach(c);
  return due && due.target === target ? due : null;
}
/** The one coach mark due anywhere now, or null. */
export function dueCoach(c: CompanyState): CoachMark | null {
  return dueCoaches(c)[0] ?? null;
}
/**
 * Every coach mark due now, in order. The layer shows the first whose control is on screen (one at a time, R4): a mark
 * whose control a room does not draw (say, no "Open the doors" card) never blocks the next one.
 */
export function dueCoaches(c: CompanyState): CoachMark[] {
  if (!introActive(c)) return [];
  const beat = introBeat(c);
  if (beat === 'done') return [];
  const at = beatIndex(beat);
  const battle = c.raid?.stage === 'battle';
  return COACH_MARKS.filter(m => !marked(c.intro, m.id) && (m.beat === beat || (m.waits && at >= beatIndex(m.beat))) && markApplies(c, m.id)
    && (!battle || BATTLE_TARGETS.has(m.target))); // the lead: a board line never shows over a battle
}
/** Coach targets that live in the battle view; every other mark waits while a battle is open. */
const BATTLE_TARGETS: ReadonlySet<CoachTarget> = new Set<CoachTarget>(['battle', 'battle-speed']);
/** Marks that belong to the board before a fight: the battle opening closes them for good (they never come back after it). */
const CLOSED_BY_BATTLE = ['b1c.alarm', 'b1a.trap'] as const;
/**
 * Marks that only make sense in some states. The first expansion (docs/92) needs building levels on and a Blacksmith
 * still at Lv 1 with the expansion affordable (once it is Lv 2 the lesson is learnt: "New department opened" says the rest). The Tavern's mark waits
 * while the acts keep it closed (C3), so the walkthrough never rings a locked building.
 */
const POST_MARKS: ReadonlySet<string> = new Set(['b4.post', 'b4.fill', 'b4.save', 'b4.gopost']);
const HIRE_MARKS: ReadonlySet<string> = new Set(['b2.go', 'b4.go']);

/**
 * The post-clear sequence (the lead, 2026-12-28), read from the save so Town-and-back resumes it: 'supervisor' while Pip
 * is still the Interim; 'stars' while Dungeon 2 has nobody posted; 'crew' until the player hires for it or refills its
 * desks (the Crew lesson's own marks); then null. Starting Dungeon 2's raid ends the walkthrough, and the sequence with it.
 */
export function postClearStep(c: CompanyState): 'supervisor' | 'stars' | 'crew' | null {
  if (!introActive(c)) return null;
  const track = hqTrack(c);
  const d1 = track.find(d => d.n === 1);
  if (!d1?.cleared) return null;
  if (!d1.manager || isInterim(d1)) return 'supervisor';
  const d2 = track.find(d => d.n === 2);
  if (!d2) return null; // no Dungeon 2 on the track: nothing to staff
  if (postedUids(d2).length === 0) return 'stars';
  return marked(c.intro, 'b11.recruit') || marked(c.intro, 'b11.refill') ? null : 'crew';
}
function markApplies(c: CompanyState, id: string): boolean {
  const post = postClearStep(c);
  if (id === 'b9.pipsup') return post === 'supervisor';
  if (id === 'b11.stars') return post === 'stars';
  if (id === 'b11.gostaff') return post === 'stars' || post === 'crew'; // GO's "Staff Dungeon 2" guides both
  if (id === 'b11.crew' || id === 'b11.recruit' || id === 'b11.refill') return post === 'crew';
  if (id === 'b9.supervisor') return post !== 'supervisor'; // Collect: once Pip runs the Basement
  if (post && (id === 'b11.forge' || id === 'b11.heroes' || id === 'b11.go')) return false; // nothing else talks in the sequence
  // docs/95 Pip's pop-ups with a moment of their own in raid 1 (the board's state says when):
  if (id === 'b0.pip') return !c.raid && playedIn(hqTrack(c).find(d => d.n === 1)) === 0; // before the first raid
  if (id === 'b1.levers' || id === 'b1b.after') {
    const r = c.raid && !c.raid.replay && c.raid.dungeon === 1 ? c.raid : null;
    const d1 = hqTrack(c).find(d => d.n === 1);
    if (!r || r.stage !== 'roll' || !d1 || playedIn(d1) > 0) return false; // raid 1, on the board between rolls
    const fought = r.log.some(l => l.kind === 'minion_room' || l.kind === 'boss');
    return id === 'b1.levers' ? r.turn >= 1 && !fought : fought; // after the first move, before any fight / after the first fight
  }
  if (id === 'b11.forge') return buildingsOn() && buildingLevel(c, 'blacksmith') < 2 && (buildingsTable()?.can(c, 'blacksmith', Date.now()).ok ?? false);
  if (id === 'b11.heroes') return actsAllows(c, 'tavern');
  // S5 (E6's first-run c, Town and back): b4's marks show the first whose control is on screen, so back on Dungeons
  // before the hire the empty room read "Tap the empty room to post your hire" while GO said "Hire your first monster".
  // Posting needs a hire waiting; the free-hire lines need none yet.
  if (POST_MARKS.has(id)) return !!hireToPost(c);
  if (HIRE_MARKS.has(id)) return !hireToPost(c);
  return true;
}
/** The line of a coach mark with `{name}` filled in (b4's hire). */
export function coachLine(c: CompanyState, mark: CoachMark): string {
  return mark.line.replace('{name}', hireToPost(c)?.name ?? 'your hire');
}

/** The beat each card belongs to, and whether it may wait past its beat (the clear and its memo do; b0 and b2 don't). */
const CARD_BEAT: Record<BeatCard, { beat: BeatId; waits: boolean }> = {
  premise: { beat: 'b0', waits: false },
  results: { beat: 'b2', waits: false },
  clear: { beat: 'b9', waits: true },
  story: { beat: 'b9c', waits: true },
  softwall: { beat: 'b10', waits: true },
};
/** Whether a beat card is due now (not yet closed, and the walkthrough is at its beat, or past it for those that wait). */
export function cardDue(c: CompanyState, card: BeatCard): boolean {
  if (!introActive(c) || marked(c.intro, BEAT_CARDS[card])) return false;
  const beat = introBeat(c);
  if (beat === 'done') return false;
  const { beat: at, waits } = CARD_BEAT[card];
  return waits ? beatIndex(beat) >= beatIndex(at) : beat === at;
}
