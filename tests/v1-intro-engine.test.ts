// v1.0 E6 (docs/74): the Dungeon 1 walkthrough engine — beats, unlock gates, hidden tabs and the save slice.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { hire } from '../src/v04/engine/actions';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  BEAT_CARDS, BEAT_IDS, COACH_LINE_MAX, POPUP_LINE_MAX, COACH_MARKS, COACH_TARGETS, INTRO_FEATURES, INTRO_OPENS, cardDue, coachDue, coachLine, dueCoach, dueCoaches,
  establishedCompany, introActive, introAllows, introBeat, introSync, introTabVisible, markIntro, repairIntro, skipIntro,
} from '../src/v04/engine/intro';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

const d1 = (c: CompanyState) => c.dungeons.find(d => d.n === 1)!;
const withD1 = (c: CompanyState, patch: Partial<ReturnType<typeof d1>>): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, ...patch } : d)) });
/** Play raid `n` of Dungeon 1 to its end (the engine's own finish; the outcome is what the test asks for). */
const playRaid = (c: CompanyState, won: boolean) => introSync(finishRaid(introSync(startRaid(c, 1)), won));
const fresh = () => newPlayerCompany('v1-intro');

// v0.36.1 (the lead's flip): the walkthrough ships live. The switch-off rules still hold, so this block turns it off.
const SHIPPED_INTRO = FEATURES.intro;
// v0.36.2: the walkthrough on its own; the three acts (live) are pinned off here. tests/v1-acts*.ts cover the two together
// (the Tavern then waits for Act 2, and the premise carries Act 1's cards).
beforeEach(() => { setFeature('acts', false); });
afterEach(() => { setFeature('acts', null); });

describe('switch off: nothing changes', () => {
  beforeEach(() => { FEATURES.intro = false; });
  afterEach(() => { FEATURES.intro = SHIPPED_INTRO; });
  it('ships live from v0.36.1; with the switch off a new company carries no slice', () => {
    expect(SHIPPED_INTRO).toBe(true);
    expect(fresh().intro).toBeUndefined();
  });
  it('a slice present while the switch is off hides nothing', () => {
    const c = { ...fresh(), intro: { beat: 'b0' as const } };
    expect(introActive(c)).toBe(false);
    for (const f of INTRO_FEATURES) expect(introAllows(c, f)).toBe(true);
    expect(introSync(c)).toBe(c);
    expect(dueCoach(c)).toBeNull();
  });
});

describe('switch on', () => {
  beforeEach(() => { FEATURES.intro = true; });
  afterEach(() => { FEATURES.intro = false; });

  it('a brand-new player company starts at b0 with only Defend; test companies and old saves have no slice', () => {
    const c = fresh();
    expect(c.intro).toEqual({ beat: 'b0' });
    expect(introBeat(c)).toBe('b0');
    for (const t of ['town', 'dungeons', 'crew', 'hq'] as const) expect(introTabVisible(c, t)).toBe(false);
    expect(cardDue(c, 'premise')).toBe(true);
    expect(newCompany('sim').intro).toBeUndefined();
    const old = newCompany('old', 0, { firstSession: true });
    for (const f of INTRO_FEATURES) expect(introAllows(old, f)).toBe(true);
  });

  it('walks the beats of docs/74 §3 from the company state, one coach mark at a time', () => {
    let c = markIntro(fresh(), BEAT_CARDS.premise);
    expect(introBeat(c)).toBe('b1');
    c = introSync(startRaid(c, 1));
    expect(dueCoaches(c).map(m => m.id)).toEqual(['b1.roll']); // the layer shows the first on screen
    expect(coachDue(c, 'roll')?.id).toBe('b1.roll');
    expect(coachDue(c, 'speed')).toBeNull(); // one at a time, and only in its beat
    expect(introAllows(c, 'speed_2x')).toBe(false);
    expect(introAllows(c, 'auto_roll')).toBe(false);
    c = markIntro(c, 'b1.roll');
    expect(dueCoach(c)).toBeNull();

    // Raid 1 won → b2 (the results ceremony); closing it → b4 (lead decision, Q1-019: the hire before raid 2).
    c = introSync(finishRaid(c, true));
    expect(introBeat(c)).toBe('b2');
    expect(cardDue(c, 'results')).toBe(true);
    expect(introAllows(c, 'speed_2x')).toBe(false); // the lead (2026-12-27): 1× for the whole walkthrough
    expect(introTabVisible(c, 'town')).toBe(false);
    c = markIntro(c, BEAT_CARDS.results);
    expect(introBeat(c)).toBe('b4');
    expect(introTabVisible(c, 'town')).toBe(true);
    expect(introTabVisible(c, 'dungeons')).toBe(true);
    expect(introTabVisible(c, 'hq')).toBe(false);
    expect(introAllows(c, 'town_tavern')).toBe(true);
    expect(introAllows(c, 'town_mixer')).toBe(true);
    expect(introAllows(c, 'town_others')).toBe(false);
    expect(introAllows(c, 'odds_chip')).toBe(false);
    expect(coachDue(c, 'town-mixer')?.id).toBe('b4.tavern');

    // The hire is posted (the Tavern posts it at the best desk) → b5: HQ with Might.
    c = introSync(hire(c, 0));
    expect(introBeat(c)).toBe('b5');
    expect(introTabVisible(c, 'hq')).toBe(true);
    expect(introAllows(c, 'hq_might')).toBe(true);
    expect(introAllows(c, 'hq_other_attributes')).toBe(false);
    expect(coachDue(c, 'hq-career')?.id).toBe('b5.career');
    expect(coachDue(markIntro(c, 'b5.career'), 'hq-might')?.id).toBe('b5.might');

    // Raid 2 → b3 (the odds chip); a lost raid 2 is retried as raid 2, still b3; once won, raid 3 → b6 (Auto, the card
    // shrine); raid 4 → b7 (forks, Crew); raid 5 → b8 (the boss room).
    c = introSync(startRaid(c, 1));
    expect(introBeat(c)).toBe('b3');
    expect(introAllows(c, 'odds_chip')).toBe(true);
    expect(introAllows(c, 'auto_roll')).toBe(false);
    c = introSync({ ...finishRaid(c, false), lastOutcome: null });
    expect(introBeat(c)).toBe('b3');
    c = playRaid(c, true);
    expect(introBeat(c)).toBe('b6');
    c = introSync(startRaid(c, 1));
    expect(introBeat(c)).toBe('b6');
    expect(introAllows(c, 'auto_roll')).toBe(true);
    expect(introAllows(c, 'fork_card')).toBe(false);
    c = introSync(finishRaid(c, true));
    expect(introBeat(c)).toBe('b7');
    expect(introTabVisible(c, 'crew')).toBe(true);
    expect(introAllows(c, 'fork_card')).toBe(true);
    c = playRaid(c, true);
    expect(introBeat(c)).toBe('b8');
    expect(introAllows(c, 'boss_post')).toBe(true);
    expect(introAllows(c, 'supervisor')).toBe(false);

    // Hidden for the whole of Dungeon 1.
    for (const f of INTRO_FEATURES.filter(f => INTRO_OPENS[f] === 'end')) expect(introAllows(c, f)).toBe(false);

    // The clear → b9 → story memo b9c → Ready b11, with the soft-wall line waiting for HQ.
    c = introSync(withD1(c, { cleared: true }));
    expect(introBeat(c)).toBe('b9');
    expect(cardDue(c, 'clear')).toBe(true);
    expect(introAllows(c, 'collect')).toBe(true);
    c = markIntro(c, BEAT_CARDS.clear);
    expect(introBeat(c)).toBe('b9c');
    expect(cardDue(c, 'story')).toBe(true);
    c = markIntro(c, BEAT_CARDS.story);
    expect(introBeat(c)).toBe('b11');
    expect(cardDue(c, 'softwall')).toBe(true);
    expect(introAllows(c, 'ready_d2')).toBe(true);
    expect(introAllows(c, 'next_step')).toBe(true);
    expect(introAllows(c, 'souls_stub')).toBe(false);

    // Dungeon 2 entered → done, and nothing is hidden any more.
    c = introSync({ ...c, dungeons: [...c.dungeons, { ...newDungeon(c.seed, 2, 0), raidsWon: 1 }] });
    expect(c.intro?.done).toBe(true);
    expect(introActive(c)).toBe(false);
    for (const f of INTRO_FEATURES) expect(introAllows(c, f)).toBe(true);
  });

  it('beats follow state when the player does things out of order (R7), and never move back', () => {
    // Raid 2 started before hiring jumps to b3 (fallback for b4/b5); two wins → b6; losses retry the same raid.
    let c = introSync({ ...playRaid(markIntro(fresh(), BEAT_CARDS.premise), true), lastOutcome: null });
    expect(introBeat(c)).toBe('b4');
    c = introSync(startRaid(c, 1));
    expect(introBeat(c)).toBe('b3');
    c = introSync(finishRaid(c, true));
    c = introSync(startRaid(c, 1));
    expect(introBeat(c)).toBe('b6');
    c = introSync(finishRaid(c, false)); // raid 3 lost: retried as raid 3, still b6
    expect(introBeat(c)).toBe('b6');
    c = playRaid(c, true);
    expect(introBeat(c)).toBe('b7');
    // Saved beat wins over a state that implies an earlier one.
    const back = { ...c, intro: { ...c.intro!, beat: 'b8' as const } };
    expect(introBeat(back)).toBe('b8');
  });

  it('a stale coach mark is dropped once its beat has passed', () => {
    let c = markIntro(fresh(), BEAT_CARDS.premise);
    c = playRaid(c, true); // b1.roll never closed
    expect(dueCoach(c)?.id).toBe('b3.between'); // its own beat's line (docs/95: Pip's "between raids" pop-up), not the stale Roll line
    expect(coachDue(c, 'roll')).toBeNull();
  });

  it('skipping the tour opens everything Dungeon 1 would show, keeps the slice, and loses nothing', () => {
    const c0 = fresh();
    const c = skipIntro(c0);
    expect(c.intro?.skipped).toBe(true);
    expect(introActive(c)).toBe(false);
    for (const f of INTRO_FEATURES) expect(introAllows(c, f)).toBe(true);
    expect({ ...c, intro: undefined }).toEqual({ ...c0, intro: undefined });
    expect(skipIntro(c)).toBe(c);
    expect(markIntro(c, BEAT_CARDS.premise)).toBe(c);
  });

  it('the slice survives save and load; old saves load without one', () => {
    const c = markIntro(fresh(), BEAT_CARDS.premise);
    expect(decodeSave(encodeSave(c)).intro).toEqual(c.intro);
    const legacy = decodeSave(encodeSave(newCompany('legacy', 0, { firstSession: true })));
    expect(legacy.intro).toBeUndefined();
  });

  it('b4 names the hire waiting for a post', () => {
    const c = fresh();
    const m = COACH_MARKS.find(x => x.id === 'b4.post')!;
    expect(coachLine(c, m)).toBe('Tap the empty room to post your hire. First day on the job: be gentle.');
  });
});

describe('repairIntro', () => {
  it('keeps a good slice, drops junk, and treats an unknown beat as finished', () => {
    expect(repairIntro(undefined)).toBeUndefined();
    expect(repairIntro(null)).toBeUndefined();
    expect(repairIntro([1])).toBeUndefined();
    expect(repairIntro({ beat: 'b3', marks: ['b0.premise', 'nope', 7, 'b0.premise'] })).toEqual({ beat: 'b3', marks: ['b0.premise'] });
    expect(repairIntro({ beat: 'b99' })).toEqual({ beat: 'b11', done: true });
    expect(repairIntro({ beat: 'b2', skipped: true, done: 'yes' })).toEqual({ beat: 'b2', skipped: true });
  });
});

describe('the data contract', () => {
  it('every coach line fits one line (R3), every mark has a known beat and target, ids are unique', () => {
    for (const m of COACH_MARKS) {
      expect(m.line.replace('{name}', 'Fizzle Wobbleton').length).toBeLessThanOrEqual(m.kind === 'popup' ? POPUP_LINE_MAX : COACH_LINE_MAX);
      expect(BEAT_IDS).toContain(m.beat);
      expect(COACH_TARGETS).toContain(m.target);
    }
    expect(new Set(COACH_MARKS.map(m => m.id)).size).toBe(COACH_MARKS.length);
  });
});

describe('slice 2 additions', () => {
  beforeEach(() => { FEATURES.intro = true; });
  afterEach(() => { FEATURES.intro = false; });
  it('closing the outcome card counts as closing the results (b2) and clear (b9) ceremonies', () => {
    let c = playRaid(markIntro(fresh(), BEAT_CARDS.premise), true);
    expect(introBeat(c)).toBe('b2');
    c = introSync({ ...c, lastOutcome: null });
    expect(introBeat(c)).toBe('b4');
    c = introSync(withD1(playRaid(c, true), { cleared: true }));
    expect(introBeat(c)).toBe('b9');
    c = introSync({ ...c, lastOutcome: null });
    expect(introBeat(c)).toBe('b9c');
  });
  it('the supervisor’s coach mark waits past its beat until shown', () => {
    let c = introSync(withD1({ ...markIntro(fresh(), BEAT_CARDS.premise), lastOutcome: null }, { cleared: true, raidsWon: 5 }));
    c = markIntro(c, BEAT_CARDS.story);
    expect(introBeat(c)).toBe('b11');
    // the lead's post-clear sequence: Pip takes the Basement first (the supervisor's Collect line follows)
    expect(dueCoach(c)?.id).toBe('b9.pipsup');
    c = introSync(withD1(c, { manager: { level: 1 } as never }));
    expect(dueCoach(c)?.id).toBe('b9.supervisor');
    c = markIntro(c, 'b9.supervisor');
    // Tommy's "two sides": the hero side (the adventurers' Tavern) arrives with the Ready prompt.
    expect(introAllows(c, 'town_heroes')).toBe(true);
    expect(dueCoach(c)?.id).toBe('b11.heroes');
    expect(dueCoach(markIntro(c, 'b11.heroes'))?.id).toBe('b11.go'); // no dead end after the clear: GO is Dungeon 2
    expect(dueCoach(markIntro(markIntro(c, 'b11.heroes'), 'b11.go'))).toBeNull();
  });
});

describe('established companies are never offered a tour (Q1, 20 h save)', () => {
  afterEach(() => { FEATURES.intro = false; });
  it('rank 2+ or a cleared dungeon files the orientation offer as seen; new companies and the switch off are untouched', () => {
    FEATURES.intro = true;
    const vet = { ...newCompany('vet'), rank: 7 };
    expect(establishedCompany(vet)).toBe(true);
    const quiet = introSync(vet);
    expect(quiet.seen).toEqual(expect.arrayContaining(['orientation-offer', 'orientation']));
    expect(introSync(quiet)).toBe(quiet);
    const cleared = withD1(newCompany('vet2'), { cleared: true });
    expect(establishedCompany(cleared)).toBe(true);
    const fresh0 = newCompany('new');
    expect(establishedCompany(fresh0)).toBe(false);
    expect(introSync(fresh0)).toBe(fresh0);
    FEATURES.intro = false;
    expect(introSync(vet)).toBe(vet);
  });
});

// Q2 (2026-12-27): decodeSave's one-time repair for established companies (quietVeterans) is a fixed point: a second
// reload changes nothing.
describe('the veterans repair on load is one-time', () => {
  it('decode∘encode twice equals once, on golden saves and an established company', async () => {
    // @ts-ignore -- Node built-ins; the browser project has no Node types
    const { readFileSync } = await import('node:fs');
    const { newCompany } = await import('../src/v04/engine/company');
    setFeature('intro', true);
    try {
      const once = (text: string) => decodeSave(text);
      const established = { ...newCompany('veteran', 0), rank: 3 };
      for (const text of [...['fresh', '3h', '8h', '20h', 'state-buyout'].map(f => readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8') as string), encodeSave(established)]) {
        const a = once(text), b = once(encodeSave(a));
        expect(b).toEqual(a);
      }
      expect(once(encodeSave(established)).seen).toEqual(expect.arrayContaining(['orientation-offer', 'orientation']));
    } finally { setFeature('intro', null); }
  });
});
